# The Monkey King: Sun Wukong: catatan kode

Scene 1–10 memakai modul `*-watch.js` sesuai `docs/WATCH.md`.

Sepuluh scene dan halaman bacaan. Judul dan teks kartu ada di `metadata.js`.

## Aturan

- Nada ajaib dan lucu. Wukong nakal tapi tidak jahat; senjata hanya diputar atau dipamerkan, tidak ada yang dipukul. Tanpa darah, setan, atau monster menakutkan.
- Desain tokoh asli, bukan tampilan film, serial, anime, atau gim.
- Scene 6: tangan cahaya keemasan dari awan, tanpa sosok Buddha dan tanpa menyebut Buddha di teks (keputusan pengguna).
- Arsitektur dan pakaian Tiongkok kuno. Pohon cerita ini: bambu, persik, dan pinus berpuncak datar.

## Kamera

- Setelah pembukaan, kamera mengitari Wukong di tempat ia berada (pengguna, 2026-12-21: "jadikan monkey king sebagai pusat kamera permainan"). `wukongPose` di `camera.js`: dari selatan, jarak 7,5 dan tinggi 3 (gua: 5 dan 2,2, agar lentera gantung tidak menghalangi).
- Orbit bebas 360°, mendongak hingga 55°. Radius atau tinggi kamera menyesuaikan jika terhalang properti atau tanah.
- Tes `<scene>: the camera orbits round Wukong …` memeriksa pusat pose dan bahwa orbit tetap di atas tanah, landscape dan portrait.

## Tokoh

- Wukong setinggi tokoh lain; aturan "tokoh utama terbesar" tidak berlaku di cerita ini (keputusan pengguna).
- Ikat kepala emas dipakai sejak scene 3; di scene 1–2 Wukong memakai `look: 'wild'`.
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
- `horse.js` — `createWhiteHorse` (kuda putih, pelana merah-emas, `saddle`, `pose(dt, { walk, graze })`) dan
  `seatRider(THREE, horse, hero)` (pinggul di pelana, kanal `ride` = 1).
- `monkeys.js` — `createMonkey` (rig murah, aktivitas eat/groom/hop/clap/wave/drum/sweep/juggle/scratch/sit)
  dan `createMonkeyGroup` (satu target ketuk per kelompok, ukuran ≥ 1,4, sorakan bersama `cheer`).
- `critters.js` — `createCrane`, `createDeer`.

## Modul bersama

- `magic.js` — `createGoldenStaff` (`grow(size)`: 3,2 = setinggi tiang, .08 = jarum; `twirl(0..1)`, berhenti di
  setengah putaran; `carry(tinggiTangan, tegak)` menjaga ujung bawah tidak menembus tanah), `createMagicCloud` (`rider`, `spin()`, `pose({ fly })`), `createMagicPuff` (asap emas,
  satu InstancedMesh), `createShapeShift` (`shift('bird' | 'rabbit' | 'pine' | null)`; setiap wujud memakai
  ikat kepala emas kecil), `createMirrorClones` (salinan Wukong, bagian tiap sendi dicat jadi satu mesh, dan meniru
  posenya tiap frame; buat sebelum `mergeRigidParts`), `leapArc(t, h)`.
- `audio.js` — `SOUNDS` (hello, flip, giggle, puff, whoosh, grow, shrink, twirl, clones, gong, ring, bow, oink,
  yawn, munch, heave, hum, neigh, hooves, sparkle, cheer); musik per adegan di `music.js`.
- `sky.js` — `addMonkeySky` (kubah gradasi, pita awan, matahari).
- `flora.js` — `createBambooGrove`, `createPeachTree` (ketuk: tajuk bergoyang, persik jatuh memantul lalu
  kembali), `createPine`, `createFlowers` (instanced).
- `mountain.js` — Gunung Bunga Buah: `createFlowerFruitMountain`, `createWaterfall`, `createRainbow`,
  `MOUNTAIN_LAYOUT`, `mountainGround` (tebing mulai r 17, cincin tebing r 20+ supaya kamera portrait r ≈ 15,2 aman).
- `stone.js` — `createMagicStone` (pose glow/crack/open; dua belahan kiri-kanan).
- `ground.js` — lantai bermotif `createPatternGround` (di atas CORE `createGroundMesh`; segitiga tak beraturan, warna per
  segitiga, satu permukaan jadi tanpa z-fighting), `mountainGrassTint`, `caveFloorTint`.
- `decor.js` — dekor tanpa ketukan: `addMountainDecor` (scene 1) dan `addCaveDecor` (scene 2). Benda tinggi di luar r 16,5 atau di `caveSceneGround`.
- `cave.js` — gua Tirai Air: `createWaterCurtainCave`, `CAVE_LAYOUT`, `caveGround` (dinding r 18+).

## Scene

### Scene 1: Born from a Stone (`stone`)

- `stone-scene.js`: story tap Wukong `SHINE` + `SHINE_CINEMATIC`.

### Scene 2: King of the Monkeys (`cave`)

- `cave-scene.js`: story tap `CROWN` + `CROWN_CINEMATIC`.

### Scene 3: Learning Magic (`temple`)

- `temple.js`: `createMountainTemple`, `TEMPLE_LAYOUT`, `templeTerrain` (teras, tangga turun ke selatan), `templeGround`; ekspor `addRoof` dipakai juga di scene 5. `people.js`: `createSubodhi` (kanal `act`), `createStudents` (satu target per kelompok).
- `temple-scene.js`: Wukong tanpa tongkat. Ketuk Wukong: berubah wujud bergantian. Story tap ada di awan (`RIDE`, `RIDE_CINEMATIC`).

### Scene 4: The Golden Staff (`palace`)

- `seapalace.js`: `PALACE_LAYOUT`, `palaceGround`, `palaceTint`; pilar karang di r 17,4. `sea-people.js`: `createDragonKing` (welcome/gape/point/laugh), `createShrimpGuard`, `createCrab`; ketukan ulang diantre (`pending`).
- `palace-scene.js`: ketuk tongkat = membesar lalu kembali; ketuk Wukong = memutar tongkat.

### Scene 5: Trouble in Heaven (`heaven`)

- `heaven.js`: `HEAVEN_LAYOUT`, `heavenTerrain`, `heavenGround`; segmen naga langit memakai heading yang di-unwrap. `heaven-people.js`: `createJadeEmperor` (shock/facepalm/point), `createSoldier` (run/sit/look/alarm), `createFairies` (gasp).
- `heaven-scene.js`: ketuk Wukong = menggandakan diri (`createMirrorClones`); pohon persik = Wukong menangkap persik (kanal `munch`).

### Scene 6: Under the Mountain (`mountain`)

- `fivepeaks.js` (juga scene 7): `FIVE_LAYOUT`, `fiveTerrain`, `fiveGround`, `riverZ`, `createFiveElementsMountain` (tangan cahaya `handAt`, `rise(k)`), `createPineShake`. `setSeason(s)` (0–4: semi, panas, gugur, dingin, semi) memadukan warna tanah, daun, salju, dan es di satu permukaan.
- `valley-animals.js`: `createPheasant` (`bring()`), `createRabbits`.
- `mountain-scene.js`: Wukong tertindih sedalam `PINNED_DEPTH`; ketuk gunung = musim berganti sekali lagi.

### Scene 7: A New Friend (`freed`)

- `freed-scene.js`: Tang berkuda di jalan setapak (`pathAt`). Ketuk Tang = Wukong membungkuk.

### Scene 8: Journey to the West (`west`)

- `village.js`: `riverX`, `bridgeDeck` (tinggi jembatan), `villageGround`. `village-people.js`: warga dan kerbau.
- `west-scene.js`: ketuk Bajie = `NAP_CINEMATIC`; Wukong berputar di awan.

### Scene 9: The White Bone Trickster (`trickster`)

- `trickster-scene.js`: siluman tidak pernah dipukul, hanya melayang ke balik batu. Mata emas lewat `createEyeBeams` (`magic.js`, juga scene 1). Story tap `SEE` + `SEE_CINEMATIC`.
- `trickster.js`: `createTrickster` (`LOOKS`: spirit, granny, pumpkin; `show(look)`, kanal `act`). `autumn-pass.js`: `createAutumnPass`, `PASS_LAYOUT`, `passGround`, `createTrickBasket`.

### Scene 10: The Sacred Scrolls (`scrolls`)

- `scrolls-scene.js`: semua yang terbang ada di grup `Ferry` (tengahnya tempat Wukong), lintasannya `ferryLoop`. Story tap `FLIGHT` + `FLIGHT_CINEMATIC`.
- `golden-temple.js`: `createGoldenTemple`, `GOLDEN_LAYOUT`, `goldenGround`, `createKeeper` (biksu tua penjaga kitab, bukan sosok suci), `createScrolls`, `createScrollChest`, `createFerryCloud`.

## Penutup dan AR

- `reading.js` — halaman *The Complete Story* (`createReadingScene` dari CORE): 5 bagian, 4 fakta, 3 sumber.
- `ar-adapter.js` — AR di halaman terakhir (`arModels['full-story']`): Wukong sendirian setinggi 1 m dengan tongkat,
  program 27 dtk (melambai, menaungi mata, memutar tongkat, kung fu, membungkuk). Tanpa terbang, lompat, atau salto;
  `stand()` menapakkan kaki di lantai tiap frame. Tes: `tests/ar-monkey-king.test.mjs`.
- `coloring.js` — halaman mewarnai dari halaman terakhir (user, 2026-12-27): Wukong berpakaian lengkap dengan tongkat,
  lengan agak terbuka untuk gambar; maks. 10 bagian (ikat kepala, gelang lengan, pelindung kaki, ujung tongkat = satu bagian `gold`; hiasan emas kecil warna asli;
  mata, hidung, alis, permata, belang harimau tidak bisa diwarnai). Mainkan: padang rumput scene 1 bersama kawanan
  monyet, bangau, rusa; aksi bergantian (salto, putar tongkat, garuk kepala, melambai, kung fu), tanpa salto saat
  reduced motion. Tes: `tests/monkey-king-coloring.test.mjs`.
