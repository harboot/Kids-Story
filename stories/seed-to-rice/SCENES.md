# From Seed to Rice — catatan kode

Rencana cerita: [PLAN.md](PLAN.md) (salinan proyek: `kids-story/stories/seed-to-rice.md`).

## Modul bersama

- `people.js` — `createPerson`: tubuh dan pose (`POSES`: walk, wave, cheer, clap, sit, carry, nod, scoop, palm, pouch, brim).
- `cast.js` — `createCharacter(THREE, parent, kit, 'pak-tani' | 'shania' | 'shopkeeper' | 'grandpa', { x, z, yaw, sound })`,
  `childView`. Caping Pak Tani adalah grup sendiri: `hero.gear.toss(tinggi, putaran)`.
- `shania.js` — tampilan Shania: mata besar berkedip, rambut bob dan gantungan padi yang berayun, baju, ransel. Pose diam
  `straps` (memegang tali ransel) muncul sendiri saat tangannya bebas.
- `camera.js` — `farmerPose([x, z])`: pose kamera bermain, berpusat pada Pak Tani. Pakai di setiap scene.
- `village.js` — `createVillage` (jalan, sawah, bukit, gunung, rumah, pohon), `createEgrets`, `createButterflies`. Letaknya di
  `ROAD`, `HOUSES`, `PALMS`, `BANANAS`, `FIELDS`; halaman scene bebas dalam radius sekitar 9 dari (0, -2).
- `plants.js` — `createTrays` (nampan bibit), `createRicePot` (`grow`, `ripe`), `createPalms`, `buildPalm`, `createBananas`.
- `seeds.js` — `createSeeds` (`pour`, `swirl`, `fly`), `createCoins`.
- `vehicles.js` — `createTraffic` (mobil bak dan angkot di jalan desa).
- `props.js` — `createPropSet` (cara singkat menambah benda yang bisa diketuk), `createInstances`, `addLetters` (tambah huruf ke `FONT`).
- `sky.js`, `hens.js`, `audio.js`.

## Scene 1 — The Seed Shop (`shop-scene.js`, `seedshop.js`)

- `SHOP` menyimpan letak semua benda, `shopGround(x, z)` tinggi yang harus dilewati kamera.
- `SHOP_STEPS`: jalan → meraup → menuang → menerima nampan → membayar → ke gerobak → bersorak (13,9 detik).
- Nampan (`shop.tray`) milik scene: di meja, di tangan, lalu di gerobak, dan ikut melompat saat gerobak diketuk (`shop.bounce`).
- `TRICKS`: `ribbon`, `grow`, `hat`, bergantian tiap ketukan pada Pak Tani. Orang lain ikut lewat `ask`/`join`, yang menahan diri
  saat mereka sendiri sedang diketuk.
