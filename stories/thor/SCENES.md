# Thor and the Missing Hammer — catatan kode

Rencana cerita: [PLAN.md](PLAN.md) (salinan proyek: `kids-story/stories/thor.md`).

## Modul bersama

- `thor.js` — `createThor(THREE, scene, kit, { x, z, yaw, hammer, sound })`. Kanal pose `THOR_POSES`: walk, wave,
  windup, cast, reach, raise, laugh, lookUp. Tangan kiri otomatis di pinggang kalau bebas. `onTap()` memutar reaksi
  berikutnya (raise, laugh) dan mengembalikan namanya, jadi scene bisa menambah petir. `hammer: false` untuk scene
  saat palunya hilang (`thor.hammer` = null). Kepang janggut dan rambut ada di `sway`.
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
- Tes: `tests/thor.test.mjs`.
- Thumbnail belum ada: `story.js` memakai logo bersama, yang tidak ikut slideshow pembuka.
