/* =====================================================
   DATA — Constants, Groups, Members, News, Schedule, Hero Slides
   ===================================================== */

const ADMIN_CODE = '160504';

const STORAGE = {
    lang: 'chikdol2_lang',
    slides: 'chikdol2_slides',
    feedback: 'chikdol2_feedback',
    groups: 'chikdol2_groups',
    members: 'chikdol2_members',
    news: 'chikdol2_news',
    schedule: 'chikdol2_schedule',
    mvs: 'chikdol2_mvs',
    music: 'chikdol2_music',
    gallery: 'chikdol2_gallery',
    lastGroup: 'chikdol2_last_group',
    lastArticle: 'chikdol2_last_article',
    needsLogin: 'chikdol2_needs_login'
};

const SESSION_ROLE = 'chikdol2_role';

const ASSET = (id, w) => 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + (w || 1200) + '&q=80';
const FALLBACK = (label, w, h) => 'https://placehold.co/' + (w || 800) + 'x' + (h || 1000) + '/121218/ffffff?text=' + encodeURIComponent(label || 'ChikDol').replace(/'/g, '%27');

/* ---------- GROUPS ---------- */
const DEFAULT_GROUPS = [
    {
        id: 'grp_1',
        name: 'Gochikara',
        accent: '#ff2d46',
        debut: '2022-05-14',
        cover: ASSET('photo-1470229722913-7c0e2dbbafd3', 1600),
        hero: ASSET('photo-1492684223066-81342ee5ff30', 1800),
        tagline: {
            id: 'Pionir Chika Idol dengan energi panggung yang tak pernah padam.',
            en: 'A Chika Idol pioneer with stage energy that never burns out.'
        },
        bio: {
            id: 'Gochikara berdiri sejak 2022 dan menjadi salah satu grup pionir Chika Idol di Indonesia. Dengan formasi tiga member dan konsep J-Pop yang ceria, mereka dikenal lewat penampilan energik serta interaksi hangat bersama penggemar di setiap panggung.',
            en: 'Founded in 2022, Gochikara is one of the pioneering Chika Idol groups in Indonesia. With a three-member line-up and a cheerful J-Pop concept, they are known for energetic performances and warm interactions with fans on every stage.'
        },
        socials: { x: 'https://x.com', instagram: 'https://instagram.com', tiktok: 'https://tiktok.com', youtube: 'https://youtube.com' }
    },
    {
        id: 'grp_2',
        name: 'Mirai Hikari',
        accent: '#f59e0b',
        debut: '2023-01-20',
        cover: ASSET('photo-1493225457124-a3eb161ffa5f', 1600),
        hero: ASSET('photo-1459749411175-04bf5292ceea', 1800),
        tagline: {
            id: 'Synth-pop masa depan yang membawa harapan lewat cahaya.',
            en: 'Futuristic synth-pop that carries hope through light.'
        },
        bio: {
            id: 'Mirai Hikari lahir pada 2023 dengan konsep futuristic synth-pop. Nama mereka berarti "cahaya masa depan", tercermin dari aransemen elektronik yang berkilau dan koreografi yang presisi. Mirai Hikari aktif membawakan lagu orisinal serta reinterpretasi lagu J-Pop klasik.',
            en: 'Mirai Hikari was formed in 2023 with a futuristic synth-pop concept. Their name means "light of the future", reflected in shimmering electronic arrangements and precise choreography. Mirai Hikari performs original songs as well as reimagined J-Pop classics.'
        },
        socials: { x: 'https://x.com', instagram: 'https://instagram.com', tiktok: 'https://tiktok.com', youtube: 'https://youtube.com' }
    },
    {
        id: 'grp_3',
        name: 'Lumina Rose',
        accent: '#f472b6',
        debut: '2024-03-09',
        cover: ASSET('photo-1506157786151-b8491531f063', 1600),
        hero: ASSET('photo-1533174072545-7a4b6ad7a6c3', 1800),
        tagline: {
            id: 'Elegan, hangat, dan bercahaya seperti kelopak mawar.',
            en: 'Elegant, warm, and glowing like rose petals.'
        },
        bio: {
            id: 'Lumina Rose mengusung konsep elegan dengan nuansa rosé yang hangat. Sejak debut pada 2024, grup ini dikenal lewat vokal yang lembut, penampilan teatrikal, dan kedekatan dengan penggemar lewat fan meeting intim di berbagai kota.',
            en: 'Lumina Rose carries an elegant concept with warm rosé tones. Since debuting in 2024, the group has been known for soft vocals, theatrical performances, and a close bond with fans through intimate fan meetings across cities.'
        },
        socials: { x: 'https://x.com', instagram: 'https://instagram.com', tiktok: 'https://tiktok.com', youtube: 'https://youtube.com' }
    },
    {
        id: 'grp_4',
        name: 'Hoshizora',
        accent: '#60a5fa',
        debut: '2025-08-17',
        cover: ASSET('photo-1524368535928-5b5e00ddc76b', 1600),
        hero: ASSET('photo-1516450360452-9312f5e86fc7', 1800),
        tagline: {
            id: 'Malam, bintang, dan mimpi yang tumbuh di atas panggung.',
            en: 'Night skies, stars, and dreams that grow on stage.'
        },
        bio: {
            id: 'Hoshizora adalah grup termuda di Chika Idol Hub. Debut pada 2025, mereka membawa konsep malam dan bintang dengan warna suara yang lembut namun bertenaga. Hoshizora rutin menggelar live intim bertema planetarium.',
            en: 'Hoshizora is the youngest group at Chika Idol Hub. Debuting in 2025, they bring a night-sky concept with a soft yet powerful vocal colour. Hoshizora regularly holds intimate planetarium-themed lives.'
        },
        socials: { x: 'https://x.com', instagram: 'https://instagram.com', tiktok: 'https://tiktok.com', youtube: 'https://youtube.com' }
    }
];

/* ---------- MEMBERS ---------- */
const DEFAULT_MEMBERS = [
    {
        id: 'mem_1', groupId: 'grp_1', stageName: 'Aiko', realName: 'Aiko Rahmawati',
        age: 19, height: '158 cm', birthday: '05-12', zodiac: 'Taurus',
        hobby: { id: 'Menari, cosplay, dan ramen', en: 'Dancing, cosplay, and ramen' },
        jiko: {
            id: 'Halo semuanya! Aku Aiko, bintang kecil yang siap menyinari harimu. Kira-kira~',
            en: 'Hi everyone! I am Aiko, a little star ready to brighten your day. Kira-kira~'
        },
        image: ASSET('photo-1534528741775-53994a69daeb', 700)
    },
    {
        id: 'mem_2', groupId: 'grp_1', stageName: 'Chika', realName: 'Chika Anindya',
        age: 20, height: '162 cm', birthday: '08-10', zodiac: 'Leo',
        hobby: { id: 'Bernyanyi, main game, dan fotografi', en: 'Singing, gaming, and photography' },
        jiko: {
            id: 'Chika datang membawa senyum! Yuk, bernyanyi dan tertawa bersama hari ini.',
            en: 'Chika is here with a smile! Let us sing and laugh together today.'
        },
        image: ASSET('photo-1517841905240-472988babdf9', 700)
    },
    {
        id: 'mem_3', groupId: 'grp_1', stageName: 'Rina', realName: 'Rina Kusuma',
        age: 18, height: '155 cm', birthday: '01-21', zodiac: 'Gemini',
        hobby: { id: 'Membaca manga dan baking', en: 'Reading manga and baking' },
        jiko: {
            id: 'Rina hadir! Siap menemani hari-harimu dengan cerita dan lagu yang hangat.',
            en: 'Rina is here! Ready to accompany your days with warm stories and songs.'
        },
        image: ASSET('photo-1524504388940-b1c1722653e1', 700)
    },
    {
        id: 'mem_4', groupId: 'grp_2', stageName: 'Mei', realName: 'Mei Larasati',
        age: 19, height: '160 cm', birthday: '03-03', zodiac: 'Pisces',
        hobby: { id: 'Menulis lirik dan bermain piano', en: 'Writing lyrics and playing piano' },
        jiko: {
            id: 'Mei menyapa! Mari melangkah bersama menuju masa depan yang lebih terang.',
            en: 'Mei says hello! Let us walk together toward a brighter future.'
        },
        image: ASSET('photo-1529626455594-4ff0802cfb7e', 700)
    },
    {
        id: 'mem_5', groupId: 'grp_2', stageName: 'Sora', realName: 'Sora Maharani',
        age: 21, height: '165 cm', birthday: '07-17', zodiac: 'Cancer',
        hobby: { id: 'Fotografi dan jalan-jalan', en: 'Photography and travelling' },
        jiko: {
            id: 'Sora di sini! Aku akan menangkap setiap momen indah kita hari ini.',
            en: 'Sora is here! I will capture every beautiful moment we share today.'
        },
        image: ASSET('photo-1494790108377-be9c29b29330', 700)
    },
    {
        id: 'mem_6', groupId: 'grp_2', stageName: 'Nana', realName: 'Nana Puspita',
        age: 18, height: '157 cm', birthday: '09-09', zodiac: 'Virgo',
        hobby: { id: 'Make-up dan menari', en: 'Make-up and dancing' },
        jiko: {
            id: 'Nana siap bersinar! Bersama-sama kita buat panggung ini jadi lebih berwarna.',
            en: 'Nana is ready to shine! Together we will make this stage more colourful.'
        },
        image: ASSET('photo-1519699047748-de8e457a634e', 700)
    },
    {
        id: 'mem_7', groupId: 'grp_3', stageName: 'Kirana', realName: 'Kirana Dewi',
        age: 20, height: '163 cm', birthday: '02-14', zodiac: 'Aquarius',
        hobby: { id: 'Memasak dan menonton film', en: 'Cooking and watching films' },
        jiko: {
            id: 'Kirana datang membawa kehangatan. Mari kita rayakan hari ini bersama!',
            en: 'Kirana brings the warmth. Let us celebrate today together!'
        },
        image: ASSET('photo-1544005313-94ddf0286df2', 700)
    },
    {
        id: 'mem_8', groupId: 'grp_3', stageName: 'Ayu', realName: 'Ayu Safitri',
        age: 19, height: '159 cm', birthday: '04-30', zodiac: 'Taurus',
        hobby: { id: 'Menyanyi dan yoga', en: 'Singing and yoga' },
        jiko: {
            id: 'Ayu di sini! Suaraku akan menjadi pelukan hangat untuk harimu.',
            en: 'Ayu is here! My voice will be a warm hug for your day.'
        },
        image: ASSET('photo-1488426862026-3ee34a7d66df', 700)
    },
    {
        id: 'mem_9', groupId: 'grp_3', stageName: 'Hana', realName: 'Hana Maulida',
        age: 22, height: '167 cm', birthday: '06-06', zodiac: 'Gemini',
        hobby: { id: 'Desain grafis dan kafe hopping', en: 'Graphic design and cafe hopping' },
        jiko: {
            id: 'Hana hadir! Mari tumbuh dan mekar bersama seperti bunga di musim semi.',
            en: 'Hana is here! Let us grow and bloom together like spring flowers.'
        },
        image: ASSET('photo-1531746020798-e6953c6e8e04', 700)
    },
    {
        id: 'mem_10', groupId: 'grp_4', stageName: 'Rei', realName: 'Rei Anjani',
        age: 18, height: '156 cm', birthday: '11-25', zodiac: 'Sagittarius',
        hobby: { id: 'Gitar dan menulis', en: 'Guitar and writing' },
        jiko: {
            id: 'Rei siap menemani malam harimu. Mari bercerita di bawah bintang!',
            en: 'Rei is ready to accompany your night. Let us tell stories under the stars!'
        },
        image: ASSET('photo-1524250502761-1ac6f2e30d43', 700)
    },
    {
        id: 'mem_11', groupId: 'grp_4', stageName: 'Mika', realName: 'Mika Salsabila',
        age: 20, height: '161 cm', birthday: '02-08', zodiac: 'Aquarius',
        hobby: { id: 'Ilustrasi dan anime', en: 'Illustration and anime' },
        jiko: {
            id: 'Mika muncul! Aku akan menggambar kenangan indah kita malam ini.',
            en: 'Mika appears! I will draw our beautiful memories tonight.'
        },
        image: ASSET('photo-1542206395-9feb3edaa68d', 700)
    },
    {
        id: 'mem_12', groupId: 'grp_4', stageName: 'Tari', realName: 'Tari Wulandari',
        age: 19, height: '158 cm', birthday: '03-19', zodiac: 'Pisces',
        hobby: { id: 'Menari dan fotografi', en: 'Dancing and photography' },
        jiko: {
            id: 'Tari di sini! Yuk menari bersama sampai bintang terakhir bersinar.',
            en: 'Tari is here! Let us dance together until the last star shines.'
        },
        image: ASSET('photo-1517365830460-955ce3ccd263', 700)
    }
];

/* ---------- NEWS ---------- */
const NEWS = [
    {
        id: 'news_1', category: 'Theater', date: '2026-10-29', groupId: 'grp_1',
        title: {
            id: "Gochikara Umumkan Special Stage 'Homecoming: Where It All Began'",
            en: "Gochikara Announces Special Stage 'Homecoming: Where It All Began'"
        },
        body: {
            id: [
                'Terima kasih atas dukungannya untuk Gochikara.',
                'Setelah melewati berbagai perjalanan dan menciptakan begitu banyak kenangan bersama, kini saatnya kembali berkumpul bersama generasi pionir Gochikara dalam pertunjukan spesial bertajuk "Homecoming: Where It All Began" di Chika Hall. Sebuah kesempatan spesial untuk kembali menikmati momen bersama formasi awal Gochikara.',
                'Berikut adalah detail pertunjukannya:'
            ],
            en: [
                'Thank you for your endless support for Gochikara.',
                'After a long journey and countless memories together, it is time to reunite with the pioneering generation of Gochikara in a special show titled "Homecoming: Where It All Began" at Chika Hall. A special chance to relive the moments with the original Gochikara line-up.',
                'Here are the details of the performance:'
            ]
        },
        details: {
            id: [
                'Hari, Tanggal : Minggu, 8 November 2026',
                'Waktu : 16.00 WIB',
                'Harga Tiket Masuk : Rp250.000, via chikadol.id',
                'Harga Tiket Streaming : 30 Gold, via aplikasi Chika Live'
            ],
            en: [
                'Day, Date : Sunday, 8 November 2026',
                'Time : 16.00 WIB',
                'Entry Ticket : IDR 250,000 via chikadol.id',
                'Streaming Ticket : 30 Gold via the Chika Live app'
            ]
        },
        closing: {
            id: [
                'Pembelian tiket pertunjukan ini akan dibuka mulai tanggal 30 Oktober 2026 dengan sistem undi, dan hanya terbuka bagi pemilik akun Official Fan Club (OFC) Gochikara. Pastikan keanggotaan OFC kalian masih aktif.',
                'Mari bersama-sama menikmati momen spesial ini dan menciptakan kenangan indah bersama generasi pionir Gochikara! Kami tunggu kehadiran kalian!',
                'Mohon dukungannya selalu untuk Gochikara.'
            ],
            en: [
                'Ticket sales open on 30 October 2026 through a lottery system, available only to Official Fan Club (OFC) Gochikara members. Please make sure your OFC membership is active.',
                'Let us enjoy this special moment together and create beautiful memories with the pioneering generation of Gochikara! We cannot wait to see you!',
                'Please keep supporting Gochikara.'
            ]
        }
    },
    {
        id: 'news_2', category: 'Event', date: '2026-10-28', groupId: 'grp_2',
        title: {
            id: "Mirai Hikari Buka Pendaftaran Meet & Greet 'Future Letter'",
            en: "Mirai Hikari Opens Registration for 'Future Letter' Meet & Greet"
        },
        body: {
            id: [
                'Mirai Hikari mengundang seluruh penggemar untuk hadir dalam meet & greet bertema "Future Letter" di Studio 48, Bandung.',
                'Acara ini akan diisi dengan sesi tanya jawab, penampilan akustik dua lagu, serta sesi menulis surat untuk diri sendiri yang akan dibuka kembali pada anniversary Mirai Hikari tahun depan. Kuota peserta terbatas agar suasana tetap intim.'
            ],
            en: [
                'Mirai Hikari invites all fans to join the "Future Letter" meet & greet at Studio 48, Bandung.',
                'The event features a Q&A session, an acoustic performance of two songs, and a letter-writing session for your future self, to be reopened at Mirai Hikari\'s anniversary next year. Seats are limited to keep the atmosphere intimate.'
            ]
        },
        details: {
            id: [
                'Hari, Tanggal : Sabtu, 14 November 2026',
                'Waktu : 13.00 - 15.00 WIB',
                'Lokasi : Studio 48, Bandung',
                'Kuota : 120 peserta'
            ],
            en: [
                'Day, Date : Saturday, 14 November 2026',
                'Time : 13.00 - 15.00 WIB',
                'Venue : Studio 48, Bandung',
                'Quota : 120 attendees'
            ]
        },
        closing: {
            id: [
                'Pendaftaran dibuka mulai 1 November 2026 pukul 20.00 WIB melalui chikadol.id. Satu akun hanya dapat mendaftarkan satu peserta.',
                'Sampai bertemu di Future Letter!'
            ],
            en: [
                'Registration opens on 1 November 2026 at 20.00 WIB via chikadol.id. One account may register one attendee only.',
                'See you at Future Letter!'
            ]
        }
    },
    {
        id: 'news_3', category: 'Release', date: '2026-10-26', groupId: 'grp_3',
        title: {
            id: "Lumina Rose Rilis Single Perdana 'Cahaya Terakhir'",
            en: "Lumina Rose Releases Debut Single 'Cahaya Terakhir'"
        },
        body: {
            id: [
                'Lumina Rose akhirnya merilis single perdana berjudul "Cahaya Terakhir". Lagu ini bercerita tentang keberanian melepas sesuatu yang pernah sangat dicintai, dibalut aransemen pop orkestral yang hangat.',
                'Single ini ditulis bersama produser muda Nara Adhitama dan direkam secara live di salah satu studio di Surabaya. Versi akustik akan tersedia khusus bagi pendengar yang menyimpan lagu ini di playlist mereka.'
            ],
            en: [
                'Lumina Rose has finally released their debut single, "Cahaya Terakhir". The song tells the story of the courage to let go of something once deeply loved, wrapped in warm orchestral pop arrangements.',
                'The single was written with young producer Nara Adhitama and recorded live at a studio in Surabaya. An acoustic version will be available exclusively for listeners who save the song to their playlist.'
            ]
        },
        details: {
            id: [
                'Tanggal rilis : 26 Oktober 2026',
                'Platform : Spotify, Apple Music, YouTube Music',
                'Penulis : Lumina Rose & Nara Adhitama',
                'Durasi : 3 menit 48 detik'
            ],
            en: [
                'Release date : 26 October 2026',
                'Platforms : Spotify, Apple Music, YouTube Music',
                'Writers : Lumina Rose & Nara Adhitama',
                'Duration : 3 minutes 48 seconds'
            ]
        },
        closing: {
            id: [
                'Terima kasih untuk semua yang telah menunggu. Semoga "Cahaya Terakhir" bisa menjadi cahaya kecil di hari-hari kalian.',
                'Jangan lupa gunakan tagar #CahayaTerakhir saat membagikan lagu ini.'
            ],
            en: [
                'Thank you to everyone who waited. We hope "Cahaya Terakhir" can be a small light in your days.',
                'Do not forget to use #CahayaTerakhir when sharing the song.'
            ]
        }
    },
    {
        id: 'news_4', category: 'Birthday', date: '2026-10-13', groupId: 'grp_4',
        title: {
            id: 'Hoshizora Rayakan Ulang Tahun Pertama dengan Live Intim',
            en: 'Hoshizora Celebrates First Anniversary with an Intimate Live'
        },
        body: {
            id: [
                'Tepat satu tahun sejak debut, Hoshizora menggelar live intim bertema "One More Star" di Bintang Theater, Yogyakarta.',
                'Acara ini akan menampilkan seluruh lagu dari mini album pertama mereka, ditambah satu lagu baru yang belum pernah dibawakan di panggung. Tiket dibagi menjadi dua sesi agar lebih banyak penggemar bisa hadir.'
            ],
            en: [
                'Exactly one year after their debut, Hoshizora is holding an intimate live titled "One More Star" at Bintang Theater, Yogyakarta.',
                'The show will feature every song from their first mini album plus one brand-new song never performed on stage. Tickets are split into two sessions so more fans can attend.'
            ]
        },
        details: {
            id: [
                'Hari, Tanggal : Sabtu, 7 November 2026',
                'Sesi 1 : 14.00 WIB',
                'Sesi 2 : 19.00 WIB',
                'Lokasi : Bintang Theater, Yogyakarta'
            ],
            en: [
                'Day, Date : Saturday, 7 November 2026',
                'Session 1 : 14.00 WIB',
                'Session 2 : 19.00 WIB',
                'Venue : Bintang Theater, Yogyakarta'
            ]
        },
        closing: {
            id: [
                'Tiket dapat dibeli mulai 20 Oktober 2026 melalui chikadol.id. Setiap tiket termasuk satu kartu ucapan eksklusif dari member.',
                'Terima kasih sudah menjadi bintang bagi Hoshizora selama satu tahun ini.'
            ],
            en: [
                'Tickets go on sale on 20 October 2026 via chikadol.id. Every ticket includes an exclusive greeting card from the members.',
                'Thank you for being the stars for Hoshizora during this first year.'
            ]
        }
    },
    {
        id: 'news_5', category: 'Announcement', date: '2026-10-05', groupId: null,
        title: {
            id: 'Chika Idol Hub Kini Menampilkan Semua Grup',
            en: 'Chika Idol Hub Now Features Every Group'
        },
        body: {
            id: [
                'Mulai hari ini, ChikDol tidak lagi hanya membahas satu grup. Semua grup Chika Idol yang terdaftar kini hadir dalam satu hub: berita, jadwal panggung, dan profil member lengkap.',
                'Kamu bisa menjelajah lewat menu News, Schedule, dan Member. Setiap halaman grup juga bisa dibuka langsung dari slide di beranda.',
                'Ada masukan atau ide fitur? Gunakan menu Kritik & Saran. Setiap pesan akan masuk ke dashboard admin dan dibaca oleh tim ChikDol.'
            ],
            en: [
                'Starting today, ChikDol is no longer about a single group. Every registered Chika Idol group now lives in one hub: news, stage schedules, and full member profiles.',
                'Explore through the News, Schedule, and Member menus. Every group page can also be opened directly from the home slides.',
                'Have feedback or a feature idea? Use the Kritik & Saran menu. Every message goes straight to the admin dashboard and is read by the ChikDol team.'
            ]
        },
        details: null,
        closing: {
            id: ['Selamat menjelajah, dan sampai jumpa di panggung!'],
            en: ['Enjoy exploring, and see you on stage!']
        }
    }
];

/* ---------- SCHEDULE ---------- */
const SCHEDULE = [
    {
        id: 'evt_0a', date: '2026-10-10', start: '18:00', end: '20:00', type: 'Event', groupId: 'grp_3',
        title: { id: 'Lumina Rose: Petals & Letters', en: 'Lumina Rose: Petals & Letters' },
        venue: 'The Grand Ballroom, Surabaya', status: 'soldout',
        members: ['mem_7', 'mem_8', 'mem_9']
    },
    {
        id: 'evt_0b', date: '2026-10-18', start: '17:00', end: '19:00', type: 'Event', groupId: 'grp_2',
        title: { id: 'Mirai Hikari: Neon Horizon Showcase', en: 'Mirai Hikari: Neon Horizon Showcase' },
        venue: 'Studio 48, Bandung', status: 'soldout',
        members: ['mem_4', 'mem_5', 'mem_6']
    },
    {
        id: 'evt_0c', date: '2026-10-24', start: '14:00', end: '16:00', type: 'Event', groupId: 'grp_4',
        title: { id: 'Hoshizora Stargazing Meet', en: 'Hoshizora Stargazing Meet' },
        venue: 'Bintang Theater, Yogyakarta', status: 'soon',
        members: ['mem_10', 'mem_11', 'mem_12']
    },
    {
        id: 'evt_1', date: '2026-10-31', start: '19:00', end: '21:00', type: 'Event', groupId: 'grp_1',
        title: { id: 'Gochikara Halloween Live: Midnight Spark', en: 'Gochikara Halloween Live: Midnight Spark' },
        venue: 'Chika Hall, Jakarta', status: 'soldout',
        members: ['mem_1', 'mem_2', 'mem_3']
    },
    {
        id: 'evt_2', date: '2026-11-02', start: '16:00', end: '18:00', type: 'Event', groupId: 'grp_2',
        title: { id: 'Mirai Hikari: Future Letter Showcase', en: 'Mirai Hikari: Future Letter Showcase' },
        venue: 'Studio 48, Bandung', status: 'soldout',
        members: ['mem_4', 'mem_5', 'mem_6']
    },
    {
        id: 'evt_3', date: '2026-11-08', start: '15:00', end: '17:00', type: 'Event', groupId: 'grp_3',
        title: { id: 'Lumina Rose Fan Meeting: Rose Afternoon', en: 'Lumina Rose Fan Meeting: Rose Afternoon' },
        venue: 'The Grand Ballroom, Surabaya', status: 'soon',
        members: ['mem_7', 'mem_8', 'mem_9']
    },
    {
        id: 'evt_4', date: '2026-11-15', start: '19:30', end: '21:30', type: 'Event', groupId: 'grp_4',
        title: { id: 'Hoshizora 1st Anniversary Live', en: 'Hoshizora 1st Anniversary Live' },
        venue: 'Bintang Theater, Yogyakarta', status: 'soldout',
        members: ['mem_10', 'mem_11', 'mem_12']
    },
    {
        id: 'evt_5', date: '2026-11-22', start: '14:00', end: '16:00', type: 'Event', groupId: 'grp_1',
        title: { id: 'Gochikara Handshake Session', en: 'Gochikara Handshake Session' },
        venue: 'Chika Hall, Jakarta', status: 'soon',
        members: ['mem_1', 'mem_2', 'mem_3']
    },
    {
        id: 'evt_6', date: '2026-12-05', start: '18:00', end: '20:00', type: 'Event', groupId: null,
        title: { id: 'Chika Idol Fest 2026: All Groups', en: 'Chika Idol Fest 2026: All Groups' },
        venue: 'Istora Senayan, Jakarta', status: 'soldout',
        members: null
    },
    {
        id: 'evt_7', date: '2026-12-12', start: '13:00', end: '15:00', type: 'Event', groupId: 'grp_2',
        title: { id: 'Mirai Hikari Winter Workshop', en: 'Mirai Hikari Winter Workshop' },
        venue: 'Studio 48, Bandung', status: 'soon',
        members: ['mem_4', 'mem_5', 'mem_6']
    }
];

/* ---------- DEFAULT HERO SLIDES ---------- */
const DEFAULT_SLIDES = DEFAULT_GROUPS.map(function (group, index) {
    return {
        id: 'sld_' + (index + 1),
        groupId: group.id,
        image: group.hero,
        tagline: { id: group.tagline.id, en: group.tagline.en }
    };
});

/* ---------- DEFAULT MVs ---------- */
const DEFAULT_MVS = [
    {
        id: 'mv_1',
        groupId: 'grp_1',
        title: 'Kira-Kira Stage! (Official MV)',
        date: '2026-09-12',
        duration: '04:05',
        videoUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
        thumbnail: ASSET('photo-1470229722913-7c0e2dbbafd3', 1200),
        desc: {
            id: 'Video musik penuh semangat dari Gochikara yang direkam bersama ratusan penggemar di Chika Hall, Jakarta.',
            en: 'An energetic music video from Gochikara filmed together with hundreds of fans at Chika Hall, Jakarta.'
        }
    },
    {
        id: 'mv_2',
        groupId: 'grp_2',
        title: 'Neon Horizon (Official MV)',
        date: '2026-10-04',
        duration: '03:52',
        videoUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
        thumbnail: ASSET('photo-1459749411175-04bf5292ceea', 1200),
        desc: {
            id: 'Visual futuristik bertema cyberpunk dan cahaya neon yang menampilkan koreografi presisi dari Mirai Hikari.',
            en: 'Futuristic cyberpunk and neon-lit visuals showcasing precise choreography from Mirai Hikari.'
        }
    },
    {
        id: 'mv_3',
        groupId: 'grp_3',
        title: 'Cahaya Terakhir (Official MV)',
        date: '2026-10-26',
        duration: '03:48',
        videoUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
        thumbnail: ASSET('photo-1506157786151-b8491531f063', 1200),
        desc: {
            id: 'Video musik single perdana Lumina Rose dengan nuansa sinematik dan orkestra hangat yang menyentuh hati.',
            en: 'The debut single music video from Lumina Rose with cinematic visuals and warm, heartfelt orchestration.'
        }
    },
    {
        id: 'mv_4',
        groupId: 'grp_4',
        title: 'One More Star (Special Live MV)',
        date: '2026-10-15',
        duration: '04:18',
        videoUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
        thumbnail: ASSET('photo-1516450360452-9312f5e86fc7', 1200),
        desc: {
            id: 'Rekaman panggung spesial ulang tahun pertama Hoshizora di bawah proyeksi langit berbintang.',
            en: 'Special first-anniversary stage video from Hoshizora under a starry sky projection.'
        }
    }
];

/* ---------- DEFAULT MUSIC ---------- */
const DEFAULT_MUSIC = [
    {
        id: 'msc_1',
        groupId: 'grp_1',
        title: 'Kira-Kira Stage!',
        album: '1st Single — Kira-Kira Stage!',
        date: '2026-09-12',
        duration: '04:05',
        cover: ASSET('photo-1470229722913-7c0e2dbbafd3', 600),
        audioUrl: '',
        lyrics: {
            id: 'Lampu panggung mulai menyala\nDetak jantungku berpacu bersama teriakanmu\nAyo angkat lightstick-mu tinggi ke udara\nKita nyanyikan lagu ini sampai suara habis!',
            en: 'Stage lights begin to glow\nMy heartbeat races along with your cheers\nRaise your lightstick high into the air\nLet us sing this song until our voices run out!'
        }
    },
    {
        id: 'msc_2',
        groupId: 'grp_1',
        title: 'Homecoming: Where It All Began',
        album: 'Special Digital Single',
        date: '2026-10-29',
        duration: '04:22',
        cover: ASSET('photo-1492684223066-81342ee5ff30', 600),
        audioUrl: '',
        lyrics: {
            id: 'Di tempat kita pertama kali bertemu\nSetiap langkah kecil berubah menjadi kenangan besar\nTerima kasih telah selalu ada di barisan depan.',
            en: 'At the place where we first met\nEvery small step turned into a grand memory\nThank you for always standing in the front row.'
        }
    },
    {
        id: 'msc_3',
        groupId: 'grp_2',
        title: 'Neon Horizon',
        album: 'Mini Album — Future Letter',
        date: '2026-10-04',
        duration: '03:52',
        cover: ASSET('photo-1493225457124-a3eb161ffa5f', 600),
        audioUrl: '',
        lyrics: {
            id: 'Menembus batas malam dengan cahaya synth\nMasa depan yang kita tulis bersama takkan pudar\nDi ufuk neon, harapan baru dimulai.',
            en: 'Breaking through the night with synth light\nThe future we write together will never fade\nOn the neon horizon, a new hope begins.'
        }
    },
    {
        id: 'msc_4',
        groupId: 'grp_2',
        title: 'Future Letter (Acoustic Ver.)',
        album: 'Mini Album — Future Letter',
        date: '2026-10-28',
        duration: '03:34',
        cover: ASSET('photo-1459749411175-04bf5292ceea', 600),
        audioUrl: '',
        lyrics: {
            id: 'Sepucuk surat untuk diriku satu tahun lagi\nSemoga senyum hari ini masih tetap hangat.',
            en: 'A letter to myself one year from now\nMay today\'s smile remain just as warm.'
        }
    },
    {
        id: 'msc_5',
        groupId: 'grp_3',
        title: 'Cahaya Terakhir',
        album: 'Debut Single — Cahaya Terakhir',
        date: '2026-10-26',
        duration: '03:48',
        cover: ASSET('photo-1506157786151-b8491531f063', 600),
        audioUrl: '',
        lyrics: {
            id: 'Ketika kelopak mawar perlahan gugur\nAda keberanian lembut untuk melepaskan\nNamun cahaya terakhir ini akan selalu menjagamu.',
            en: 'When the rose petals slowly fall\nThere is a gentle courage in letting go\nYet this final light will always watch over you.'
        }
    },
    {
        id: 'msc_6',
        groupId: 'grp_4',
        title: 'One More Star',
        album: '1st Mini Album — Starlight',
        date: '2026-10-13',
        duration: '04:18',
        cover: ASSET('photo-1524368535928-5b5e00ddc76b', 600),
        audioUrl: '',
        lyrics: {
            id: 'Satu bintang lagi terbit di langit malam\nMenemani langkah kita di atas panggung impian\nBersinarlah lebih terang dari kemarin.',
            en: 'One more star rises in the night sky\nAccompanying our steps upon the stage of dreams\nShine even brighter than yesterday.'
        }
    }
];

/* ---------- DEFAULT GALLERY ---------- */
const DEFAULT_GALLERY = [
    {
        id: 'gal_1',
        memberId: 'mem_1',
        groupId: 'grp_1',
        date: '2026-10-29',
        image: ASSET('photo-1534528741775-53994a69daeb', 900),
        caption: {
            id: 'Aiko usai latihan panggung Homecoming di Chika Hall.',
            en: 'Aiko after stage rehearsal for Homecoming at Chika Hall.'
        }
    },
    {
        id: 'gal_2',
        memberId: 'mem_2',
        groupId: 'grp_1',
        date: '2026-10-27',
        image: ASSET('photo-1517841905240-472988babdf9', 900),
        caption: {
            id: 'Chika di balik layar pemotretan kostum baru Gochikara.',
            en: 'Chika behind the scenes at Gochikara\'s new costume photoshoot.'
        }
    },
    {
        id: 'gal_3',
        memberId: 'mem_4',
        groupId: 'grp_2',
        date: '2026-10-25',
        image: ASSET('photo-1529626455594-4ff0802cfb7e', 900),
        caption: {
            id: 'Mei menulis lirik lagu baru di studio Bandung.',
            en: 'Mei writing new song lyrics at the Bandung studio.'
        }
    },
    {
        id: 'gal_4',
        memberId: 'mem_5',
        groupId: 'grp_2',
        date: '2026-10-22',
        image: ASSET('photo-1494790108377-be9c29b29330', 900),
        caption: {
            id: 'Sora menyapa penggemar sebelum sesi Meet & Greet Future Letter.',
            en: 'Sora greeting fans before the Future Letter Meet & Greet session.'
        }
    },
    {
        id: 'gal_5',
        memberId: 'mem_7',
        groupId: 'grp_3',
        date: '2026-10-26',
        image: ASSET('photo-1544005313-94ddf0286df2', 900),
        caption: {
            id: 'Kirana saat rekaman live single perdana Cahaya Terakhir.',
            en: 'Kirana during the live recording of debut single Cahaya Terakhir.'
        }
    },
    {
        id: 'gal_6',
        memberId: 'mem_9',
        groupId: 'grp_3',
        date: '2026-10-20',
        image: ASSET('photo-1531746020798-e6953c6e8e04', 900),
        caption: {
            id: 'Hana di fan meeting Rose Afternoon Surabaya.',
            en: 'Hana at the Rose Afternoon fan meeting in Surabaya.'
        }
    },
    {
        id: 'gal_7',
        memberId: 'mem_10',
        groupId: 'grp_4',
        date: '2026-10-15',
        image: ASSET('photo-1524250502761-1ac6f2e30d43', 900),
        caption: {
            id: 'Rei bersama gitar kesayangannya di sesi akustik malam berbintang.',
            en: 'Rei with her favourite guitar during the starry night acoustic session.'
        }
    },
    {
        id: 'gal_8',
        memberId: 'mem_12',
        groupId: 'grp_4',
        date: '2026-10-13',
        image: ASSET('photo-1517365830460-955ce3ccd263', 900),
        caption: {
            id: 'Tari merayakan anniversary pertama Hoshizora di Bintang Theater.',
            en: 'Tari celebrating Hoshizora\'s first anniversary at Bintang Theater.'
        }
    }
];
