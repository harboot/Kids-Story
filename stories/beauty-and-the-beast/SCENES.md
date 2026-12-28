# Beauty and the Beast: catatan kode
## Aturan
- Adaptasi dongeng klasik domain publik dengan desain karakter original, bukan desain film. Rencana pengguna 2026-12-28: sepuluh scene dan satu penutup.
- Scene baru memakai Watch mode sesuai docs/WATCH.md; gameplay tidak otomatis memutar film.
## Kamera
- Plaza desa mempunyai orbit 360 derajat dengan bangunan tinggi di tepi; kamera film tetap di sisi jalur terbuka.
## Tokoh
- `walking.js` menyelaraskan pose jalan, arah hadap, dan perpindahan. Belle mengeluarkan buku selama gerakan membaca di desa dan perpustakaan.
- `characters.js` memakai Universal Humanoid untuk Belle, ayahnya, penjual buku, roti, bunga dan warga. Belle memakai rambut kuncir auburn, gaun hijau dengan blus merah muda, buku bersampul kulit, dan celemek krem; model dapat dipakai ulang tanpa meniru adaptasi film.
- Kanal travel `walk`, `wave`, `read`, `bow`, `talk`; buku menempel ke socket tangan kiri, sampul memiliki hinge terpisah.
## Modul bersama
- `village.js` membuat rumah timber, plaza, kios, pohon dan bunga instanced, perbukitan serta air mancur. `music.js` skor instrumental original; `audio.js` efek suara.
## Scene
### Scene 1: Belle’s Village (`belles-village`)
- `village-watch.js` menggerakkan pose pemeran secara deterministik; reset mengembalikan semua karakter ke posisi play. Kios dengan kanopi rendah mempunyai kelompok barang yang terpisah untuk interaksi.
- Bayangan lembut mengikuti setiap karakter, di atas permukaan paving. Jaga furnitur kios di luar jalur berjalan.
### Scene 2: Lost in the Forest (`lost-in-the-forest`)
- `forest.js` membuat hutan instanced dan koridor terbuka menuju `castle.js`. Jaga jalur kamera bebas dari pinus. Matahari turun dan kabut berubah warna saat film diputar. Kunang-kunang tambahan memakai instancing. Bunga di depan kastil berbagi material berpendar.
### Scene 3: The Forbidden Rose (`the-forbidden-rose`)
- `royal.js` menggunakan rig yang sama dengan tokoh desa, dengan tanduk bercabang dan surai perak. Beast paling tinggi. `court.js` mengelola pemeran dan bayangan.
- `garden.js` memindahkan bunga dari pot ke socket tangan kiri dalam koordinat dunia. Gapura taman menggunakan `swallow-gate.js`, sama dengan gerbang depan di Scene 4. Kastil terlihat dari sudut yang berbeda dari Scene 2. Jalur dialog mempunyai posisi tetap. `morning-wildlife.js` menyimpan objek taman yang bergerak dan sasaran ketuknya.
### Scene 4: Belle Meets the Beast (`belle-meets-the-beast`)
- `estate-gate.js` menempatkan gerbang luar dan kastil pada dua titik terpisah. Pertahankan koridor jalan agar sisi kastil terlihat dari gerbang. Ornamen dan daun pintu berasal dari `swallow-gate.js`. Wedge batu dan inlay dipisahkan agar tidak tumpang tindih pada bidang yang sama. Belle meninggalkan bukunya untuk adegan ini. Posisi tokoh tetap selama dialog.
### Scene 5: The Enchanted Castle (`the-enchanted-castle`)
- `room.js` membangun interior terbuka dari depan. Aula memakai plafon 10,4 unit, balkon belakang, dan dekorasi di sisi jalur. Pisahkan rotasi radial dan engsel kelopak. Pisahkan poros kelopak dan kapal dari alas statis agar tidak menyatu saat merge.
### Scene 6: A Growing Friendship (`a-growing-friendship`)
- Buku di tangan Belle memakai engsel asli. Atlas dan globe memiliki poros sendiri. Rak tinggi di tiga dinding dan tangga rel tetap di tepi jalur berjalan.
### Scene 7: A Day Together (`a-day-together`)
- `woodland` memakai palet salju opsional. Kawanan bergerak dari cabang ke tempat makan sebagai satu sasaran, sayap tetap terpisah. Buah rowan menempel pada ranting di atas tenggeran; hanya burung dan salju yang bergerak.
### Scene 8: The Royal Dance (`the-royal-dance`)
- Gerak tari memakai sudut bersama untuk menjaga jarak kedua tokoh. Lampu gantung berada di atas lintasan kamera.
### Scene 9: The Last Petal (`the-last-petal`)
- Taman mawar dan gapura dipakai ulang. Beast tersembunyi sampai ditemukan; bintang kecil mengorbit di atas tanduk. Kelopak terpisah dari tangkai. Saat reset, kembalikan kelopak dan sembunyikan cahaya sihir.
### Scene 10: The Broken Spell (`the-broken-spell`)
- `spell.js` menyelaraskan dua rig di bawah selubung cahaya. Kembalikan visibilitas saat reset. Aktor Beast tetap mengendalikan posisi dan bayangan. Sesudah undangan, pagar luar terbuka ke kebun yang lebih luas dan para tamu masuk. Saat Play, wujud awal pangeran dan tap menampilkan Beast sementara.
## Penutup dan AR
- Scene 11 The Complete Story (`full-story`) memakai `reading.js` dan `lang/id.js`. Sumber sejarah disimpan di versi Inggris dan dipakai kedua bahasa.
- `ar-adapter.js` menampilkan Beast dengan busana upacara, respons sapaan dan cahaya medali. Bayangan berada di root AR. Buang hit box sebelum mengukur model.
- `coloring.js`: halaman mewarnai dari halaman terakhir (user, 2026-12-28): Beast berbusana upacara, 10 bagian (mata, alis,
  hidung, mulut, taring, dan cakar tidak bisa diwarnai). Mainkan: aula dansa scene 8 bersama Belle; bergantian membungkuk,
  melambai, berputar. Tes: `tests/beauty-and-the-beast-coloring.test.mjs`.
