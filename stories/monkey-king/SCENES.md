# The Monkey King: catatan kode

Sepuluh scene dan halaman bacaan. Judul dan teks kartu ada di `metadata.js`.

## Aturan

- Nada ajaib dan lucu. Wukong nakal tapi tidak jahat; senjata hanya diputar atau dipamerkan, tidak ada yang dipukul. Tanpa darah, setan, atau monster menakutkan.
- Desain tokoh asli, bukan tampilan film, serial, anime, atau gim.
- Wukong setinggi tokoh lain; aturan "tokoh utama terbesar" tidak berlaku di cerita ini (keputusan pengguna).
- Scene 6: tangan cahaya keemasan dari awan, tanpa sosok Buddha dan tanpa menyebut Buddha di teks (keputusan pengguna).
- Ikat kepala emas dipakai sejak scene 3; di scene 1–2 Wukong memakai `look: 'wild'`.
- Arsitektur dan pakaian Tiongkok kuno. Pohon cerita ini: bambu, persik, dan pinus berpuncak datar.

## Modul bersama cerita ini (dipakai semua scene)

- `characters.js` — `createHero(THREE, scene, kit, id, options)` untuk `wukong`, `tang`, `bajie`, `sha`
  (daftar `CAST`: tinggi, warna). Kontrak: `object` (root, dipindah `travel`), `body` (lompat/salto),
  `rig`, `head`, `grip` (tangan kanan), `props` (staff, rake, luggage), `travel` (kanal pose `POSE_CHANNELS`:
  walk, wave, bow, point, cheer, kungfu, kick, crouch, ride, surf, hold, lookUp, look, carry, palms, yawn, leap),
  `expression` ('smile' | 'surprised' | 'sad' | 'angry' | 'sleepy'), `busy`, `onTap()`, `update(dt)`, `reset()`.
  - Wukong: kepala kera sendiri dan ekor 7 ruas; baju pahlawan di `dressWukong` (syal berkibar lewat `sway`). Tongkat emas di
    `props.staff` digenggam (`Staff fist`) di depan telapak: menapak di tanah saat lengan santai, mengikuti lengan saat bergerak. Kanal `scout`: tangan kiri menaungi mata. `look: 'wild'` (scene 1–2):
    tanpa baju, ikat kepala dan tongkat, rok daun.
  - Tang memakai wajah humanoid (`createNpcFace`); perut Bajie (`Belly`) bergoyang; Sha memikul barang (`Luggage`).
  - Reaksi ketuk: 2 variasi per tokoh. Ketukan saat reaksi berjalan disimpan dan variasi berikutnya menyusul
    (tidak pernah memotong salto di tengah jalan).
- `magic.js` — `createGoldenStaff` (`grow(size)`: 3,2 = setinggi tiang, .08 = jarum; `twirl(0..1)`, berhenti di
  setengah putaran; `carry(tinggiTangan, tegak)` menjaga ujung bawah tidak menembus tanah), `createMagicCloud` (`rider`, `spin()`, `pose({ fly })`), `createMagicPuff` (asap emas,
  satu InstancedMesh), `createShapeShift` (`shift('bird' | 'rabbit' | 'pine' | null)`; setiap wujud memakai
  ikat kepala emas kecil), `createMirrorClones` (salinan Wukong, bagian tiap sendi dicat jadi satu mesh, dan meniru
  posenya tiap frame; buat sebelum `mergeRigidParts`), `leapArc(t, h)`.
- `horse.js` — `createWhiteHorse` (kuda putih, pelana merah-emas, `saddle`, `pose(dt, { walk, graze })`) dan
  `seatRider(THREE, horse, hero)` (pinggul di pelana, kanal `ride` = 1).
- `audio.js` — `SOUNDS` (hello, flip, giggle, puff, whoosh, grow, shrink, twirl, clones, gong, ring, bow, oink,
  yawn, munch, heave, hum, neigh, hooves, sparkle, cheer); musik per adegan di `music.js`.

## Set dan figuran bersama

- `sky.js` — `addMonkeySky` (kubah gradasi, pita awan, matahari).
- `flora.js` — `createBambooGrove`, `createPeachTree` (ketuk: tajuk bergoyang, persik jatuh memantul lalu
  kembali), `createPine`, `createFlowers` (instanced).
- `monkeys.js` — `createMonkey` (rig murah, aktivitas eat/groom/hop/clap/wave/drum/sweep/juggle/scratch/sit)
  dan `createMonkeyGroup` (satu target ketuk per kelompok, ukuran ≥ 1,4, sorakan bersama `cheer`).
- `critters.js` — `createCrane`, `createDeer`.
- `mountain.js` — Gunung Bunga Buah: `createFlowerFruitMountain`, `createWaterfall`, `createRainbow`,
  `MOUNTAIN_LAYOUT`, `mountainGround` (tebing mulai r 17, cincin tebing r 20+ supaya kamera portrait r ≈ 15,2 aman).
- `stone.js` — `createMagicStone` (pose glow/crack/open; dua belahan kiri-kanan).
- `ground.js` — lantai bermotif `createPatternGround` (di atas CORE `createGroundMesh`; segitiga tak beraturan, warna per
  segitiga, satu permukaan jadi tanpa z-fighting), `mountainGrassTint`, `caveFloorTint`.
- `decor.js` — dekor tanpa ketukan: `addMountainDecor` (scene 1) dan `addCaveDecor` (scene 2). Benda tinggi di luar r 16,5 atau di `caveSceneGround`.
- `cave.js` — gua Tirai Air: `createWaterCurtainCave`, `CAVE_LAYOUT`, `caveGround` (dinding r 18+).

## Scene

- `stone-scene.js` (1): story tap Wukong `SHINE` + `SHINE_CINEMATIC`.
- `cave-scene.js` (2): story tap `CROWN` + `CROWN_CINEMATIC`.
- `temple.js` (3): `createMountainTemple`, `TEMPLE_LAYOUT`, `templeTerrain` (teras, tangga turun ke selatan), `templeGround`; ekspor `addRoof` dipakai juga di scene 5. `people.js`: `createSubodhi` (kanal `act`), `createStudents` (satu target per kelompok).
- `temple-scene.js` (3): Wukong tanpa tongkat. Ketuk Wukong: berubah wujud bergantian. Story tap ada di awan (`RIDE`, `RIDE_CINEMATIC`).
- `seapalace.js` (4): `PALACE_LAYOUT`, `palaceGround`, `palaceTint`; pilar karang di r 17,4. `sea-people.js`: `createDragonKing` (welcome/gape/point/laugh), `createShrimpGuard`, `createCrab`; ketukan ulang diantre (`pending`).
- `palace-scene.js` (4): ketuk tongkat = membesar lalu kembali; ketuk Wukong = memutar tongkat.
- `heaven.js` (5): `HEAVEN_LAYOUT`, `heavenTerrain`, `heavenGround`; segmen naga langit memakai heading yang di-unwrap. `heaven-people.js`: `createJadeEmperor` (shock/facepalm/point), `createSoldier` (run/sit/look/alarm), `createFairies` (gasp).
- `heaven-scene.js` (5): ketuk Wukong = menggandakan diri (`createMirrorClones`); pohon persik = Wukong menangkap persik (kanal `munch`).
- `fivepeaks.js` (6 dan 7): `FIVE_LAYOUT`, `fiveTerrain`, `fiveGround`, `riverZ`, `createFiveElementsMountain` (tangan cahaya `handAt`, `rise(k)`), `createPineShake`. `setSeason(s)` (0–4: semi, panas, gugur, dingin, semi) memadukan warna tanah, daun, salju, dan es di satu permukaan.
- `valley-animals.js`: `createPheasant` (`bring()`), `createRabbits`.
- `mountain-scene.js` (6): Wukong tertindih sedalam `PINNED_DEPTH`; ketuk gunung = musim berganti sekali lagi.
- `freed-scene.js` (7): Tang berkuda di jalan setapak (`pathAt`). Ketuk Tang = Wukong membungkuk.
- `village.js` (8): `riverX`, `bridgeDeck` (tinggi jembatan), `villageGround`. `village-people.js`: warga dan kerbau.
- `west-scene.js` (8): ketuk Bajie = `NAP_CINEMATIC`; Wukong berputar di awan.
- `trickster-scene.js` (9): siluman tidak pernah dipukul, hanya melayang ke balik batu. Mata emas lewat `createEyeBeams` (`magic.js`, juga scene 1). Story tap `SEE` + `SEE_CINEMATIC`.
- `trickster.js`: `createTrickster` (`LOOKS`: spirit, granny, pumpkin; `show(look)`, kanal `act`). `autumn-pass.js`: `createAutumnPass`, `PASS_LAYOUT`, `passGround`, `createTrickBasket`.
- `scrolls-scene.js` (10): semua yang terbang ada di grup `Ferry` (tengahnya tempat Wukong), lintasannya `ferryLoop`. Story tap `FLIGHT` + `FLIGHT_CINEMATIC`.
- `golden-temple.js` (10): `createGoldenTemple`, `GOLDEN_LAYOUT`, `goldenGround`, `createKeeper` (biksu tua penjaga kitab, bukan sosok suci), `createScrolls`, `createScrollChest`, `createFerryCloud`.
- `reading.js` — halaman *The Complete Story* (`createReadingScene` dari CORE): 5 bagian, 4 fakta, 3 sumber.
- `ar-adapter.js` — AR di halaman terakhir (`arModels['full-story']`): Wukong sendirian setinggi 1 m dengan tongkat,
  program 27 dtk (melambai, menaungi mata, memutar tongkat, kung fu, membungkuk). Tanpa terbang, lompat, atau salto;
  `stand()` menapakkan kaki di lantai tiap frame. Tes: `tests/ar-monkey-king.test.mjs`.

## Wukong di pusat kamera (2026-12-21)

Permintaan pengguna: "jadikan monkey king sebagai pusat kamera permainan (kamera mengitari monkey king)".
Setelah opening, kamera tidak lagi mengorbit di tengah set (0, 1, 0) tetapi di sekeliling Wukong, di titik
tempat ia berada saat opening selesai. `wukongPose` di `camera.js` membuat pose ini dari sisi kamera biasa
(selatan), jarak 7,5 dan tinggi 3 di atas Wukong (gua: 5 dan 2,2, agar lentera gantung tidak menghalangi).
Opening dan close-up ketuk tidak berubah; keduanya hanya berawal/berakhir di pose baru.
- Semua scene: orbit bebas 360° tanpa batas yaw, mendongak hingga 55° di atas cakrawala. Sudut ke bawah tetap sama; radius atau tinggi kamera menyesuaikan jika terhalang properti atau tanah.
Tes `<scene>: the camera orbits round Wukong …` memeriksa bahwa target pose ada di Wukong setelah opening
dan bahwa orbit (biasa dan direndahkan, landscape dan portrait) tetap di atas tanah sepanjang putarannya.
