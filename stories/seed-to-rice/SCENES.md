# From Rice Seed to Plate: catatan kode

Sepuluh scene dan halaman penutup dengan AR. Judul dan teks kartu ada di `metadata.js`.

## Aturan

- Ladang hanya dua scene; sisanya perjalanan beras sampai ke meja makan (keputusan pengguna). Benda yang dibawa ke scene berikutnya selalu terlihat: bibit, padi, goni, nasi.

## Kamera

- `camera.js` — `farmerPose([x, z])`: pose kamera bermain, berpusat pada Pak Tani. Pakai di setiap scene.

## Tokoh

- Pak Tani dan Shania ada di setiap scene, juga di kapal, kota, dan dapur. Pak Tani menjadi pusat kamera, dan ketukan padanya bergantian memutar tiga aksi (`TRICKS`).
- Shania satu-satunya anak (keputusan pengguna). Ketuk Shania: sudut pandang anak, dengan BACK untuk kembali.
- `people.js` — `createPerson`: tubuh dan pose (`POSES`: walk, wave, cheer, clap, sit, carry, nod, scoop, palm, pouch, brim, straps, plant, reap).
- `cast.js` — `createCharacter(THREE, parent, kit, 'pak-tani' | 'shania' | 'shopkeeper' | 'grandpa' | 'neighbour' | 'miller' | 'packer', { x, z, yaw, sound })`,
  `childView`. Caping Pak Tani adalah grup sendiri: `hero.gear.toss(tinggi, putaran)`.
- `shania.js` — tampilan Shania: mata besar berkedip, rambut bob dan gantungan padi yang berayun, baju, ransel. Pose diam
  `straps` (memegang tali ransel) muncul sendiri saat tangannya bebas.
- `crowd.js` — `createCrowd` (`ask`, `join`): reaksi bersama orang di sekitar. `cart.js` — `buildCart`, gerobak Pak Tani.

## Modul bersama

- `village.js` — `createVillage` (jalan, sawah, bukit, gunung, rumah, pohon), `createEgrets`, `createButterflies`. Letaknya di
  `ROAD`, `HOUSES`, `PALMS`, `BANANAS`, `FIELDS`; halaman scene bebas dalam radius sekitar 9 dari (0, -2).
- `plants.js` — `createTrays` (nampan bibit), `createRicePot` (`grow`, `ripe`), `createPalms`, `buildPalm`, `createBananas`.
- `seeds.js` — `createSeeds` (`pour`, `swirl`, `fly`), `createCoins`.
- `vehicles.js` — `createTraffic` (mobil bak dan angkot di jalan desa).
- `props.js` — `createPropSet` (cara singkat menambah benda yang bisa diketuk), `createInstances`, `addLetters` (tambah huruf ke `FONT`).
- `sky.js`, `hens.js`, `audio.js`.

## Scene

### Scene 1: The Seed Shop (`seed-shop`)

- File: `shop-scene.js`, `seedshop.js`.
- `SHOP` menyimpan letak semua benda, `shopGround(x, z)` tinggi yang harus dilewati kamera.
- Nampan (`shop.tray`) milik scene: di meja, di tangan, lalu di gerobak, dan ikut melompat saat gerobak diketuk (`shop.bounce`).
- `TRICKS`: `ribbon`, `grow`, `hat`, bergantian tiap ketukan pada Pak Tani. Orang lain ikut lewat `ask`/`join`, yang menahan diri
  saat mereka sendiri sedang diketuk.

### Scene 2: Planting the Rice (`planting`)

- File: `planting-scene.js`.
- `paddy.js` — `PADDY` (letak dan ukuran sawah), air, pematang, rumpun padi, riak air, dan benda ketuk. Orang berdiri di y 0,
  air di y `PADDY.water`, jadi kaki mereka terbenam; Shania berdiri di atas pematang (`PADDY.bank`).
- `rice.main` (blok 7 baris) dan `rice.extra` (3 baris yang dilempar): tiap rumpun punya `grow` dan `fly` (terbang dari `from`).
  `rice.tall` meninggikan semua padi setelah hujan, `rice.wave` membuatnya bergelombang.
- `buffalo.js` — kerbau di jalur tertutup `TRACK` (`lap` 0..1); garu mengikuti di belakangnya. `DUCK_LANE` adalah jalur bebek.
- `weather.js` — `createShower` (`cloud`, `rain`, `bow`).
- `TRICKS`: `toss`, `buffalo`, `rain`. Setelah tiga baris lemparan penuh, lemparan berikutnya mulai dari petak kosong lagi.

### Scene 3: Harvest Time (`harvest`)

- File: `harvest-scene.js`.
- `harvest.js` — `FIELD` (letak semua benda), tanah kering, padi emas (`rice.ripe`, `cut` per rumpun), mesin perontok (`power`),
  goni (`fill`, `closed`, `slot`), jerami, burung pipit. Pematang dan benda tetap (`buildBanks`, `addLandmarks`) dari `paddy.js`.
- `createSheaves` menggambar semua ikatan padi; scene menyimpan posenya di `lay` (`standing`, `leaning`, `carried`, `hopping`).
- `daylight(0..1)`: pagi ke sore, menggerakkan matahari dan warna cahaya.
- `TRICKS`: `winnow`, `row`, `thresh`. Setelah tiga baris terpotong padi tumbuh lagi; setelah tiga goni penuh tempatnya dikosongkan.
- Ketuk mesin perontok: `MACHINE` dan `MACHINE_CINEMATIC` (6,6 detik) memperlihatkan mesin bekerja; urutan aksi Pak Tani tidak berubah.

### Scene 4: The Rice Mill (`mill`)

- File: `mill-scene.js`.
- `mill.js` — `MILL` (letak), ruangan (`buildHall`), mesin dan benda ketuk. Kamera hanya berputar di sisi depan (`turnLimit`) dan
  harus lewat di bawah `MILL.lintel`.
- Keadaan mesin 0..1: `power`, `gold` (gabah naik), `husk`, `white`, `fill` (bak), `beat` dan `lit` (menari). `IDLE` dipakai saat bermain.
- `TRICKS`: `peel` (`createGiantGrain`), `storm` (`createStorm`), `dance`.

### Scene 5: Into the Sacks (`warehouse`)

- File: `warehouse-scene.js`.
- `warehouse.js` — `STORE` (letak), gudang (`buildHall`), jalur pengisian (`line`: `pour`, `weight`, `sew`, `speed`) dan benda ketuk.
  `sizes[n]` adalah ukuran goni ke-n di tumpukan (`STORE.room` tempat). Kamera seperti scene 4: sisi depan saja, di bawah `STORE.lintel`.
- `sacks.js` — goni beras putih untuk scene 5 sampai 8: `createRiceSack` (berdiri, bisa diisi dan dijahit) dan `createSackPile` (berbaring).
- `forklift.js` — scene mengatur `pose` [x, z, yaw] dan `fork`; muatan berada `REACH` di depannya.
- `TRICKS`: `tower` (goni mengangkat Pak Tani), `juggle`, `line` (tiga goni; tumpukan penuh dikurangi tiga dulu).

### Scene 6: On the Road (`road`)

- File: `road-scene.js`.
- Truk tetap di titik nol dan melaju ke arah -x; negeri di sekitarnya yang bergerak. `country.driven` adalah jarak yang sudah ditempuh.
- `countryside.js` — tujuh potong jalan (`JOURNEY`, 24 m per potong) yang berputar: desa, bukit, jembatan, bebek, terasering, palem, desa.
  `heightAt(s)` membuat bukitnya; benda tinggi hanya boleh di belakang jalan atau lebih jauh dari `clearNear`.
- `ricetruck.js` — truk, sopir, `LOAD` (letak goni), anjing, anak ayam, layang-layang. `deck` ikut miring dengan jalan.
- `roadlife.js` — skuter, minibus, kereta, balon udara; juga `createBloom` dan `createBunch` untuk aksi Pak Tani.
- `TRICKS`: `fly` (`country.lift` menurunkan negerinya), `bloom`, `dance`. `drivenAt(t)` adalah perjalanan dalam pembuka.

### Scene 7: The Harbour (`harbour`)

- File: `harbour-scene.js`.
- `harbour.js` — `QUAY` (letak), dermaga, laut (`createSea`), kapal (`ship`: `x`, `z`, `yaw`, `stowed`, `steam`, `moving`), benda ketuk,
  lumba-lumba dan lampion.
- Crane memakai pose `{ yaw, reach, hook }`: `crane.over([x, z], y, turns)` membuatnya, `haul(a, b, u, high)` satu angkatan penuh,
  `crane.at` letak kaitnya. `turns: -1` untuk truk berarti lewat atas laut, bukan di atas anak-anak.
- `TRICKS`: `dolphins`, `ride`, `lanterns`. Ketuk crane: `MACHINE` dan `MACHINE_CINEMATIC`; jaring kedua berganti tempat (`onTruck`).

### Scene 8: The City Market (`market`)

- File: `market-scene.js`.
- `city.js` — `MARKET` (letak), kota (`buildCity`: menara, supermarket, jalur metro), kios beras (`stall.fill` adalah kotak beras putih),
  mesin beras mekar (`popper`: `heat`, `spin`, `burst` dalam detik sejak letupan), dan benda ketuk.
- Troli belanja selalu mengikuti Mum; kantong yang dibeli berada di dalamnya setelah `inTrolley`.
- `TRICKS`: `arcs` (`createRiceArcs`), `dishes` (`createDishes`), `bags`. Ketuk mesin: `MACHINE` dan `MACHINE_CINEMATIC`.
- `mum` di `cast.js` dipakai lagi di scene 9 dan 10.

### Scene 9: Cooking the Rice (`kitchen`)

- File: `kitchen-scene.js`.
- `kitchen.js` — `KITCHEN` (letak), ruangan (`buildRoom`), panci (`cooker`: `rice`, `water`, `cooked`, `fire`, `dance`, `steam`, `lid`,
  `puff` dalam detik sejak tutupnya melompat), baskom (`wash`), dan benda ketuk.
- `boil(t, I)` memainkan bagian tutup melompat, dipakai di pembuka dan saat panci diketuk (`MACHINE`, `MACHINE_CINEMATIC`).
- `TRICKS`: `steam` (`createSteamPictures`), `toss` (`createFriedRice`), `bubble` (`createBubbles`; `lift` mengangkat Pak Tani).

### Scene 10: Rice for Everyone (`dinner`)

- File: `dinner-scene.js`.
- `terrace.js` — `TERRACE`, `PLATES`, `BOWLS` (letak), teras, lampion dan bintang (`night.lit`, `night.sway`), meja (`served.serve`,
  `eaten`, `hop`), warung (`warung.lid`, `warung.out` dalam detik sejak mangkuknya keluar), dan benda ketuk.
- `TRICKS`: `fireworks` (`createFireworks`), `tumpeng` (`createTumpeng`), `shadows` (`createShadowPlay`, enam bayangan).
- Ketuk warung: `MACHINE` dan `MACHINE_CINEMATIC`. Scene ini memakai 698 dari batas 700 mesh: gabungkan benda sebelum menambah yang baru.

## Penutup dan AR

- File: `reading.js`, `ar-adapter.js`.
- Halaman bacaan bersama dari `core/story-reading.js`; teks kartunya sendiri ada di `closing` (`metadata.js`).
- AR memakai truk scene 6 (`createRiceTruck`) tanpa anak ayam dan layang-layang, ditambah goni di sisi depan (`FRONT`). Tes: `tests/ar-rice-truck.test.mjs`.
