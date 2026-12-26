# Meet the Robots: catatan kode

Kategori Learning. Satu jenis robot per scene; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Bentuk robot dibuat detail, dan **tiap scene punya AR** yang menampilkan robot scene itu (pengguna, 2026-12-26).
- Semua robot desain asli tanpa merek; tidak ada robot senjata. Fakta tiap robot diperiksa ke sumber sebelum scene dibuat.
- Tobo adalah tokoh khayalan; robot sungguhan tidak punya perasaan.

## Kamera

- Scene rumah boneka: `HOME_POSE` di `camera.js`, putaran dibatasi ke sisi depan.

## Tokoh

- `raka.js`, `tobo.js` (`TOBO_REST`), `cat.js` (Miko), robot pembersih di `vacuum.js` (`VACUUM_REST`, `createDock`).

## Modul bersama

- `props.js`: pakai `createKit`, bukan `createSceneKit` langsung. `room.js` dan `friends.js`: ruang keluarga Raka.

## Scene

### Scene 1: The Cleaning Robot (`home`)

- Robot pembersih tidak boleh menembus benda; Tobo berdiri dekat Raka; remah jatuh di `HEAP` di depan sapu Tobo (pengguna, 2026-12-26).
- `CRUMBS` mengikuti jalur `CLEAN`; kalau jalur diubah, semua remah harus tetap termakan (diuji).
- Dek kiri punya jalan landai untuk permainan tepi; robot berhenti di `EDGE_STOP`, tidak pernah jatuh.

## Penutup dan AR

- AR per scene di `arModels` dan `arText` (`index.js`, `lang/id.js`). Scene 1: `ar-vacuum.js`, 35 cm, dengan bayangan lembut.

## Belum dikerjakan

- Scene 2 sampai 10, Cerita Lengkap, thumbnail.
