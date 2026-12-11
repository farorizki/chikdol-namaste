import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const MAX_BODY_BYTES = 25 * 1024 * 1024; // 25 MB (supports compressed base64 images)

const ALLOWED_KEYS = [
    'slides',
    'groups',
    'members',
    'news',
    'schedule',
    'mvs',
    'music',
    'gallery',
    'feedback'
];

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2'
};

function loadSeedData() {
    const dataPath = path.join(ROOT_DIR, 'js', 'data.js');
    const source = fs.readFileSync(dataPath, 'utf8');
    const extracted = vm.runInNewContext(
        source + '\n;({ DEFAULT_SLIDES, DEFAULT_GROUPS, DEFAULT_MEMBERS, NEWS, SCHEDULE, DEFAULT_MVS, DEFAULT_MUSIC, DEFAULT_GALLERY });',
        {}
    );

    const schedule = Array.isArray(extracted.SCHEDULE) ? extracted.SCHEDULE : [];
    schedule.forEach(function (item) {
        if (item && typeof item === 'object') item.type = 'Event';
    });

    return {
        slides: Array.isArray(extracted.DEFAULT_SLIDES) ? extracted.DEFAULT_SLIDES : [],
        groups: Array.isArray(extracted.DEFAULT_GROUPS) ? extracted.DEFAULT_GROUPS : [],
        members: Array.isArray(extracted.DEFAULT_MEMBERS) ? extracted.DEFAULT_MEMBERS : [],
        news: Array.isArray(extracted.NEWS) ? extracted.NEWS : [],
        schedule: schedule,
        mvs: Array.isArray(extracted.DEFAULT_MVS) ? extracted.DEFAULT_MVS : [],
        music: Array.isArray(extracted.DEFAULT_MUSIC) ? extracted.DEFAULT_MUSIC : [],
        gallery: Array.isArray(extracted.DEFAULT_GALLERY) ? extracted.DEFAULT_GALLERY : [],
        feedback: []
    };
}

function writeDatabase(dbState) {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = DB_FILE + '.tmp';
    fs.writeFileSync(tmpFile, JSON.stringify(dbState, null, 2), 'utf8');
    fs.renameSync(tmpFile, DB_FILE);
}

function ensureDatabase() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    const seed = loadSeedData();

    if (fs.existsSync(DB_FILE)) {
        try {
            const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
            if (parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object') {
                let repaired = false;
                ALLOWED_KEYS.forEach(function (key) {
                    if (!Array.isArray(parsed.data[key])) {
                        parsed.data[key] = seed[key];
                        repaired = true;
                    }
                });
                if (typeof parsed.version !== 'number') {
                    parsed.version = 1;
                    repaired = true;
                }
                if (!parsed.updatedAt) {
                    parsed.updatedAt = new Date().toISOString();
                    repaired = true;
                }
                if (repaired) writeDatabase(parsed);
                return parsed;
            }
        } catch (err) {
            console.error('Failed to read existing db.json, recreating from seed:', err.message);
        }
    }

    const initial = {
        version: 1,
        updatedAt: new Date().toISOString(),
        data: seed
    };
    writeDatabase(initial);
    return initial;
}

const db = ensureDatabase();
const sseClients = new Set();

function broadcastUpdate(payload) {
    const message = 'event: update\ndata: ' + JSON.stringify(payload) + '\n\n';
    sseClients.forEach(function (res) {
        try {
            res.write(message);
        } catch (err) {
            sseClients.delete(res);
        }
    });
}

setInterval(function () {
    sseClients.forEach(function (res) {
        try {
            res.write(': ping\n\n');
        } catch (err) {
            sseClients.delete(res);
        }
    });
}, 25000).unref();

function sendJson(res, status, body) {
    const json = JSON.stringify(body);
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(json);
}

function readJsonBody(req) {
    return new Promise(function (resolve, reject) {
        const chunks = [];
        let totalLength = 0;

        req.on('data', function (chunk) {
            totalLength += chunk.length;
            if (totalLength > MAX_BODY_BYTES) {
                reject(Object.assign(new Error('Payload too large'), { status: 413 }));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });

        req.on('end', function () {
            try {
                const raw = Buffer.concat(chunks).toString('utf8');
                resolve(raw ? JSON.parse(raw) : {});
            } catch (err) {
                reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
            }
        });

        req.on('error', function (err) {
            reject(Object.assign(err, { status: 400 }));
        });
    });
}

function applyStateUpdates(updates, sourceClientId) {
    if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
        return { ok: false, status: 400, error: 'Invalid data object' };
    }

    const updatedKeys = [];
    const partialData = {};

    for (const key of Object.keys(updates)) {
        if (ALLOWED_KEYS.indexOf(key) === -1) continue;
        if (!Array.isArray(updates[key])) {
            return { ok: false, status: 400, error: 'Field "' + key + '" must be an array' };
        }
        const value = updates[key];
        if (key === 'schedule') {
            value.forEach(function (item) {
                if (item && typeof item === 'object') item.type = 'Event';
            });
        }
        db.data[key] = value;
        partialData[key] = value;
        updatedKeys.push(key);
    }

    if (!updatedKeys.length) {
        return { ok: false, status: 400, error: 'No valid keys provided' };
    }

    db.version += 1;
    db.updatedAt = new Date().toISOString();
    writeDatabase(db);

    broadcastUpdate({
        version: db.version,
        updatedAt: db.updatedAt,
        keys: updatedKeys,
        sourceClientId: sourceClientId || null,
        data: partialData
    });

    return {
        ok: true,
        version: db.version,
        updatedAt: db.updatedAt,
        keys: updatedKeys
    };
}

function serveStaticFile(req, res, pathname) {
    let targetPath = pathname === '/' ? '/index.html' : pathname;
    try {
        targetPath = decodeURIComponent(targetPath);
    } catch (err) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Bad Request');
        return;
    }

    const normalized = path.posix.normalize(targetPath);
    if (
        normalized.indexOf('..') !== -1 ||
        normalized === '/server.js' ||
        normalized === '/package.json' ||
        normalized === '/vercel.json' ||
        normalized.startsWith('/api/') ||
        normalized.startsWith('/data/') ||
        normalized === '/data' ||
        path.posix.basename(normalized).startsWith('.')
    ) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
    }

    const fullPath = path.join(ROOT_DIR, normalized);
    if (!fullPath.startsWith(ROOT_DIR + path.sep)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
    }

    fs.stat(fullPath, function (err, stats) {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Not Found');
            return;
        }

        const ext = path.extname(fullPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'no-cache'
        });
        fs.createReadStream(fullPath).pipe(res);
    });
}

const server = http.createServer(async function (req, res) {
    const reqUrl = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
    const pathname = reqUrl.pathname;

    if (pathname.startsWith('/api/')) {
        if (req.method === 'OPTIONS') {
            res.writeHead(204, {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type'
            });
            res.end();
            return;
        }

        if (pathname === '/api/events' && req.method === 'GET') {
            res.writeHead(200, {
                'Content-Type': 'text/event-stream; charset=utf-8',
                'Cache-Control': 'no-cache, no-transform',
                'Connection': 'keep-alive',
                'X-Accel-Buffering': 'no',
                'Access-Control-Allow-Origin': '*'
            });
            res.write('event: connected\ndata: ' + JSON.stringify({ version: db.version, updatedAt: db.updatedAt }) + '\n\n');
            sseClients.add(res);
            req.on('close', function () {
                sseClients.delete(res);
            });
            return;
        }

        if (pathname === '/api/state' && req.method === 'GET') {
            const since = Number(reqUrl.searchParams.get('since') || 0);
            if (since && since === db.version) {
                sendJson(res, 200, { version: db.version, updatedAt: db.updatedAt, realtime: 'sse', unchanged: true });
                return;
            }
            sendJson(res, 200, {
                version: db.version,
                updatedAt: db.updatedAt,
                realtime: 'sse',
                data: db.data
            });
            return;
        }

        if (pathname === '/api/state' && req.method === 'PUT') {
            try {
                const body = await readJsonBody(req);
                const result = applyStateUpdates(body.data || body, body.clientId);
                if (!result.ok) {
                    sendJson(res, result.status, { error: result.error });
                    return;
                }
                sendJson(res, 200, result);
            } catch (err) {
                sendJson(res, err.status || 500, { error: err.message || 'Server error' });
            }
            return;
        }

        if (pathname.startsWith('/api/state/') && req.method === 'PUT') {
            const key = pathname.slice('/api/state/'.length);
            if (ALLOWED_KEYS.indexOf(key) === -1) {
                sendJson(res, 404, { error: 'Unknown state key' });
                return;
            }
            try {
                const body = await readJsonBody(req);
                const updates = {};
                updates[key] = body.value !== undefined ? body.value : body.data;
                const result = applyStateUpdates(updates, body.clientId);
                if (!result.ok) {
                    sendJson(res, result.status, { error: result.error });
                    return;
                }
                sendJson(res, 200, result);
            } catch (err) {
                sendJson(res, err.status || 500, { error: err.message || 'Server error' });
            }
            return;
        }

        sendJson(res, 404, { error: 'Not Found' });
        return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Method Not Allowed');
        return;
    }

    serveStaticFile(req, res, pathname);
});

server.listen(PORT, HOST, function () {
    console.log('ChikDol server listening on http://' + HOST + ':' + PORT);
});
