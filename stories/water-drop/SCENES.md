# The Journey of a Water Drop — catatan kode

Rencana cerita: [PLAN.md](PLAN.md). Kamera berputar dekat di sekitar Plip (`dropPose` di `camera.js`).

## Dipakai semua scene

- `drop.js` — `createDrop(..., 'plip' | 'plop')`. Scene mengatur `drop.pose` lewat `drop.set({...})` setiap frame; saluran yang tidak
  disebut kembali diam (`REST`): letak, `lean`/`roll`, `squash`, `left`/`right`/`wave` (tangan), `sleep`, `open` (mulut), `warm`
  (berkilau hangat), `clear` (bening), `size`. Badannya licin dan berkilau, tidak bersegi seperti benda lain, karena terbuat dari air.
  `createLittleDrops` menggambar delapan tetes kecil berwajah (tiga mesh).
- `sky.js` — `createSky` (`tint` mewarnai seluruh langit, untuk fajar), `createSun` (matahari berwajah: `height`, `beam`, `lit`), `createRainbow`.
- `props.js` — pembantu kecil: reaksi ketuk, instans, `createPropSet`. `audio.js` — semua suara. `music.js` — satu lagu per scene;
  nada Plip (`PLIP`) ikut di setiap scene.
- Ketuk Plop: `humanView`, sudut pandang tetes air dengan tombol BACK.

## Scene 1 — The Big Blue Sea (`sea-scene.js`)

- `sea.js` — laut dari cincin yang rapat di tengah. `sea.wave(x, z)` tinggi air, `sea.slope` kemiringannya, `sea.swell` satu ombak besar
  yang digerakkan scene. Juga buih, kilau matahari, tetes yang melompat, dan kabut hangat (`sea.mist`).
- `sea-life.js` — `PLACES` (letak) dan hewan serta benda ketuk. Benda tinggi harus lebih dari 9 m dari Plip, karena kamera berputar
  di 5,4 m (7,9 m di portrait); hanya penyu dan ikan yang boleh lebih dekat. Jangan menutupi arah matahari.
- `daylight(0..1)`: fajar ke pagi (matahari naik, langit, kabut, cahaya).
- `TRICKS`: `surf` (Plip berputar di atas `sea.swell`), `rainbow` (`clear`, `sun.beam`, lalu pelangi), `split` (delapan tetes menari dan menyatu).
