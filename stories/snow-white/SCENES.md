# Snow White and the Seven Dwarfs: catatan kode
## Aturan
- Adaptasi dongeng Grimm versi domain publik, bukan desain adaptasi film. Rancangan disetujui pengguna 2026-12-27: 10 scene dan satu penutup; hanya penutup memiliki AR.
- Tambahkan scene ke metadata, terjemahan dan daftar factory hanya setelah selesai agar tidak ada placeholder yang dapat dibuka.
## Kamera
- Semua scene memakai film Tonton dari tombol sinematik. Stop dan akhir film mengembalikan pose Play.
- Scene yang sudah diperbarui (ditandai "film baru") memakai detik filmnya sendiri: `*_FILM` awal tiap kalimat, `*_STEPS` kejadian, tanpa
  `timeMap`; orang berpindah tempat hanya di potongan gelap. Belum ada rekaman narasi, jadi waktu dan teks masih boleh diubah.
- Benda kecil atau jauh mendapat close-up saat diketuk (`*_CLOSE_UPS`); tidak selama film atau adegan ketukan.
- Taman dapat diputar 360 derajat. Kastil berada di luar orbit; jangan menambah benda tinggi dalam jalur kamera.
## Tokoh
- `figure.js` (kini di `core/figure.js`, berkas di sini hanya meneruskannya) — `createFigure(THREE, parent, kit, look, { x, z, yaw, sound })`: mesin akting untuk semua tokoh tinggi. `look` berisi ukuran,
  rambut, pakaian (`dress`), ketukan (`reactions`) dan saluran tambahan (`channels` + `pose`). Pose `travel` 0..1 ada di `POSES`; `look` (-1..1)
  menoleh. Langkah mengikuti kecepatan di tanah. `holds: true` untuk yang tangan kanannya memegang barang (melambai dengan tangan kiri).
  `sleep`: scene merebahkan `object` (`rotation.z = PI / 2`), badan berbalik telentang sendiri; `look.lie` menurunkannya agar tidak melayang.
- `characters.js` — Putri Salju: gaun merah anggur di atas krem, renda emas, mahkota daun emas dengan beri merah, rambut hitam panjang.
  Opsi `cloak: true` memakai jubah perjalanan hijau. Jangan mendekati desain film (korset biru, rok kuning, pita merah, rambut pendek).
- Wajah semua tokoh bersih (`cleanFace` di `core/wardrobe.js`): tanpa bintik atau pipi timbul; warna bibir mengubah bahan `mouth`.
- Tokoh memakai kit tanpa `flatShading` (`cast` di scene); dunia boleh `flatShading`.
- `animals.js` — kelinci (`go`, `place`, `up`, `nibble`), burung di tempat minum (`visit` 0..1 menuju `spot`, misalnya tangan Putri Salju) dan kupu-kupu instanced.
- `royal-staff.js`: dua pelayan, dua tukang kebun dan dua pengawal; `cue` untuk akting film.
## Modul bersama
- `garden.js`: taman, topiari dan lengkung mawar (satu mesh), air mancur, `gardenGround`. Lanskap dari `core/greenery.js`.
- `wonders.js` — adegan kecil bergantian pada ketukan tokoh utama, masing-masing dengan kamera sendiri.
- `castle.js`: istana di atas bukit (scene 1 dan 10): banyak menara beratap merah muda, jalan berkelok ke gerbang dan
  kota kecil di kaki bukit. Desain asli; jangan meniru istana film.
- `music.js` skor instrumental asli melalui engine yang sudah ada; `audio.js` efek suara.
## Scene
### Scene 1: The Princess of the Kingdom (`royal-garden`)
- Film baru (11 kalimat). Ketukan Putri Salju bergantian: burung biru hinggap di tangannya, atau berputar dalam kelopak mawar.
- Ratu di balkon (`Queen on the balcony`) hanya terlihat di film. `gardenGround` lebih rendah di lereng depan istana agar kamera bisa melihat balkon.
- `flower-garden.js`: parterre, jalur batu dan pot dalam batch instance. Jaga jalur dan pusat kamera bebas; staf di pinggir petak, pengawal di pintu masuk (pengguna 2026-12-27).
- Bayangan dari satu peta (`createSunShadows`), dipanggil terakhir setelah penggabungan; pohon, rumput dan kelopak tidak melempar bayangan.
### Scene 2: The Magic Mirror (`magic-mirror`)
- Film baru (11 kalimat). Ketukan cermin bergantian: memperlihatkan Putri Salju, atau roh cermin berbicara. Gagak (`createRaven`) dan perapian mendapat close-up.
- `queen.js` — `createQueen`: gaun plum, mahkota zamrud, kerah tegak, jubah biru malam. `update(dt, { ask, shock, resent })` bentuk singkat; tanpa argumen kedua memakai `travel` biasa.
- `mirror-room.js`: ruangan tertutup; jendela memperlihatkan kebun dan bukit saja. Cermin: `update(dt, { magic, reveal, talk, greet })`. Gambaran Putri Salju
  di kaca adalah model aslinya yang dipipihkan (skala z kecil), bukan NPC yang dapat diketuk.
### Scene 3: The Huntsman (`huntsman`)
- Film baru (11 kalimat). Ketukan pemburu: menunjuk jalan aman. Ketukan Putri Salju bergantian: anak rusa datang untuk dibelai, lalu reaksi biasa.
- `huntsman.js` — `createHuntsman`: rompi kulit, jubah hijau lumut, topi berbulu, janggut. Tanpa senjata atau adegan kekerasan.
- `createFawn` (`animals.js`): `go`, `place`, `graze`, `nuzzle`.
- `forest.js` adalah hutan bersama (scene 3, 4, 6, 8, 9): `dusk`, `clear(x, z)` untuk tempat kosong, `beams` untuk berkas cahaya. Daun lebih gelap di bawah
  (warna verteks). Jaga batang pohon di luar orbit kamera; tanah datar di area cerita.
### Scene 4: The Little Cottage (`little-cottage`)
- Film baru (12 kalimat); tidur di tempat tidur ketujuh seperti dongeng Grimm. Ketukan Putri Salju bergantian: menyapu sambil berputar, mengagumi meja. Ketukan sapu selalu menyapu.
- `cottage.js` adalah pondok bersama (scene 4, 6, 8): `dinner` (meja lebih lebar), `exterior` (dinding depan untuk kebun), `facade` (dinding depan sebagai grup `front`,
  hanya terlihat saat kamera film di luar), `lit` (jendela menyala). `smoke.update(dt)` untuk asap cerobong. Tanpa `facade`, bagian depan hanya garis.
- `cottage-details.js`: sirap, batu, mawar, rempah, topi dan `carvedBed`. Tempat tidur ketujuh (`LONG_BED`) sengaja panjang agar Putri Salju muat.
- Bangunan tidak melempar bayangan (`keep`), supaya ruangan tidak gelap. Pintu membuka ke luar sampai sisi kanan: jangan taruh benda di sana.
- Sapu mengikuti socket tangan Putri Salju; dasarnya tetap di atas lantai.
### Scene 5: The Seven Dwarfs (`seven-dwarfs`)
- Film baru (11 kalimat): perkenalan dengan nama, gerobak penuh, pulang berbaris saat matahari terbenam. Ketukan kurcaci memakai close-up; gerobak memutar adegannya.
- `dwarfs.js`: tujuh desain asli (Oak, Pip, Flint, Moss, Berry, Pebble, Spark) di atas `figure.js`; topi, janggut, pakaian dan pekerjaan berbeda. Opsi `mining` (alat di tangan kanan),
  `dinner` (sendok), `watching`, `celebrating`. Saluran tambahan: `work`, `sit`, `eat`, `watch`, `hope`. Melambai dengan tangan kanan, kecuali memegang barang.
- Batas AR 300 mesh dan 65.000 segitiga untuk tujuh kurcaci: hitung ulang sebelum menambah detail.
- `crystal-mine.js`: lembah, portal tambang, rel, halaman kerja (`Mine yard props`, satu mesh). Benda tinggi di luar orbit. Tanah naik di luar radius 13: barisan harus tetap di dalamnya.
- Tujuh kurcaci sama-sama tokoh utama (pengecualian ukuran tokoh utama).
### Scene 6: Dinner at the Cottage (`cottage-dinner`)
- Film baru (11 kalimat): pulang, menemukan Putri Salju tertidur, mengajak tinggal, makan, menari, pesan Oak. `PLACES` berisi posisi ketujuh kurcaci per bagian film.
- Ketukan Putri Salju: menghidangkan sup dan semua bersorak. Ketukan alat musik: ia ikut menari.
- Lima kurcaci duduk (`sit`, `eat`), Moss dan Berry menari di sisi depan yang lapang. Skala kurcaci 1,13 agar tetap mudah diketuk saat duduk.
- Dinding depan dan pintu hanya terlihat di shot pertama film; setelah itu kamera berada di depan.
### Scene 7: The Queen's Secret Workshop (`secret-workshop`)
- Film baru (10 kalimat): cermin kecil, kuali, apel, penyamaran, berangkat. Ketukan Ratu: sebentar kembali ke wujud asli. Ketukan kuali: apel dibuat lagi.
- `disguised-queen.js`: nenek pengembara asli di atas `figure.js`, juga dipakai di scene 8. `basket` menaruh keranjang di lengan kiri; `basket.visible = false` membebaskan lengan itu.
- Satu target `queen` untuk kedua model: hit area, pusaran dan selubung berada di grup `Queen magic` yang mengikuti dia. Ruang tertutup, tanpa peta luas.
- `createHandMirror`: cermin bicara dengan gambar Putri Salju. Sihir fiktif ramah anak, tidak ada resep racun.
### Scene 8: The Enchanted Apple (`enchanted-apple`)
- `cottage-garden.js`: taman bunga, kebun sayur, gapura mawar, sarang lebah, jemuran tujuh baju kecil, alas piknik. Pondok memakai `exterior: true`; panggil `cottage.smoke.update(dt)`.
- Play dimulai saat Putri Salju sudah tidur di alas piknik; ketukan tidak pernah membangunkan dia (itu milik scene 10). Apel: sihir diperlihatkan lagi. Putri Salju: hewan menghibur dia.
- Satu apel nyata: `pose.out`, `given`, `down` (0..1) membawanya dari keranjang ke tangan nenek, ke tangan Putri Salju, lalu ke rumput. Jangan membuat apel kedua.
- Berbaring: `kneel` dulu, lalu `rotation.z` perlahan dengan kanal `sleep`; adegan mengatur tinggi objek setelah `update`. Oak hanya tampil di film.
### Scene 9: The Sleeping Princess (`sleeping-princess`)
- `sleeping-clearing.js`: taman hutan melingkar dan tempat tidur kaca. Pane kaca bukan target pick (`pickObject: rest.frame`), jadi ketukan menembus kaca ke Putri Salju.
- `rest.update(dt, glow, night)`: `night` 1 menyalakan lentera dan kunang-kunang; adegan mengatur lampu matahari dan hemisphere. Malam hanya di satu shot film, kamera melihat ke bawah karena langit tidak berubah.
- `prince.js`: pangeran asli di atas `figure.js`, selempang merah anggur senada gaun Putri Salju; juga dipakai di scene 10.
- Kurcaci memakai opsi `watching: true` (kanal `watch`, `hope`). Oak berdiri di kiri depan supaya dapat berjalan memutari kaki tempat tidur ke pangeran. Putri Salju tidak pernah bangun di sini. Pengecualian ukuran tokoh terbesar.
### Scene 10: Happily Ever After (`happily-ever-after`)
- `celebration-garden.js` memakai istana, parterre dan air mancur scene 1, ditambah alas istirahat, gapura, drum, kue, tujuh bunga sahabat dan kembang api (`firework()`). `update(dt, joy, magic, flowers)`; `flowers` 0..7 menaruh bunga satu per satu.
- Play dimulai saat semua sudah bangun dan berpesta; ketukan tidak pernah menidurkan Putri Salju lagi. Drum: tarian. Putri Salju: terima kasih dan kembang api.
- `spin(sudut)` memutar pasangan mengelilingi tengah; kurcaci menari di lingkaran jari-jari 2,45 (drum dan kue berada tepat di luarnya). Alas disembunyikan di film setelah `ask` supaya lingkaran bebas.
- Dua tokoh utama seukuran (pengecualian skala). Istana digabung sendiri (`castle.removeFromParent()` sebelum merge).
## Penutup dan AR
- `reading.js` dan `lang/id.js` memuat cerita lengkap dan fakta tentang sumber Grimm, dengan 6 bagian yang sesuai dengan 10 scene.
- `coloring.js`: halaman mewarnai dari penutup (user, 2026-12-28): halaman hanya menggambar bagian depan istana, maks. 10 bagian
  besar (user, 2026-12-28). "Mainkan": istana lengkap (`castle.js`) memakai warna utama tiap bagian (`colored`), taman scene 1,
  kota, Putri Salju dan kurcaci, kembang api. Hal kecil (jendela, emas, lis, air) tetap warna asli.
- `ar-adapter.js`: hanya penutup `full-story` memiliki AR; daftar homepage melalui `stories/activities.js`. Ketujuh kurcaci saja (user, 2026-12-28), dua baris berselang-seling, skala .23, tanpa diorama maupun pedestal. Setiap tokoh punya shadow lembut, jadwal gestur dan tarian otomatis, serta hit area untuk sapaan. Jangan masukkan hit area dalam pengukuran kontak lantai.
- Puzzle pada penutup (`puzzle.js`, `puzzle-glade.js`) mengikuti `docs/PUZZLE.md`, susunan petak umpet, di padang rumput antara hutan kurcaci dan istana.
  Urutan sesuai cerita: cermin, anak rusa, pondok, Oak, apel, pangeran, Putri Salju. Tes: `tests/snow-white-puzzle.test.mjs`.
- Puzzle keliling (user, 2027-01-02; `docs/PUZZLE.md`): kamera di tengah dan menoleh 180 derajat, benda melengkung di sekelilingnya dekat kamera, lantai datar, isi box acak. Ini menggantikan susunan puzzle lama di atas.
