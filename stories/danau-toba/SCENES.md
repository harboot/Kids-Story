# The Legend of Lake Toba: catatan kode

Sepuluh scene dan halaman bacaan. Judul dan teks kartu ada di `metadata.js`; waktu pembukaan di `*_STEPS` tiap scene.

## Aturan

- Satu momen utama per scene; setiap scene memakai latar atau waktu yang berbeda, dan wajah tokoh utama terlihat pada momen penting.
- Toba tidak muncul lagi setelah scene 6. Suapan bekal hanya di scene 5, lari pulang hanya di scene 7.
- Tanpa ayunan kamera besar di tengah momen penting.

## Kamera

- Titik tetap dan putar di tempat (`rotateInPlace`): scene 6, 7, 10.
- Orbit biasa: scene 1 sampai 5; scene 8 dan 9 dengan keyframe ringan.

## Tokoh

- `cast.js`: `LOOKS` (Toba, Ibu, Samosir) di atas `core/figure.js`, dan `stage` milik cerita (`core/story-stage.js`). Pose sendiri: `rod` (dengan `pull`, `fling`), `shoulder`, `munch`, `sit`, `shout`, `hug`, `run`. Scene yang belum diganti masih memakai `characters.js`.
- Ulos adalah pola buatan sendiri (merah tua, hitam, putih). Wajah polos tanpa bintik atau pipi timbul (`cleanFace`).

## Modul bersama

- `highlands.js`: seluruh lembah sebagai satu tanah bercat (sungai, bukit, pegunungan), air, kabut dan tanaman, menurut `MOODS`. `placeAt([x, z], datar)` memilih tempat scene di lembah yang sama; semua angkanya memakai koordinat scene (`height`, `wet` untuk kamera, `bankX`).
- `flora.js`: aren, bambu, pisang, buluh, pakis. `riverside.js`: kupu-kupu, kepiting, raja udang, katak.
- `homestead.js`: gubuk, Ruma Bolon, pagar, jagung dan singkong, kunang-kunang, lampu minyak. `props.js`: keranjang ikan dan tempayan.
- `createFishActor` di `golden-fish.js`: ikan emas dengan model AR.

## Scene

### Scene 1: The Golden Fish (`fishing`)

- Tanpa desa. `createTackle` menggambar joran, tali, pelampung, keranjang dan ikan dari satu keadaan; arah joran mengikuti kedua tangan.
- Saat bermain ikan sudah di keranjang; ketukan pada Toba melepas lalu menangkapnya lagi (`CATCH_REPLAY`).

### Scene 2: The Promise (`promise`)

- `HOME_PLACE` adalah halaman rumah untuk scene 2. Tokoh ketukan utama adalah Ibu: ia kembali menjadi ikan dan berenang mengitari kepala Toba.
- Skala Ibu dan ikan dihitung tiap frame dari waktu film (`CHANGE`, `RISE`).

### Scene 3: A Happy Home (`home`)

- Halaman yang sama dengan scene 2 (`HOME_PLACE`), gubuknya sudah menjadi Ruma Bolon. `farmyard.js`: ayam dan anaknya, pohon kamboja, pisang; `buffalo.js`.
- Samosir kecil adalah tokoh yang sama dengan skala `TODDLER`. Kejar-kejaran memakai `LOOP`; ayam selalu `LEAD` di depan.

### Scene 4: A Lunch for Father (`lunch`)

- `home-yard.js` adalah halaman bersama untuk scene 3, 4 dan 7 (rumah, kamboja, jagung, jalan ke ladang, desa di belakang). Tetangga: `NEIGHBOURS` di `cast.js`.
- `kitchen.js`: bungkusan nasi (`fold`, `portion`), uap dan tungku. Bungkusan selalu berada di antara kedua tangan pembawanya (`betweenHands`).
- Samosir berjanji pada Ibu untuk tidak memakannya; janji kecil ini mengantar ke scene 5.

### Scene 5: Just One Bite (`nibble`)

- `banyan.js`: pohon beringin, monyet (`watch`, `no`, `hide`) dan capung. Isi bungkusan dihitung dari daftar suapan (`BITES`), jadi setiap suapan terdengar dan terlihat bersamaan.

### Scene 7: Mother’s Sadness (`warning`)

- Dua rumah di belakang halaman dihilangkan (`omitHouses`) untuk kamera.

### Scene 8: The Great Rain (`flood`)

- `bridge.js` dan `createLakeWeather` dengan `FLOOD_TIMELINE`; air naik sampai 0,78 dan selalu di bawah Ibu dan Samosir.

### Scene 9: A Lake and an Island (`lake`)

- Cuaca `LAKE_SCENE_TIMELINE`. Selama bermain permukaan danau tetap pada tinggi akhir cerita, juga saat hujan dipanggil lagi.

### Scene 10: Samosir’s Island (`island`)

- `island-shore.js` dan `island-boats.js`.

## Penutup dan AR

- `reading.js`. Latar di teksnya harus cocok dengan scene (sungai hutan, gubuk, beringin, pelukan Ibu).
- AR (`ar-adapter.js`, `ar-fish.js`): ikan mas berenang di lantai seolah-olah air dan melompat. Hanya lingkaran riak, tanpa air dan percikan (pengguna, 2026-12-23).
