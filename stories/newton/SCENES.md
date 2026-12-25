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
- `miller.js` — `createMiller`: tikus rekaan yang ada di setiap scene (`cheer`).
- `people.js` — `createPerson` (Hannah duduk, tetangga), saluran pose di `POSES`.

## Modul bersama

- `cottage.js` — ruangan, malam bersalju, cangkir (`modelMug`), domba. `room.mug.shown` menyembunyikan cangkir di bangku.
- `music.js` — nada Isaac (`WHY`) ikut di setiap scene.

## Scene

### Scene 1: The Tiny Baby (`tiny-baby`)

- Ruangan rumah boneka, terbuka ke depan (`turnLimit` .8). Ketukan pada bayi bergantian: cerita cangkir, lalu tawa.

## Belum dikerjakan

- Scene 2 sampai 10, halaman penutup, AR, dan thumbnail (sampul bersama dipakai sementara).
