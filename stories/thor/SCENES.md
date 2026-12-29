# Thor and the Missing Hammer: catatan kode

Sepuluh scene dan halaman bacaan dengan AR. Sumber: *Þrymskviða* (domain publik). Judul dan teks kartu ada di `metadata.js`.

## Aturan

- Desain mengikuti legenda, bukan film atau komik. Thor berambut dan berjanggut merah, tanpa helm bersayap, jubah merah, atau zirah berlingkaran. Loki tanpa helm bertanduk atau baju hijau emas.
- Raksasa besar dan konyol, tidak menakutkan. Tidak ada yang terluka: palu hanya mengenai batu sasaran.
- Petir: satu kilat yang membesar lalu memudar, tidak pernah berkedip cepat.

## Kamera

- Thor ada di semua scene dan selalu menjadi pusat kamera yang dekat (keputusan pengguna).
- `camera.js` — `thorPose([x, z], options)`: pose kamera bermain untuk semua scene, berpusat pada Thor dan 40% lebih
  dekat dari versi pertama. Pakai ini di setiap scene baru.

## Tokoh

- `thor.js` — `createThor(THREE, scene, kit, { x, z, yaw, hammer, sound })`. Kanal pose `THOR_POSES`: walk, wave,
  windup, cast, reach, raise, laugh, lookUp, stretch, pat, scratch, beard, shrug, kneel, lie, sit, knees. `reactions`
  memilih reaksi ketuk per scene. `seat` = tinggi pinggul saat berbaring/duduk, `gaze` = arah kepala,
  `expression: 'sleepy'` = mata tertutup. Tangan kiri otomatis di pinggang kalau bebas. `onTap()` memutar reaksi
  berikutnya (raise, laugh) dan mengembalikan namanya, jadi scene bisa menambah petir. `hammer: false` untuk scene
  saat palunya hilang (`thor.hammer` = null). Kepang janggut dan rambut ada di `sway`.
- `thor.wind` (0..1) mengibarkan kepang janggut dan rambut Thor.
- Pose `eat` (dengan `thor.munch`), `drink`; pose Thrym `amazed`.
- Pose `slam` Thor: palu dipukulkan ke tanah.
- `loki.js` — `createLoki` (kanal walk, wave, shrug, point, peek, spread, fly; `travel.y` = tinggi terbang).
- `thrym.js` — `createThrym` (kanal laugh, point, dream, tickle, sneeze; `nose`), `createThought` (`show('hammer' | 'freya' | null)`).
- `freya.js` — `createFreya` (kanal walk, wave, sniff, refuse, shake, proud, giggle) dan `createCat` (`held` = tinggi
  bagian tengah yang terangkat; kakinya tetap di tanah).
- `people.js` — `createFolk` untuk `thrud` dan `magni` (kanal walk, wave, cheer, lift).
- `animals.js` — `createGoat` (`tanngrisnir`, `tanngnjostr`; `look` -1..1), `createRavens`, `createEagles`.
- `goat.run` (0..1) membuat kambing berlari; pose `drive` membuat Thor memegang tali; `bride.wind` mengibarkan kerudung.
- `bride.js` — `createBride(THREE, thor, kit)`: baju pengantin di atas baju Thor (`worn`, `veil`, `drop`, `lift`, `swirl`);
  panggil `update` sesudah `thor.update`. Untuk scene 6–9.

## Modul bersama

- `chamber.js` — `createChamber` (kamar Thor dan benda-bendanya), `chamberGround`, `createBeardFinds`.
- `yard.js` — `createYard` (halaman kandang; `barrel.pop`, `hay.dig`, `shields.swing`, `boat.lift`/`stroll`), `yardGround`.
- `snowland.js` — `createSnowland`, `snowGround`, `createSnowCoat` (Thor jadi manusia salju), `createGust`.
- `props.js` — `createPropSet`: cara singkat menambah benda yang bisa diketuk. Pakai ini di tempat baru.
- `garden.js` — `createGarden` (`storm` 0..1), `gardenGround`, `createBouquet` (bunga di tangan Thor).
- `wardrobe.js` — `createWardrobe` (`toss(t)`, `screen.shake`, `mirror.shine`), `createDoves` (`carry`), `wardrobeGround`.
- `chariot.js` — `createChariot` (lantai y = 0, roda di bawahnya; `spin`, `ropes(tangan, kerah)`).
- `stormsky.js` — `createStormSky` (`speed`, `rain`): kereta diam, langit yang bergerak melawan `STORM.heading`.
- `feast.js` — `createFeast`: meja, makanan (`progress[i]` <0 di piring, 0..1 terbang, ≥1 habis), tong (`held`, `tip`), menara `plates`.
- `icehall.js` — `createIceHall` (`gust` mengecilkan semua api), `icehallGround`. Bisa dipakai lagi untuk scene 9.
- `terrace.js` — `createTerrace` (`shock` = detik sejak palu memukul tanah), `createGuests` (`flee`), `createSledThrone`, `terraceGround`.
- `hammer.js` — `createMjolnir` (`held` di tangan, `flying` di udara, `glow(0..1)`) dan `createHammerFlight`
  (terbang mengikuti titik-titik lalu kembali tepat ke tangan; `passed(i)` saat melewati titik ke-i).
- `asgard.js` — `createAsgard` (tanah, balai emas, Bifrost, pohon apel, batu rune, terompet, pilar), `createHall`,
  `createStoneStack` (`knock()`), `asgardGround` untuk kamera.
- `sky.js` — `addAsgardSky` (tiga lapis awan dan lautan awan) dan `createThunder` (`cloud`, `bolt` 0..1, `aim`;
  satu kilat yang membesar dan memudar, tidak pernah berkedip).

## Scene

### Scene 1: Thor and His Hammer (`training`)

- File: `training-scene.js`.
- Ketuk Thor: bergantian antara lemparan (`THROW_CINEMATIC`) dan reaksinya sendiri (petir, lalu tertawa). Ketukan
  saat palu masih terbang dijawab anak-anak.
- `chase()` membuat kamera mengikuti jalur palu (`FLIGHT_PATH`), di opening dan di story tap.
- Tes: `tests/thor.test.mjs`.

### Scene 2: The Missing Hammer (`missing`)

- File: `missing-scene.js`.
- Kamera selalu dekat Thor; putaran dibatasi (`turnLimit`).
- Ketuk Thor: bergantian antara janggut (`BEARD_CINEMATIC`) dan reaksinya (menggaruk kepala, mengangkat bahu).
- Sinar matahari ada di akar scene, bukan di jendela, supaya ketukan pada Thor tidak mengenai jendela.

### Scene 3: Searching with Loki (`search`)

- File: `search-scene.js`.
- Loki terbang (`roundAt`) selalu di belakang Thor supaya tidak
  menutupi kamera.
- Ketuk Thor: bergantian antara mengangkat perahu (`LIFT_CINEMATIC`) dan reaksinya. Tangan mengikuti lunas perahu;
  tes memeriksa jaraknya.

### Scene 4: The Giant’s Wish (`giant`)

- File: `giant-scene.js`.
- Thrym duduk di belakang Thor (z -9,4) supaya terlihat utuh dari kamera dekat.
- Ketuk Thor: bergantian antara bola salju (`SNOWBALL_CINEMATIC`) dan reaksinya. Bola selalu menuju posisi hidung saat itu.
- Thrym dikecualikan dari aturan "tokoh utama paling besar" karena ia raksasa.

### Scene 5: Asking Freya (`freya`)

- File: `freya-scene.js`.
- Ketuk Thor: bergantian antara kucing yang memanjang (`CAT_CINEMATIC`) dan reaksinya. Punggung kucing mengikuti tangan Thor.

### Scene 6: The Funny Bride (`bride`)

- File: `bride-scene.js`.
- Thor berganti baju saat dadanya tertutup sekat (4,4–5,0), jadi pergantiannya tidak terlihat.
- Kepang janggut Thor harus tetap menggantung di bawah kerudung; tes memeriksanya.
- Ketuk Thor: bergantian antara berputar (`TWIRL_CINEMATIC`) dan reaksinya. Pose baru di `thor.js`: `curtsy`.

### Scene 7: The Goat Chariot (`chariot`)

- File: `chariot-scene.js`.
- Kereta, Thor, Loki, dan kambing ada dalam satu grup `Ride` di tempat Thor; lompatan mengangkat seluruh grup.
- Story tap `GALLOP_CINEMATIC`. Petir memakai `createThunder` di kejauhan.
- Sisi kiri Thor adalah +x lokal, jadi tangan kanannya memegang tali kambing pertama (−x).

### Scene 8: The Giant Feast (`feast`)

- File: `feast-scene.js`.
- `gobble()` mengatur urutan makan untuk opening dan story tap (`SECOND_CINEMATIC`).
- Thor dibuat sebelum Thrym, supaya pencarian sendi `head` di tes menemukan Thor.

### Scene 9: Thunder Returns (`thunder`)

- File: `thunder-scene.js`.
- `called` 0..1 = jalan palu dari bantal ke tangan; `fled` 0..1 = raksasa kabur.
- Selama palu di bantal atau terbang, yang terlihat adalah kembarannya (`Flying Mjolnir`), bukan yang di tangan.
- Gaun hilang saat kilat (6,8–7,3). Sesudah scene ini Thor memakai bajunya sendiri lagi.

### Scene 10: Rain and Rainbow (`rainbow`)

- File: `rainbow-scene.js`.
- Ladang ada di `fields.js`: `green` 0..1 mengubah tanah, jagung, pohon, dan bunga dari
  kering ke hijau; `rain`, `rainbow`, dan `twin` (pelangi kedua) juga 0..1.
- Tanah kering adalah lapisan kedua di atas tanah hijau yang memudar (`polygonOffset`, tanpa z-fighting).
- Story tap `OVER_CINEMATIC`: kamera mengikuti palu seperti di scene 1; `fields.bloom` membesarkan bunga di dekat palu.

## Penutup dan AR

- File: `reading.js`, `ar-adapter.js`.
- Program AR ada di `AR_THOR_STEPS`. Awan dan kilat memakai `createThunder` dari scene, diperkecil lewat grup `AR small sky`.
- `createHammerFlight` bekerja di ruang induk palu, jadi jalurnya tetap benar walau model AR diperkecil dan diputar.
- `coloring.js`: halaman mewarnai dari halaman terakhir (user, 2026-12-27): Thor dengan Mjolnir, maks. 10 bagian (permata, mata, alis,
  mulut tidak bisa diwarnai; palu yang terbang memakai cat yang sama). Mainkan: gelanggang scene 1 bersama Thrud,
  Magni, kambing, burung gagak, dan tumpukan batu; aksi bergantian (memanggil petir, melempar palu mengelilingi
  gelanggang, tertawa), tanpa lemparan saat reduced motion. Tes: `tests/thor-coloring.test.mjs`.
