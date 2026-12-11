import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { neon } from '@neondatabase/serverless';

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

const CORS_HEADERS = {
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
};

let _sql = null;
let _initialized = false;

function getConnectionString() {
    return process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
}

function getSql() {
    if (!_sql) {
        const connStr = getConnectionString();
        if (!connStr) {
            throw new Error('DATABASE_URL is not configured');
        }
        _sql = neon(connStr);
    }
    return _sql;
}

function loadSeedData() {
    const dataPath = path.join(process.cwd(), 'js', 'data.js');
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

async function ensureInitialized(sql) {
    if (_initialized) return;

    await sql`
        CREATE TABLE IF NOT EXISTS chikdol_meta (
            id INTEGER PRIMARY KEY,
            version BIGINT NOT NULL DEFAULT 1,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `;

    await sql`
        CREATE TABLE IF NOT EXISTS chikdol_store (
            key TEXT PRIMARY KEY,
            data JSONB NOT NULL,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `;

    await sql`
        INSERT INTO chikdol_meta (id, version, updated_at)
        VALUES (1, 1, NOW())
        ON CONFLICT (id) DO NOTHING
    `;

    const existing = await sql`SELECT key FROM chikdol_store`;
    const existingSet = new Set(existing.map(function (row) { return row.key; }));
    const missing = ALLOWED_KEYS.filter(function (key) { return !existingSet.has(key); });

    if (missing.length > 0) {
        const seed = loadSeedData();
        for (const key of missing) {
            await sql`
                INSERT INTO chikdol_store (key, data, updated_at)
                VALUES (${key}, ${JSON.stringify(seed[key])}::jsonb, NOW())
                ON CONFLICT (key) DO NOTHING
            `;
        }
    }

    _initialized = true;
}

export function OPTIONS() {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request) {
    try {
        const sql = getSql();
        await ensureInitialized(sql);

        const reqUrl = new URL(request.url);
        const since = Number(reqUrl.searchParams.get('since') || 0);

        const metaRows = await sql`SELECT version, updated_at FROM chikdol_meta WHERE id = 1`;
        const version = metaRows.length ? Number(metaRows[0].version) : 1;
        const updatedAt = metaRows.length ? metaRows[0].updated_at : new Date().toISOString();

        if (since && since === version) {
            return Response.json(
                { version, updatedAt, realtime: 'poll', unchanged: true },
                { status: 200, headers: CORS_HEADERS }
            );
        }

        const rows = await sql`SELECT key, data FROM chikdol_store`;
        const data = {};
        rows.forEach(function (row) {
            if (ALLOWED_KEYS.indexOf(row.key) !== -1) {
                data[row.key] = row.data;
            }
        });

        if (Array.isArray(data.schedule)) {
            data.schedule.forEach(function (item) {
                if (item && typeof item === 'object') item.type = 'Event';
            });
        }

        return Response.json(
            { version, updatedAt, realtime: 'poll', data },
            { status: 200, headers: CORS_HEADERS }
        );
    } catch (error) {
        console.error('GET /api/state failed:', error);
        const status = error && error.message && error.message.includes('DATABASE_URL') ? 503 : 500;
        return Response.json(
            { error: error.message || 'Server error' },
            { status, headers: CORS_HEADERS }
        );
    }
}

export async function PUT(request) {
    try {
        const sql = getSql();
        await ensureInitialized(sql);

        const body = await request.json().catch(function () { return null; });
        const updates = body && typeof body === 'object' ? (body.data || body) : null;

        if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
            return Response.json(
                { error: 'Invalid data object' },
                { status: 400, headers: CORS_HEADERS }
            );
        }

        const updatedKeys = [];
        for (const key of Object.keys(updates)) {
            if (ALLOWED_KEYS.indexOf(key) === -1) continue;
            if (!Array.isArray(updates[key])) {
                return Response.json(
                    { error: 'Field "' + key + '" must be an array' },
                    { status: 400, headers: CORS_HEADERS }
                );
            }
            const value = updates[key];
            if (key === 'schedule') {
                value.forEach(function (item) {
                    if (item && typeof item === 'object') item.type = 'Event';
                });
            }

            await sql`
                INSERT INTO chikdol_store (key, data, updated_at)
                VALUES (${key}, ${JSON.stringify(value)}::jsonb, NOW())
                ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
            `;
            updatedKeys.push(key);
        }

        if (!updatedKeys.length) {
            return Response.json(
                { error: 'No valid keys provided' },
                { status: 400, headers: CORS_HEADERS }
            );
        }

        const metaRows = await sql`
            UPDATE chikdol_meta
            SET version = version + 1, updated_at = NOW()
            WHERE id = 1
            RETURNING version, updated_at
        `;

        const version = metaRows.length ? Number(metaRows[0].version) : 1;
        const updatedAt = metaRows.length ? metaRows[0].updated_at : new Date().toISOString();

        return Response.json(
            { ok: true, version, updatedAt, keys: updatedKeys },
            { status: 200, headers: CORS_HEADERS }
        );
    } catch (error) {
        console.error('PUT /api/state failed:', error);
        const status = error && error.message && error.message.includes('DATABASE_URL') ? 503 : 500;
        return Response.json(
            { error: error.message || 'Server error' },
            { status, headers: CORS_HEADERS }
        );
    }
}
