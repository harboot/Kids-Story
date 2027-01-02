# Beauty and the Beast: catatan kode
## Aturan
- Adaptasi dongeng klasik domain publik dengan desain karakter original, bukan desain film. Rencana pengguna 2026-12-28: sepuluh scene dan satu penutup.
- Scene baru memakai Watch mode sesuai docs/WATCH.md; gameplay tidak otomatis memutar film.
## Kamera
- Plaza desa mempunyai orbit 360 derajat dengan bangunan tinggi di tepi; kamera film tetap di sisi jalur terbuka.
## Tokoh
- Perbaikan cerita (user, 2027-01-02): model dan tempat dulu, lalu film. Wajah harus bersih: tanpa bintik, rona pipi atau noda yang menonjol.
- `characters.js` (Universal Humanoid) menggerakkan semua orang lewat kanal `POSES`; `looks.js` berisi tubuh, rambut dan baju; `wardrobe.js` alat menjahitnya (rok, jubah, pita, kepang). `BELLE_COSTUMES`: village, travel, castle, winter, ball, garden; hijau dan merah mudanya tetap agar Belle dikenali.
- Buku Belle selalu terlihat: tertutup di pinggul, terbuka di antara kedua tangannya saat `read`. Engselnya `Book front hinge`, sumbu z.
- `royal.js`: Beast memakai rig yang sama dengan moncong satu warna, surai, tanduk domba dan ekor. Jas, rompi dan medalinya sama dengan milik pangeran (`looks.js`), supaya anak mengenalinya sesudah kutukan hilang. Nama grupnya dipakai `coloring.js`.
## Modul bersama
- `stage.js` membangun satu scene dari data: pemeran, tempat, film (posisi, pose, bunyi, shot), keajaiban pada tap tokoh utama, dan close-up untuk benda kecil atau jauh.
- `greenery.js` rumput, bunga, pohon dan bukit instanced; `sky.js` langit dan awan; `music.js` skor original; `audio.js` efek suara.
## Scene
### Scene 1: Belle’s Village (`belles-village`)
- Film 78 detik, 11 baris, belum direkam. Permintaan setangkai mawar menjadi alasan Ayah memetiknya di Scene 3: jangan dihapus.
- Penjual buku dan tukang roti keluar ke samping kiosnya pada potongan gelap, supaya kedua wajah terlihat kamera. Kios dengan kanopi rendah mempunyai kelompok barang yang terpisah untuk interaksi.
- `village-life.js`: kotak bunga, bendera, lampu, gerobak jerami, kincir angin, asap dan kucing. Permukaan plaza setinggi .05 (`lift`).
### Scene 2: Lost in the Forest (`lost-in-the-forest`)
- Film 77 detik, 11 baris, belum direkam. Ayah kembali ke papan yang sama, lalu kunang-kunang menuntunnya ke kastil yang pintunya terbuka sendiri.
- Hutan dari `woods.js` (pinus, pakis, jamur, batu, batang) per musim; kastil dari `castle.js` (`light`, `door`); `fireflies.js` menggambar mawar cahaya saat Ayah diketuk. Koridor `LANE` menuju kastil harus bebas pohon karena kamera film melewatinya.
### Scene 3: The Forbidden Rose (`the-forbidden-rose`)
- Film 77 detik, 11 baris, belum direkam. Si Buruk Rupa marah, lalu terdiam karena mawar itu hadiah; shot terakhir memperlihatkan ia kesepian.
- `garden.js` taman bersama untuk scene 3, 9 dan 10: hamparan mawar, pagar batu, lengkungan, gerbang dan kastil. `roses.js`: semak mawar instanced, mawar hadiah, dan mawar ajaib di bawah kaca (`glow`, `fall`, `wilt`). Mawar yang dipetik Ayah tumbuh di semaknya sendiri, bukan mawar ajaib.
- `morning-wildlife.js` menyimpan burung, embun, jangkrik dan tupai beserta sasaran ketuknya.
### Scene 4: Belle Meets the Beast (`belle-meets-the-beast`)
- Film 79 detik, 11 baris, belum direkam. Belle tidak takut dan memilih sendiri untuk tinggal; si Buruk Rupa bertanya apakah ia sungguh mau. Jangan dibuat seperti hukuman atau penculikan.
- `estate-gate.js`: jalan berbatu, cemara, dinding beriwi, gerbang (`GATE_Z`) dan kastil jauh di belakang (`CASTLE_Z`). Jaga koridor jalan agar kastil terlihat. `swallows.js` kawanan walet satu draw call.
### Scene 5: The Enchanted Castle (`the-enchanted-castle`)
- Film 78 detik, 11 baris, belum direkam. Sihir kastil ramah: lilin, teko, kapal, bunga. Ini rekaan sendiri, jangan dibuat perabot bermuka seperti di film. Beast baru terlihat saat mengintip dari balik tiang (`F.watcher`).
- `palace.js`: ruangan untuk scene 5, 6 dan 8 (`createRoom`), lilin, tempat lilin dan lampu gantung. Dinding hanya menerima bayangan (`keepRoom`). Jaga kamera di dalam x ±7,4 dan di depan z -5,5.
- `wonders.js`: kapal, bunga dan meja teh. Pisahkan azimut kelopak dari engselnya, dan benda yang bergerak dari alasnya.
### Scene 6: A Growing Friendship (`a-growing-friendship`)
- Film 78 detik, 11 baris, belum direkam. Hadiah dan kejutan, lalu persahabatan: Belle memejamkan mata (pose `shut`), cerita pelaut dan paus dibaca dari atlas.
- `bookroom.js`: rak buku (semua buku satu instanced mesh), tangga rel, perapian, bola dunia dan atlas. Paus dan topi berada di koordinat scene agar dapat keluar dari buku; `swim`, `blow`, `rise` dan `open` masing-masing 0 sampai 1.
### Scene 7: A Day Together (`a-day-together`)
- Film 78 detik, 11 baris, belum direkam. Hari bermain salju yang lucu: burung robin di telapak Beast, manusia salju bertanduk, lalu bola salju jatuh di kepala Beast sendiri.
- `snow-play.js`: pohon rowan dengan tempat hinggap, lima robin, manusia salju (`build` 0 sampai 1), bola salju dan salju turun. Robin mengikuti tangan Beast pada pose `offer`; jangan pindahkan Beast selama `paw` lebih dari 0.
### Scene 8: The Royal Dance (`the-royal-dance`)
- Film 80 detik, 11 baris, belum direkam. Beast mengajak dengan sopan dan Belle yang memutuskan; ia melepas Belle pulang karena sayang.
- `waltz.js` menempatkan keduanya pada satu sudut bersama dengan jarak `HOLD`, pose `lead` dan `follow`. Ubah jarak hanya lewat `HOLD` agar tangan tetap bertemu.
- `ballroom.js` juga dipakai halaman mewarnai Beast. Bintang turun dengan `come` 0 sampai 1 mengelilingi `at`.
### Scene 9: The Last Petal (`the-last-petal`)
- Film 79 detik, 11 baris, belum direkam. Belle menepati janji; Beast lemah tetapi tidak terluka. Jangan tambahkan darah atau kematian.
- Taman scene 3 pada musim `evening` dengan satu kelopak (`petals: 1`). `rose.fall` menjatuhkan kelopak, lalu cahaya emas (`fireflies.js`, nama `Golden glimmer`) menyala satu per satu lewat `shown`.
### Scene 10: The Broken Spell (`the-broken-spell`)
- Film 81 detik, 11 baris, belum direkam. Pangeran bermata sama dengan Beast; yang mematahkan sihir adalah kasih sayang Belle, bukan rupa.
- `spell.js`: wujud kedua berada di dalam object tokohnya (`createSecondForm`), jadi posisi, tap dan bayangan tetap satu. Dipakai untuk pangeran dan untuk gaun pesta Belle (berganti tepat pada potongan gelap `F.feast`).
- Saat Play: pesta sudah siap, pangeran terlihat, dan tap menampilkan Beast sementara. Tamu, kue dan umbul-umbul tersembunyi di film sampai `F.feast`.
## Penutup dan AR
- Scene 11 The Complete Story (`full-story`) memakai `reading.js` dan `lang/id.js`. Sumber sejarah disimpan di versi Inggris dan dipakai kedua bahasa.
- `ar-adapter.js` menampilkan Beast dengan busana upacara, respons sapaan dan cahaya medali. Bayangan berada di root AR. Buang hit box sebelum mengukur model.
- `coloring.js`: halaman mewarnai dari halaman terakhir (user, 2026-12-28): Beast berbusana upacara, 10 bagian (mata, alis,
  hidung, mulut, taring, dan cakar tidak bisa diwarnai). Mainkan: aula dansa scene 8 bersama Belle; bergantian membungkuk,
  melambai, berputar. Tes: `tests/beauty-and-the-beast-coloring.test.mjs`.
- Puzzle pada penutup (`puzzle.js`, `puzzle-lawn.js`) mengikuti `docs/PUZZLE.md`, susunan petak umpet, di halaman taman mawar
  pagi hari: Belle, Ayah, kastil, mawar ajaib, kapal, meja teh dan Beast. Belle, Ayah dan Beast melompat keluar setelah ditemukan.
  Saat selesai, kelopak mawar berputar di atas halaman. Tes: `tests/beauty-and-the-beast-puzzle.test.mjs`.
- Puzzle keliling (user, 2027-01-02; `docs/PUZZLE.md`): kamera di tengah dan menoleh 180 derajat, benda melengkung di sekelilingnya dekat kamera, lantai datar, isi box acak. Ini menggantikan susunan puzzle lama di atas.
