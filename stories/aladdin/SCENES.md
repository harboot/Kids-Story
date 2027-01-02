# Aladdin and the Magic Lamp: catatan kode

Kategori Fairy Tales. Sepuluh scene, daftarnya ada di `metadata.js`. Kesepuluh scene memakai Watch sesuai `docs/WATCH.md`. Tiap film punya modul `*-watch.js`.

## Aturan

- Cerita sederhana: satu kejadian per scene (keputusan pengguna, 2026-12-24). Tokoh utama hanya lima: Aladdin, ibunya, Jin Lampu,
  Putri Badra, dan Penyihir. Tanpa jin cincin, Sultan, pernikahan, tukar lampu, atau istana terbang.
- Desain asli, bukan tampilan film Disney: tanpa rompi ungu, jin biru, monyet, harimau, burung beo, atau karpet terbang.
- `stage.js` — pembantu film: `createWalk`, `createCuts`, `createActor`, `closeUpOf`. Film yang sudah dikerjakan ulang memakai detiknya sendiri
  (`<SCENE>_FILM`, tanpa `timeMap`); orang hanya berpindah tempat saat potongan gelap.
- Kamera dekat (`…_CLOSE_UPS`) untuk benda kecil atau jauh harus lolos `assertCameraClear` di tes.

## Kamera

- Aladdin menjadi pusat kamera di setiap scene (`aladdinPose` di `camera.js`). Ketukan padanya bergantian memutar tiga aksi (`TRICKS`),
  masing-masing dengan kamera sendiri.
- Benda tinggi tetap di luar jarak putar kamera (6,9 di potret) atau tercatat di fungsi `…Ground`.

## Tokoh

- `cast.js` — `LOOKS`, `createCharacter`. Aladdin paling besar di antara tokoh yang bisa diketuk (tes). `wardrobe.js` — baju tiap tokoh
  (`dress…`, kain berlipat); `face.js` — wajah dengan ekspresi. `people.js` — pembangun tokoh, saluran pose (`POSES`) dan perasaan (`FEELINGS`).
- Tokoh berjubah panjang memakai `stride` lebih pendek, supaya kaki tidak menembus kain.
- Tokoh dengan `idle: 'strum'` selalu memegang alat musiknya; jangan memberinya pose tangan lain.

- Penyihir lebih tinggi dari Aladdin karena topinya (pengecualian ukuran); di tes ia dihitung sebagai `scenery`.
- Jin Lampu (`genie.js`, `createGenie`): asap ungu dan emas, janggut awan, tutup lampu sebagai topi. Jauh lebih besar dari Aladdin
  (pengecualian ukuran, `scenery` di tes). Scene mengatur `grow`, `hips`, `yaw`, `size`, `spout`, `smoke`, `look` (arah mata), dan `pose`.
  Warna dan nama grupnya dipakai `coloring.js` untuk mengenali bagian; bagian baru harus memakai bahan yang sudah ada.
- Topi Aladdin (`Stitched cap`) boleh melompat; scene yang memakainya harus mengembalikan `position.y`.

## Modul bersama

- `city.js` — `buildCity` (lapangan, rumah, istana jauh, bukit pasir), `createStrollers` (24 pejalan, instans). `bazaar.js` — kios dan benda
  yang bisa diketuk. `sky.js`, `props.js`, `crowd.js` — pembantu kecil.
- `market.js` — tenda kain, barang dagangan, dan layar peneduh.
- `silks.js` — pita sutra, kain bintang, bola benang, dan koin; semuanya digambar dari rumus.
- `desert-land.js` — pelengkap gurun (jalan tua, pohon, obor, kafilah) dan `sandHeight`, tinggi pasir.
- `desert.js` — `createDesert` (pasir, batu merah, kemah penyihir) dan pintu batu: `door.open`, `door.glow`, `door.shake` (0..1).
  `lamp.js` — `createLamp`, lampu tua untuk semua scene. `wonders.js` — percikan sihir, balon pikiran, dan tiga kejutan scene 2.
- `cavern.js` — `createCavern` (gua, lima pohon permata, `lights` per pohon, `beam`), untuk scene 3 dan 4.
  `cavern-land.js` — bagian gua yang jauh (lebih dari 12,4 dari tengah) dan `caveHeight`, tinggi lantainya. `jewels.js` — kupu-kupu permata,
  cincin kristal, dan sinar lampu.
- `smoke.js` — gambar dari asap dan awan tunggangan (scene 4).
- `rooftop.js` — `createRooftop` (teras, atap kota, lentera, bintang; istana dari `city.js`). `rooftop-home.js` — isi
  teras, atap tetangga, jalan di bawah, dan kota jauh. `feast.js` — meja, hidangan, dan tiga kejutan scene 5.
- `garden.js` — `createGarden` (pelataran, kolam panjang, istana, hewan; `bloom` membuka bunga). `jewel-magic.js` — permata hadiah, bunga raksasa,
  kelopak, dan pelangi.
- `new-palace.js` — `createNewPalace`, istana mini, bola cat, dan takhta. `night-hill.js` — `createNightHill` (bukit di atas kota, malam ke pagi,
  benda yang bisa diketuk). `addLawn` ada di `garden.js`.
- `moon-hall.js` — `createMoonHall` (aula istana di malam hari, dipan, tempat lampu, tirai lewat `curtain`), bisa dipakai lagi untuk scene 9.
  `clues.js` — huruf Z, jejak kaki, badai bantal, dan gambar bayangan.
- Pose `sleep` (mata tertutup) dan `sneak` ada di `people.js` untuk semua tokoh.
- `hideout.js` — `createHideout` (reruntuhan kuil di gurun, kursi besar, benda sihir). `night-tricks.js` — gelembung, kawanan buku, topi sulap, selimut.
- `lantern-bay.js` — `createLanternBay` (dermaga, jembatan, kota, lampu di air) dan `addHull` (lambung perahu). `lantern-magic.js` — lentera
  Aladdin, lentera langit (`show(rise, time)`), paus cahaya, gambar kembang api, dan pita cahaya.
- `music.js` — band gurun kecil (kecapi, seruling, siter, gendang tangan) dalam tangga nada hijaz, tanpa bas, dawai, atau akor lembut.

## Scene

### Scene 1: The Busy Bazaar (`bazaar`)

- Lapisan bintang di tengah lapangan masing-masing berbeda tinggi; jangan menyamakannya (z-fighting).
- Tiga gulungan kain (`Carried roll`) tetap di atas kios di mode Main; tengah meja dibiarkan kosong untuk itu.

### Scene 2: The Stone Door (`stone-door`)

- Pintu dan batu merah berada di z < -7,4, di luar putaran kamera. Di mode Main pintu selalu terbuka; ketukan menutupnya sebentar.
- Pasir datar sampai jarak 13,5, lalu bergelombang: benda yang lebih jauh harus mengikuti tingginya.

### Scene 3: The Jewel Garden (`jewel-garden`)

- Lampu tua adalah satu objek yang berpindah dari `Lamp stand` ke tangan kanan (`carry()`), setelah semua sendi digerakkan. Di mode Main
  Aladdin selalu memegangnya (`palm` = 1), jadi aksi baru tidak boleh memakai tangan kanan tanpa mengatur `over`.
- Kristal cincin yang terlalu dekat dengan tempat lampu dilewati otomatis.

### Scene 4: Hello, Genie! (`hello-genie`)

- Gua yang sama diputar (`turnCavern`), sehingga tangga dan pintu ada di belakang Aladdin; pohon yang menghalangi kamera ditiadakan (`without`).
- Titik pandang lebih jauh dan lebih tinggi dari scene lain supaya kepala jin selalu terlihat.
- Kemunculan jin harus heboh (pengguna, 2026-12-24): `eruption.js` memakai satu angka, detik sejak lampu meledak. Sinar cahaya tembus pandang
  dan awan asap condong ke belakang (`z` ke depan dikali 0,45) supaya Aladdin tidak tertutup.
- Aladdin naik awan: scene mengatur `hero.object.position.y` sendiri, karena `travel` tidak punya sumbu y.

### Scene 5: The Big Feast (`big-feast`)

- Teras atap rumah mereka; benda tinggi hanya di atap tetangga (jarak 9,5 atau lebih). Atap tetangga setinggi y = -0,06, jadi benda di sana berdiri di y = 0.
- Benda di teras sendiri lebih rendah dari tembok (0,6), karena kamera berputar di atasnya.
- Hidangan (`Dish 1` sampai `Dish 10`) dan mangkuk kosong diatur satu angka, `feast.show(arrive, from)`; `roof.evening` menyalakan lentera dan bintang.

### Scene 6: Princess Badra (`princess`)

- Permata hadiah adalah satu objek (`Gift jewel`, `place()`): di atas tangan Aladdin, menjadi liontin di dada Badra, lalu pelukis pelangi.
- `garden-land.js` berisi kebun di luar pelataran, hiasan depan istana, dan kota di luar tembok. Di dalam jarak 14,6 semua benda diam lebih rendah dari 0,5.
- Pemain film berdiri di dalam pelataran (jarak < 5,7): di luarnya ada petak bunga.
- Film memanggil reaksi merak dan gajah lewat `garden.targets`.
- Saat menari keduanya berputar mengelilingi `dance.centre`; Aladdin mulai dan berakhir tepat di (0, 0).
- Rumput lebih gelap daripada daun, dengan bercak tanah (keputusan pengguna untuk semua cerita).

### Scene 7: A Palace in One Night (`new-palace`)

- Istana terdiri dari 14 potong yang diatur satu angka, `palace.built`; `hill.day` mengubah malam menjadi pagi (langit, lampu, kabut, kota).
- Warna kubah diatur `palace.scheme`; tiap kubah diberi nama supaya tidak digabung dan warnanya boleh berubah.
- Sisi depan bukit (z > 5,5) tetap rendah (paling tinggi 1,1): kamera film mundur sampai ke sana.
- `hill-land.js` berisi lereng, lembah, dan `hillSlope`, tinggi tanah di luar rumput; rumah kota berdiri mengikuti tinggi itu.
- Ukiran dan balkon istana (`Palace trim`) adalah bagian dari potongnya, jadi ikut terbang; scene 10 memakai istana yang sama.
- Pinggul Aladdin saat duduk tetap di ketinggian berdiri, jadi takhta setinggi itu dan punya pijakan kaki.

### Scene 8: The Lamp Is Gone! (`lamp-gone`)

- Aladdin tidak boleh tidur di scene ini; ia sibuk melukis, dan ruangan harus penuh isi (pengguna, 2026-12-24).
- `studio.js`: `studio.painted` (0..1) menambah goresan lukisan satu per satu; `studio.hold` menaruh kuas dan palet di tangan atau di meja (`thrown`).
- `addHallDecor` berisi hiasan diam (bangku, spanduk, palem, lampu gantung). Benda tinggi berdiri di jarak 14 atau lebih.
- `hall-carvings.js`: ubin dinding, rusuk kubah, pola karpet, dan kota di balik jendela. Ruangan ini tertutup (daftar `CLOSED` di tes tempat luas).
- Rumah Penyihir (`L.magician`) adalah tempat sembunyinya di depan tirai dalam mode Main; di sana `palm` selalu 1 dan lampu mengikuti pergelangannya.
- Jejak kaki memakai jalur yang sama dengan jalan Penyihir (`ROUTE`).

### Scene 9: The Sleepy Magician (`sleepy-magician`)

- Penyihir tidak pernah bangun: `sit` dan `sleep` diisi tiap frame, dan ketukan memakai reaksi sendiri (`stir`), bukan reaksi tokohnya.
- Lampu adalah satu objek yang berpindah dari pangkuan Penyihir ke tangan kanan Aladdin (`holdLamp()`); setelah pembukaan `palm` = 1, jadi aksi
  yang memakai kedua tangan harus menurunkan `palm`. Asap jin selalu mulai dari corong lampu.
- Sisi depan (z > 6,2) tetap rendah (paling tinggi 1,1); tiang kuil hanya di samping dan belakang.
- `hideout-land.js`: gerbang kuil, oasis, bukit pasir, obor, dan benda kecil di lantai (di bawah 0,45).
- Dalam film asap jin pindah ke lampu saat burung hantu di layar, supaya tidak terlihat melompat.

### Scene 10: The Lantern Party (`lantern-party`)

- Penyihir tidur di perahu dan tidak bangun (reaksi `stir`, sama seperti scene 9); perahu, tokoh, dan selimut naik turun bersama (`bob`).
- Istana dari `new-palace.js` dipindahkan dan dibesarkan sebagai latar; ia bukan target ketuk di sini.
- Pesta harus ramai (pengguna, 2026-12-24): `party-boats.js` berisi `FLEET`, perahu dengan 2 sampai 5 orang, dan orang di tepi pantai.
  Semuanya instanced; `boats.cheer` membuat semua orang bersorak. Perahu baru harus lulus tes jarak di `tests/aladdin.test.mjs`.
- `bay-land.js`: bukit, tepi kota, dan meja pesta; benda di dermaga lebih rendah dari 0,6. Perahu baru juga perlu sisi kamera dekat (`BOAT_SIDES`).
- Permukaan air ada di `WATER` (-0,5); semua benda yang bisa diketuk mengapung di sana.

## Penutup dan AR

- File: `reading.js`, `ar-adapter.js`.
- Program AR ada di `AR_GENIE_STEPS`; lampu, jin, dan gambar asap memakai modul scene (`lamp.js`, `genie.js`, `smoke.js`).
- `genie.mouth` memakai koordinat dunia, jadi di AR harus diubah dengan `object.worldToLocal`; `hips` dan `spout` tetap dalam satuan cerita.
- Bayangan lunak mengecil saat jin di dalam lampu (`setHeight(1 - grow)`).
- `coloring.js`: halaman mewarnai dari halaman terakhir (user, 2026-12-28): jin di atas lampu tua (user, 2026-12-29: jin, bukan Aladdin), maks. 10 bagian (mata, mulut, permata warna asli).
  Mainkan: pasar scene 1 bersama Ibu, pembeli, dan penjual rempah; bergantian melambai, tertawa, membungkuk, bersorak.
  Tes: `tests/aladdin-coloring.test.mjs`.
- Puzzle pada penutup (`puzzle.js`, `puzzle-hill.js`) mengikuti `docs/PUZZLE.md`, susunan petak umpet: bukit scene 7 pada pagi hari, sebelum istana berdiri (`createNightHill` dengan `court: false`, lalu semuanya diangkat ke satu lereng landai). Urutan sesuai cerita: Aladdin, Ibu, penyihir, lampu, jin, Badra, istana. Yang bersembunyi (Aladdin, Ibu, penyihir, Badra) melompat ke `out`; jin mengintip dari balik semak. Istana adalah model scene 7 yang membongkar diri lalu tersusun lagi (`built`).
- Puzzle keliling (user, 2027-01-02; `docs/PUZZLE.md`): kamera di tengah dan menoleh 180 derajat, benda melengkung di sekelilingnya dekat kamera, lantai datar, isi box acak. Ini menggantikan susunan puzzle lama di atas.
