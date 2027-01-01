# The Little Mermaid: catatan kode

Urutan scene, judul, dan teks kartu ada di `metadata.js`; semua 10 scene memakai film mode Tonton di `*-watch.js` (`docs/WATCH.md`), klik cerita di `*_CINEMATIC`.

## Aturan

- Di akhir cerita putri duyung menjadi peri udara. Tanpa pertarungan, tanpa pernikahannya dengan pangeran, tanpa bagian keras dari versi Andersen.

## Kamera

- Kamera bermain: `camera.js`. Benda baru tidak boleh berada di jalur putarannya.

## Tokoh

- Desain sendiri, bukan tampilan film: putri duyung berambut emas dengan ekor aqua, kakak Coral dan Pearl, pangeran, dan penyihir laut yang lembut (putri duyung tua dengan tongkat kerang, bukan wanita gurita).
- Gerak cerita memakai kontrak `{ weight, swim, position, yaw }`, bukan `core/story-travel.js`.
- Semua tokoh dibangun oleh `figure.js` (tubuh dan pakaian) dan `figure-head.js` (wajah, rambut, topi) di atas rig Universal Humanoid. Satu mesh per sendi dengan warna per titik: sekitar 20 mesh per tokoh.
- Tambahan pakaian ditulis di `costume` (daftarnya di `createFigure`), di samping config humanoid biasa. Panggil `character.life(dt)` setelah `character.reset()` supaya tokoh berkedip dan rambutnya berayun; `life(dt, true)` menutup matanya.
- Ekor putri duyung ada di `tail.js`; ikan, lumba-lumba, dan hiu memakai `creature-shapes.js`; alat bentuknya di `sculpt.js`.
- `fine: true` membangun bentuk yang sama jauh lebih halus untuk AR; scene memakai versi bersegi yang ringan.

## Scene

### Scene 2: Treasures from Above (`treasures`)

- Saat bermain putri duyung tidak mengangkat benda (benda bereaksi saat ia tiba); di filmnya ia mengangkat sendok.
- Memakai dasar laut scene 1 (`createSeaFloor` dengan `seed` dan `clear`).

### Scene 6: The Palace by the Sea (`palace`)

- Memakai pantai scene 5.

### Scene 10: Daughter of the Air (`air`)

- Dua lapis: laut di bawah, awan di atas.

## Penutup dan AR

- `reading.js` dan `ar-adapter.js`; cara kerja AR ada di `docs/AR.md`.
- Mewarnai (user, 2026-12-27; percobaan untuk satu cerita): `coloring.js`, tombol di sebelah AR. Hanya putri duyung yang diwarnai; satu kuas; penghapus menggantikan warna putih; tombol Play tanpa AR, di laut scene 1 dengan makhluk airnya (tanpa kedua kakak). Cara kerjanya di `docs/COLORING.md`. Shadow lembut hanya pada putri duyung di Play, mengikuti mesh pasir asli; opacity mengikuti tinggi renangnya. Di Play tap mendekat 30%, double tap 50% tanpa reaksi kedua.
- Puzzle (user, 2027-01-01; aturan umum di `docs/PUZZLE.md`): `puzzle.js` dan tempatnya `puzzle-sea.js`. Tempatnya dasar laut scene 1 dan 2 dengan objek yang sudah ada di sana (istana, bangkai kapal, kedua kakak, gurita, ikan); jangan tambah hiasan baru. `createSeaFloor` menerima `height` dan `segments` untuk lantainya; scene 1 dan 2 memakai nilai bawaan.
- Sendok, cermin, peti, dan putri duyung punya gerak puzzle sendiri di `puzzle.js`; benda lain memakai reaksi scene 2.
- `partOf` mengenali bagian dari nama mesh dan warna aslinya: bila warna di `MERMAIDS`, `figure.js`, `figure-head.js` atau `tail.js` berubah, sesuaikan `PIECES` di `coloring.js` (dijaga `tests/coloring.test.mjs`).
