# Jack and the Beanstalk: catatan kode

Sepuluh scene dan halaman penutup dengan AR. Judul dan teks kartu ada di `metadata.js`; waktu pembukaan dan cinematic di file tiap scene.

## Aturan

- Tidak ada yang terluka: batang kacang jatuh di padang kosong, raksasa tidak ikut jatuh.
- Klik cerita bergantian dengan reaksi biasa. Dengan reduced motion scene langsung mulai pada keadaan setelah pembukaan.

## Kamera

- Semua 10 scene diputar sebagai film mode Tonton (`farm-watch.js`, `magic-beans-watch.js`, `beanstalk-watch.js`, `above-clouds-watch.js`, `giant-kitchen-watch.js`, `singing-harp-watch.js`, `cloud-run-watch.js`, `down-beanstalk-watch.js`, `falling-beanstalk-watch.js`, `happy-home-watch.js`), tanpa cinematic pembuka. Lihat `docs/WATCH.md`.
- Dapur raksasa (scene 5 dan 6): kamera rendah dan berputar sekitar 61° ke tiap sisi; kedua dinding samping tetap utuh.

## Tokoh

- Desain tokoh asli. Jack lebih pendek daripada Ibu supaya proporsi anak dan dewasa terbaca.
- Jack dan Ibu memakai Universal Humanoid; sapi memakai model berkaki empat sendiri.

## Modul bersama

- Halaman pondok: scene 1, 3, 8, 9, 10. Dapur raksasa: scene 5 dan 6.
- Kastel di atas awan (`cloud-castle.js`): scene 4 dan 7.
- Awan tebal harus menutup ujung atas batang kacang.

## Scene

### Scene 7: Run Across the Clouds (`cloud-run`)

- `cloud-run-scene.js` melihat kastel dari sisi lain jembatan; awannya di `bouncy-clouds.js`, batangnya di `sky-vine.js`.

### Scene 8: Down the Beanstalk (`down-beanstalk`)

- Lengan baju raksasa harus tersambung sampai bahu.

### Scene 10: A Happy Home (`happy-home`)

- `happy-home-scene.js`: tunggul tetap ada, dengan satu tunas.

## Penutup dan AR

- `reading.js` dan `ar-adapter.js`; cara kerja AR ada di `docs/AR.md`.

- Coloring mode pada penutup mengikuti `docs/COLORING.md`: hanya Raksasa (kulit, rambut dan janggut, baju, rompi, celana, sepatu dan sabuk), dengan muka tetap (permintaan pengguna, 2026-12-28). Play di jembatan depan istana raksasa di atas awan, bersama ayam emas; putaran bebas. Shadow hanya di bawah Raksasa, meredup saat ia melompat.
