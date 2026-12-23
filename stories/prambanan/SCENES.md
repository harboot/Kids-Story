# Prambanan — scene (v2, scene pendek)

Rencana v2 (disetujui 2026-12-18): delapan scene pendek, satu momen per scene, latar berbeda-beda, opening ±10–11 detik. Kedelapan scene itu sudah dikerjakan ulang (PR 243–250). Sejak 2026-12-23 ada sepuluh scene: scene 1 dan 10 baru, scene lama 1–8 menjadi 2–9.

## Scene 1 — Rara's Garden (`garden`, morning-scene.js, deer.js, gamelan.js)
- Latar: taman keraton pada pagi yang cerah (`createGarden` dengan tata letak sendiri, `MORNING_GARDEN`): lantai tari pasir, kolam teratai di kanan, gapura terbuka di belakang, gamelan di kiri, atap pendopo di luar tembok.
- Kamera: satu titik tetap dan berputar di tempat.
- Opening (`MORNING_STEPS`, 11,2 dtk): Rara memberi makan rusa dari tangannya (0,1–3) → menari sekali putar bersama dua dayang, gamelan berbunyi (4,2–7,9) → rombongan Bandung dengan payung emas dan panji mendekati gapura (6,4–10,4), Rara menoleh (8–10,7).
- Ketuk cerita: Rara (menari lagi, `DANCE_REPLAY`).
- Klik lain: dua dayang, rusa jantan, rusa betina, pemain gamelan, gamelan, rombongan, kolam teratai, kupu-kupu, merak.

## Scene 2 — The Prince's Proposal (`proposal`, proposal-scene.js)
- Latar: halaman keraton siang hari, pendopo di belakang Rara dengan karpet merah, deretan rumah kayu melingkar agak jauh, gong di sisi kanan. Tanpa lesung dan rumah lesung (itu milik scene desa).
- Kamera: satu titik tetap dan berputar di tempat (`rotateInPlace`).
- Opening (`PROPOSAL_STEPS`, 10,6 dtk): shot dua tokoh → Bandung membungkuk (0,9–2,7) → Bandung melamar sambil bicara, wajahnya tiga perempat (2,9–5,5) → kamera ke Rara: senyumnya hilang, ia menunduk, tangan ke pipi, dan sedikit berpaling (6–9,2).
- Ketuk cerita: Rara (setiap ketuk kedua) mengulang momen ragu dengan close-up `DOUBT_REPLAY`.
- Klik lain: Bandung, penjaga, dayang, empat warga, gamelan bambu, tikus nasi, ayam jago, gong.
- Wajah Rara dan Bandung memakai `animateFace` (berkedip, bicara, sedih).

## Scene 3 — A Thousand Temples (`condition`, condition-scene.js, garden.js)
- Latar: taman keraton saat senja keemasan. Kolam teratai berbingkai batu, gapura bentar bata merah dengan tembok taman di belakang, pohon kamboja, semak kupu-kupu, lentera, dan burung merak. Tanpa rumah desa.
- Kamera: satu titik tetap dan berputar di tempat.
- Opening (`CONDITION_STEPS`, 10,8 dtk): Rara berjalan di tepi kolam sambil berpikir (0–3) → jari terangkat, mendapat ide, tersenyum (3,2–4,7) → menoleh ke Bandung dan membuka kedua tangan lebar, "a thousand temples" (4,9–7,7, dua tokoh dalam satu shot) → Bandung mengangguk yakin (7,9–9,8, wajahnya).
- Ketuk cerita: Rara mengulang tangan terbuka (`THOUSAND_REPLAY`).
- Klik lain: Bandung, kolam (ikan koi melompat dan riak), semak kupu-kupu (terbang melebar), merak (ekor mengembang).

## Scene 4 — Calling the Spirits (`summon`, summon-scene.js)
- Latar: bukit batu di tepi hutan pada malam hari, bulan purnama terbit di atas pepohonan, kunang-kunang, dan seekor burung hantu di pohon kering. Belum ada candi.
- Kamera: satu titik tetap dan berputar di tempat.
- Opening (`SUMMON_STEPS`, 10,8 dtk): Bandung duduk bersila di batu datar dengan mata terpejam (wajahnya) → cahaya biru muncul dari tanah (3,4) → enam jin bangkit satu per satu (4,2–7,8) → jin memberi hormat kepada Bandung (8,2–9,9).
- Ketuk cerita: Bandung memanggil lagi, cahaya berdenyut, jin membungkuk (`CALL_REPLAY`).
- Klik lain: jin mengantuk (menguap dan meregang), burung hantu (menoleh), kunang-kunang (berkumpul), bulan (halo bersinar). Suara baru: summon, spiritRise, owl, fireflies, moonGlow.

## Scene 5 — The Midnight Builders (`builders`, midnight-scene.js, dipersingkat)
- Latar: lapangan pembangunan di bawah bulan purnama (set lama), kamera rendah dan tidak lagi mundur jauh.
- Opening (`MIDNIGHT_STEPS`, 10,6 dtk): jin sudah bekerja sejak awal → batu terbang dari tumpukan ke candi (0,6–7,5) → candi utama tumbuh (3,4–7,3, dilihat dari bawah) → dua candi samping dan deretan candi jauh muncul tipis di latar (6,1–10).
- Ketuk cerita: Bandung (batu terbang lagi, `STONES_REPLAY`).
- Klik lain: jin "oops" membalik batu, tumpukan batu menyusun diri.

## Scene 6 — Rara Is Worried (`worry`, worry-scene.js)
- Latar (keputusan pengguna): beranda rumah kayu di desa pada larut malam. Jendela rumah menyala, pelita di tiang beranda, kentongan, kucing, kelelawar di atas atap, dan di seberang sawah siluet candi yang bertambah satu per satu.
- Kamera: satu titik tetap dan berputar di tempat.
- Opening (`WORRY_STEPS`, 10,8 dtk): Rara keluar ke beranda (0,2–2,2) → dari balik bahunya, candi muncul satu demi satu di seberang sawah (2,4–5,4) → wajahnya: tangan ke pipi, cemas (5,6–8) → matanya berbinar, jari terangkat, mendapat ide (8,2–9,9).
- Ketuk cerita: Rara (cemas lalu mendapat ide lagi, `IDEA_REPLAY`).
- Klik lain: pelita (menyala besar), kucing (meregang), kentongan (berayun), kelelawar (terbang berputar).

## Scene 7 — The False Dawn (`false-dawn`, dawn-scene.js, dipindah ke desa)
- Latar: halaman lesung di desa sebelum subuh (rumah `riceYardHouse`, lesung, beberapa rumah lain), api jerami di tepi sawah timur. Tanpa candi dan tanpa jin (keduanya pindah ke scene 8).
- Kamera: satu titik tetap dan berputar di tempat.
- Opening (`DAWN_STEPS`, 10,8 dtk): dua perempuan desa menumbuk padi, wajah mereka menghadap kamera (0,5–4,4) → Rara menunjuk ke sawah, api jerami menyala dan langit menjadi jingga (3,6–7,4) → ayam jago melompat ke atas keranjang dan berkokok (7,6–9,8).
- Ketuk cerita: Rara (api menyala lagi lalu ayam berkokok, `GLOW_REPLAY`).
- Klik lain: dua penumbuk, lesung (menumbuk), ayam jago (berkokok).

## Scene 8 — The Spirits Flee (`flee`, flee-scene.js)
- Latar: candi terakhir yang belum selesai (bagian atasnya belum ada, hanya beberapa balok di atas badan candi) di tepi sungai, langit jingga palsu, obor masih menyala, deretan candi yang sudah jadi jauh di sisi barat.
- Kamera: keyframe ringan (orbit biasa).
- Opening (`FLEE_STEPS`, 10,6 dtk): jin menengadah ke langit jingga dan terkejut (0,4–2,6) → batu terakhir lepas dari tangan jin dan jatuh ke tanah (2,6–3,6) → jin terbang pergi satu per satu (3,8–7,4) → kamera turun ke candi setengah jadi dan batu yang tertinggal.
- Ketuk cerita: batu yang tertinggal (terangkat sedikit lalu jatuh lagi, `STONE_CINEMATIC`).
- Klik lain: katak di batu sungai (melompat), obor (menyala besar).

## Scene 9 — The Thousandth Temple (`statue`, finale-scene.js, dipersingkat)
- Latar: pelataran utama Prambanan saat matahari terbit sungguhan (set finale lama). Batu terakhir kini tergeletak di tanah sejak awal.
- Kamera: keyframe ringan, pose akhir lebih dekat; kamera tidak lagi naik ke 17 m.
- Opening (`STATUE_STEPS`, 10,8 dtk): Bandung menunjuk dan menghitung candi sambil menyapu lengan, "998, 999…" (0,5–3,8, wajahnya) → menoleh ke Rara, kesal tetapi tidak menakutkan (3,9–5,3) → Rara memejamkan mata, menunduk, dan perlahan menjadi arca batu (5,4–8,4) → matahari terbit dan merpati terbang (7,4–10,4).
- Ketuk cerita: Bandung menghitung lagi (`COUNT_REPLAY`).
- Klik lain: arca Rara (suara berkilau), batu terakhir (diangkat lalu turun lagi), merpati.

## Scene 10 — Prambanan Today (`today`, today-scene.js, statue.js)
- Latar: kompleks candi masa kini pada sore keemasan; jalan batu menuju candi utama, dua candi samping, deretan candi kecil di sekeliling, lampion batu, dan arca Rara dalam relung batu.
- Kamera: satu titik tetap dan berputar di tempat.
- Opening (`TODAY_STEPS`, 11,6 dtk): dua anak berlari ke pemandu (0,1–2,7) → pemandu bercerita, wajahnya (2,6–5,6) → anak-anak menatap arca Rara yang berkilau lembut (5,3–9) → lampion menyala dan merpati terbang di atas candi (8,6–11,4).
- Ketuk cerita: arca Rara (berkilau lagi, `GLOW_AGAIN`).
- Klik lain: pemandu, anak perempuan, anak laki-laki, empat pengunjung, candi utama (kilau naik ke puncak), lampion, merpati.

## Halaman bacaan (`full-story`, reading.js)
- Disesuaikan dengan urutan baru: pendopo, taman teratai, bukit batu, beranda desa, api jerami, candi tepi sungai. Perang dan kekalahan ayah Rara dihapus (keputusan pengguna); perubahan menjadi arca diceritakan dengan lembut. Fakta Durga dan sumber tetap.

## AR (`full-story`, ar-adapter.js)
- Hanya candi utama (1 m) dan arca Rara (45 cm) di samping tangganya, diam tanpa animasi (keputusan pengguna 2026-12-23), masing-masing dengan bayangan lembut.

## Patterned ground (2026-12-20)

Every scene's floor is one mesh from `createSetGround` in `ground.js` (CORE
`createPatternGround`): each triangle takes its colour from the scene's tint (grass greens
with a few flowers, the gravel court, sand paths, damp grass and fallen frangipani in the
garden, grit on the hill, the work sites with stone chips, rice-field strips with dikes,
the rice yard, scorched ground by the straw fires, the river's bed and banks, the finale's
plazas). These replace the flat slabs laid on the old base box, so nothing z-fights. The
floor sits at y -.015; the finale's paving and curbs were lowered to stay on it. The
hill mound in scene 4 is still its own faceted shape.
