# Neil Armstrong and the Friendly Moon: catatan kode

Kategori Great People (`people`). Cerita tokoh nyata, sepuluh scene direncanakan; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Fakta harus akurat dan bersumber. Bulan berwajah ramah adalah rekaan dan muncul di setiap scene; setelah Neil mendarat, Bumi yang menggantikannya di langit.
- Perang Korea tidak dijadikan scene, hanya catatan orang tua di halaman penutup.
- Rupa tokoh rancangan asli, bukan meniru foto. Pesawat tanpa nama, nomor, atau logo.

## Kamera

- Neil menjadi pusat kamera (`neilPose` di `camera.js`). Ketukan padanya bergantian memutar tiga permainan (`TRICKS`).
- Benda tinggi tetap di luar jarak putar kamera (8,2 di potret) atau tercatat di fungsi ground scene.

## Tokoh

- `people.js`: `createPerson` (neil, dad, pilot; pengunjung lewat `townLook`), saluran pose di `POSES`; `bank` memiringkan badan saat pose `fly`.
  Ayah lebih tinggi dari Neil (pengecualian ukuran, `scenery` di tes).

## Modul bersama

- `crowd.js`: pengunjung yang bekerja atau berjalan (ketuk: berhenti dan menyapa); daftarnya di `visitors.js`. `does` menahan satu pose, `habit` untuk pekerjaan tangan.
- Bulan ada di `airfield-friends.js` (`state.moon` membuatnya mengedip).

## Scene

### Scene 1: The Tin Goose (`first-flight`)

- 1936, Warren, Ohio: Neil sekitar enam tahun naik Ford Trimotor bersama ayahnya, yang ketakutan. Permainan di lapangan adalah rekaan.
- `flight.js` (tanpa THREE): rute pesawat `flightAt(u)`, dan `besideKeys` membuat kunci kamera yang terbang di samping jendela kanan. Mengubah rute berarti mengubah keduanya sekaligus.
- Pesawat terbang rendah di atas landasan (z -13,5, sayap sampai z -8,5) dan ladang di belakangnya: jangan taruh benda tinggi di sana.
- Neil dan Ayah di jendela adalah model kecil terpisah di `tin-goose.js` (`aboard`); tokoh aslinya disembunyikan selama terbang.

## Belum dikerjakan

- Scene 2 sampai 10, halaman penutup dengan fakta dan sumber, AR, thumbnail.
