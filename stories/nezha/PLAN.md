# Nezha: The Little Fire Hero

Adaptasi ramah anak dari legenda Tiongkok klasik (Fengshen Yanyi), bukan desain film modern. Nezha belajar menggunakan kekuatannya untuk menjaga orang lain. Ao Bing selamat dan konflik berakhir damai. Semua UI dan teks cerita dalam bahasa Inggris.

## Roadmap
1. Registrasi Legends, model reusable Nezha, Li Jing, Lady Yin, cincin, selendang, dan bola magis; preview aset sementara.
2. Scene 1–2: The Magical Birth (kediaman Li Jing, bola terbuka, bayi muncul), The Mischievous Child (Chentang, keranjang dan pedagang).
3. Scene 3–4: The Immortal Master (kuil pegunungan, Taiyi); Trouble at the Eastern Sea (pantai, pusaran).
4. Model Ao Bing serta naga Tiongkok dan environment bawah laut. Gunakan CORE bila memang ada pemakaian lintas cerita.
5. Scene 5–6: The Dragon Palace (istana dan transformasi); Battle of the Dragon Prince (konflik aman, keduanya selamat).
6. Scene 7–8: The Dragon King’s Wrath (badai, evakuasi, pengorbanan kekuatan); Rebirth of the Lotus (lotus, tombak dan roda api).
7. Scene 9–10: The Hero of Fire and Wind (perdamaian); The Guardian of Chentang (festival, terbang bersama).
8. Cinematic, tap reactions, camera, sound, optimasi.
9. Thumbnail asli, The Complete Story dan final testing.

## Phase 1
Hanya scene preview yang didaftarkan agar menu tidak menampilkan scene kosong. Daftar sepuluh beat lengkap tersedia di `plannedScenes` pada metadata. Preview akan digantikan scene kelahiran di Phase 2. Logo Harboot dipakai sementara, bukan thumbnail final. Desain karakter memakai Universal Humanoid, kepala berproporsi anak, dua sanggul, motif lotus emas, armor lamellar Li Jing dan jubah berlapis Lady Yin. Cincin dan selendang adalah model story-local. Model bayi dan lingkungan kelahiran dibuat pada Phase 2. Taiyi, Ao Bing dan naga belum dibuat.

## Phase 2 — selesai
Scene preview digantikan dua scene playable: `birth` dan `child`. Gunakan ulang `chentang.js` untuk kota saat badai/festival (Phase 6–7); kumpulan NPC kota ada di `villagers.js`, model keluarga tetap di `characters.js`, dan bayi serta pearl ada di `birth.js`. Model bayi menggunakan kepala humanoid yang sama dengan model anak dan swaddle khusus; menjadi bagian dari tap target bola, bukan figur kecil terpisah. Detail rumah, pasar dan halaman dibangun dengan geometry 3D procedural, tanpa asset film. Thumbnail saat itu masih sementara.

## Phase 3A — Scene 3
The Immortal Master sudah dibangun. `mountain-temple.js` memuat sanctuary, dua cascade dan alat latihan; `taiyi.js` model original master dengan kanal meditasi untuk reuse scene 8. `master-scene.js` mengatur ring flight, reaksi, cinematic, kamera dan scene lifecycle. Scene 4 pantai belum dikerjakan sesuai permintaan.

## Phase 3B — Scene 4
Trouble at the Eastern Sea sudah dibangun. `east-sea.js` memuat pesisir, permukaan laut dinamis, kapal, hewan dan meja ikan; `sea-scene.js` mengatur selendang memanjang, pusaran air, cinematic dan seluruh interaksi. Gunakan kembali model kapal/coast bila dibutuhkan pada scene festival atau badai; dragon dan istana bawah laut tetap Phase 4–5.

## Phase 4 dan Phase 5A — Scene 5
The Dragon Palace sudah dibangun. File baru: `shapes.js` (tabung meruncing, daun, cangkang), `dragon.js` (Dragon Engine), `ao-bing.js` (pangeran dan transformasi), `sea-life.js` (penjaga, ikan, kura-kura, kerang, karang), `dragon-palace.js` (istana, gerbang, cahaya air), `palace-scene.js` (layout, opening, tap). Dragon Engine tetap story-local karena baru dipakai satu cerita. Untuk scene 6, 7, 9 dan 10 gunakan `createDragon` dengan track baru dan preset `ao-bing` atau `ao-guang`; jangan menyalin engine.

## Phase 5B — Scene 6
Battle of the Dragon Prince sudah dibangun. File baru: `storm-sea.js`, `battle-magic.js`, `battle-scene.js`. `createAoBing` kini menerima `acts` dan `onAct` untuk aksi khusus scene di antara dua transformasi. Untuk badai Chentang di scene 7, gunakan ulang `createStormSky`, `createThunderCloud` dan bila cocok `createStormSea`.

## Phase 6A — Scene 7
The Dragon King's Wrath sudah dibangun. File baru: `ao-guang.js`, `flood-town.js`, `wrath-scene.js`. Di awal scene 8 Nezha sudah menyerahkan cincin dan selendangnya. Untuk scene 9 gunakan `createDragonKing` dengan `loop` baru, dan `createStormSky().setCalm(0..1)` untuk langit yang berubah cerah. Untuk festival scene 10 gunakan `createChentang` dengan opsi `clear`.

## Phase 6B — Scene 8
Rebirth of the Lotus sudah dibangun. File baru: `hero-gear.js`, `lotus.js`, `lotus-lake.js`, `lotus-scene.js`, dan `lively.js` (siklus reaksi properti yang dipakai bersama oleh scene 6 sampai 8). Untuk scene 9 dan 10 gunakan karakter `nezha-hero` dengan `travel.ride`/`rush`, `spear.pose(putaran, arah)` dan jalur terbang dari `createDragonTrack`; untuk scene 9 `rock` dan air terjun di `lotus-lake.js` bisa dijadikan pegunungan melayang.

## Phase 7A — Scene 9
The Hero of Fire and Wind sudah dibangun. File baru: `cloud-realm.js`, `peace-scene.js`. `ao-guang.js` kini juga memuat `createFlyingDragon` (naga yang melayang dan terbang satu putaran, untuk preset apa pun). Untuk festival scene 10 gunakan itu untuk memanggil Ao Bing, `createChentang` dengan opsi `clear`, `nezha-hero` dengan jalur terbang, dan `createSkyDome` untuk matahari terbit.

## Phase 7B — Scene 10
The Guardian of Chentang sudah dibangun, jadi kesepuluh scene sudah lengkap. File baru: `festival-town.js`, `festival-scene.js`. Thumbnail akhir (`thumbnail.webp`) sudah dipasang. Yang tersisa: perbaikan dari pengujian manual.

## Phase 8 — Scene 11 dan AR
Halaman penutup The Complete Story (`reading.js`) dan AR Nezha (`ar-adapter.js`) sudah dibangun; lihat `SCENES.md`.

## Kamera pemain
Atas permintaan user, posisi kamera bermain di semua scene berjarak 5–6 unit dari titik pandang (40% lebih dekat dari versi awal); portrait tetap mundur sampai 1,45 kali. Opening dan kamera sinematik tidak berubah. Benda dan naga yang diam di sekitar Nezha harus memberi ruang untuk lingkaran kamera itu, atau didaftarkan di fungsi ground scene.
