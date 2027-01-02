# Rapunzel: catatan kode

Sepuluh scene dan halaman bacaan. Judul dan teks kartu ada di `metadata.js`; waktu pembukaan di `*_STEPS` dan klik cerita di `*_REPLAY` tiap scene.

## Aturan

- Satu momen utama per scene, dan setiap scene memakai latar atau waktu yang berbeda. Wajah tokoh utama terlihat pada momen penting; tanpa shot udara jauh saat tokoh beraksi.
- Desain asli, bukan tampilan film: tanpa wajan, bunglon, lentera terbang, gaun ungu, atau kepang berhias bunga di scene cerita.
- Dame Gothel tegas tetapi tidak menyeramkan: tanpa tawa jahat, petir, atau asap hitam.
- Pangeran yang tidak bisa melihat ditampilkan lembut: mata terpejam, tanpa luka (keputusan pengguna).

## Kamera

- Semua scene tanpa pembukaan: diganti film mode Tonton (`*-watch.js`, `docs/WATCH.md`). Saat diam, scene menunjukkan akhir ceritanya.
- Titik tetap dan putar di tempat (`rotateInPlace`): scene 1 (di dalam kebun, dekat gerbang), 3, 5, 6, 7, 9, 10. Scene 7 menghadap pondok dari arah lain daripada scene 9; scene 10 menghadap ke barat, arah lain daripada scene 1.
- Orbit biasa mengelilingi menara: scene 2, 4, 8, dengan keyframe ringan di pembukaan. Pose akhir scene 2 dekat (radius ±7,6) dan rendah menengadah; scene 4 dari tenggara; scene 8 dari timur.
- Pose akhir scene 1 adalah two-shot Ayah dan Dame Gothel, scene 3 di belakang-samping pangeran dengan menara jauh di bingkai.

## Tokoh

- `characters.js`: `createPerson(THREE, scene, kit, id, x, z, yaw, sound)` untuk Rapunzel, Dame Gothel, Pangeran, Ayah, dan Ibu. Semua memakai Universal Humanoid dengan wajah `createNpcFace` (berkedip, bicara, senyum, sedih, kaget, marah).
- Pakaian di sendi rig. Ibu, Ayah, dan Dame Gothel memakai `wardrobe.js`: kain berlipat (`drape`), rok dan jubah sebagai grup sendiri yang mengayun saat berjalan (`swingClothes`). Bahan kain dua sisi dari `cloth`, jangan membuat bahan baru per bagian.
- Kanal pose: walk, bow, point, cross (tangan bersedekap, tegas), wag (jari teracung), crouch, reach, climb, cheek, think, open, look, lookUp, wave, hold. `grip` adalah grup di tangan kanan untuk benda yang dibawa.

## Modul bersama

- Langit kubah gradasi untuk semua scene luar: `addSkyDome` di `sky.js`. Matahari rendah ada di barat.
- `ground.js`: tanah satu mesh dengan warna per segitiga untuk kebun (scene 1, 10), lapangan menara (scene 2, 4, 8: `addClearingGround`, warnanya mengikuti `grass` dan `moss`), dan hutan (scene 3). Jalan, lumut, dan cahaya adalah bagian dari motif; jangan menaruh bercak datar di atasnya.
- Bukit kebun memakai bentuk dan tinggi yang sama seperti sebelumnya, jadi matahari rendah tetap terlihat.
- `valley-land.js` (`createValleyLand`, scene 7 dan 9): tanah satu mesh bermotif (`createPatternGround`) yang tepinya naik menjadi bukit (`valleyHeight`); rumput, bunga, dan hutan instanced.
- Pohon khusus lembah (`addValleyTree`): ek lebar, birch, poplar, dan apel liar berbunga. Celah matahari (`SUN_GAPS`) tetap bebas pohon.
- `critters.js`: properti dan hewan diam. Benda yang tinggi didaftar sebagai [x, z, radius, tinggi] di `GARDEN_PROPS`, `TOWER_PROPS`, `WOODS_PROPS`, `CLIMB_PROPS`, `FALL_PROPS`, dan `VALLEY_PROPS`; fungsi ground tiap set menjaga kamera di atasnya. Benda baru yang tinggi wajib masuk daftar itu.
- Lapangan menara (scene 2, 4, 8): jangan menaruh benda di panggung depan menara atau di sungai scene 4; pembukaan terbang rendah di selatan menara.
- Kamar (scene 5, 6; `addRoomDecor`): semua benda menempel di dinding, di atas perabot, atau lebih tinggi dari kepala, karena kamera berada di tengah kamar. `ROOM.easel` termasuk `roomGround`.
- Lembah (`addValleyLife`): benda berdiri di tepi, tidak pernah di antara kamera (sekitar (-1.5, 4.2)) dan bagian tengah tempat tokoh berjalan dan berkuda.

## Scene

### Scene 1: The Witch’s Garden (`garden`)

- File: `garden-scene.js`, `garden.js`.
- `GARDEN_STEPS` memakai detik film itu sendiri (tanpa `timeMap`); orang berpindah tempat hanya saat gambar gelap (`CUTS`). Saat diam, Ayah tertangkap di kebun dan Ibu menggendong bayi di balik tembok.
- Lentera (`Witch’s lantern`) satu benda di scene: mengikuti `Lantern hand`, lalu diletakkan di tanah. `Lantern light` dan halo mengikutinya.
- Bayangan: satu peta 1024 yang mengikuti kebun. Rumah dan pohon tidak menjatuhkan bayangan, karena matahari rendah akan menggelapkan seluruh scene.
- Close-up benda kecil atau jauh: `GARDEN_CLOSEUPS` (`closeups.js`, satu `createCloseUps` per scene; reaksi mulai setelah kamera tiba).
- Rumah ada di `garden-houses.js`, hutan, awan, dan rumput di `garden-nature.js`, daun, bayi, dan lentera di `garden-props.js`. Scene 10 memakai semuanya; `createCottageGarden` sudah menggabungkan bagian diam (`mergeColoredParts`).

### Scene 2: The Tall Tower (`tower`)

- File: `tower-scene.js`, `tower-watch.js`, `tower.js` (lapangan dan ukuran `TOWER`), `tower-build.js` (menara), `tower-braid.js` (kepang dan gulungannya), `clearing-nature.js` (pinus, rumput, gunung, awan).
- Film 76 detik memakai detiknya sendiri (`TOWER_STEPS`, tanpa timeMap). Pada `hold`, `inside`, dan `alone` orang berpindah tempat saat layar gelap. Saat diam, kepang tergantung dan Dame Gothel sedang memanjat.
- Jendela menara menghadap +z; cahaya kamarnya `Tower room glow`. Menara tidak punya pintu. Pinus muda (`YOUNG_PINES`) di radius 17–20, pinus besar di luar orbit kamera; tanah naik di luar radius 25 (`clearingHeight`).
- `createTowerClearing`, `createBraid`, dan `addBraidCoil` dipakai lagi di scene 4 dan 8, lapangannya juga di Coloring. Gunung dan awan (`addClearingHorizon`) dan cahaya dipasang per scene. Terang rumput dan pinus mengikuti `grass`.
- Kepang dipasang di root Rapunzel: `setLength(meter)` mengulurnya lewat ambang jendela di belakang ujung berpita (`Braid tip`) dan berombak selama jatuh, `sway()` mengayunkannya.
- Benda dari banyak bagian kecil berwarna (dinding batu, atap, ivy, keranjang) dibuat dengan `createPainter` (`painted.js`): satu mesh, satu draw call.
- Memanjat: channel `climb` bersama `haul` (-1..1, tangan dan kaki mana yang lebih tinggi) di `characters.js`.
- Baju Rapunzel (`dressRapunzel` di `wardrobe.js`) tidak bernama; Coloring mengenalinya dari warnanya (`CLOTH` di `coloring.js`), jadi ubah keduanya bersama.

### Scene 3: A Song in the Woods (`song`)

- File: `song-scene.js`, `song-watch.js`, `woods.js` (hutan dan hewan), `woods-bridge.js` (sungai dan jembatan), `horse.js`.
- Film 66 detik memakai detiknya sendiri (`SONG_STEPS`, tanpa timeMap). Pada akhir film pangeran berkuda pergi lewat `SONG_LAYOUT.away`; saat diam ia di `turned`.
- Sungai mengikuti `streamZ(x)`: lurus di bawah jembatan, lalu berbelok; airnya satu pita dengan riak (`set.flow(time)`). `woodsHeight` menaikkan tanah di luar radius 22, kecuali di sepanjang sungai. Jalan ada di `WOODS.road`; jangan menanam di atasnya.
- `WOODS.backTrees` punya celah di timur untuk menara jauh (`WOODS.farTower`), yang memakai menara asli (`addTower`).
- Kuda (`horse.js`): beri `travel` (meter sejak frame terakhir) pada `pose` agar kaki tidak meluncur; `alert` menegakkan telinga dan leher. Baju pangeran (`dressPrince`) terbuka di depan supaya rapi saat duduk di pelana.

### Scene 4: The Prince Climbs (`climb`)

- File: `climb-scene.js`, `climb-watch.js`, `climb-dusk.js` (semak berbunga, burung hantu, bulan, kelelawar, kehidupan di sungai; `addFlowerBush`, `addOwlTree`, `addMoon`, dan `addBats` bisa dipakai scene lain).
- Film 73 detik memakai detiknya sendiri (`CLIMB_STEPS`, tanpa timeMap). Pada `top` pangeran langsung berada di bawah jendela saat layar gelap. Saat diam ia menggantung di kepang (`PRINCE_CLIMBED`).
- `createTowerClearing` dengan warna senja dan `roomGlow`. Sungai kecil (`CLIMB_LAYOUT.stream`, x harus terus naik) melingkar di barat dan belakang menara; Dame Gothel menghilang di semak tepi timur. Kepang memakai `glow: 1.9` agar tetap emas di senja.
- Irama memanjat: `handOverHand(u, tarikan)` di `tower-braid.js`, juga untuk scene 2 dan 8.

### Scene 5: A Friend in the Tower (`friend`)

- File: `friend-scene.js`, `friend-watch.js`, `room.js` (dinding, lantai, atap, jendela, tirai, tangga sutra), `room-things.js` (perabot dan hiasan), `room-view.js` (pemandangan luar jendela).
- Film 71 detik memakai detiknya sendiri (`FRIEND_STEPS`, tanpa timeMap). Tempat orang berganti saat layar gelap (`CUTS`). Saat diam keduanya di dekat jendela dengan tangga.
- `createTowerRoom`: kamar lebih besar daripada menara dari luar, supaya kamera bisa berdiri di dalam. Jendela lengkung menghadap -z, meja lilin di `ROOM.table`, pasak tangga sutra di kanan jendela (`ROOM.peg`). Kamera film harus tetap di dalam jari-jari 3,75 juga pada skala potret 1,45.
- Pemandangan luar hanya setengah lingkaran di depan jendela. Bulan (`set.moon`) dipasang per shot agar terlihat dari kamera: lihat `EVENINGS`.
- Benda diam dicat dalam satu mesh (`painted.js`, `within` untuk benda di dinding); hanya yang bergerak atau bisa disentuh punya grup sendiri.
- Cahaya malam: hemisfer ungu redup, cahaya bulan biru dari jendela, dua PointLight hangat (meja lilin dan lilin ambang yang diletakkan di sisi kamar agar wajah Rapunzel terang saat menganyam). Nyala lilin memakai lingkar cahaya transparan.
- `addLongBraid` (characters.js): kepang Rapunzel di dalam ruangan, dari tengkuk sampai lantai dan melingkar di belakangnya, jalinan yang sama dengan kepang di luar menara (`addPlaitAlong`). `follow(dt, arah)` membuatnya terseret saat ia berputar. Grup `Long braid` bisa digunting di scene 6.

### Scene 6: The Witch Finds Out (`snip`)

- File: `snip-scene.js`, `snip-watch.js`.
- Film 69 detik memakai detiknya sendiri (`SNIP_STEPS`, tanpa timeMap). Tempat orang berganti saat layar gelap (`CUTS`). Kepang runtuh ke lantai pada `S.cut`, lalu diganti `Cut braid` saat layar gelap di `fall`.
- `createTowerRoom({ day: true })`, cahaya jendela dari `addWindowLight` dan `addWindowBeam`. Tangga sutra kini delapan anak tangga (scene 5: sembilan).

### Scene 7: Far, Far Away (`away`)

- File: `away-scene.js`, `away-watch.js`, `cottage.js` (pondok Rapunzel dan sumur, dipakai juga di scene 9; `paintFlower` untuk bunga berkelopak).
- Film 76 detik memakai detiknya sendiri (`AWAY_STEPS`, tanpa timeMap). Rapunzel berganti tempat saat layar gelap di `gather`, `build`, `home`, dan `bird`.
- `createValley(..., { quiet: true })`: lembah scene 9 tanpa hewan ternak dan perabot kebun. Bagian pondok (`cottageParts`: walls, roof, trim) muncul saat dibangun.
- Hanya di sini (`addWildLife`, `WILD_PROPS`): benda liar di sekitar lembah. Tumpukan kayu dan batu bangunan berkurang saat pondok dibangun.

### Scene 8: The Prince Falls (`fall`)

- File: `fall-scene.js`.
- `createTowerClearing` warna malam. Malam berangin tanpa petir. Kamera melihat dari timur.
- Kepang yang sudah digunting diikat Dame Gothel pada kait di jendela (`createBraid` dipasang di `Window hook`). Topi pangeran dibuat terpisah (`addPrinceHat`, `createPerson(..., { hat: false })`) supaya bisa terbang.
- Langkah `FALL_STEPS` memakai detik film. Pangeran berpindah tempat hanya saat ganti shot (`CUTS`): puncak menara, meluncur, dan semak.
- Ia jatuh pelan dan duduk di semak mawar. Jangan memperlihatkan luka: cukup mata terpejam, tangan di pipi, lalu meraba jalan dengan ranting.
- Semak = `addFlowerBush` + ranting berduri (`Thorny canes`). Daun dan kelopak yang tertiup angin masing-masing satu instanced mesh.
- Close-up saat diketuk: `FALL_CLOSEUPS` (penyihir, kuda, semak, topi, burung hantu). Mengetuk pangeran memutar `FEEL_REPLAY`.

### Scene 9: Found by a Song (`found`)

- File: `found-scene.js`.
- `createValley` di `valley.js`, tanpa menara. Kamera berdiri di satu titik dan berputar di tempat (`rotateInPlace`).
- Rapunzel tidak memakai `addLongBraid` karena rambutnya sudah pendek. Pangeran memegang tongkat (`Walking stick` di `grip`), yang diarahkan lurus ke bawah setiap frame.
- Langkah `FOUND_STEPS` memakai detik film. Perpindahan saat ganti shot hanya di `F.ride`: mereka langsung duduk di pelana, tidak memanjat di udara.
- `valley-farm.js`: jemuran, sarang lebah, kebun sayur, kereta jerami, dermaga, dan kincir angin; semua yang diam menjadi satu mesh per benda (`createPainter`). Domba memakai `createSheep` (`critters.js`), satu bentuk bulu untuk semua domba, juga di scene 1 dan 10.
- Jalur kuda lewat di antara danau dan domba: jaga z sekitar -1,3 di x 5, karena tepi danau ada di z -2,2.
- Close-up saat diketuk: `FOUND_CLOSEUPS`. Mengetuk Rapunzel memutar `TEARS_REPLAY`.

### Scene 10: Home at Last (`home`)

- File: `home-scene.js`, `lanterns.js`.
- `createCottageGarden` dari scene 1, bertahun-tahun kemudian: gerbang kebun kini terbuka.
- Lentera (`lanterns.js`): satu InstancedMesh untuk kertas, tutup, dan cahaya. Lentera **tetap di talinya** (saat diketuk hanya terangkat sedikit), bukan lentera terbang ke langit, karena itu milik film.
- `createRiders` (horse.js) menaikkan dan menurunkan penunggang; dipakai scene 9 dan 10. `moveGardenAir` (garden.js) menggerakkan asap, burung, dan kunang-kunang; dipakai scene 1 dan 10.
- Langkah `HOME_STEPS` memakai detik film. Dansa film tiga putaran (`ROUNDS`) dengan kecepatan rata; ketukan pada pangeran satu putaran (`DANCE_REPLAY`).
- Meja pesta (`Party table`, satu mesh `createPainter`) dapat diketuk: lilin kue menyala lebih besar. Bulan (`addMoon`) naik di belakang rumah setelah matahari turun.
- Close-up saat diketuk: `HOME_CLOSEUPS`. Sumur ada di antara rumah dan jalan: kamera film jangan berada di sekitar (-1.9, 2.6).

## Penutup dan AR

- `reading.js` dan `ar-adapter.js`.
- `ar-model.js` (`dressRapunzel`): mengganti bagian yang terlihat dari Rapunzel cerita dengan permukaan halus (sekitar 185 ribu segitiga) di sendi yang sama, jadi semua pose `characters.js` tetap berlaku. Scene cerita tetap memakai model sederhana.
- Satu mesh per sendi, warna per titik. Mata, alis, dan mulut punya grup sendiri; `face.move` membuatnya berkedip, melirik, dan bernyanyi.

- Coloring pada penutup saja, mengikuti `docs/COLORING.md`. Model asli Rapunzel dan mata tetap; kepang panjang memakai geometri plait AR sebagai mesh biasa (bukan instanced) yang tersusun di sisi badan agar bisa diwarnai dari depan. Play di lapangan menara scene 2 (karena Rapunzel masih bayi di scene 1), dengan hewan dan properti asli, animasi melambai/bernyanyi dan berputar, kepang ikut terangkat, shadow hanya Rapunzel. Tidak mengubah scene cerita maupun AR.
- Puzzle (aturan umum di `docs/PUZZLE.md`): `puzzle.js` dan tempatnya `puzzle-clearing.js`, yaitu lapangan scene 2 tanpa menaranya (`createTowerClearing` dengan `empty`); anak memasang menara itu kembali. Urutan: menara, Dame Gothel, Rapunzel, pangeran, kuda, rumah kecil, domba.
- Puzzle petak umpet (user, 2027-01-01): Dame Gothel di balik pohon, pangeran di balik batu, Rapunzel, kuda, dan domba di balik semak (`HIDEOUTS` di `puzzle-clearing.js`), lalu melompat keluar; menara jauh di tengah.
- Puzzle keliling (user, 2027-01-02): kamera di tengah lapangan (`camera.eye`) dan menoleh 180 derajat (360 lalu 240 terlalu luas), isi box acak (`shuffle`), benda melengkung di sekelilingnya, masing-masing di arahnya sendiri (`ROUND` di `puzzle.js`, `ring` di `core/puzzle-hide.js`), tidak bertumpuk atas bawah, dekat agar besar. Lantai datar.
- Gerak menara (kepang naik lalu turun), rumah, dan domba memakai `createPuzzleAction` (`core/puzzle-action.js`); tokoh dan kuda memakai reaksi cerita. Ukuran tokoh di `PUZZLE_PLACES` mengikuti tinggi masing-masing supaya skalanya sama.
- Pemandangan dibuat untuk lantai datar; `lift` di `puzzle-clearing.js` menaikkannya ke lantai yang melandai.
