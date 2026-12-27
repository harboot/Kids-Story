# Leonardo da Vinci: Painter and Inventor: catatan kode

Kategori Great People (`people`). Cerita tokoh nyata, sepuluh scene direncanakan; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Fakta harus akurat dan bersumber; yang direka tetap masuk akal untuk zamannya.
- Tidak ditampilkan: pembedahan mayat, mesin perang, status kelahirannya.
- Rupa tokoh rancangan asli, bukan meniru lukisan.

## Kamera

- Leonardo menjadi pusat kamera (`leonardoPose` di `camera.js`). Ketukan padanya bergantian memutar tiga permainan (`TRICKS`).
- Benda tinggi tetap di luar jarak putar kamera (8,2 di potret) atau tercatat di `friendsGround`.

## Tokoh

- `people.js`: `createPerson` (leonardo, painter = Leonardo remaja, apprentice = Leonardo muda, verrocchio, lorenzo, marco, nina, maestro = Leonardo dewasa, paolo, matteo, prior, lisa, musician, jester, elder = Leonardo tua, king = Raja Francis, piero = ayah, antonio = kakek, francesco = paman), saluran pose di `POSES`.
  Orang dewasa lebih tinggi dari Leonardo (pengecualian ukuran, `scenery` di tes).
- `rico.js`: Rico, kadal kecil rekaan, ada di setiap scene (`look`, `hop`, `copy`).

## Modul bersama

- `kite.js`: burung elang layang-layang (`flap`); scene yang mengatur posisinya.
- `sky.js`: kubah langit dan awan.
- `hills.js` (`createHills`, `hillAt`, `streamAt`), `hills-friends.js` (benda ketuk; bagian yang bergerak sendiri dibungkus group agar tidak digabung).
- `country.js`: kota dan bukit di sekeliling scene 2 sampai 8 dan 10 (`day`, `gold`, `evening`, `night`, `painting`). `keep(x, z)` menjaga agar tidak menabrak bangunan scene; `round` untuk kamera 360° (scene 10). `indoor` (scene 2, 3, 6, 7): hanya yang terlihat dari jendela. Scene 6 mewarnai langitnya sendiri, jadi tanpa kubah langit.
- Depan ruangan (z > -2, |x| < 15) dikosongkan untuk kamera.
- Leonardo kidal (`lefty` di `people.js`): melukis, menulis, menggambar, menunjuk, dan melambai dengan tangan kiri; kuas dan pena dipasang di pergelangan kiri (`createBrush`).
- Lukisan Lisa (`portrait.js`) bidang datar berlapis: tiap lapisan beda kedalaman agar tidak berkedip.
- Scene 2, 3, 6, 7: kamera di dalam ruangan, ada plafon (tinggi 8,4) di atas jangkauan kamera, tanpa map luas.

## Scene

### Scene 1: The Boy in the Hills (`hills`)

- Sekitar 1460 di desa Vinci. Kakek Antonio dan paman Francesco menemaninya.

### Scene 2: The Monster Shield (`shield`)

- Kisah dari Vasari. Kamar berplafon (bagian depan terbuka di belakang kamera, `turnLimit` .75). Monsternya lucu, tidak menakutkan.
- `shield.js` (perisai: `wake`, `painted`), `studio.js` (`createStudio`, `ROOM`), `studio-friends.js` (benda ketuk).
- Id ketuk tokoh utama di sini `painter`.

### Scene 3: The Angel (`angel`)

- Bengkel Verrocchio di Florence, sekitar 1475; ruangan berplafon (`turnLimit` .75). Cerita guru berhenti melukis tidak dipakai. Lorenzo di Credi sebagai teman murid.
- `angel.js` (lukisan: `painted`, `glow`), `workshop.js` (`createWorkshop`, `WORKSHOP`), `workshop-friends.js`.
- Id ketuk tokoh utama di sini `apprentice`.

### Scene 4: The Golden Ball (`ball`)

- Alun-alun Florence, pagi, 1471: bola emas naik lewat depan kubah lalu ke atas lentera. Marco memutar kerekan.
- `piazza.js` (`createPiazza`, `DOME`), `hoist.js` (`createHoist`: `rise`, `turn`; `createSquareFriends`: roda gigi, lonceng, merpati).

### Scene 5: The Giant Horse (`horse`)

- Halaman istana Milan, sore keemasan, sekitar 1493. Ia menggambar kuda asli dulu, lalu memberi kepala pada kuda tanah liat.
- `courtyard.js`, `horses.js` (`createHorses`: `made`, `alive`, `nod`). Id ketuk utama `maestro`.
- Langit = `scene.background`; jangan pakai bidang langit, dan beri alas lebar di bawah ubin (terlihat di HP).

### Scene 6: The Long Supper Painting (`supper`)

- Ruang makan biara di Milan, 1495-1498: fajar, siang, senja (`light(day)`); Leonardo melukis di perancah lalu turun.
- `refectory.js` (`createRefectory`, `createMural`: `shown`, `glow`; `createHallFriends`: `lit`). Lukisan dinding rancangan sendiri, bukan salinan karyanya.

### Scene 7: The Backwards Writing (`notebooks`)

- Ruang kerja malam di Milan; bulan di jendela (lubang asli di dinding). Huruf "ABC" terbalik di buku, benar di cermin (tanpa bahasa). Alasan: ia kidal, bukan kode rahasia.
- `study.js` (`createStudy`, `createNotebook`: `written`, `read`; `createStudyFriends`).

### Scene 8: The Smiling Lady (`smile`)

- Loggia di Florence, sekitar 1503: Lisa duduk, pemain lute, pelawak; musik dan pelawak dari Vasari. Potret rancangan sendiri, bukan salinan.
- `loggia.js`, `portrait.js` (`painted`, `smile`). Lisa `seated`, tangan terlipat (`draw` .7).

### Scene 9: The Great Bird (`great-bird`)

- Puncak Monte Ceceri, pagi berangin, sekitar 1505; Florence di lembah. Melepas burung dari sangkar: kisah Vasari.
- `hilltop.js` (`createHilltop`, `createHilltopFriends`: `free`, `flap`); memakai `kite.js` dan `sky.js` dari scene 1. `createValley`: lembah sampai cakrawala; pohon zaitun di puncak tetap di luar putaran kamera (`greatBirdGround`).

### Scene 10: The Lion Full of Flowers (`lion`)

- Taman Clos Lucé di Amboise, senja berlampion, 1516-1519. Singa mekanik (dari Vasari) berjalan lalu terbuka penuh lili; kenangan di langit: burung, kuda, perisai, bola emas.
- `garden.js`, `lion.js` (`step`, `walking`, `open`). Id ketuk utama `elder`.

## Penutup dan AR

- `reading.js` (halaman `full-story`; teks Indonesia di `lang/id.js`).
- `ar-adapter.js`: hanya Leonardo duduk di kursi, melukis di standing lukisan (keputusan pengguna 2026-12-26; tanpa Rico). Otomatis, tanpa ketuk.

## Belum dikerjakan

Gambar sampul.
