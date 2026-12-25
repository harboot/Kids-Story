# Isaac Newton and the Falling Apple: catatan kode

Kategori Great People (`people`): kisah nyata seorang tokoh. Sepuluh scene direncanakan; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Fakta hidup Newton harus sesuai sumber (daftar sumber ada di rencana cerita di file proyek). Yang direka (Miller, percakapan,
  gambaran bayang-bayang) tidak boleh mengubah fakta. Apel jatuh di dekatnya, tidak di kepalanya.
- Bayi Isaac lebih kecil daripada orang dewasa (pengecualian ukuran tokoh utama, `scenery`/`main` di tes).

## Kamera

- Isaac menjadi pusat kamera di setiap scene (`isaacPose` di `camera.js`).

## Tokoh

- `isaac.js` — `createCradle`: bayi dan buaian (`open`, `wave`, `yawn`, `rock`).
- Mulai scene 2 Isaac seorang anak (`createPerson(…, 'isaac')`).
- `miller.js` — `createMiller`: tikus rekaan yang ada di setiap scene (`cheer`, `run`, `inWheel`).
- `people.js` — `createPerson` (Isaac, Hannah duduk, tetangga), saluran pose di `POSES`.

## Modul bersama

- `props.js` — `createKit`: pakai ini, bukan `createSceneKit`. `mesh` dari CORE tanpa skala menghasilkan NaN (benda tak terlihat).
- `cottage.js` — ruangan, malam bersalju, cangkir (`modelMug`), domba. `room.mug.shown` menyembunyikan cangkir di bangku.
- `sky.js`, `rooftop.js`, `mill.js` — langit, atap Grantham (`roof.wind.strength`), kincir model dan roda tikus.
- `meadow.js`, `kite.js` — padang rumput malam (burung hantu), layang-layang berlentera, tali, dan ekor komet.
- `farm.js`, `beasts.js` — ladang keluarga, domba dan sapi (`set(x, z, yaw, jalan)`).
- `court.js` — halaman Trinity College.
- `orchard.js` — kebun apel saat senja.
- `study.js` — kamar kerja; `createFan` untuk berkas cahaya.
- `garden.js` — taman kampus pada malam hari.
- `eyepiece.js` — pandangan bulat lewat teleskop, digambar tepat di depan kamera (tidak bergantung dunia).
- `bubbles.js` — gelembung tanda tanya ("why?") di scene 10.
- `house.js` — rumah batu dan gereja yang dipakai semua scene luar ruangan.
- `crowd.js` — warga di halaman kampus (scene 5).
- `music.js` — nada Isaac (`WHY`) ikut di setiap scene.

## Scene

### Scene 1: The Tiny Baby (`tiny-baby`)

- Bayi kecil (`BABY_SIZE`); buaian dan kamera tetap.
- Tidak ada gelas baru: bayi memudar dari buaian lalu muncul di gelas di atas bangku (pengguna 2026-12-26).
- Ruangan rumah boneka, terbuka ke depan (`turnLimit` .8). Ketukan pada bayi bergantian: cerita cangkir, lalu tawa.
- Badan dan kepala bayi searah dan sedikit miring ke pembaca (`ROLL`, `PILLOW` di `isaac.js`): permintaan pengguna
  (2026-12-25); kepala tidak boleh diputar sendiri.
- Dekor: belum ada pohon Natal di Inggris abad ke-17, hiasannya holly dan ivy.

### Scene 2: The Little Windmill (`windmill`)

- Setelah pembuka, Miller tetap di dalam roda; baling-baling berputar pelan oleh angin. Kincir besar di bukit (dibangun dekat
  Grantham) adalah yang ditiru Isaac.

### Scene 3: Lanterns in the Sky (`lanterns`)

- Ujung tali mengikuti pergelangan tangan kanan Isaac (pose `point`). Kamera bermain lebih tinggi supaya layang-layang terlihat.
- Dua tetangga dewasa lebih tinggi dari Isaac (pengecualian ukuran).

### Scene 4: The Runaway Sheep (`sheep`)

- Buku mengikuti kedua pergelangan tangan Isaac (pose `read`). Setelah pembuka, domba merumput di seberang gerbang yang terbuka;
  ketukan cerita memanggil mereka pulang lalu mereka pergi lagi, jadi keadaan akhirnya sama.

### Scene 5: Off to Cambridge (`cambridge`)

- Isaac di sini memakai `student` (lebih tinggi, jubah hitam). Buku dan nampan mengikuti pergelangan tangannya.
  Ketukan cerita berakhir dengan susunan yang sama.

### Scene 6: The Falling Apple (`apple`)

- Tanpa bulan (permintaan pengguna, 2026-12-25); cahaya berjatuhan dari dahan menggambarkan tarikan Bumi.
- Apel jatuh di samping Isaac, tidak pernah mengenai kepalanya. Ketukan cerita menjatuhkan apel kedua, lalu apel baru
  tumbuh di dahan yang sama.

### Scene 7: A Rainbow in the Room (`rainbow`)

- Berkas cahaya, pelangi, dan cahaya yang dikumpulkan lensa adalah grup yang dibesarkan dari puncak prisma.
  Ketukan cerita memasukkan lensa lalu mengeluarkannya lagi.

### Scene 8: The Little Telescope (`telescope`)

- Jupiter dan Venus kecil seperti titik sampai teleskop mengarah ke sana. Ketukan cerita mengarahkan teleskop ke
  Venus lalu kembali ke Jupiter. Planet tinggi dan jauh di langit (permintaan pengguna 2026-12-25).
- Planet dan rasi bintang tinggi di langit gelap; hutan padat berpohon tinggi menutup padang rumput (pengguna 2026-12-26).
- Ketuk teleskop: kamera mendekat pelan (`PEEK_CINEMATIC`), lingkaran menutup pelan; pandangan bulat, bergiliran Jupiter, Venus, Saturnus.

### Scene 9: The Big Question (`question`)

- Meja besar (`createStudy` `wide`), buku raksasa (`BOOK_SIZE`), orbit besar dekat plafon (`ORRERY_SIZE`).
- Memakai kamar dari `study.js` (debu sinar dimatikan). Buku datang dari mesin cetak; ketukan cerita mempercepat
  planet dan menerbangkan satu halaman, lalu kembali seperti semula.

### Scene 10: Under the Apple Trees (`memories`)

- Kebun `orchard.js` versi siang (`day`). Kenangan di langit muncul satu per satu; ketukan cerita menghilangkannya
  lalu memunculkannya lagi.
- Kenangan melayang dekat, di depan pohon besar (`MEMORY_SIZE`), agar tidak tertutup (pengguna 2026-12-26).
- Banyak gelembung tanda tanya: Isaac suka bertanya "why?" (permintaan pengguna 2026-12-25).

## Penutup dan AR

- Halaman penutup (`full-story`, `reading.js`): kisah hidup, fakta nyata, sumber.
- AR (`ar-adapter.js`) dibuka hanya dari halaman penutup: Bumi kecil, Isaac dan pohon apel, Bulan.

## Belum dikerjakan

- Thumbnail.
