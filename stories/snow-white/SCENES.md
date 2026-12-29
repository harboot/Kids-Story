# Snow White and the Seven Dwarfs: catatan kode
## Aturan
- Adaptasi dongeng Grimm versi domain publik, bukan desain adaptasi film. Rancangan disetujui pengguna 2026-12-27: 10 scene dan satu penutup; hanya penutup memiliki AR.
- Tambahkan scene ke metadata, terjemahan dan daftar factory hanya setelah selesai agar tidak ada placeholder yang dapat dibuka.
## Kamera
- Scene 1–8 memakai film Tonton 70 detik dari tombol sinematik. Caption EN dan ID mengikuti tujuh shot per film. Stop dan akhir film mengembalikan pose Play.
- Taman dapat diputar 360 derajat. Kastil berada di luar orbit; jangan menambah benda tinggi dalam jalur kamera.
## Tokoh
- `characters.js`: Snow White memakai rig Universal Humanoid, gaun merah anggur dengan bordir emas, mahkota kecil, rambut panjang hitam; dipakai ulang di scene berikutnya.
- `animals.js`: kelinci dan burung dengan kelompok bagian tubuh animasi tersendiri.
- `royal-staff.js`: dua pelayan membawa keranjang, dua tukang kebun membawa penyiram dan dua pengawal berperisai; masing-masing rig Universal Humanoid.
## Modul bersama
- `garden.js`: taman, air mancur dan fungsi ketinggian untuk kamera.
- `castle.js`: istana di atas bukit (scene 1 dan 10): banyak menara beratap merah muda, jalan berkelok ke gerbang dan
  kota kecil di kaki bukit. Desain asli; jangan meniru istana film.
- `music.js` skor instrumental asli melalui engine yang sudah ada; `audio.js` efek suara.
## Scene
### Scene 1: The Princess of the Kingdom (`royal-garden`)
- Air mancur menggerakkan instance tetesan secara kontinu; bagian bergerak perlu tetap bernama.
- `flower-garden.js` membuat parterre bunga, jalur batu, dan pot dalam batch instance per geometri. Jaga jalur dan pusat kamera bebas. Staf berjalan atau bekerja di pinggir petak; pengawal tetap di pintu masuk taman (pengguna 2026-12-27).
- Scene memakai `mergeColoredParts` tanpa penggabungan bagian wajah; pertahankan pengujian warna, animasi dan anggaran mesh.
### Scene 2: The Magic Mirror (`magic-mirror`)
- `queen.js`: desain asli ratu, gaun ungu, mahkota zamrud, rig dan ekspresi dapat dipakai ulang.
- `mirror-room.js`: ruangan tertutup dengan langit-langit, jendela dan wireframe dinding depan. Kamera dekat dan orbit terbatas; tidak perlu peta luas.
- Cermin memakai vision Snow White asli berskala kecil, bukan NPC yang dapat diketuk. Jaga layer glass/oracle/vision tetap terpisah dan mesh bintang/api bernama untuk animasi.
### Scene 3: The Huntsman (`huntsman`)
- `forest.js` adalah hutan bersama untuk scene berikutnya: jalur berkelok, instance pohon/semak/fern/bunga, sky dome dan bukit jauh. Jaga batang pohon di luar orbit kamera; tanah datar di area cerita.
- `huntsman.js`: kostum kulit, jubah hijau, topi berbulu dan tas; rig humanoid. Pemburu menolong Snow White, tanpa senjata atau adegan kekerasan.
- Kanal travel `fear` dan `relief` pada Snow White dapat dipakai ulang; reset tetap ke pose normal. Jalur keluar berakhir di pusat kamera gameplay.
### Scene 4: The Little Cottage (`little-cottage`)
- `cottage.js` adalah pondok bersama untuk scene makan dan kebun selanjutnya: tujuh tempat tidur, tujuh kursi, perapian, pintu nyata dan outline dinding depan. Atap dan langit-langit selalu ada. Orbit terbatas ke sisi cutaway agar ruangan tampak.
- `forest.js` menerima `dusk` dan `clear` untuk membangun hutan senja tanpa tumbuhan/ batu di dalam pondok. Scene meliputi pendekatan luar, sehingga tetap memakai peta luas.
- Sapu mengikuti socket tangan Snow White; dasar sapu tetap di atas lantai. Kanal `sweep` dan `rest` di rig hanya mengubah scene yang menggunakannya.
### Scene 5: The Seven Dwarfs (`seven-dwarfs`)
- `dwarfs.js`: tujuh desain asli (Oak, Pip, Flint, Moss, Berry, Pebble, Spark), proporsi dan kostum berbeda, rig humanoid bersama. Gunakan kembali karakter yang sama tanpa `mining` di pondok/perayaan/AR; kanal travel bisa berjalan, melambai, bekerja atau menari.
- `crystal-mine.js`: lembah pegunungan, portal tambang tiga dimensi, kristal instanced, rel dan gerobak bergerak. Bukaan tambang di belakang orbit, area kerja rendah dan tersusun mengelilingi pusat kamera. Tujuh kurcaci sama-sama tokoh utama (pengecualian aturan ukuran karakter utama).
- Akhir cinematic adalah para kurcaci bersiap pulang, pertemuan dengan Snow White dilanjutkan di scene 6.
### Scene 6: Dinner at the Cottage (`cottage-dinner`)
- Pondok asli dengan varian meja makan lebih lebar; tujuh kursi, tujuh mangkuk sup, roti dan teko. Lima kurcaci duduk dan makan menggunakan pose sendi `sit` dan `eat`; Moss dan Berry menari di sisi depan yang lapang. Setelah cinematic, klik instrumen untuk mengulang tarian.
- Gunakan `dinner:true` hanya untuk kostum tanpa alat tambang beserta sendok dan pose makan; varian dasar Scene 4–5 tetap tidak berubah.
- Kamera close-up pada sambutan, hidangan dan tarian; orbit cutaway tetap terbatas.
### Scene 7: The Queen's Secret Workshop (`secret-workshop`)
- `disguised-queen.js`: desain penyamaran nenek pengembara asli dengan rig, gaun, tudung, pose berjalan/menawarkan, serta modul apel dan keranjang yang dapat digunakan di Scene 8. Bukan desain film.
- `workshop.js`: ruang batu cutaway dengan langit-langit, jendela, siluet kastil, rak, buku, kuali bergelembung, api, partikel instanced dan meja keranjang.
- Satu target ratu tetap aktif untuk kedua model: transformasi dibungkus partikel magis; apel melayang ke keranjang. Klik kuali untuk cinematic ulang. Sihir fiktif ramah anak, tidak ada resep racun.
### Scene 8: The Enchanted Apple (`enchanted-apple`)
- `cottage-garden.js`: taman bunga, kebun sayur, pagar, jalan batu, kelinci dan burung. Pondok asli menggunakan opsi `exterior:true` dengan dinding depan lengkap; letakkan jauh di belakang orbit agar kamera bisa 360 derajat.
- Nenek pengembara memakai model Scene 7, membawa keranjang yang sama. Satu apel mengikuti socket keranjang dan kedua tangan; efek sihir dan pose `receive`, `taste`, `sleep` dapat dipakai ulang.
- Putri Salju berbaring perlahan pada alas piknik (tidak jatuh keras). Tetap tertidur saat kembali ke Play. Klik apel untuk mengulang adegan dan kamera tanpa teleport.
### Scene 9: The Sleeping Princess (`sleeping-princess`)
- `sleeping-clearing.js`: taman hutan melingkar, petak bunga, batu jalan, kupu-kupu dan tempat tidur kaca transparan dengan bantalan serta bingkai kayu/kuningan. Pane kaca bukan target pick; klik bingkai untuk mengulang kedatangan pangeran, klik Putri Salju untuk efek sihir.
- Tujuh kurcaci asli menggunakan opsi `watching:true` untuk gestur khawatir lalu penuh harapan. Putri Salju tetap tertidur tanpa interaksi membangunkan; pemulihan sihir di Scene 10.
- `prince.js`: model pangeran asli berjubah biru kehijauan, sabuk, selempang dan hiasan emas; rig berjalan, membungkuk, gestur tangan dan tarian siap dipakai kembali di Scene 10.
- Pusat kamera di tempat tidur kaca, orbit 360 derajat. Pangeran dan Putri Salju sama-sama fokus cerita; pengecualian ukuran tokoh terbesar.
### Scene 10: Happily Ever After (`happily-ever-after`)
- `celebration-garden.js` menggunakan istana, parterre dan air mancur Scene 1; dekorasi perayaan di belakang orbit, alas istirahat rendah, drum dan kelopak instanced.
- Putri Salju bangun dari sihir di atas bantalan, bergerak ke pusat taman dan menari bersama pangeran serta tujuh kurcaci. Dua tokoh utama seukuran (pengecualian skala). Kanal `dance` untuk Snow White dan opsi `celebrating:true` untuk kurcaci tanpa perlengkapan makan/tambang.
- Kamera dekat pada kebangkitan, kemudian membuka untuk seluruh pemeran. Drum mengulang tarian tanpa membawa Putri Salju kembali tidur; cinematic pembuka mengulang seluruh adegan.
## Penutup dan AR
- `reading.js` dan `lang/id.js` memuat cerita lengkap dan fakta tentang sumber Grimm, dengan 6 bagian yang sesuai dengan 10 scene.
- `coloring.js`: halaman mewarnai dari penutup (user, 2026-12-28): halaman hanya menggambar bagian depan istana, maks. 10 bagian
  besar (user, 2026-12-28). "Mainkan": istana lengkap (`castle.js`) memakai warna utama tiap bagian (`colored`), taman scene 1,
  kota, Putri Salju dan kurcaci, kembang api. Hal kecil (jendela, emas, lis, air) tetap warna asli.
- `ar-adapter.js`: hanya penutup `full-story` memiliki AR; daftar homepage melalui `stories/activities.js`. Ketujuh kurcaci saja (user, 2026-12-28), dua baris berselang-seling, skala .23, tanpa diorama maupun pedestal. Setiap tokoh punya shadow lembut, jadwal gestur dan tarian otomatis, serta hit area untuk sapaan. Jangan masukkan hit area dalam pengukuran kontak lantai.
