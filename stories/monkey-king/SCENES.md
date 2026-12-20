# The Monkey King — catatan kode

Rencana cerita: [PLAN.md](PLAN.md) (salinan proyek: `kids-story/stories/monkey-king.md`).
Status: **Phase 1 (fondasi)**. Cerita disembunyikan dari Choose Story (`hidden: true` di `story.js`) dan
dibuka lewat `?story=monkey-king`.

## Modul bersama cerita ini (dipakai semua scene)

- `characters.js` — `createHero(THREE, scene, kit, id, options)` untuk `wukong`, `tang`, `bajie`, `sha`
  (daftar `CAST`: tinggi, warna). Kontrak: `object` (root, dipindah `travel`), `body` (lompat/salto),
  `rig`, `head`, `grip` (tangan kanan), `props` (staff, rake, luggage), `travel` (kanal pose `POSE_CHANNELS`:
  walk, wave, bow, point, cheer, kungfu, kick, crouch, ride, surf, hold, lookUp, look, carry, palms, yawn, leap),
  `expression` ('smile' | 'surprised' | 'sad' | 'angry' | 'sleepy'), `busy`, `onTap()`, `update(dt)`, `reset()`.
  - Wukong: kepala kera sendiri (wajah hati krem, mata emas, telinga bulat), ekor 7 ruas, tunik kuning,
    selempang dan syal merah, ikat kepala emas, tongkat emas di `props.staff`. `look: 'wild'` (scene 1–2):
    tanpa baju, ikat kepala dan tongkat, rok daun.
  - Tang: wajah humanoid (`createNpcFace`), jubah merah, selempang kasaya emas, mahkota lima kelopak,
    tongkat bercincin.
  - Bajie: kepala babi bertelinga lebar terkulai, perut besar (`Belly`, bergoyang), garu sembilan gigi.
  - Sha: tinggi, berjanggut merah kecokelatan, kalung manik, tongkat sabit-sekop, pikulan barang (`Luggage`).
  - Reaksi ketuk (2 variasi, 2,3 dtk): Wukong salto mengitari pinggangnya lalu menggaruk kepala;
    Tang membungkuk lalu membunyikan tongkat; Bajie mengelus perut lalu menguap; Sha mengangkat barang
    lalu mengelus janggut. Ketukan saat reaksi berjalan disimpan dan variasi berikutnya menyusul
    (tidak pernah memotong salto di tengah jalan).
- `magic.js` — `createGoldenStaff` (`grow(size)`: 3,2 = setinggi tiang, .08 = jarum; `twirl(0..1)`, berhenti di
  setengah putaran), `createMagicCloud` (`rider`, `spin()`, `pose({ fly })`), `createMagicPuff` (asap emas,
  satu InstancedMesh), `createShapeShift` (`shift('bird' | 'rabbit' | 'pine' | null)`; setiap wujud memakai
  ikat kepala emas kecil), `createMirrorClones` (salinan Wukong berbagi geometri/material dan meniru
  posenya tiap frame; buat sebelum `mergeRigidParts`), `leapArc(t, h)`.
- `horse.js` — `createWhiteHorse` (kuda putih, pelana merah-emas, `saddle`, `pose(dt, { walk, graze })`) dan
  `seatRider(THREE, horse, hero)` (pinggul di pelana, kanal `ride` = 1).
- `audio.js` — `SOUNDS` (hello, flip, giggle, puff, whoosh, grow, shrink, twirl, clones, gong, ring, bow, oink,
  yawn, munch, heave, hum, neigh, hooves, sparkle, cheer) dan satu musik pentatonik.

## Scene

- `heroes-scene.js` — **sementara (Phase 1)**: "Meet the Heroes", halaman batu bundar di bukit dengan bambu,
  pohon persik, paviliun merah, gong dan puncak-puncak jauh. Opening 12 dtk: gong, lalu Wukong melambai,
  Tang (di atas kuda) memberi salam telapak tangan, Bajie bersorak, Sha melambai. Story tap Wukong
  (`SHOW`, 10,2 dtk, close-up `SHOW_CINEMATIC`): tongkat berputar, membesar, menjadi jarum, kembali;
  berubah jadi burung; menjadi lima Wukong. Ketuk awan: Wukong melompat ke awan, terbang satu putaran
  keliling halaman (`RIDE`) dan turun lagi. Ketuk lain: Tang, kuda, Bajie, Sha, gong, 3 pohon persik.
  Diganti scene 1 (`stone`) di Phase 2.

## Tes

`tests/monkey-king.test.mjs`: ukuran dan tempo (`checkScaleAndTempo`, dengan ketuk ulang), keamanan merge,
kamera (landscape dan portrait), konsistensi tokoh, kemampuan (tongkat, awan, ubah wujud, klon), kuda,
opening, story tap, naik awan, dan Choose Story yang menyembunyikan cerita `hidden`.
