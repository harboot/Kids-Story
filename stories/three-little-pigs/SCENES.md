# The Three Little Pigs: catatan kode

Urutan scene, judul, dan teks kartu ada di `metadata.js`; semua 10 scene memakai film mode Tonton di `*-watch.js` (`docs/WATCH.md`); klik cerita di `*_CINEMATIC`.

## Aturan

- Serigala tidak menakutkan dan tidak ada yang dimakan. Tanpa NPC manusia; scene ramai dengan hewan. Malam tetap cukup terang.
- Ketiga babi sama besar. Supaya tokoh utama tetap terbesar, pakai properti (misalnya tumpukan bata), bukan memperbesar babinya.
- Saat idle tokoh tetap beraktivitas, tidak hanya diam.
- Pohon dan aset milik cerita ini sendiri; jangan impor dari cerita lain.

## Tokoh

- Pip (syal kuning, suling), Pod (topi jerami, biola), Penny (celemek hijau, sekop), Mother Pig (kerudung merah, sapu tangan), Wolfie (serigala, syal tambal merah).
- Tubuh Universal Humanoid dengan kepala hewan, sarung tangan, dan ekor: pengecualian yang disetujui. Desain sendiri, bukan tampilan film.
- `travel` `{ weight, x, z, yaw, walk }` dan `busy` untuk babi dan Wolfie; Wolfie juga punya `travel.knock`, `blow()`, dan `huffs: 3`. `createPig` punya pilihan `peek` (mengintip dari jendela).

## Modul bersama

- Scene 5 memakai padang scene 2 (`buildMeadowLand`), scene 6 memakai hutan scene 3 (`buildWoodsLand`, `setupEveningLight`), scene 7 sampai 10 memakai bukit scene 4 (`buildBrickHill`).

### Rumah

- Rumah selalu solid dari luar; dinding memudar (`fading-walls.js`) tidak dipakai scene mana pun.
- Rumah jerami dan ranting hanya roboh oleh tiupan Wolfie. Klik saat berdiri hanya menggoyangkannya; klik tumpukannya mengembalikannya. `setLevel()` mengatur roboh atau berdiri, `setBuilt` untuk adegan membangun.
- Scene 5 dan 6: rumah roboh di film Tonton dan tetap roboh sampai film selesai, lalu langsung berdiri lagi saat bermain (keputusan pengguna).
- Mengetuk pintu hanya dengan suara, tanpa gelembung kata (keputusan pengguna).
- `createBrickHouse`: `finished` (rumah jadi), `openingDoor` (scene 7), `cutaway` (scene 9 dan 10: dinding depan, pintu, dan jendelanya hanya garis). Cerobongnya harus cukup lebar untuk Wolfie.
- Scene 9 dan 10: obor berdiri di samping rumah supaya tidak menghalangi pandangan ke dalam. Interior ada di `interior.js`; pilihan `dining` untuk scene 10.

## Scene

### Scene 7: Run to Penny's House (`chase`)

- Tempat yang sama persis dengan scene 8, dengan cahaya senja yang sama (keputusan pengguna).

### Scene 8: The Strong Brick House (`strong`)

- Babi sudah di dalam sejak awal, tanpa adegan lari (keputusan pengguna).

### Scene 9: Down the Chimney (`chimney`)

- Wolfie sudah di atap, tanpa tangga (keputusan pengguna).

## Penutup dan AR

- `reading.js` dan `ar-adapter.js`; cara kerja AR ada di `docs/AR.md`.
- Mewarnai (user, 2026-12-27): `coloring.js`; cara kerjanya di `docs/COLORING.md`. Di gambar ketiga babi berdiri dari atas ke bawah supaya masing-masing selebar layar. Play memakai peternakan scene 1 (`buildFarm`) tanpa Mother Pig; kameranya hanya berputar di depan rumah. Mode Play memakai soft shadow masing-masing babi dan rumput, bunga, ilalang dalam batch statis (`coloring-meadow.js`); dekorasi tidak masuk gambar mewarnai. Tap mendekat 30%, double tap 50%.
- `partOf` mengenali bagian tubuh dari nama mesh, dan bagian tanpa nama dari warnanya di `PIGS`.
- Puzzle (user, 2027-01-01; aturan umum di `docs/PUZZLE.md`): `puzzle.js` dan tempatnya `puzzle-meadow.js`. Tiap rumah diikuti babi yang membangunnya, lalu Wolfie. Tempatnya padang scene 2 dengan peternakan scene 1 di kejauhan, semua dari objek yang sudah ada; jangan tambah hiasan baru.
- Puzzle petak umpet (user, 2027-01-01 dan 01-02): kamera di tengah padang (`camera.eye`) dan menoleh 180 derajat, isi box acak (`shuffle`). Benda melengkung di sekelilingnya (`ROUND` di `puzzle.js`), tidak bertumpuk atas bawah, dekat agar besar: dari kiri Wolfie, rumah jerami, Pip, rumah ranting, Pod, rumah bata, Penny. Babi dan Wolfie mengintip dari balik benda cerita (`HIDEOUTS`), lalu melompat ke `out`.
- Ketiga rumah punya gerak puzzle sendiri di `puzzle.js` (rumah bata tetap kokoh: hanya pintunya terbuka dan cerobongnya berasap); babi dan Wolfie memakai reaksi cerita. Ukuran babi di `PUZZLE_PLACES` mengikuti tinggi masing-masing supaya ketiganya sama besar.
- Lantai puzzle datar (`puzzleGround`), karena kamera ada di tengahnya.
