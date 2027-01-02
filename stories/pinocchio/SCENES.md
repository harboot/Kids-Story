# Pinocchio: catatan kode

Urutan scene, judul, dan teks kartu ada di `metadata.js`; semua scene (1 sampai 10) memakai film mode Tonton di `*-watch.js` (`docs/WATCH.md`) (`*_STEPS` tiap scene); klik cerita di `*_CINEMATIC`.

## Aturan

- Semua desain sendiri, bukan tampilan film kartun mana pun. Tanpa bagian yang menakutkan; Big Blue adalah paus yang ramah.
- Hidung memanjang hanya di scene 5 (di pembukaan dan lewat klik Pinocchio) dan di AR serta Play mewarnai. Saat bermain dimulai hidungnya sudah pendek (keputusan pengguna).
- Pinocchio menjadi anak manusia hanya lewat klik di scene 10, tidak di pembukaan.
- Scene 2 dan 6 punya dua klik cerita (Stella dan tari; Pinocchio pulang dan bianglala); jangan hapus yang lama (keputusan pengguna).
- Tokoh terbesar per scene: Geppetto (1), Stella (2), Pinocchio (3), Bruno (4), Stella (5), Pinocchio di trampolin (6), Big Blue (7), Geppetto (8), Big Blue (9), Stella (10).
- Pohon dan aset milik cerita ini sendiri; jangan impor dari cerita lain.
- Bagian polos digabung lewat `mergeRigidParts`. Mesh yang dianimasikan sendiri harus diberi nama; `tests/pinocchio-merge.test.mjs` memeriksanya.

## Kamera

- Scene 3 sampai 7 (`camera.js`): Pinocchio menjadi pusat kamera (jarak 4,9; scene 4 5,3; layar tegak 1,45 kali). Di depan pohon dan wahana kamera meluncur lebih dekat (`clearRound`).
- Bengkel (scene 1, 2, 10; `createWorkshopRoom` dan `createOutline` di `rooms.js`) dan perut paus (scene 8; `createBellyRoom` di `belly.js`) adalah potongan rumah boneka: hanya dinding depan yang dibuang dan digambar sebagai garis. Tidak ada dinding yang memudar. Putaran dibatasi sekitar 46° ke tiap sisi (`turnLimit`).

## Tokoh

- `createPinocchio` (`characters.js`): satu rig humanoid. `becomeBoy()` dan `becomePuppet()` hanya mengganti material dan detail. Pilihan per scene: `slumped` (1), `lively` (2), `book` dan `pedestal` (3), `show` (4), `lie` dan `sorry()` (5).
- `createGeppetto`: `scratch()` dan `saw()` dipanggil scene; `farewell` untuk scene 3. Pose peluk dan angkat (scene 8 dan 10) ditambahkan scene lewat rig.
- `createChirp`, `createStella`, `createBruno`, `createBigBlue` juga di `characters.js`. `createWick` dan `createDonkeyBits` di `playtime.js`.
- `folk.js`: `createVillager` (pilihan `audience` untuk penonton scene 4; juga `pupkid`, `chick`, `woodcutter`), `createGoatBaker`, `createGoosePostman`, `createDuckFamily`, `createHedgehogCart`. `createStagePuppet` di `stage.js`.

- Bentuk tokoh (2027-01-01): baju dibuat dengan `shellGeometry(rowsOf(mesh))` di `finish.js`, jadi mengikuti badan; jangan kembali ke kotak. Wajah Pinocchio punya `Smile`, `Laugh`, `Sad mouth`, dan `Brow` yang digerakkan `travel.talk`, `joy`, `sad`, `tilt`.
- Geppetto hanya menggerakkan mulut dan matanya bila `expressive: true`; jangan dipakai di scene yang menggabung wajah (`mergeColoredParts` dengan `faces`).

## Modul bersama

- `finish.js`: serat kayu, plester, papan bersudut halus (`createJoinery`: kumpulkan papan diam, lalu `build()` menjadi satu mesh), baju, helai rambut, daun. Papan yang bergerak sendiri tidak boleh masuk ke `createJoinery`.
- `close-up.js`: kamera mendekat ke benda kecil atau jauh, reaksinya menunggu kamera sampai. Tiap tempat perlu garis pandang yang bebas (lihat tes di `tests/pinocchio-workshop.test.mjs`).
- `createWorkshopShadows`: satu lampu kunci dengan peta bayangan 1024 untuk bagian dalam bengkel; panggil paling akhir, sesudah penggabungan mesh.

- `buildWorkshopSet`: scene 1, scene 2 (`night`), scene 10 (palet `MORNING`).
- `buildSquareSet`: scene 3 dan scene 4 (palet `NOON`). Rumah alun-alun mulai r 18 dan hutan scene 5 mulai r 17,5, supaya kamera potret tidak menabraknya.

## Scene

### Scene 1: The Woodcarver's Wish (`workshop`)

- Pahat Geppetto bertemu kayu di tangan kirinya dan kedua tangannya memegang boneka saat mengangkatnya: posisi bahu dan sikunya dihitung untuk itu, dan tes memeriksanya. Jangan ubah tempat berdirinya tanpa menghitung ulang.
- Di film, kepala boneka menoleh sedikit di akhir; matanya tetap tertutup.

### Scene 2: Pinocchio Comes Alive (`alive`)

- Seluruh akting film ada di `alive-watch.js` (`ALIVE_STEPS`), bukan lagi di scene. Stella digerakkan lewat `stella.act` (`talk`, `point`, `clasp`, `open`, `look`), Chirp lewat `chirp.act`.
- Pelukan: Geppetto berlutut (`travel.kneel`, `travel.hug`) pada jarak `HUG_GAP` dari Pinocchio (`travel.hug`). Jaraknya sudah dihitung supaya tangannya sampai di punggung; pakai jarak yang sama di scene lain.
- Pergelangan tangan dan kaki punya batas putar (`core/humanoid/humanoid.json`); untuk mengarahkan tongkat Stella yang diputar adalah tongkatnya.
- Cahaya lembut di sekitar bintang, tongkat, dan lilin memakai `createHalo` (`finish.js`), bukan lampu tambahan.

### Scene 3: Off to School (`square`)

- Akting film ada di `square-watch.js` (`SQUARE_STEPS`). Mantel dan buku mengikuti kedua tangan Geppetto lewat `carrying` di scene, yang dijalankan sesudah tokoh bergerak supaya tidak tertinggal.
- Warga (`createVillager`) melirik siapa pun yang dipasang di `gaze` selama ia dekat.
- Bayangan luar ruangan: `createSunShadows` (`light.js`), satu peta 1024 dari matahari scene. Rumah, bukit, dan tanah hanya menerima bayangan.
- Semua kamera dekat scene 3 dan seterusnya diperiksa di `tests/pinocchio-close-ups.test.mjs`; daftarkan `*_CLOSE_UPS` baru di sana.

### Scene 4: Bruno's Puppet Show (`show`)

- Wajah Bruno digerakkan `travel.talk`, `joy`, `clap`, `look`; bagian wajahnya bernama (`Bear mouth`, `Bear brow`, `Bear eyelid`), jadi tidak ikut digabung walau scene ini memakai `faces: true`.
- Film masih memakai langkah cerita di `show-scene.js` lewat `SHOW_FILM_MAP`; lompatan ke panggung harus tetap sekitar 0,75 detik (jangan diregangkan), ekspresi ditambahkan di `show-watch.js`.
- Payung penonton berdiri di luar bangku supaya tidak menutupi panggung di ponsel tegak.

### Scene 5: Stella's Tree House (`treehouse`)

- Hutan ada di `woods.js`: satu mesh instanced per jenis tanaman; tajuk pohon dari `lobeGeometry`, digabung dengan `paintedGeometry` (warna per verteks, `finish.js`). Tanaman kecil hanya tumbuh di tempat `free(x, z)`.
- Film: `TREEHOUSE_FILM_MAP` mengatur tempo cerita, `FILM_GROW` saat hidung memanjang, `FILM_POP` saat hidung kembali pendek. Arah kepala Pinocchio lurus selama hidung tumbuh, karena kamera membidik sepanjang hidung.
- Stella keluar dari jendela sekecil kunang-kunang lalu membesar; di film ia memakai `stella.act`, bukan reaksi tap.
- Benda kecil dan jauh punya close-up di `TREEHOUSE_CLOSE_UPS`; bayangan dari `createSunShadows`.

### Scene 6: Playtime Island (`playtime`)

- Wahana, kereta, kapal, dan stan di `playtime.js` dan `playtime-fair.js` dibangun dengan `addPainted` (`finish.js`): satu mesh per bagian yang bergerak. Bagian yang menyala memakai `lit: false`.
- Wick punya `act` {talk, joy, gasp, wave, point, still, look}; dipakai juga di Scene 10.
- Lompatan trampolin memakai busur alami (4u(1-u)); di film lebih rendah (`FILM_LEAP`) dan diulang pada `FILM_LEAPS`. Detik lepas dan mendarat didaftarkan di `splashes` pada `tests/pinocchio-watch.test.mjs`.
- Kaki hanya berlari saat posisinya berpindah (`pace`). Wick dan Pinocchio berlari dari titik yang berdekatan.
- Lingkaran cahaya di tanah adalah warna verteks (`pools`), bukan lampu. Close-up di `PLAYTIME_CLOSE_UPS`.

### Scene 7: Big Blue Under the Moon (`shore`)

- Setelah berenang di pembukaan, Pinocchio kembali ke batunya (keputusan pengguna).
- Tokoh, perahu, mercusuar, kepiting, ombak: `shore.js`; paus `createBigBlue` di `characters.js` (`act`: `glad`, `look`; rahang, mata, sirip dan ekor bergerak sendiri). `buildBoat` juga dipakai scene 8. Laut: `createSeaMaterial` (riak dari normal map kecil); daratan jauh: `createNightLand`.
- Badan paus harus sebagian di bawah air (`float`) dan kepalanya sedikit naik (`lift`), supaya matanya di atas air.
- Film: lompatan dan renang berjalan dengan jamnya sendiri (`OPEN_SWIM`), tidak diperlambat; kapan ia terjun dicatat di `SHORE_FILM_SPLASH`. Di air badannya rebah (`pitch`) dengan gaya bebas.
- Close-up: `SHORE_CLOSE_UPS`.

### Scene 8: Inside the Whale (`belly`)

- Ruang perut, kolam, ikan dan perkemahan Geppetto: `belly.js`. Dinding hanya boleh menebal ke dalam, karena tes kamera memakai jari-jari `BELLY`.
- Film menempatkan semua tokoh sendiri lewat `stage` (null saat bermain); `place` mengatur tempat saat bermain dan saat dipeluk. Geppetto memakai `travel.sit`, `kneel` dan `hug`, seperti scene 2.
- Di akhir film semua naik perahu dan bersin meniup mereka ke laut; perpindahan ke perahu terjadi tepat di cut. Saat bermain perahu selalu kembali.
- Lilin (`createCandle`) dipakai bersama scene 2. Close-up: `BELLY_CLOSE_UPS`.

### Scene 9: The Brave Swim (`swim`)

- Semua benda di laut ikut naik turun lewat `createRoughSea` (warna dan normal ombak dihitung per frame di CPU, riaknya dari `createSeaMaterial`); pantainya `createHomeShore`.
- Perahunya sama dengan scene 8: `buildBoat` dengan `half` 1 dan -1. Dayung (`boat.row`) hanya ada di film, sebelum perahu pecah.
- Digabung dengan `mergeColoredParts` tanpa `faces`, supaya wajah Geppetto tetap berekspresi.
- Film: lompatan dan jatuhnya memakai waktu sebenarnya (lihat `SWIM_FILM_MAP`); saatnya ada di `splashes.swim` pada tes film. Close-up: `SWIM_CLOSE_UPS`.

### Scene 10: A Real Boy (`home`)

- Film menempatkan Pinocchio dan Geppetto sendiri lewat `stage`; saat bermain `place` yang mengaturnya. Perpindahan ke gantungan mantel dan kembali terjadi tepat di cut. Ia tetap boneka kayu sepanjang film.
- Digabung tanpa `faces`, supaya wajah Geppetto dan Stella berekspresi; jumlah mesh sekitar 656 dari batas 700, jadi jangan menambah mesh lepas di sini.
- Mantel baru adalah mantel lama yang diwarnai ulang (`NEW`). Bayangan dari `createWorkshopShadows`, close-up `HOME_CLOSE_UPS`.
- Kamera lebih dekat (`HOME_VIEW`) dan dinding kiri serta kanannya juga garis (`openSides`), supaya para sahabat di luar terlihat.

## Penutup dan AR

- `reading.js` dan `ar-adapter.js`; cara kerja AR ada di `docs/AR.md`.

- Mewarnai pada penutup saja: `coloring.js`, mengikuti `docs/COLORING.md`. Hanya boneka kayu Pinocchio (bukan bentuk manusia) yang diwarnai; pose depan, hidung pendek, wajah tetap. Play menggunakan bengkel scene 1, Pinocchio berdiri di atas karpet, Geppetto dan Chirp tidak diwarnai. Shadow di atas karpet mengikuti tinggi lompatan; klik hidung boleh memanjang di mode ini.
- Pemetaan bagian memakai nama mesh dan grup model asli; perubahan kostum atau hierarki harus menjaga tes `tests/pinocchio-coloring.test.mjs`.
- Puzzle (aturan umum di `docs/PUZZLE.md`): `puzzle.js` dan tempatnya `puzzle-square.js`, yaitu alun-alun scene 3 tanpa tenda boneka; anak memasang tenda itu kembali. Urutan: tenda, Geppetto, Pinocchio, Stella, Bruno, Wick, kuda goyang. Semua memakai reaksi tap cerita; hidung Pinocchio tidak tumbuh di sini.
- Puzzle petak umpet (user, 2027-01-01): Geppetto dan Stella di balik pohon lemon, Pinocchio di balik bangku, Bruno dan kuda goyang di balik peti dan tong, Wick di balik pot bunga (`HIDEOUTS` di `puzzle-square.js`), lalu melompat keluar; tenda jauh di tengah.
- Alun-alunnya naik landai lewat opsi `height` pada `buildSquareSet`, dan datar lagi sebelum deretan rumah (r 14). Opsi `houses` membuka celah di depan, tempat kamera ponsel tegak berada. Ukuran tokoh di `PUZZLE_PLACES` mengikuti tinggi masing-masing supaya skalanya sama.
- Puzzle keliling (user, 2027-01-02; `docs/PUZZLE.md`): kamera di tengah dan menoleh 180 derajat, benda melengkung di sekelilingnya dekat kamera, lantai datar, isi box acak. Ini menggantikan susunan puzzle lama di atas.
- Saat selesai: lonceng sekolah, jemuran, Chirp dan bebek ikut bergerak.
