# How Electricity Reaches Our Homes: catatan kode

## Aturan

- Kategori Learning; Niko dan Lumi adalah karakter asli. Lumi robot khayalan yang memakai baterai, bukan listrik dari rumah.
- Presentasi listrik berupa simulasi aman; tidak ada kabel terbuka, stopkontak interaktif, atau anak yang memperbaiki instalasi listrik.
- Judul dan teks tersedia dalam bahasa Inggris dan Indonesia.

## Kamera

- Scene rumah boneka: dinding depan berupa garis tipis, tiga dinding memiliki bukaan nyata. Kamera berputar di sisi depan menggunakan `HOME_POSE` dan `homeGround`.

## Tokoh

- `characters.js`: Niko menggunakan Universal Humanoid; Lumi adalah robot berbentuk bulat dengan lampu indikator yang tetap hidup ketika listrik rumah padam.

## Modul bersama

- `props.js`: kit bentuk low-poly untuk scene baru; `neighborhood.js`: lingkungan sampai cakrawala, menggunakan `core/outside.js`.
- `audio.js`, `music.js`: efek dan musik asli menggunakan engine skor yang sudah ada.

## Scene

### Scene 1: A World Without Electricity (`power-outage`)

- `home-scene.js`: status daya memengaruhi lampu, kipas, layar dan pencahayaan. Kecepatan kipas mempunyai fase sendiri dan berubah perlahan. `reset()` mengembalikan semua keadaan agar cinematic dapat diputar ulang.

### Scene 2: Power from Water (`hydropower`)

- `hydro-model.js`: potongan pembangkit disederhanakan untuk anak; aliran biru menuju runner, poros bersama memutar rotor generator, indikator kuning menunjukkan keluaran listrik. Bukan instalasi yang terbuka untuk pengunjung.
- `hydro-valley.js`: area pengunjung berpagar, bendungan, waduk, sungai dan desa. Ketinggian kamera mengikuti `hydroGround`.
- `hydro-scene.js`: aliran mulai sebelum generator dan lampu desa; simulasi dapat diulang melalui pintu air.

## Penutup dan AR

- Penutup `full-story` direncanakan. Scene 2 memiliki AR otomatis 72 cm (`ar-hydro.js`) memakai ulang model pembangkit dan bayangan lembut.

## Belum dikerjakan

- Scene 3–10 dan halaman Cerita Lengkap.
