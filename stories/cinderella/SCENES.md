# Cinderella: catatan kode

Dongeng Charles Perrault (Fairy Tales). Judul dan teks kartu ada di `metadata.js`.

Scene 1–10 memakai modul `*-watch.js` sesuai `docs/WATCH.md`.

## Aturan

- Desain asli, bukan tampilan film: rambut cokelat berkepang, rok merah bata bertambal; tikus tidak berbaju dan tidak bicara. Gaun pesta
  nanti emas dan perak, bukan biru.
- Saudara dan ibu tiri sombong dan konyol, tidak kejam; di akhir cerita mereka dimaafkan.
- Scene 3: Cinderella hanya melihat dari jendela kamarnya kereta di depan rumah yang siap berangkat; ia tidak membantu saudara tirinya
  berdandan (keputusan pengguna, 2026-12-24).
- Scene yang sudah diperbarui (daftar di bagian Scene: "film baru") memakai detik filmnya sendiri: `*_FILM` berisi awal tiap kalimat, `*_STEPS`
  kejadian; tidak ada `timeMap`. Belum ada rekaman narasi, jadi waktu dan teks masih boleh diubah.
- Benda kecil atau jauh mendapat close-up saat diketuk (`*_CLOSE_UPS`, `closeUpPlan`); tidak selama film.
- Semua scene memakai `mergeColoredParts`. Bahan yang warnanya berubah harus `userData.recolors`, bagian yang bergerak harus bernama atau
  punya grup sendiri.

## Kamera

- Cinderella menjadi pusat kamera di setiap scene (`cinderellaPose` di `camera.js`). Ketukan padanya bergantian memutar tiga aksi (`WONDERS`).

## Tokoh

- `people.js` — `createPerson(..., 'cinderella' | 'prunella' | 'marigold' | 'stepmother' | 'herald' | 'coachman' | 'godmother' | 'ball' | 'prince' | 'king')`; saluran pose di `POSES`, tampilan di `cast.js`. Rok ada di grup
  `Skirt` yang memendek saat berlutut. Tinggi Cinderella 2,12 supaya tetap paling besar di antara tokoh, selain pangeran.
- Sendi `head` ada di leher. Kacamata, topi, mahkota, dan hiasan rambut dipasang di grup `headdress` (tengah kepala, di antara telinga), bukan
  langsung di sendi itu.
- Pangeran setinggi Cinderella (keputusan pengguna, 2026-12-24), jadi di tes ia dihitung `scenery`.
- `guests.js` — `createGuests`: tamu pesta di scene 6 dan 10 (`clap`, `wave`, `gaze`, `hop`), satu bidang ketuk. Tempat mereka ada di
  `BALLROOM.company` dan `BOWER.company`; tiap tamu hanya menggerakkan lengan, kepala, dan seluruh badannya supaya hemat mesh.
- Sapu Cinderella selalu melewati tangan kanannya, jadi ia melambai dan memberi roti dengan tangan kiri. Kalau pose lengan kanan diubah,
  periksa jarak tangan kiri ke gagang (`sweep`, `waltz`).
- Dansa berpasangan: Cinderella memakai `waltz`, pangeran `lead`, berhadapan sejauh `HOLD`. Sudut `LEAD` dihitung untuk tinggi dan jarak itu;
  kalau salah satunya diubah, hitung ulang.
- `horse.js` — kuda istana (`walk`, `bow`, `low`, `look`). `COACH_HORSE` adalah kuda kereta keluarga. `mount(THREE, seat, rider, yaw)`
  mendudukkan tokoh di `horse.saddle` atau kursi kereta; pakai pose `ride`.
  Badan, leher, dan kaki kuda dibuat dengan `loft`.
  Kuda boleh lebih besar dari Cinderella, jadi di tes ia dihitung `scenery`.
- `animals.js` — `createMice`: enam tikus, satu bidang ketuk. Scene memberi tujuan dengan `mice.go(i => ({ x, y, z, yaw }))` dan mereka
  berlari sendiri; `place()` langsung menempatkan. `createCat`.

- `wardrobe.js` — jahitan pakaian: `tailor` (kain mengikuti badan), `skirt` (lipit, lapis, pita), `bodice`, `makeUp`, `strand`, `plait`. Baju
  baru dibuat dengan ini di `cast.js`. Kepang dipasang di dada dan mengikuti permukaan badan, jangan di `hips` (tenggelam di badan).
- Saluran pose akting: `cheer`, `carry`, `scrub`, `lean`, `nod`, `talk`, `joy`, `sad`, `cross`, `wow`, dan `travel.look` (menoleh, bertanda).
  `person.broomAway` menyimpan sapu dan membebaskan tangan kanannya; ubah hanya di potongan gelap.
- `blocking.js` — `createPart(marks)` (jalan dari titik ke titik dengan langkah yang cocok dengan kecepatannya) dan `playCues` (suara film).
- Wajah Cinderella (`cleanFace` di `core/wardrobe.js`) bersih: tanpa bintik, noda jelaga, atau pipi timbul (di HP terlihat seperti jerawat dan tompel).

## Modul bersama

- `greenery.js` — alam di sekitar scene luar: `createGreenery(season: 'day' | 'night' | 'dawn', open, trees)` (rumput, bunga, semak, tiga jenis
  pohon, dua deret bukit; semuanya instance). `open` tempat rumput, `trees` tempat pohon; sisakan celah ke istana jauh.
- `masonry.js` — lantai batu (`flagstones`) dan dinding plester tidak rata (`plasterWall`).

- `cookroom.js` — dapur (`ROOM`, `roomGround`), pemandangan jendela dengan istana jauh, dan `createFireDream` (percikan api yang menggambar).
- `yard.js` — halaman depan rumah (`YARD`, `yardGround`, `createYard`); `yard.house.door` 0..1 membuka pintu. Jendela lengkung di atap adalah kamar
  Cinderella (untuk scene 3). Rumah itu padat: orang di balik pintu tersembunyi oleh dindingnya. Rumput harus lebih gelap daripada daun.
- `palace.js` — istana jauh, dipakai dapur dan halaman.
- `invitation.js` — undangan yang bisa menjadi burung kertas (`bird`), dan gaun pura-pura dari seprai (`createPretendGown`).
- `attic.js` — kamar loteng Cinderella (`ATTIC`, `atticGround`, `createAttic`); lantainya di y = 0 dan halaman di luar jendela di `ATTIC.outside`.
- `coach.js` — kereta terbuka keluarga tiri dengan dua kuda dan kursi (`seats`).
- `ballroom.js` — aula bundar istana (`BALLROOM`, `stairY`, tamu yang berdansa dengan `guests.dance`, `createFireworks`).
- `stairs.js` — tangga dan halaman istana, menara jam (`STAIRS`, `stairsY`, `stepSpot`, `tower.ring`, `tower.strike()`, `fountain.dance`, `NUMERALS`).
- `forest.js` — jalan hutan saat fajar (`FOREST`, `createForest` dengan `rabbits.gather`, `createFawn`).
- `parlour.js` — ruang tamu bersisi delapan (`PARLOUR`, `PARLOUR.chair`), jadi kamera bisa berputar penuh di dalam ruangan.
- `bower.js` — taman pernikahan (`BOWER`, `bells.ring`, `maypole.spin`, `createFlock` untuk merpati yang membentuk hati).
- `slipper.js` — sepatu kaca (`createSlipper`), dipakai di kaki `ball` dan sebagai benda lepas.
- `pond.js` — tepi kolam bercahaya bulan (`POND`, angsa dengan `heart`, teratai dengan `glow`).
- `golden-coach.js` — labu yang menjadi kereta emas (`grow`) dengan dua kuda dari tikus (`awake`); pakai lagi di scene berikutnya.
- `garden.js` — kebun labu malam hari dan orang-orangan sawah.
- `wishes.js` — bayangan di dinding dan sepatu dari bintang.
- `props.js`, `sky.js`, `audio.js` (semua suara), `music.js` (satu lagu per scene; nada `CINDERS` ikut di setiap scene).

## Scene

### Scene 1: The Girl by the Fire (`hearth`)

- Film baru. Ruangan tertutup, tanpa peta luas; perabot kecil menjadi satu mesh `Kitchen things` di `furnish` (`cookroom.js`).
- File: `hearth-scene.js`. Saudara tiri masuk dari lorong di balik pintu; benda tinggi jangan ditaruh di antara kamera depan dan pintu itu.
- `WONDERS`: `waltz` (berdansa dengan sapu), `dream` (istana lalu kereta dari percikan api), `tower` (menara tikus, `TOWER`).
- Jam, labu, dan istana di jendela sengaja mendahului scene berikutnya.

### Scene 2: The Royal Invitation (`invitation`)

- Film baru, sama seperti scene 1.
- File: `invitation-scene.js`. Kamera berputar penuh; benda tinggi harus di luar jari-jari 7,6 dari Cinderella (layar tegak memakai 6,5).
- `WONDERS`: `gown` (seprai dibawa merpati menjadi gaun), `letter` (undangan menjadi burung kertas), `bow` (kuda memberi hormat).
- Undangan mengikuti pergelangan tangan yang memegangnya, jadi `carry` dipanggil setelah semua tokoh diperbarui. Setelah opening, ibu tiri tetap
  memegangnya (`show`).
- Saat terompet dibunyikan, `horse.low` menurunkan leher kuda supaya kepalanya tidak menembus terompet.

### Scene 3: Left Behind (`goodbye`)

- Film baru. Ada satu shot dari luar jendela: depan rumah (`House front` di `attic.js`) ada karena itu.
- File: `goodbye-scene.js`. Kereta hanya berdiri siap berangkat dan tidak pergi (keputusan pengguna); jangan buat keberangkatannya di sini.
- Dari kamera bermain, bagian atas kereta terlihat lewat jendela. Jangan menaruh benda tinggi di depan jendela, dan jangan menaikkan ambangnya.
- `WONDERS`: `shadows` (bayangan tangan), `star` (sepatu dari bintang), `bounce` (tikus melompat di kasur).

### Scene 4: The Fairy Godmother (`godmother`)

- Film baru.
- File: `godmother-scene.js`. Kereta berdiri di luar jari-jari kamera (7,1). Dua tikus pertama (`mice.crew[0]`, `[1]`) menjadi kuda dan tetap
  tersembunyi setelah itu; empat lainnya tetap tikus.
- Tongkat ibu peri ada di tangan kanannya; `cast` sekitar .3 berarti siap, 1 berarti mengayun.
- `WONDERS`: `lanterns` (labu kecil melayang), `float` (Cinderella terangkat bintang), `scarecrow` (orang-orangan sawah menari).

### Scene 5: The Glass Slippers (`gown`)

- Film baru. Angsa, dan teratai ada di `pond.js`; kolam dibiarkan tanpa pohon supaya istana jauh terlihat.
- File: `gown-scene.js`. Ada dua tokoh di tempat yang sama: `cinderella` (baju lama) dan `ball` (gaun pesta); saat berputar, keduanya
  bertukar tampil. Sesudah opening hanya `ball` yang tampil, dan dialah sasaran ketuk `cinderella`. Scene berikutnya cukup memakai `ball`.
- `ball` tidak memegang sapu, jadi `waltz` membuka kedua lengannya.
- `WONDERS`: `steps` (jejak kaca bercahaya), `moths` (sayap dari ngengat perak), `swans` (dua angsa membentuk hati).

### Scene 6: The Royal Ball (`ball`)

- Film baru. Dansanya satu gerak menerus (`TURNS` putaran) dari kaki tangga sampai akhir film, jadi potongan shot tidak memutusnya.
- File: `ball-scene.js`. Pasangan dansa digerakkan sebagai satu benda (titik tengah dan sudut, `couple`). Tangga di belakang: tinggi tokoh
  mengikuti `stairY`. Langit-langit terbuka (kubah kaca) supaya kembang api terlihat; jangan gantung apa pun di tengahnya.
- Musiknya bertempo tiga (`beatsPerBar: 3`), satu-satunya di cerita ini.
- `WONDERS`: `petals` (seluruh aula berdansa dalam hujan kelopak), `fireworks`, `mice` (tikus ikut berdansa).

### Scene 7: Midnight! (`midnight`)

- Film baru. Dua belas dentang tersebar (`STROKES`) sampai Cinderella pergi. Sesudah film ia kembali menunggu di halaman untuk mode Main.
- File: `midnight-scene.js`. Tinggi tokoh mengikuti `stairsY`, yang tepat setinggi anak tangga di tengah tiap anak tangga. Pintu istana adalah
  lubang sungguhan; tokoh menunggu di balik dinding di sampingnya.
- Yang tertinggal adalah sepatu kaca kaki kiri: grup `Glass slipper` di `leftAnkle` disembunyikan dan `Lost slipper` yang tampil. Sesudah
  opening pangeran memegangnya; Cinderella masih memakai sepatu kanan.
- Sihir belum hilang di sini: kereta dan gaun tetap utuh sampai scene berikutnya.
- `WONDERS`: `numbers` (angka jam mengelilinginya), `rose` (tikus membawa sepatu dari mawar), `fountain` (air mancur ikut menari).

### Scene 8: Only a Pumpkin (`pumpkin`)

- Film baru. `forest.light` (berkas cahaya) ikut naik bersama matahari di `dawn`. Di akhir film ia berjalan pulang; mode Main mulai lagi di tengah.
- File: `pumpkin-scene.js`. Kebalikan scene 4 dan 5: `coach.grow` dan `coach.awake` turun ke 0, dan `ball` bertukar dengan `cinderella`.
  Mulai di sini keenam tikus tampil lagi.
- Cinderella tidak membawa sapu (`createPerson(..., { broom: false })`), karena kedua tangannya memeluk sepatu kaca yang tersisa
  (pose `hug`).
- `WONDERS`: `rainbow` (cahaya fajar lewat sepatu menjadi pelangi), `roll` (labu menggelinding dengan tikus di atasnya, `coach.roll`), `friends` (anak rusa dan kelinci).

### Scene 9: The Slipper Fits (`slipper`)

- Film baru. Ruangan tertutup, tanpa peta luas; hiasan kecil ruang tamu menjadi satu mesh `Parlour details` (`fix` menaruh benda di dinding ke-`i`).
- File: `slipper-scene.js`. Duduk di kursi memakai pose `ride` dan menurunkan `object.position.y` (`seatAt`).
- Pangeran membawa sepatu kiri, Cinderella menyimpan yang kanan. Letak sepatu pangeran di opening dihitung di `carry` setelah semua tokoh
  diperbarui. Sesudah opening Cinderella memakai keduanya (`Worn slipper`).
- `WONDERS`: `tap` (sepatu menari sendiri), `sleigh` (tikus menarik sepatu sebagai kereta luncur), `memory` (gaun pesta kembali untuk satu waltz).

### Scene 10: Happily Ever After (`wedding`)

- Film baru. Hiasan taman menjadi satu mesh `Wedding details` (`createRosePainter` di `bower.js` membuat mawar). Scene ini dekat batas 700 mesh; tambahkan hiasan hanya ke sana.
- File: `wedding-scene.js`. Cinderella memakai `ball` ditambah kerudung dan mahkota mawar (`dressBride`); buketnya di tangan kanan (`show`).
- Keluarga tiri meminta maaf dan dimaafkan; jangan membuat mereka dihukum atau diusir.
- `WONDERS`: `bouquet` (ibu tiri yang menangkap buket), `doves` (merpati membentuk hati), `round` (semua menari melingkari pengantin).

## Penutup dan AR

- File: `reading.js`, `ar-adapter.js`.
- Program AR ada di `AR_CINDERELLA_STEPS`. Dua figur (`cinderella` tanpa sapu, `ball`) berdiri di tempat yang sama dan bertukar pada `AR_CHANGE_SWAP`, saat cahaya menutupi keduanya sepenuhnya.
- Hanya Cinderella dan sepatu kacanya; jangan menambah lantai, ibu peri, atau benda lain.
- `coloring.js`: halaman mewarnai dari halaman terakhir (user, 2026-12-28): Cinderella bergaun pesta dan sepatu kaca,
  maks. 10 bagian (kerah ikut korset, kancing emas warna asli). Mainkan: aula dansa scene 6 bersama pangeran dan tamu; bergantian memberi hormat, melambai, berputar.
  Tes: `tests/cinderella-coloring.test.mjs`.
- Puzzle pada penutup (`puzzle.js`, `puzzle-garden.js`) mengikuti `docs/PUZZLE.md`, susunan petak umpet, di taman istana dari scene 10 tanpa tamu
  (`createGardenRound` di `bower.js` dipakai bersama). Urutan sesuai cerita: tikus, ibu peri, labu, kereta emas, pangeran, sepatu kaca, Cinderella.
  Saat selesai, merpati membentuk hati. Tes: `tests/cinderella-puzzle.test.mjs`.
- Puzzle keliling (user, 2027-01-02; `docs/PUZZLE.md`): kamera di tengah dan menoleh 180 derajat, benda melengkung di sekelilingnya dekat kamera, lantai datar, isi box acak. Ini menggantikan susunan puzzle lama di atas.
