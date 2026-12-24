# From Egg to Butterfly: catatan kode

Sepuluh scene (Learning). Judul dan teks kartu ada di `metadata.js`.

## Aturan

- Semua dilihat dari dunia serangga: daun sebesar atap, embun sebesar bola. Ukuran benda ramah anak, tidak sesuai skala.
- Jenisnya kupu-kupu raja (monarch), jadi faktanya harus benar: telur di balik daun milkweed, menggantung membentuk J, kepompong hijau dengan titik emas.
- Otto si siput ada di setiap scene. Ketuk Otto hanya memainkan animasinya; jangan pakai `humanView` di cerita ini (keputusan pengguna, 2026-12-24).

## Kamera

- Mila menjadi pusat kamera di setiap scene (`milaPose`), dari telur sampai kupu-kupu. Ketukan padanya bergantian memutar tiga aksi (`WONDERS`).
- `camera.js` — `milaPose([x, y, z])`: kamera bermain, dekat dan berpusat pada Mila. Pakai di setiap scene.

## Tokoh

- `egg.js` — `createEgg` (`grown`, `clear`, `glow`, `swing`) dan `createEatenShell` (`eat(0..1)`), `createBaby`, bayi Mila yang pucat berkepala hitam (`wake`).
- `butterfly.js` — `createButterfly`: kupu-kupu raja (`flap`, `spread`, `curl`, `pitch`, `roll`). Ibu di scene 1, nanti Mila dewasa.
- `caterpillar.js` — `createCaterpillar`: badan Mila mengikuti lintasan (`track`); `head`, `long`, `rear`, `chew`, `bulge`, `bounce`,
  `hang`. Dipakai lagi di scene 3 sampai 6.
- `critters.js` — `addOtto`, `addDew`, `addCritters`. `props.js` — `createPropSet`; `update(dt, joy)` membuat semua ikut bergembira.

## Modul bersama

- `milkweed.js` — `createMilkweed` (daun telur bergoyang lewat `sway`), `leafShapes`, `leafRise` (tinggi permukaan daun).
- `garden.js` — `createGarden`: rumput, bunga (`FLOWERS`), pagar, pohon, rumah. `CLEAR` adalah lingkaran kamera; semua yang tinggi
  berada di luarnya. `groundAt` tinggi tanah, `gardenGround` tinggi yang harus dilewati kamera.
- `music.js` — satu lagu per scene, tangga nada D, birama 3. `MILA` adalah lagu Mila dan kembali di setiap scene.
- `sky.js`, `audio.js`.

## Scene

### Scene 1: The Tiny Egg (`egg`)

- File: `egg-scene.js`.
- Telur menggantung di daun (`plant.leaf`), jadi ikut bergoyang bersamanya. Sebelum ditelurkan ia disembunyikan utuh.
- Ibu terbang keluar di depan lalu melewati atas daun. Tes menjaga agar ia tidak menembus daun dan tidak menabrak kamera.
- `WONDERS`: `peek`, `rainbow`, `bell`, bergantian tiap ketukan pada telur. Ketukan di tengah aksi hanya menggoyang telur.

### Scene 2: Hello, World! (`hatch`)

- File: `hatch-scene.js`, `picnic.js`.
- Taman scene 1 diputar (`TURN`) dan ditambah piknik; `KEEP` menahan rumput dari tempat benda baru. `hatchGround` ikut berputar.
- `TRACK`: dari dalam cangkang, lewat lubang (`HOLE`), naik ke daun, lalu di balik daun. Mila disembunyikan utuh sampai ia mulai menggigit.
- `WONDERS`: `snack`, `thread`, `song`, bergantian tiap ketukan pada Mila.

### Scene 3: Munch, Munch, Munch (`feast`)

- File: `feast-scene.js`, `overlook.js`, `eaten.js`.
- Mila berada di atas daun setinggi `TOP.leafY`, di atas semua bunga. Daun lain (`LOWER`) dan bunganya harus tetap di bawah lingkaran kamera.
- `eaten.js`: daun dipotong menjadi segitiga kecil yang diurutkan menurut gigitan; `eat(0..1)` hanya memendekkan `drawRange`.
- `biteAt(n)` memberi letak gigitan, baris demi baris; `eatRows` menggerakkan kepala Mila ke gigitan yang sama.
- Mila memakai pilihan `onTop`, `lift`, `stripes`, serta `reach` (menjulur) dan `fat` (membulat) di `caterpillar.js`.
- `WONDERS`: `type`, `float`, `heart`.

### Scene 4: A Bigger Coat (`growing`)

- File: `growing-scene.js`, `patch.js`.
- Dua ulat memainkan adegan ini: `young` ('Old skin') yang menjadi kulit kosong lewat `hollow(0..1)`, dan `mila` (`grown`, `size: SIZE`)
  yang disembunyikan utuh sampai kulit terbuka. `young` memakai kit sendiri supaya warnanya bisa memudar tanpa mengubah Mila.
- Pilihan baru di `caterpillar.js`: `grown` (belang monarch, antena panjang), `size`, `sleep`, `paint(u, color)`, `curl` (bentuk badan lain), `hollow`.
  Pakai `grown` untuk Mila di scene 5 dan 6.
- `patch.js`: kebun sayur; `CANE` batang bambu, `SPOTS` letak benda, `patchGround` untuk kamera. Pagar, pohon, dan rumah dari `createFar` di `garden.js`.
- `WONDERS`: `colours`, `hat`, `wheel`.

### Scene 5: Hide from the Bird (`rain`)

- File: `rain-scene.js`, `puddle.js`, `bird.js`.
- `puddle.js`: `place.rain`, `weather`, `dip`, `rainbow` (semuanya 0..1). `LEAF` daun payung: hujan tidak jatuh di bawahnya. `branchAt(x)` tinggi dahan,
  `wetAt` tinggi tanah, `rainGround` untuk kamera. Bagian yang tinggi berada di luar `CLEAR`.
- `light(k)` di `rain-scene.js` mengubah warna langit, awan, kabut, dan cahaya dari mendung ke cerah.
- `bird.js`: `createBird` (`wings`, `lean`, `look`, `tilt`, `shake`, `open`). `beakAt(tempat)` memberi letak ujung paruh; tetes besar jatuh ke sana.
- Dalam cerita burung hanya mencari dan pergi. Ia tidak pernah menyentuh Mila.
- `WONDERS`: `boat`, `flower`, `slide`. Perahu dan pelangi memakai `mila.curl.at`.
- `hold(t, [a, b], tepi)` baru kembali ke 0 pada `b + tepi`; akhir aksi harus sesudah itu, supaya tidak ada lompatan.

### Scene 6: Hanging Upside Down (`hanging`)

- File: `hanging-scene.js`, `orchard.js`.
- `orchard.js` dibuat untuk scene 6 sampai 8, yang memakai ranting yang sama: `HEART` pusat kamera, `createLimb` garis tengah dahan dan tebalnya,
  `FLOOR` tanah jauh di bawah. Dahan harus tetap di atas y 7 di tempat lingkaran kamera lewat; kamera tidak pernah lebih tinggi dari y 6,1 di sana.
- Lintasan Mila: atas dahan → memutar di depan ujungnya → bawah ranting. `footing` di `caterpillar.js` membalik kakinya di sisi bawah.
- `[PAD_X, UNDER, 0]` adalah tempat kaki belakangnya memegang sutra (`Silk pad`). Kepompong di scene 7 menggantung di titik yang sama.
- Huruf digambar di `LETTERS` dari bantalan ke bawah, titik terakhir adalah kepala. `sway` ayunan ke samping, `turn` putaran mengelilingi ranting.
- `light(k)`: matahari terbenam (0) ke senja (1). `WONDERS`: `letters`, `fireflies`, `trapeze`.

### Scene 7: The Green Sleeping Bag (`chrysalis`)

- File: `chrysalis-scene.js`, `chrysalis.js`, `days.js`, `summer.js`.
- `chrysalis.js`: `createChrysalis` (`form`, `dots`, `clear`, `awake`, `stir`, `swing`, `spin`, `gold`). Titik asalnya ujung atas tangkai. Pakai lagi di awal scene 8.
- `Last skin` adalah ulat dari scene 6 (`J`, `addSilkPad` dari `hanging-scene.js`) dengan kit sendiri, supaya warnanya bisa memudar.
- `days.js`: `days.set(sudut)` meletakkan matahari, bulan, dan bintang, lalu mengembalikan seberapa malam (0..1). `light(k)` mewarnai langit.
- `tree.season` (0 semi .. 1 panas) di `orchard.js`: bunga hilang, apel tumbuh dan memerah. `addTreeLife` punya pilihan `only`.
- `CLEAR`: seberapa bening kepompong saat bermain. `WONDERS`: `peek`, `disco`, `dream`.

### Scene 8: Crumpled Wings (`emerge`)

- File: `emerge-scene.js`, `morning.js`.
- `butterfly.js`: `wrinkle` (1 kecil dan kusut .. 0 lebar) menggambar ulang bentuk sayap; `fold` + `folding` memegang sayap pada satu sudut (negatif = di depan badan); `sweep` ke belakang; `gaze`, `look`, `face` untuk kepala. Pakai lagi di scene 9 dan 10.
- `chrysalis.js` dengan `door: true` punya pintu depan (`open`); `empty` menyembunyikan kupu-kupu di dalamnya.
- `UPRIGHT`: kemiringan saat ia berpegangan dengan kepala di atas. `resting()`: sayap membuka dan menutup pelan saat bermain.
- `morning.js`: `createMist` dan benda pagi. `light(k)`: kabut (0) ke matahari (1). `WONDERS`: `fan`, `shine`, `peekaboo`.

### Scene 9: The First Flight (`flight`)

- File: `flight-scene.js`, `meadow.js`, `path.js`.
- `path.js`: `createPath(titik)` (`at(u)`, `yaw(u)`) dan `glide(u)` tanpa three.js, jadi kamera pembuka memakai rute terbang yang sama (`near(t)`).
- `butterfly.js` dengan `straw: true` punya belalai: `straw` 0 tergulung .. 1 lurus.
- `meadow.js`: `landAt`, `riverAt`, `createMeadow` (`wave` = seberapa jauh gelombang bunga berjalan, `late` = bunga tambahan yang hanya muncul saat itu), `addMeadowLife`.
- `heartAt(u)`: bentuk hati, 0 dan 1 titik terbawahnya. `WONDERS`: `heart`, `bubble`, `bloom`.

### Scene 10: A New Tiny Egg (`circle`)

- File: `circle-scene.js`, `evening.js`, `lakeside.js`.
- Tempat baru, bukan taman scene 1: tepi danau saat senja (`lakeside.js`: tanah, pasir, danau, bulan, bintang, kunang-kunang, `frog` dan `duck`); tanaman milkweed dan telur sama. `lakeGround` turun di bawah air. `HANG`: tempat telur, `CLING`: Mila saat bertelur, `REST`: tempat ia bermain. Sayapnya datar di sana, karena ruang di bawah daun sempit (ada tesnya).
- `evening.js`: `createSwarm` (`shown`, `dance`), `createCircle` (`show`, `turn`; empat tahap hidup), `addEveningLife` (memakai teman dan kelinci dari `meadow.js`).
- Jarak kamera di taman ini paling jauh 5,7: dengan skala potret, lebih jauh berarti masuk ke rumput tinggi. `WONDERS`: `lullaby`, `dance`, `circle`.

## Penutup dan AR

- File: `reading.js`, `ar-adapter.js`. Halaman bacaan bersama dari `core/story-reading.js`; teks kartunya sendiri ada di `closing` (`metadata.js`).
- Fakta diperiksa di sumber yang tercantum di `reading.js`. Lama kepompong berbeda antar sumber (sekitar satu sampai dua minggu), jadi tidak disebut angkanya.
  Perubahan musim di scene 7 adalah gambaran cerita.
- AR: ulat besar scene 4 (`createCaterpillar` dengan `grown`) di atas bambu melengkung. Program: belang pelangi, topi bunga, merayap, jadi roda (`AR_MILA_STEPS`). Dua bayangan lembut:
  satu di bawah bambu, satu mengikuti Mila. Tes: `tests/ar-mila.test.mjs`.
