# Rapunzel: catatan kode

Sepuluh scene dan halaman bacaan. Judul dan teks kartu ada di `metadata.js`; waktu pembukaan di `*_STEPS` dan klik cerita di `*_REPLAY` tiap scene.

## Aturan

- Satu momen utama per scene, dan setiap scene memakai latar atau waktu yang berbeda. Wajah tokoh utama terlihat pada momen penting; tanpa shot udara jauh saat tokoh beraksi.
- Desain asli, bukan tampilan film: tanpa wajan, bunglon, lentera terbang, gaun ungu, atau kepang berhias bunga di scene cerita.
- Dame Gothel tegas tetapi tidak menyeramkan: tanpa tawa jahat, petir, atau asap hitam.
- Pangeran yang tidak bisa melihat ditampilkan lembut: mata terpejam, tanpa luka (keputusan pengguna).

## Tokoh (characters.js)
- `createPerson(THREE, scene, kit, id, x, z, yaw, sound)` untuk Rapunzel, Dame Gothel, Pangeran, Ayah, dan Ibu. Semua memakai Universal Humanoid dengan wajah `createNpcFace` (berkedip, bicara, senyum, sedih, kaget, marah).
- Pakaian di sendi rig: rok panjang untuk tokoh perempuan, celemek Rapunzel, tudung dan jubah ungu Dame Gothel, topi berbulu dan jubah pendek Pangeran, rompi Ayah, celemek dan kerudung Ibu.
- Kanal pose: walk, bow, point, cross (tangan bersedekap, tegas), wag (jari teracung), crouch, reach, climb, cheek, think, open, look, lookUp, wave, hold. `grip` adalah grup di tangan kanan untuk benda yang dibawa.

## Scene 1 — The Witch's Garden (`garden`, garden-scene.js, garden.js)
- Langit kubah gradasi untuk semua scene luar: `addSkyDome` di `sky.js`. Matahari rendah ada di barat.
- Kamera: satu titik tetap **di dalam kebun** (dekat gerbang) dan berputar di tempat (`rotateInPlace`); pose akhir adalah two-shot Ayah dan Dame Gothel (keduanya sedikit diputar ke kamera, wajah tiga perempat) dengan Ibu dan bayi di balik tembok kiri di antara mereka.
- Lentera: satu di tangan (`Witch’s lantern`) dan satu di tanah (`Lantern on the ground`); `Lantern light` (PointLight) dan halo mengikuti yang terlihat.

## Scene 2 — The Tall Tower (`tower`, tower-scene.js, tower.js)
- Jendela menara menghadap +z; cahaya kamarnya `Tower room glow`. Pinus muda (`YOUNG_PINES`) di radius 17–20, pinus besar di luar orbit kamera.
- `createTowerClearing` dan `createBraid` dipakai lagi di scene 4 dan 8 (detail lapangan ikut; cahaya tetap per scene). Kepang: rantai mata kepang tiga untai berwarna emas terang (sedikit emissive) dipasang di root Rapunzel: `setLength(meter)` menurunkannya dengan ujung berpita (`Braid tip`) yang memimpin dan sedikit berayun selama jatuh, `sway()` mengayunkannya.
- Kamera: orbit biasa mengelilingi menara, dengan keyframe ringan di opening. Pose akhir lebih dekat (radius ±7,6) dan rendah menengadah, sehingga Dame Gothel yang memanjat dan Rapunzel di jendela sama-sama di bingkai.

## Scene 3 — A Song in the Woods (`song`, song-scene.js, woods.js, horse.js)
- Sungai mengikuti `streamZ(x)`: lurus di bawah jembatan, lalu berbelok menjauh; airnya potongan pendek di atas dasar gelap. `WOODS.backTrees` punya celah di timur untuk menara jauh (`WOODS.farTower`).
- `createHorse` (horse.js): kuda putih berbercak cokelat dengan surai gelap, kain pelana merah yang menjuntai di kedua sisi dengan tepi emas tipis, pelana kulit (pommel, cantle), sanggurdi, tali kekang dan kendali. Pangeran duduk di grup `saddle` dengan kanal pose `ride`; `ear` = tangan kiri di samping telinga. Jubah pangeran berupa setengah silinder melengkung (characters.js).
- Kamera: satu titik tetap dan berputar di tempat; pose akhir di belakang-samping pangeran dengan menara jauh di bingkai.

## Scene 4 — The Prince Climbs (`climb`, climb-scene.js)
- `createTowerClearing` dengan warna senja dan `roomGlow`. Sungai kecil (`CLIMB_LAYOUT.stream`) melingkar di barat dan belakang menara; Dame Gothel menghilang di semak tepi timur. Kepang memakai `glow: 1.9` agar tetap emas di senja.
- Kamera: orbit biasa mengelilingi menara, dengan keyframe ringan di opening. Pose akhir dari tenggara: pangeran di kepang, Rapunzel di jendela, bulan di samping menara.

## Scene 5 — A Friend in the Tower (`friend`, friend-scene.js, room.js)
- `createTowerRoom`: kamar lebih besar daripada menara dari luar, supaya kamera bisa berdiri di dalam dan berputar di tempat. Jendela menghadap -z, meja lilin di `ROOM.table`, pasak tangga sutra di samping kanan jendela setinggi tangan (`ROOM.peg`). Pemandangan luar jendela lebar (12 m) supaya tetap terisi dilihat dari samping.
- Cahaya malam: hemisfer ungu redup, cahaya bulan biru dari jendela, dua PointLight hangat (meja lilin dan lilin ambang yang diletakkan di sisi kamar agar wajah Rapunzel terang saat menganyam). Nyala lilin memakai lingkar cahaya transparan.
- `addLongBraid` (characters.js): kepang Rapunzel di dalam ruangan, dari tengkuk sampai lantai dan melingkar di belakangnya. Bahan emas bercahaya sendiri (`braidMaterials`). Grup `Long braid` bisa digunting di scene 6.

## Scene 6 — The Witch Finds Out (`snip`, snip-scene.js)
- `createTowerRoom({ day: true })`. Tangga sutra kini delapan anak tangga (scene 5: sembilan).

## Scene 7 — Far, Far Away (`away`, away-scene.js)
- `createValley(..., { quiet: true })`: lembah scene 9 tanpa hewan ternak dan perabot kebun. Bagian pondok (`cottageParts`: walls, roof, trim) muncul saat dibangun.
- Kamera: satu titik tetap dan berputar di tempat, menghadap pondok (arah lain dari scene 9).

## Scene 8 — The Prince Falls (`fall`, fall-scene.js)
- `createTowerClearing` warna malam. Malam berangin tanpa petir. Kamera melihat dari timur.
- Kepang yang sudah digunting diikat Dame Gothel pada kait di jendela (`createBraid` dipasang di `Window hook`). Topi pangeran dibuat terpisah (`addPrinceHat`, `createPerson(..., { hat: false })`) supaya bisa terbang.
- Kamera: orbit biasa mengelilingi menara, dengan keyframe ringan di opening.

## Scene 9 — Found by a Song (`found`, found-scene.js)
- `createValley` di `valley.js`, tanpa menara. Kamera berdiri di satu titik dan berputar di tempat (`rotateInPlace`).
- Rapunzel tidak memakai `addLongBraid` karena rambutnya sudah pendek. Pangeran memegang tongkat (`Walking stick` di `grip`), yang diarahkan lurus ke bawah setiap frame.

## Benda di sekitar set

- `critters.js`: properti dan hewan diam. Benda yang tinggi didaftar sebagai [x, z, radius, tinggi] di `GARDEN_PROPS`, `TOWER_PROPS`, `WOODS_PROPS`, `CLIMB_PROPS`, `FALL_PROPS`, dan `VALLEY_PROPS`; fungsi ground tiap set menjaga kamera di atasnya. Benda baru yang tinggi wajib masuk daftar itu.
- Lapangan menara (scene 2, 4, 8): jangan menaruh benda di panggung depan menara atau di sungai scene 4; pembukaan terbang rendah di selatan menara.
- Kamar (scene 5, 6; `addRoomDecor`): semua benda menempel di dinding, di atas perabot, atau lebih tinggi dari kepala, karena kamera berada di tengah kamar. `ROOM.easel` termasuk `roomGround`.
- Lembah (`addValleyLife`): benda berdiri di tepi, tidak pernah di antara kamera (sekitar (-1.5, 4.2)) dan bagian tengah tempat tokoh berjalan dan berkuda.

## Scene 10 — Home at Last (`home`, home-scene.js, lanterns.js)
- `createCottageGarden` dari scene 1, bertahun-tahun kemudian: gerbang kebun kini terbuka.
- Lentera (`lanterns.js`): satu InstancedMesh untuk kertas, tutup, dan cahaya. Lentera **tetap di talinya** (saat diketuk hanya terangkat sedikit), bukan lentera terbang ke langit, karena itu milik film.
- Kamera: satu titik tetap di halaman, menghadap ke barat (arah lain dari scene 1).
- `createRiders` (horse.js) menaikkan dan menurunkan penunggang; dipakai scene 9 dan 10. `moveGardenAir` (garden.js) menggerakkan asap, burung, dan kunang-kunang; dipakai scene 1 dan 10.

## Lembah scene 7 dan 9 diperbarui (pengguna, 2026-12-23)
- `valley-land.js` (`createValleyLand`): tanah satu mesh bermotif (`createPatternGround`, warna per segitiga: beberapa hijau, semanggi, daisy, pasir danau, jalan setapak), tepinya naik menjadi bukit (`valleyHeight`), hutan di bukit, gunung bersalju dua lapis, awan yang bergerak, rumpun rumput dan bunga liar (semua instanced). Tidak ada lagi bercak datar di atas tanah.
- Pohon khusus lembah (`addValleyTree`): ek lebar, birch, poplar, dan apel liar berbunga. Celah matahari (`SUN_GAPS`) tetap bebas pohon.
- Pondok (`valley.js`): dinding batu kali dan kayu, atap rumput bertekstur, jendela berdaun, kotak bunga, mawar rambat, pintu lengkung yang benar. Pagar terbuka di jalan masuk. Danau punya batu tepi, alang-alang, dan teratai.
- Scene 7 saja (`addWildLife`, `WILD_PROPS`): batang tumbang berjamur, batu berlumut, semak, pakis, rusa dan anaknya, landak, katak. Tumpukan kayu dan batu bangunan berkurang saat pondok dibangun.

## Tanah bermotif di semua scene luar (pengguna, 2026-12-23)
- `ground.js`: tanah satu mesh dengan warna per segitiga untuk kebun (scene 1 dan 10: rumput, tanah kebun, jalan, bukit), lapangan menara (scene 2, 4, 8: `addClearingGround`, warnanya mengikuti `grass` dan `moss` tiap waktu) dan hutan (scene 3: jalan, tepi sungai, lumut, cahaya matahari). Jalan, tanah, lumut, dan cahaya adalah bagian dari motif, bukan bercak datar di atas rumput.
- Bukit kebun memakai bentuk dan tinggi yang sama seperti sebelumnya, jadi matahari rendah tetap terlihat.

## Model AR sendiri (pengguna, 2026-12-23: "gunakan poly lebih banyak")
- `ar-model.js` (`dressRapunzel`): mengganti bagian yang terlihat dari Rapunzel cerita dengan permukaan halus (sekitar 185 ribu segitiga) di sendi yang sama, jadi semua pose `characters.js` tetap berlaku. Scene cerita tetap memakai model sederhana.
- Satu mesh per sendi, warna per titik. Mata, alis, dan mulut punya grup sendiri; `face.move` membuatnya berkedip, melirik, dan bernyanyi.
