# Neil Armstrong: First Man on the Moon: catatan kode

Kategori Great People (`people`). Cerita tokoh nyata, sepuluh scene direncanakan; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Fakta harus akurat dan bersumber. Bulan berwajah ramah adalah rekaan dan muncul di setiap scene; setelah Neil mendarat, Bumi yang menggantikannya di langit.
- Perang Korea tidak dijadikan scene, hanya catatan orang tua di halaman penutup.
- Rupa tokoh rancangan asli, bukan meniru foto. Pesawat tanpa nama, nomor, atau logo.

## Kamera

- Neil menjadi pusat kamera (`neilPose` di `camera.js`). Ketukan padanya bergantian memutar tiga permainan (`TRICKS`).
- Benda tinggi tetap di luar jarak putar kamera (8,2 di potret) atau tercatat di fungsi ground scene.

## Tokoh

- `people.js`: `createPerson` (neil, maker = Neil berpiyama di scene 2, student = Neil 16 tahun di scene 3, tester = Neil berbaju terbang perak di scene 4, astronaut = Neil di scene 5, flyer68 = Neil di scene 6 (helm lewat `helmet`), dad, pilot; pengunjung lewat `townLook`), saluran pose di `POSES`; `bank` memiringkan badan saat pose `fly`.
  Ayah lebih tinggi dari Neil (pengecualian ukuran, `scenery` di tes).

## Modul bersama

- `crowd.js`: pengunjung yang bekerja atau berjalan (ketuk: berhenti dan menyapa); daftarnya di `visitors.js`. `does` menahan satu pose, `habit` untuk pekerjaan tangan.
- `moon.js`: `createMoonFace` menggambar wajah Bulan (jari-jari 5) di setiap scene kecuali 8 dan 9; `state.moon` membuatnya mengedip.
- `model-planes.js`: pesawat model kecil, enam bentuk (`n` memilih bentuk dan warna).

## Scene

### Scene 1: The Tin Goose (`first-flight`)

- 1936, Warren, Ohio: Neil sekitar enam tahun naik Ford Trimotor bersama ayahnya, yang ketakutan. Permainan di lapangan adalah rekaan.
- `flight.js` (tanpa THREE): rute pesawat `flightAt(u)`, dan `besideKeys` membuat kunci kamera yang terbang di samping jendela kanan. Mengubah rute berarti mengubah keduanya sekaligus.
- Pesawat terbang rendah di atas landasan (z -13,5, sayap sampai z -8,5) dan ladang di belakangnya: jangan taruh benda tinggi di sana.
- Neil dan Ayah di jendela adalah model kecil terpisah di `tin-goose.js` (`aboard`); tokoh aslinya disembunyikan selama terbang. Mereka duduk di jendela belakang (`GOOSE.seats`) supaya sayap tidak pernah menutupi mereka.
- `air-show.js`: pesawat lain, sebagian parkir di dalam putaran pesawat besar, sebagian terbang di atasnya (y 14 ke atas; kamera pembuka naik sampai sekitar 9,5).

### Scene 2: A Room Full of Planes (`model-planes`)

- Sekitar 1939, malam di kamar Neil. Kamar terbuka di depan (`ROOM` di `bedroom.js`); benda di lantai tetap di belakang z 2,6 karena kamera melihat dari depan.
- `FLEET` di `bedroom-friends.js` menentukan tempat pesawat gantung dan urutan munculnya; `state.finished` menghitung yang sudah jadi, `state.wind` angin kipas.
- Tidak ada pesawat gantung sebelum Neil selesai merakit pesawat di tangannya (permintaan pengguna): `fill` mulai setelah `show`. Bagian pesawat itu berupa grup (`parts` di `createModelPlane`).
- `mergeColoredParts` dijalankan saat semua pesawat terlihat, sebelum `reset`.
- `end` di `TRICKS` harus setelah pose terakhir selesai memudar (akhir `cheer` + 0,65), kalau tidak lengan tersentak.

### Scene 3: Wings Before Wheels (`airfield`)

- 1946, kota asal Neil di Ohio (`koneta.js`): jalan kota di kiri, lapangan terbang di belakang, jagung di sekeliling. Berkas `airfield.js` milik scene 1; dari sana hanya langitnya (`createSky`) yang dipakai.
- `champAt` di `wings-scene.js` memakai `createRound` dari `flight.js`; kamera pembuka terbang di samping pesawat, jadi benda tinggi tetap di luar putaran itu (barat sampai x -16, utara sampai z -28).
- Neil terbang sendirian: di dalam pesawat ia model kecil (`champ.js`, `aboard`), tokoh aslinya disembunyikan.
- Sepeda (`bicycle.js`) diparkir di lingkaran yang dilaluinya saat permainan `bike`.

### Scene 4: The Rocket Plane (`rocket-plane`)

- 1960-1962, danau kering di California: pesawat besar membawa pesawat roket biru keabuan (pengguna 2026-12-26: jangan terlalu hitam) di bawah sayap, lalu melepasnya. Pesawat roket mendarat dengan luncuran di danau (tanpa nama atau nomor).
- `rocketAt(t)` di `rocket-scene.js` = putaran `createRound` ditambah kenaikan roket; `darkAt` mengubah tinggi menjadi gelapnya langit (`createAltitudeSky` di `mojave.js`, bukan `createSky` scene 1).
- Selama menggantung, kamera melihat sedikit dari bawah dan keempat mesin dipasang jauh di ujung sayap, supaya Neil tidak pernah tertutup. Roda pesawat roket (`Rocket gear`) masuk selama terbang.
- Pesawat roket tidak bisa lepas landas sendiri: permainan `carrier` menampilkan keduanya terbang lewat.

### Scene 5: The Spinning Spaceship (`gemini`)

- 16 Maret 1966, di orbit: kapsul dua kursi (terbuka di sisi dekat, `gemini.js`) bergandengan dengan Agena, berputar, lalu Neil menghentikannya. David Scott ikut.
- Neil, David, kapsul, dan Agena adalah anak `Craft`; `Spinning pair` memutarnya. `spinAt(t)` memberi tepat tiga putaran dan berhenti tegak.
- Cangkang kapsul hanya di sisi jauh (-z) supaya astronaut tidak tertutup.
- Pengguna 2026-12-26: kapsul tertutup, sisi depan kaca bening dengan rangka (`Capsule glass`), jangan terbuka. Bumi = salinan Bumi scene 10 Profesi (`earth.js`, `earth-day.webp`, `earth-info.webp`).

### Scene 6: The Flying Bedstead (`moon-trainer`)

- 6 Mei 1968, Ellington dekat Houston: mesin latihan berkaki empat (`trainer.js`) naik, miring, Neil melontarkan diri dan turun dengan parasut tanpa cedera. Tidak ada ledakan, hanya debu; truk pemadam datang.
- `trainerAt(t)` dan `neilAt(t)` di `trainer-scene.js` menentukan jalannya. Selama terbang, Neil model kecil di kursi; setelah lontaran, tokoh asli (`neil.object.position.y`).

### Scene 7: Three, Two, One! (`launch`)

- 16 Juli 1969, pantai Florida: Neil, Buzz, dan Michael berjalan, melambai, lalu naik roket (mereka disembunyikan, `board`); roket di seberang air menghitung tiga lampu lalu naik (`rocketHeight`).
- Roket desain sendiri tanpa bendera atau tulisan (`cape.js`). Kamera berkunjung ke menara memakai `watch()`; asap memakai instances.
- Pengguna 2026-12-26: setelah naik roket, Neil, Buzz, Michael tidak tampak lagi. Kamera pembuka mendekat rendah ke roket (dongak), lalu pulang ke pantai; roket tetap terbang di langit. Ketuk roket: naik, sorakan, Bulan mengedip.

### Scene 8: The Eagle Lands (`eagle`)

- 20 Juli 1969: Eagle melayang di atas batu besar (`BOULDERS`) lalu mendarat di [0, 0] yang rata (`eagleAt`). Columbia dan bintang jatuh di langit.
- Pengguna 2026-12-26: bentuk Eagle mengikuti foto NASA (`eagle.js`); isi Eagle tidak diperlihatkan; tanpa petugas NASA/layar Houston; tanpa Bulan bergambar wajah. Bumi = `createSkyEarth` (`earth.js`). Ketukan ada di Eagle.

### Scene 9: One Small Step (`first-step`)

- 20 Juli 1969: Neil turun tangga, melompat ke debu, berjalan meninggalkan jejak (`stepAt`, grup `Step print`), lalu menancapkan bendera (`flag.js`).
- Pengguna 2026-12-26: belum ada benda lain di Bulan; hanya Neil; tanpa Bulan bergambar wajah.
- Jebakan: `span()` di core tidak dibatasi 0 sampai 1. Kalau dipakai tanpa `smooth`, batasi dulu (`clamp`).

### Scene 10: Good Night, Moon Friend (`farm`)

- 1970-an, pertanian Neil di Ohio: Neil berjalan ke mahasiswanya, pesawat kertas terbang satu putaran (`planeAt`), lalu Bulan mengedip dan kunang-kunang naik.
- Pesawat kertas diam dengan hadap `PI / 2`, sama dengan awal dan akhir putarannya, supaya tidak meloncat.
- Pengguna 2026-12-26: pesawat kertas menutupi kepala Neil; sekarang diam di samping tangannya, rendah dan kecil.

## Penutup dan AR

- `ar-adapter.js`, hanya di halaman penutup `full-story` (`reading.js`, teks Indonesia di `lang/id.js`): roket (`createRocket`) menghitung, naik sedikit (`AR_RISE`), lalu turun lagi. Pengguna: jangan terbang terlalu tinggi, dan tanpa Bulan. Api dipotong supaya tidak menembus lantai.
