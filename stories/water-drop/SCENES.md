# The Journey of a Water Drop: catatan kode

Sepuluh scene dan halaman penutup (Learning). Judul dan teks kartu ada di `metadata.js`.

## Aturan

- Satu langkah siklus air per scene, dilihat dari dunia setetes air; tiap scene punya tempat, cuaca, dan waktu sendiri.
- Ketuk Plop: animasi saja, tanpa pindah sudut pandang (keputusan pengguna, 2026-12-24).

## Kamera

- Plip menjadi pusat kamera di setiap scene (`dropPose` di `camera.js`), juga sebagai uap, awan, atau hujan. Ketukan padanya bergantian memutar tiga aksi (`TRICKS`) yang sebisa mungkin memperlihatkan sifat air yang benar.

## Tokoh

- Plip memakai jepit kerang merah muda di scene 1–9; kerang itu pulang ke laut di scene 10. Plop ada di setiap scene.
- `drop.js` — `createDrop(..., 'plip' | 'plop')`. Scene mengatur `drop.pose` lewat `drop.set({...})` setiap frame; saluran yang tidak
  disebut kembali diam (`REST`): letak, `lean`/`roll`, `squash`, `left`/`right`/`wave` (tangan), `sleep`, `open` (mulut), `warm`
  (berkilau hangat), `clear` (bening), `size`. Badannya licin dan berkilau, tidak bersegi seperti benda lain, karena terbuat dari air.
  `createLittleDrops` menggambar delapan tetes kecil berwajah (tiga mesh).
- `friend.js` — `createFriend(plop, sound)`: tiga animasi Plop bergantian saat diketuk. Panggil `step(dt)`, lalu `apply()` setelah pose scene
  diatur. Kamera tidak berpindah; jangan tambahkan `humanView`.

## Modul bersama

- `sky.js` — `createSky` (`tint` mewarnai seluruh langit, untuk fajar), `createSun` (matahari berwajah: `height`, `beam`, `lit`), `createRainbow`.
- `props.js` — pembantu kecil: reaksi ketuk, instans, `createPropSet`. `audio.js` — semua suara. `music.js` — satu lagu per scene;
  nada Plip (`PLIP`) ikut di setiap scene.

## Scene

### Scene 1: The Big Blue Sea (`sea`)

- File: `sea-scene.js`.
- `sea.js` — laut dari cincin yang rapat di tengah. `sea.wave(x, z)` tinggi air, `sea.slope` kemiringannya, `sea.swell` satu ombak besar
  yang digerakkan scene. Juga buih, kilau matahari, tetes yang melompat, dan kabut hangat (`sea.mist`).
- `sea-life.js` — `PLACES` (letak) dan hewan serta benda ketuk. Benda tinggi harus lebih dari 9 m dari Plip, karena kamera berputar
  di 5,4 m (7,9 m di portrait); hanya penyu dan ikan yang boleh lebih dekat. Jangan menutupi arah matahari.
- `daylight(0..1)`: fajar ke pagi (matahari naik, langit, kabut, cahaya).
- `TRICKS`: `surf` (Plip berputar di atas `sea.swell`), `rainbow` (`clear`, `sun.beam`, lalu pelangi), `split` (delapan tetes menari dan menyatu).

### Scene 2: Up, Up and Away (`rising`)

- File: `rising-scene.js`.
- Plip tetap di tengah; grup `World below` (laut, pulau, dan semua yang terbang) turun sejauh `ALTITUDE`.
- Saluran `vapour` pada pose Plip: pucat, tembus pandang, tanpa kaki. `vapour.js` — `createVapour` (pusaran uap: `amount`, `whirl`, dan
  gambar `PICTURES` lewat `picture` dan `draw`) dan `createBreeze` (angin sejuk).
- `sky-life.js` — `SKY_PLACES`, `FLIGHTS`: balon, layang-layang, awan kecil, camar, pesawat; semua lebih dari 10 m dari Plip.
- `createSeaLife` menerima `places` untuk memakai sebagian benda laut di tempat lain (`RISING_LAYOUT.below`).
- `TRICKS`: `whirl`, `breeze` (mengembun lalu menguap lagi), `pictures`.

### Scene 3: A Cloud of Friends (`cloud`)

- File: `cloud-scene.js`.
- `cloud-friends.js` — `CLOUD` (ukuran), lantai awan (`floor.grow`, `floor.dip` untuk trampolin), dua lingkaran tetes berpegangan tangan
  (`rings.arrive`, `join`, `turn`, `jump`, `beat`), titik air (`many.gather`), dan kristal es (`crystals.whirl`). Semuanya instans.
- `cloud-land.js` — lautan awan di bawah, menara awan, dan benda ketuk (`HIGH_PLACES`, `HIGH_FLIGHTS`), lebih dari 10 m dari Plip.
- `friends` adalah satu bidang ketuk rendah untuk semua tetes kecil: gelombang lompatan di kedua lingkaran.
- `TRICKS`: `bounce`, `grow` (tamu dari `createLittleDrops`), `dance`. Setiap tarian memutar lingkaran setengah putaran dan tetap di sana (`turned`).

### Scene 4: The Wind Takes Us (`wind`)

- File: `wind-scene.js`.
- Pengecualian kamera: di scene ini kamera memutari seluruh awan (`WIND_POSE`, lebih jauh, `look` selalu di tengah awan).
- Awan dan semua penumpangnya ada di grup `craft` dan tetap di tengah; daratan yang bergerak. `land.gone` = jarak tempuh dalam meter
  (`WIND_LAYOUT.start` sampai `end` di pembuka, lalu terus melayang pelan).
- `land.js` — tujuh potong daratan (`STRIPS`, masing-masing `WIDTH`) yang berputar tanpa ujung, dan `createMountains` (`near` 0..1).
- `wind-friends.js` — `WIND_PLACES`, tokoh Angin (`wind.blow`, `wind.away`) dan tamu lain, daun (`createLeaves`: `blow`, `whirl`),
  layar dan parasut daun (`createLeafSail`), awan paus (`createCloudWhale`).
- `createSkyLife` menerima `places` (hanya benda yang disebut yang dibuat) dan `clouds: false`.
- `TRICKS`: `race`, `leaf` (jumlah putaran harus bulat), `whale`.

### Scene 5: Rain, Rain! (`rain`)

- File: `rain-scene.js`.
- Plip tetap di tengah. Grup `craft` (awan) mundur dulu, baru naik, supaya tidak menembus Plip; padang rumput (`world`) naik dari bawah.
- `rain-land.js` — `createMeadow` (genangan, bunga, cemara, gunung; `meadowAt` tinggi tanah) dan `createRain` (`amount`, `pace` kecil saat
  jatuh bersama hujan, `wet` lingkaran di genangan, `burst` tiga lingkaran besar).
- `rain-friends.js` — `RAIN_PLACES`, `createRumble` (`strike()` satu kilat; `light` ikut menerangi langit). Kilat harus lembut: satu kali naik,
  lalu memudar pelan (`flashAt`), tidak pernah berkedip cepat.
- Matahari ada di belakang kamera dan pelangi di seberangnya (`RAIN_LAYOUT.sun`, `bow`). `createRainbow` menerima `fog: false` untuk yang jauh.
- `TRICKS`: `splash`, `slide` (pelangi kecil, `SLIDE`), `thunder`.

### Scene 6: Under the Forest (`roots`)

- File: `roots-scene.js`.
- Plip tetap di tengah; `world` (hutan di atas, rongga tanah di bawah) naik sejauh `DEPTH`. Kamera ikut menembus lantai hutan, jadi sisi +z
  hutan dibiarkan kosong. Hutan disembunyikan setelah semua tiba di bawah.
- `soil.js` — `createSoil` (dinding berlapis di `WALL`, lantai, air tanah; `glow` = titik cahaya), `createForest` (`bend` = daun pendaratan),
  `createSipRoot` (`reach`, `lump`, `full`), `rootGeometry` untuk semua akar yang meruncing.
- `soil-friends.js` — `SOIL_PLACES`; `state.drink`, `sprout`, `wake`, `dark` digerakkan scene.
- `TRICKS`: `sip`, `soak` (perhentian di `stops`), `glow`.

### Scene 7: The River Slide (`river`)

- File: `river-scene.js`.
- Kolam di bawah air terjun adalah titik nol daratan. `courseAt(t)` = letak Plip di daratan selama pembuka; `world` digeser sebaliknya, jadi
  Plip tetap di tengah. Kamera berjalan mundur di atas sungai: jangan menaruh benda tinggi kurang dari 8,5 m dari tengah sungai.
- `river.js` — `riverX`, `riverY`, `valleyAt`, `lowAt` (bentuk daratan), `createRiverLand`, `createFlow` (buih, kabut, lingkaran; `roar`).
- `river-friends.js` — `RIVER_PLACES`, dan `createToys` (perahu daun: `sail`; air mancur: `lift`).
- `TRICKS`: `boat`, `fountain`, `leaps` (dua kali menyelam dan salto di antara `spots`).

### Scene 8: Water for the Village (`village`)

- File: `village-scene.js`.
- Plip tetap di tengah; daratan (`fields.object`) bergeser sepanjang x sejauh `VILLAGE_LAYOUT.way`. Bagian depan kiri harus bebas benda
  tinggi, karena kamera datang dari sana.
- `fields.js` — `createFields` (`wet` 0..1: lumpur ke air, padi kuning ke hijau dan lebih tinggi; `riceMayGrow` tempat tanpa padi),
  `createPondFlowers` (`bloom`).
- `villagers.js` — `createVillager` (warga seperti boneka kayu, bisa dipakai di scene 9 dan 10), `VILLAGE_PLACES`, `state.wheel` dan
  `state.busy`, `createWashToys` (ember dan gelembung sabun).
- `TRICKS`: `bucket`, `bloom`, `bubble`.

### Scene 9: Clean and Clear (`waterworks`)

- File: `waterworks-scene.js`.
- Tengah wastafel adalah titik nol daratan. `courseAt(t)` = letak Plip selama pembuka (bak pengendap, saringan pasir, saluran bersih, pipa
  kaca, keran); `world` digeser sebaliknya. Plip tidak terlihat antara `hide` dan `out`, saat naik lewat pipa di dalam rumah.
- `drop.js` punya kanal `mud` (0..1): warna cokelat lumpur.
- `waterworks.js` — `STATIONS` (letak tiap bagian di sumbu z), `createWorks`, `createBathroom` (dinding hanya terlihat dari dalam).
- `bathroom-friends.js` — `BATH_PLACES`; `state.gush` (air keran) dan `state.shake` (keran bergetar) digerakkan scene; `createFoam`
  (topi dan janggut busa, pusaran air).
- `TRICKS`: `stream` (berenang naik di air keran), `foam`, `whirl` (masuk lubang air, keluar lagi dari keran).

### Scene 10: Home to the Sea (`home`)

- File: `home-scene.js`.
- Laut adalah titik nol; dapur (`HOME`), aula pembersihan, gerbang (`GATE`), dan sungai ada di sisi +z. `courseAt(t)` = letak Plip di
  dunia; `world` digeser sebaliknya. Matahari dan langit tidak ikut bergeser. Kamera berjalan di belakang Plip, jadi |x| < 4,4 harus kosong.
- Dapur dan aula dipotong di `CUT`, supaya kamera bisa turun di depannya. Keduanya disembunyikan (`rooms`) setelah dilewati.
- `kitchen.js` — `createKitchen` (`pose`: `drink`, `sip`, `wash`, `flow`, `smile`), `CHILD` (warna anak, dipakai lagi di dermaga).
- `coast.js` — `flowAt`, `coastAt`, `createCoast` (`land`, `hall` dengan pembersih kecil).
- `evening-friends.js` — `EVENING_PLACES`, `state.home` (kerang kecil dari ujung Plip ke keluarganya), `createRideDolphin`,
  `createLittleCloud`, `createWaterworksShow` (kembang api air, `BURSTS`).
- `drop.js` punya kanal `shell` (jepit kerang); setelah pulang nilainya 0. Hewan laut dari `sea-life.js` dengan `HOME_LAYOUT.life`.
- `TRICKS`: `cycle`, `ride`, `fireworks`.

## Penutup dan AR

- `reading.js` — ringkasan, ajakan menghemat air, dan fakta yang sudah diperiksa di sumber yang tertera (USGS, NOAA, NASA, EPA).
- `ar-adapter.js` — awan kecil (80 cm dari lantai sampai puncak) menghujani Plip dan Plop; lalu pelangi di atas awan, dan Plip naik sebagai uap dan jatuh
  lagi. Program 30 detik (`AR_CLOUD_STEPS`). Awan dari `createLittleCloud` (`gloom` = kelabu). Tiga bayangan: awan, Plip, Plop.
- Dengan gerak dikurangi, Plip dan Plop tetap di lantai; hujan tetap turun.

## Belum dikerjakan

- AR belum dicoba di ponsel Android.
