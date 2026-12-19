# Rapunzel — scene

Rencana disetujui pengguna 2026-12-19 (PLAN.md): delapan scene pendek ditambah halaman bacaan, satu momen utama per scene, latar berbeda-beda, opening ±10–11 detik. Scene ditambahkan satu per satu.

## Tokoh (characters.js)
- `createPerson(THREE, scene, kit, id, x, z, yaw, sound)` untuk Rapunzel, Dame Gothel, Pangeran, Ayah, dan Ibu. Semua memakai Universal Humanoid dengan wajah `createNpcFace` (berkedip, bicara, senyum, sedih, kaget, marah).
- Pakaian di sendi rig: rok panjang untuk tokoh perempuan, celemek Rapunzel, tudung dan jubah ungu Dame Gothel, topi berbulu dan jubah pendek Pangeran, rompi Ayah, celemek dan kerudung Ibu.
- Kanal pose: walk, bow, point, cross (tangan bersedekap, tegas), wag (jari teracung), crouch, reach, climb, cheek, think, open, look, lookUp, wave, hold. `grip` adalah grup di tangan kanan untuk benda yang dibawa.

## Scene 1 — The Witch's Garden (`garden`, garden-scene.js, garden.js)
- Latar: pondok jerami Ayah dan Ibu di samping kebun bertembok batu milik penyihir, saat senja jingga. Di dalam kebun ada bedeng rapunzel hijau terang, kubis, wortel, rambatan buncis, pagar tanaman tinggi, lengkung mawar, orang-orangan sawah, dan gerbang kayu. Rumah batu tinggi Dame Gothel berdiri di balik tembok belakang. Di sisi jalan ada sumur, tumpukan jerami, gerobak, pagar kayu, pohon ek dan birch, serta rumah-rumah jauh.
- Kamera: satu titik tetap dan berputar di tempat (`rotateInPlace`).
- Opening (`GARDEN_STEPS`, 10,9 dtk): Ibu menunjuk kebun (0,3–2,6) → Ayah berjalan ke tembok (0,8–2,2) → memanjat tembok (2,2–3,8) → berjongkok dan memetik seikat daun (4,3–6) → Dame Gothel keluar dari balik pagar tanaman membawa lentera (5,4–7,5) → ia bersedekap dan mengacungkan jari, wajahnya tegas dari dekat (7,3–10,4) → Ayah berdiri, menoleh, dan membungkuk minta maaf (8,5–10,3). Kamera naik melewati tembok sebelum masuk dan keluar kebun.
- Ketuk cerita: Dame Gothel (setiap ketuk kedua) bersedekap dan mengacungkan jari lagi dengan close-up `STERN_REPLAY`.
- Klik lain: Ayah, Ibu, bedeng rapunzel (daun bergoyang dan membesar), orang-orangan sawah (lengan berayun, gagak terbang dari topinya), kucing di tembok (meregang), sumur (ember turun), gerbang kebun (berderit terbuka).
