# Thor and the Missing Hammer — catatan kode

Rencana cerita: [PLAN.md](PLAN.md) (salinan proyek: `kids-story/stories/thor.md`).

## Modul bersama

- `thor.js` — `createThor(THREE, scene, kit, { x, z, yaw, hammer, sound })`. Kanal pose `THOR_POSES`: walk, wave,
  windup, cast, reach, raise, laugh, lookUp, stretch, pat, scratch, beard, shrug, kneel, lie, sit, knees. `reactions`
  memilih reaksi ketuk per scene. `seat` = tinggi pinggul saat berbaring/duduk, `gaze` = arah kepala,
  `expression: 'sleepy'` = mata tertutup. Tangan kiri otomatis di pinggang kalau bebas. `onTap()` memutar reaksi
  berikutnya (raise, laugh) dan mengembalikan namanya, jadi scene bisa menambah petir. `hammer: false` untuk scene
  saat palunya hilang (`thor.hammer` = null). Kepang janggut dan rambut ada di `sway`.
- `camera.js` — `thorPose([x, z], options)`: pose kamera bermain untuk semua scene, berpusat pada Thor dan 40% lebih
  dekat dari versi pertama. Pakai ini di setiap scene baru.
- `chamber.js` — `createChamber` (kamar Thor dan benda-bendanya), `chamberGround`, `createBeardFinds`.
- `loki.js` — `createLoki` (kanal walk, wave, shrug, point, peek, spread, fly; `travel.y` = tinggi terbang).
- `yard.js` — `createYard` (halaman kandang; `barrel.pop`, `hay.dig`, `shields.swing`, `boat.lift`/`stroll`), `yardGround`.
- `thrym.js` — `createThrym` (kanal laugh, point, dream, tickle, sneeze; `nose`), `createThought` (`show('hammer' | 'freya' | null)`).
- `snowland.js` — `createSnowland`, `snowGround`, `createSnowCoat` (Thor jadi manusia salju), `createGust`.
- `props.js` — `createPropSet`: cara singkat menambah benda yang bisa diketuk. Pakai ini di tempat baru.
- `freya.js` — `createFreya` (kanal walk, wave, sniff, refuse, shake, proud, giggle) dan `createCat` (`held` = tinggi
  bagian tengah yang terangkat; kakinya tetap di tanah).
- `garden.js` — `createGarden` (`storm` 0..1), `gardenGround`, `createBouquet` (bunga di tangan Thor).
- `thor.wind` (0..1) mengibarkan kepang janggut dan rambut Thor.
- `bride.js` — `createBride(THREE, thor, kit)`: baju pengantin di atas baju Thor (`worn`, `veil`, `drop`, `lift`, `swirl`);
  panggil `update` sesudah `thor.update`. Untuk scene 6–9.
- `wardrobe.js` — `createWardrobe` (`toss(t)`, `screen.shake`, `mirror.shine`), `createDoves` (`carry`), `wardrobeGround`.
- `chariot.js` — `createChariot` (lantai y = 0, roda di bawahnya; `spin`, `ropes(tangan, kerah)`).
- `stormsky.js` — `createStormSky` (`speed`, `rain`): kereta diam, langit yang bergerak melawan `STORM.heading`.
- `goat.run` (0..1) membuat kambing berlari; pose `drive` membuat Thor memegang tali; `bride.wind` mengibarkan kerudung.
- `feast.js` — `createFeast`: meja, makanan (`progress[i]` <0 di piring, 0..1 terbang, ≥1 habis), tong (`held`, `tip`), menara `plates`.
- `icehall.js` — `createIceHall` (`gust` mengecilkan semua api), `icehallGround`. Bisa dipakai lagi untuk scene 9.
- Pose `eat` (dengan `thor.munch`), `drink`; pose Thrym `amazed`.
- `terrace.js` — `createTerrace` (`shock` = detik sejak palu memukul tanah), `createGuests` (`flee`), `createSledThrone`, `terraceGround`.
- Pose `slam` Thor: palu dipukulkan ke tanah.
- `hammer.js` — `createMjolnir` (`held` di tangan, `flying` di udara, `glow(0..1)`) dan `createHammerFlight`
  (terbang mengikuti titik-titik lalu kembali tepat ke tangan; `passed(i)` saat melewati titik ke-i).
- `people.js` — `createFolk` untuk `thrud` dan `magni` (kanal walk, wave, cheer, lift).
- `animals.js` — `createGoat` (`tanngrisnir`, `tanngnjostr`; `look` -1..1), `createRavens`, `createEagles`.
- `asgard.js` — `createAsgard` (tanah, balai emas, Bifrost, pohon apel, batu rune, terompet, pilar), `createHall`,
  `createStoneStack` (`knock()`), `asgardGround` untuk kamera.
- `sky.js` — `addAsgardSky` (tiga lapis awan dan lautan awan) dan `createThunder` (`cloud`, `bolt` 0..1, `aim`;
  satu kilat yang membesar dan memudar, tidak pernah berkedip).

## Scene 1: Thor and His Hammer (`training-scene.js`)

- Opening 13,4 dtk (`TRAINING_STEPS`): balai → Thor masuk → lempar di 5,0 → tiga tumpukan jatuh → tertangkap di
  8,7 → petir di 10,2 → sorakan. Kamera mengitari Thor (`TRAINING_POSE`).
- Ketuk Thor: bergantian antara lemparan (`THROW_CINEMATIC`) dan reaksinya sendiri (petir, lalu tertawa). Ketukan
  saat palu masih terbang dijawab anak-anak.
- `chase()` membuat kamera mengikuti jalur palu (`FLIGHT_PATH`), di opening dan di story tap.
- Tes: `tests/thor.test.mjs`.
- Thumbnail: `thumbnail.webp`, render Blender. Sumbernya di berkas proyek `kids-story/thor/thumbnail-source/`.

## Scene 2: The Missing Hammer (`missing-scene.js`)

- Opening 13,8 dtk (`MISSING_STEPS`): tidur → bangun → duduk di tepi ranjang, meregang → meraba dudukan palu → berjalan
  ke ujung ranjang, berlutut → ke tengah kamar, berteriak. Kamera selalu dekat Thor; putaran dibatasi (`turnLimit`).
- Ketuk Thor: bergantian antara janggut (`BEARD_CINEMATIC`) dan reaksinya (menggaruk kepala, mengangkat bahu).
- Sinar matahari ada di akar scene, bukan di jendela, supaya ketukan pada Thor tidak mengenai jendela.

## Scene 3: Searching with Loki (`search-scene.js`)

- Opening 13,8 dtk (`SEARCH_STEPS`): tong → jerami → Loki terbang (`roundAt`, selalu di belakang Thor supaya tidak
  menutupi kamera).
- Ketuk Thor: bergantian antara mengangkat perahu (`LIFT_CINEMATIC`) dan reaksinya. Tangan mengikuti lunas perahu;
  tes memeriksa jaraknya.

## Scene 4: The Giant's Wish (`giant-scene.js`)

- Opening 13,4 dtk (`GIANT_STEPS`). Thrym duduk di belakang Thor (z -9,4) supaya terlihat utuh dari kamera dekat.
- Ketuk Thor: bergantian antara bola salju (`SNOWBALL_CINEMATIC`) dan reaksinya. Bola selalu menuju posisi hidung saat itu.
- Thrym dikecualikan dari aturan "tokoh utama paling besar" karena ia raksasa.

## Scene 5: Asking Freya (`freya-scene.js`)

- Opening 13,4 dtk (`FREYA_STEPS`): memohon → badai kelopak di 6,2 → Thor terdorong mundur → hanya tersisa tangkai.
- Ketuk Thor: bergantian antara kucing yang memanjang (`CAT_CINEMATIC`) dan reaksinya. Punggung kucing mengikuti tangan Thor.

## Scene 6: The Funny Bride (`bride-scene.js`)

- Opening 13,6 dtk (`BRIDE_STEPS`): Thor berganti baju saat dadanya tertutup sekat (4,4–5,0), jadi pergantiannya tidak terlihat.
- Kepang janggut Thor harus tetap menggantung di bawah kerudung; tes memeriksanya.
- Ketuk Thor: bergantian antara berputar (`TWIRL_CINEMATIC`) dan reaksinya. Pose baru di `thor.js`: `curtsy`.

## Scene 7: The Goat Chariot (`chariot-scene.js`)

- Kereta, Thor, Loki, dan kambing ada dalam satu grup `Ride` di tempat Thor; lompatan mengangkat seluruh grup.
- Opening 13,2 dtk (`CHARIOT_STEPS`), story tap `GALLOP_CINEMATIC`. Petir memakai `createThunder` di kejauhan.
- Sisi kiri Thor adalah +x lokal, jadi tangan kanannya memegang tali kambing pertama (−x).

## Scene 8: The Giant Feast (`feast-scene.js`)

- Opening 13,2 dtk (`FEAST_STEPS`); `gobble()` mengatur urutan makan untuk opening dan story tap (`SECOND_CINEMATIC`).
- Thor dibuat sebelum Thrym, supaya pencarian sendi `head` di tes menemukan Thor.

## Scene 9: Thunder Returns (`thunder-scene.js`)

- Opening 13,2 dtk (`THUNDER_STEPS`). `called` 0..1 = jalan palu dari bantal ke tangan; `fled` 0..1 = raksasa kabur.
- Selama palu di bantal atau terbang, yang terlihat adalah kembarannya (`Flying Mjolnir`), bukan yang di tangan.
- Gaun hilang saat kilat (6,8–7,3). Sesudah scene ini Thor memakai bajunya sendiri lagi.

## Scene 10: Rain and Rainbow (`rainbow-scene.js`)

- Opening 13,4 dtk (`RAINBOW_STEPS`). Ladang ada di `fields.js`: `green` 0..1 mengubah tanah, jagung, pohon, dan bunga dari
  kering ke hijau; `rain`, `rainbow`, dan `twin` (pelangi kedua) juga 0..1.
- Tanah kering adalah lapisan kedua di atas tanah hijau yang memudar (`polygonOffset`, tanpa z-fighting).
- Story tap `OVER_CINEMATIC`: kamera mengikuti palu seperti di scene 1; `fields.bloom` membesarkan bunga di dekat palu.

## Scene 11: The Complete Story dan AR (`reading.js`, `ar-adapter.js`)

- Program AR ada di `AR_THOR_STEPS`. Awan dan kilat memakai `createThunder` dari scene, diperkecil lewat grup `AR small sky`.
- `createHammerFlight` bekerja di ruang induk palu, jadi jalurnya tetap benar walau model AR diperkecil dan diputar.
