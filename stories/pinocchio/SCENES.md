# Pinocchio: catatan kode

Urutan scene, judul, dan teks kartu ada di `metadata.js`; scene 1 sampai 6 memakai film mode Tonton di `*-watch.js` (`docs/WATCH.md`), scene 7 sampai 10 masih pembukaan (`*_STEPS` tiap scene); klik cerita di `*_CINEMATIC`.

## Aturan

- Semua desain sendiri, bukan tampilan film kartun mana pun. Tanpa bagian yang menakutkan; Big Blue adalah paus yang ramah.
- Hidung memanjang hanya di scene 5 (di pembukaan dan lewat klik Pinocchio) dan di AR serta Play mewarnai. Saat bermain dimulai hidungnya sudah pendek (keputusan pengguna).
- Pinocchio menjadi anak manusia hanya lewat klik di scene 10, tidak di pembukaan.
- Scene 2 dan 6 punya dua klik cerita (Stella dan tari; Pinocchio pulang dan bianglala); jangan hapus yang lama (keputusan pengguna).
- Tokoh terbesar per scene: Geppetto (1), Stella (2), Pinocchio (3), Bruno (4), Stella (5), Pinocchio di trampolin (6), Big Blue (7), Geppetto (8), Big Blue (9), Stella (10).
- Pohon dan aset milik cerita ini sendiri; jangan impor dari cerita lain.
- Bagian polos digabung lewat `mergeRigidParts`. Mesh yang dianimasikan sendiri harus diberi nama; `tests/pinocchio-merge.test.mjs` memeriksanya.

## Kamera

- Scene 3 sampai 7 (`camera.js`): Pinocchio menjadi pusat kamera (jarak 4,9; scene 4 5,3; layar tegak 1,45 kali). Di depan pohon dan wahana kamera meluncur lebih dekat (`clearRound`).
- Bengkel (scene 1, 2, 10; `createWorkshopRoom` dan `createOutline` di `rooms.js`) dan perut paus (scene 8; `createBellyRoom` di `belly.js`) adalah potongan rumah boneka: hanya dinding depan yang dibuang dan digambar sebagai garis. Tidak ada dinding yang memudar. Putaran dibatasi sekitar 46° ke tiap sisi (`turnLimit`).

## Tokoh

- `createPinocchio` (`characters.js`): satu rig humanoid. `becomeBoy()` dan `becomePuppet()` hanya mengganti material dan detail. Pilihan per scene: `slumped` (1), `lively` (2), `book` dan `pedestal` (3), `show` (4), `lie` dan `sorry()` (5).
- `createGeppetto`: `scratch()` dan `saw()` dipanggil scene; `farewell` untuk scene 3. Pose peluk dan angkat (scene 8 dan 10) ditambahkan scene lewat rig.
- `createChirp`, `createStella`, `createBruno`, `createBigBlue` juga di `characters.js`. `createWick` dan `createDonkeyBits` di `playtime.js`.
- `folk.js`: `createVillager` (pilihan `audience` untuk penonton scene 4; juga `pupkid`, `chick`, `woodcutter`), `createGoatBaker`, `createGoosePostman`, `createDuckFamily`, `createHedgehogCart`. `createStagePuppet` di `stage.js`.

## Modul bersama

- `buildWorkshopSet`: scene 1, scene 2 (`night`), scene 10 (palet `MORNING`).
- `buildSquareSet`: scene 3 dan scene 4 (palet `NOON`). Rumah alun-alun mulai r 18 dan hutan scene 5 mulai r 17,5, supaya kamera potret tidak menabraknya.

## Scene

### Scene 4: Bruno's Puppet Show (`show`)

- Memakai bayangan yang bergerak (`scene.userData.liveShadows`).

### Scene 7: Big Blue Under the Moon (`shore`)

- Setelah berenang di pembukaan, Pinocchio kembali ke batunya (keputusan pengguna).

### Scene 9: The Brave Swim (`swim`)

- Semua benda di laut ikut naik turun lewat `createRoughSea`; pantainya `createHomeShore`.

### Scene 10: A Real Boy (`home`)

- Kamera lebih dekat (`HOME_VIEW`) dan dinding kiri serta kanannya juga garis (`openSides`), supaya para sahabat di luar terlihat.

## Penutup dan AR

- `reading.js` dan `ar-adapter.js`; cara kerja AR ada di `docs/AR.md`.

- Mewarnai pada penutup saja: `coloring.js`, mengikuti `docs/COLORING.md`. Hanya boneka kayu Pinocchio (bukan bentuk manusia) yang diwarnai; pose depan, hidung pendek, wajah tetap. Play menggunakan bengkel scene 1, Pinocchio berdiri di atas karpet, Geppetto dan Chirp tidak diwarnai. Shadow di atas karpet mengikuti tinggi lompatan; klik hidung boleh memanjang di mode ini.
- Pemetaan bagian memakai nama mesh dan grup model asli; perubahan kostum atau hierarki harus menjaga tes `tests/pinocchio-coloring.test.mjs`.
