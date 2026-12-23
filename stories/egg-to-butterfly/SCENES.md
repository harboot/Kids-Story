# From Egg to Butterfly — catatan kode

Rencana cerita: [PLAN.md](PLAN.md) (salinan proyek: `kids-story/stories/egg-to-butterfly.md`).

## Modul bersama

- `camera.js` — `milaPose([x, y, z])`: kamera bermain, dekat dan berpusat pada Mila. Pakai di setiap scene.
- `egg.js` — `createEgg` (`grown`, `clear`, `glow`, `swing`) dan `createBaby`, bayi Mila yang pucat berkepala hitam (`wake`).
- `butterfly.js` — `createButterfly`: kupu-kupu raja (`flap`, `spread`, `curl`, `pitch`, `roll`). Ibu di scene 1, nanti Mila dewasa.
- `milkweed.js` — `createMilkweed` (daun telur bergoyang lewat `sway`), `leafShapes`, `leafRise` (tinggi permukaan daun).
- `garden.js` — `createGarden`: rumput, bunga (`FLOWERS`), pagar, pohon, rumah. `CLEAR` adalah lingkaran kamera; semua yang tinggi
  berada di luarnya. `groundAt` tinggi tanah, `gardenGround` tinggi yang harus dilewati kamera.
- `critters.js` — `addOtto`, `addDew`, `addCritters`. `props.js` — `createPropSet`; `update(dt, joy)` membuat semua ikut bergembira.
- `music.js` — satu lagu per scene, tangga nada D, birama 3. `MILA` adalah lagu Mila dan kembali di setiap scene.
- `sky.js`, `audio.js`.

## Scene 1 — The Tiny Egg (`egg-scene.js`)

- Telur menggantung di daun (`plant.leaf`), jadi ikut bergoyang bersamanya. Sebelum ditelurkan ia disembunyikan utuh.
- `EGG_STEPS`: terbang → perut melengkung → bertelur → pergi → sinar matahari → telur membesar → bayi terlihat (13,9 detik).
- Ibu terbang keluar di depan lalu melewati atas daun. Tes menjaga agar ia tidak menembus daun dan tidak menabrak kamera.
- `WONDERS`: `peek`, `rainbow`, `bell`, bergantian tiap ketukan pada telur. Ketukan di tengah aksi hanya menggoyang telur.
- Ketuk Otto membuka sudut pandangnya (`humanView`).
