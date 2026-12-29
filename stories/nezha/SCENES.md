# Nezha: catatan kode

Sepuluh scene dan halaman penutup dengan AR. Judul dan teks kartu ada di `metadata.js`. Tiap `*-scene.js` memuat layout, beat, opening, dan tap; opening dan tap memainkan fungsi beat yang sama.

## Aturan

- Adaptasi ramah anak dari Fengshen Yanyi, bukan desain film modern. Ao Bing selamat, tidak ada yang terluka, dan Nezha tidak pernah menyerang naga: cincin memantul di perisai air, semburan berhenti di selendang.
- Setelah opening atau ending yang mengubah keadaan (scene 7 dan 10), keadaan bermain dipulihkan supaya bisa diulang. Reduced motion langsung ke posisi bermain.
- Petir menyala lembut dan tidak berkedip.

## Kamera

- Orbit 360° berpusat pada Nezha, jarak 5–6 unit (permintaan pengguna); portrait mundur sampai 1,45 kali. Mendongak 55° (scene 1–4) atau 60° (scene 5–10).
- Benda atau naga yang diam di sekitar Nezha harus memberi ruang untuk lingkaran itu, atau didaftarkan di fungsi ground scene (`palaceGround`, `stormGround`, `floodGround`, `lakeGround`, `realmGround`, `festivalGround`).

## Tokoh

- `characters.js`: keluarga dan Nezha (`nezha-hero` setelah lahir kembali). Kanal tambahan: `swim`, `dive`, `tuck`, `ride`, `rush`. `birth.js`: bayi dan bola teratai. `taiyi.js`: Taiyi dengan pose meditasi (scene 3 dan 8).

### Dragon Engine (`dragon.js`)

- `createDragon(THREE, parent, kit, { kind, track, ...override })`. Preset `ao-bing` dan `ao-guang` ada di `DRAGONS`; nilai apa pun dapat ditimpa per scene, misalnya `{ kind: 'ao-guang', length: 36 }`. Jangan menyalin engine.
- Naga berbaring di sebuah track (`createDragonTrack`, terbuka atau tertutup): kepala di `distance`, tubuh mengikuti jalur yang sama. Berlaku di air maupun udara.
- Kulit satu mesh; sisik, sirip, kepala, kaki, dan ekor mengikuti rangka tulang belakang yang sama, dengan panjang ruas tetap (`tests/nezha-dragon.test.mjs`).
- `motion`: `swim`, `roll`, `mouth`, `nod`, `look`. `setGrow(k, titik)` untuk transformasi.
- `createAoBing` (`ao-bing.js`): bentuk manusia dan naga; `acts` dan `onAct` untuk aksi khusus scene. `createDragonKing` dan `createFlyingDragon` ada di `ao-guang.js`.

## Modul bersama

- `chentang.js`: `createChentang`, kota untuk scene 2, 7 (`storm`, `clear`), dan 10 (`clear`). `villagers.js`: penduduk (`trail`, `goTo(0..1)`, `dancer`). `crowd.js`: 64 penonton instanced dalam 13 draw call.
- `mountain-temple.js` (scene 3), `east-sea.js` (scene 4: satu grid laut dengan permukaan 30 Hz), `dragon-palace.js` dan `sea-life.js` (scene 5), `shapes.js` (bentuk dasar).
- `storm-sea.js`: `createStormSky` (`setCalm(0..1)`), `createThunderCloud`, `createStormSea`. `battle-magic.js`: semburan dan perisai.
- `flood-town.js` (scene 7), `hero-gear.js` (armor, tombak, roda; scene 8 sampai 10), `lotus.js`, `lotus-lake.js` (batu, air terjun, dan paviliunnya dipakai lagi di scene 9), `cloud-realm.js` (scene 9), `festival-town.js` (scene 10).
- `lively.js`: siklus reaksi properti.

## Scene

### Scene 4: Trouble at the Eastern Sea (`sea`)

- Kapal tidak pernah masuk ke pusaran. Dua kapal nelayan (`BOATS`) berskala 3,2 supaya tampak sungguhan.

## Penutup dan AR

- `reading.js` dan `ar-adapter.js` (`AR_NEZHA_STEPS`). Jarak naga (`LOOP`) menjaga tubuhnya bebas dari putaran tombak (`tests/ar-nezha.test.mjs`).
- `coloring.js`: halaman mewarnai dari halaman terakhir (user, 2026-12-27). Yang diwarnai Nezha versi reborn (`nezha-hero`)
  dengan tombak, cincin, dan roda; maks. 10 bagian (mata, alis, mulut, permata, hiasan emas kecil tidak bisa diwarnai). Mainkan: halaman rumah
  scene 1 bersama Li Jing, Lady Yin, kolam koi, lampion, lonceng, dan Ao Bing naga kecil di belakang; aksi
  bergantian (melambai/lompat, putar tombak, terbang berputar, membungkuk), tanpa putaran dan terbang saat reduced
  motion. Tes: `tests/nezha-coloring.test.mjs`.
