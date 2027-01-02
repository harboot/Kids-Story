# The Ugly Duckling: catatan kode

Sepuluh scene dan halaman bacaan, mengikuti satu tahun: musim panas, gugur, dingin, semi. Judul dan teks kartu ada di `metadata.js`. Kesepuluh scene memakai Watch sesuai `docs/WATCH.md`.

## Aturan

- Satu momen utama per scene; warna dan cahaya menandai musim. Desain asli, bukan tampilan film atau kartun.
- Ejekan lembut (tertawa dan menjauh), tanpa mematuk, pemburu, atau anjing pemburu. Kesedihan ditunjukkan dengan kepala menunduk (keputusan pengguna).
- Di rumah petani tidak ada adegan kacau, hanya petani yang menolong. Pondok nenek tetap ada (keputusan pengguna).
- Pohon cerita ini: dedalu, alder, dan apel berbunga.

## Kamera

- Setelah pembukaan, kamera mengorbit si itik (scene 8: angsa baru) di tempat ia berakhir (pengguna, 2026-12-21: "Ugly Duck menjadi pusat kamera"). `heroPose` di `camera-track.js`, jarak 4,5–5,5 (kamar pondok 3,6), bukan `rotateInPlace`.
- Orbit bebas 360°, mendongak hingga 55°. Radius atau tinggi kamera menyesuaikan jika terhalang properti atau tanah.
- Tes `<scene>: the camera orbits round the duckling …` memeriksa pusat pose dan bahwa orbit tetap di atas tanah dan properti, landscape dan portrait.
- `camera-track.js`: `aimKey` (kunci kamera dari titik berdiri ke titik bidik; `reach` memendekkannya supaya portrait hanya mundur sedikit), `mix3`, dan `createSplinePath`. Kunci kamera untuk burung terbang dihitung dari jalur burungnya, jadi kamera tidak tertinggal.
- Benda baru tidak boleh berdiri di jalur kamera pembuka; tes kamera memeriksanya.

## Tokoh

- `birds.js`: `createBird(THREE, scene, kit, kind, x, z, yaw, sound, options)` untuk semua bebek, anak itik, dan angsa. Satu rig: `object › model › body › (tail, wings, neck › … › head › beak, eyes, brows), legs`. Jenis (`KINDS`): `mother` (Induk Bebek putih, pita biru di leher), `chick` (anak itik kuning), `ugly` (anak itik abu-abu), `swan`, `wild` (bebek liar), `farm` (bebek halaman). `growth` 0…1 mengubah anak itik abu-abu perlahan menjadi angsa muda (warna, leher, ukuran).
- Bentuk (`bird-shapes.js`, 2026-12-23): badan, kepala, dan leher adalah permukaan loft berwarna per titik, tanpa sambungan bola dan tabung. Leher angsa (`createNeckTube`) dibengkokkan di CPU mengikuti sendi leher; sayapnya benar-benar melipat. Semua bebek lain memakai rig yang sama.
- Kanal pose (default 0): walk (berjalan terhuyung), swim (badan rendah di air, kaki mengayuh), sit (mengeram), flap, spread, fly, bow (menunduk malu/sedih), stretch, look, lookUp, tilt (memiringkan kepala, heran), peck, huddle, proud, hop, curl (meringkuk di dalam telur), quack (paruh membuka), wave (satu sayap terangkat: menyapa atau menunjuk), shake (menggigil atau mengibaskan air), lean (badan condong), pace (kecepatan langkah), expression ('happy' | 'sad' | 'surprised'), closed. Mata berkedip sendiri; alis miring sesuai ekspresi.
- Reaksi ketuk: tubuh memantul, sayap mengepak, paruh membuka, suara (`tapSound`). `react()` = reaksi tanpa suara (sekelompok burung menjawab satu ketukan). Nilai reaksi mengikuti targetnya dengan halus, jadi ketukan di tengah reaksi tidak membuat sendi melompat.
- Ukuran: anak itik abu-abu bukan tokoh terbesar (Induk Bebek, angsa, dan manusia lebih besar). Pengecualian ini disetujui pengguna (2026-12-20); kamera rendah dan close-up membuatnya tetap menonjol. Semua tokoh yang bisa diketuk tetap ≥ 1,4.
- Alis burung (birds.js): dalam keadaan biasa ujung dalam alis sedikit naik, supaya wajah tidak terlihat marah.
- `poultry.js`: `createChicken` (ayam jago; `hen: true` ayam betina cokelat) dan `createTurkey` (ekor kipas mengembang, `puff`), badan loft dan bulu seperti bebek. `farm-animals.js`: `createPig` (anak babi; `adult: true` induk babi tidur) dan `createCat` (kucing oranye gemuk; scene 5). Kanal pose: ayam walk, crow, laugh, proud, peck, look, tilt, flap; kalkun puff, laugh, look, tilt; babi roll, sniff, glad; kucing arch, purr, look, talk. Reaksi ketuk halus lewat `tapper.js`.
- `people.js`: `createPerson(THREE, scene, kit, id, x, z, yaw, sound)` untuk nenek (`oldWoman`: sanggul abu-abu, selendang rajut, kacamata bundar, celemek), petani (`farmer`: jaket musim dingin, syal merah, topi wol, janggut), anak petani (`child`), dan dua anak di taman (`girl`, `boy`). Universal Humanoid diperbesar `PERSON_SCALE` (1,45) supaya burung tetap seukuran mainan di sampingnya. Kanal pose: walk, sit, knit, beckon, point, crouch, carry, clap, throw, look, lookUp, bow, expression, talking. `grip` = grup di tangan kanan.

## Modul bersama

- Perbaikan 2027-01-01 (pengguna: model, lingkungan, dan animasi dulu, lalu film; satu scene per tahap): alat bersama di bawah ini dipakai semua scene; jangan membuat salinan baru.
- `leaves.js`: bentuk daun, bilah, bunga, dan gumpalan (`leafShape(THREE, kit, 'lump' | 'blade' | 'tuft' | 'bloom' | 'heart' | 'frond')`).
- `nature.js`: `addNature(…, { season, hills, open, woods, sun })` = hutan di bukit, punggung bukit jauh, awan, rumput, dan bunga liar untuk semua set luar; `hills` harus daftar yang sama dengan `addHills`. `addButterflies`, `addSwallows` (burung layang-layang di langit), `scatter` (instanced).
- `water.js`: `addPools` (kolam dan rawa: satu mesh air, kilau instanced) dan `shore` (titik di tepinya).
- `idle.js`: `restless(waktu, seed)` = gerak kecil burung saat diam di Play. `eggs.js`: telur dengan retakan yang menjalar.
- Benda kecil atau jauh yang diketuk memakai `createCloseUps` (CORE); sudutnya dicek `tests/ugly-duckling-close-ups.test.mjs`. Bayangan memakai `createSunShadows` (CORE), dipanggil setelah penggabungan mesh.
- Set statis digabung dengan `batchStaticMeshes` di akhir pembuatannya: benda yang bergerak harus berada di luar grup itu.

- `flora.js`: pohon khusus cerita ini: dedalu menjuntai (`addWillow`), alder (`addAlder`), apel berbunga (`addAppleTree`); musim lewat `season` (`LEAVES`: summer, autumn, spring, winter = ranting gundul, bisa bersalju).
- Tepi air: `addReeds` (alang-alang dan cattail), `addLilyPad`, `addBurdock` (daun burdock besar; tiap daun di tangkai sendiri, `userData.lean` untuk animasi). Lainnya: `addFlowers`, `addStone`, `addShrub`, `addHills`, `addFence`.
- `lake.js`: (scene 6 dan 7) `createLake(THREE, scene, kit, { winter })`: danau oval (pusat [-2,-5], radius 11×8) di tepi hutan, terbuka ke barat-barat laut tempat matahari terbenam. Musim gugur: dedalu dan alder kuning-merah, daun mengapung, tumpukan daun di tepi. `winter: true`: air jadi es (`Frozen lake`), salju di tanah dan di tepi es, pohon gundul bersalju. `lakeGround` menjaga kamera dari pohon, alang-alang, rusa, dan kayu apung.
- `sky.js`: langit kubah gradasi. Tanah semua set luar satu mesh dari `createSetGround` di `ground.js` (CORE `createPatternGround`): bercak, jalan, dan tepi adalah warna permukaan itu, bukan potongan di atasnya. Letaknya di y -.015 (rumput taman -.01, dengan lubang oval di atas cekungan danau); bukit kebun memakai `knollHeight`.

## Scene

### Scene 1: The Big Egg (`hatch`)

- File: `hatch-scene.js`, `hatch-watch.js`, `moat.js`. Play menampilkan keluarga setelah menetas. Reset film mengembalikan pose Play.
- `createMoatBank` di `moat.js`; tepi parit mengikuti `moatEdge(z)`, di sisi barat.
- Sebelum menetas, setiap anak itik meringkuk di dalam telurnya yang tertutup (tidak disembunyikan), jadi ukurannya terukur sejak awal. Anak itik abu-abu dan telur besarnya satu target ketuk (`Grey duckling and his egg`); anak-anak itik kuning dan telurnya juga satu target (`Yellow ducklings`).

### Scene 2: The Best Swimmer (`swim`)

- File: `swim-scene.js`, `swim-watch.js`. Play dimulai dengan keluarga di air agar aksi menyelam tetap bisa diketuk.
- `createMoatBank` lagi, teratai dipindah lewat `pads`. Capung, katak, dan teratai dari `moat-life.js` (juga scene 1); cipratan, riak, dan jejak air dari `water-effects.js`.
- `water-effects.js`: tetes cipratan satu InstancedMesh; `createWake().show(kekuatan, x, z, yaw, waktu)`. Dipakai juga scene 10.
- Di film ia menyelam sungguhan di tengah jalur `glide` (`S.dive`); di Play menyelam lewat ketukan (`DIVE`).

### Scene 3: The Farmyard (`yard`)

- File: `yard-scene.js`, `yard-watch.js`, `yard.js`. Play menampilkan si abu-abu bersama Ibu Bebek setelah film.
- `YARD.pond`: kolam bebek. Pagar melingkar dengan gerbang di barat daya.
- `createFarmyard` mengembalikan `{ pond, air }`; `air.update/reset` menggerakkan air, jemuran, penunjuk angin, induk babi, awan, kupu-kupu, dan burung layang-layang. Scene ini sekitar 570 mesh: jangan menambah benda lepas.

### Scene 4: Running Away (`marsh`)

- File: `marsh-scene.js`, `marsh-watch.js`, `marsh.js`. Pose Play berada di batang kayu; reset film juga memulihkan posisi bebek liar.
- `MARSH.pools` (air sedikit emissive) dan `MARSH.clumps` (alang-alang). Pagar tua punya celah di bawah palang; matahari rendah di barat.
- Bangau, siput, dan kunang-kunang di `marsh-life.js`; katak dari `moat-life.js`. Kunang-kunang menyala mengikuti `glow` (senja).
- Senja turun di akhir film lewat `createNightfall` (`nightfall.js`: `set(k)` menggelapkan langit, memunculkan bintang dan bulan di timur); Play memakai k .5.

### Scene 5: The Old Cottage (`cottage`)

- File: `cottage-scene.js`, `cottage-watch.js`, `cottage.js`, `cottage-things.js`, `old-woman.js`.
- Satu ruangan (x ±6, z ±5), sedikit lebih besar dari tampak luar, supaya kamera bisa berdiri di dalam. `cottageGround` menjaga kamera di antara dinding; ada juga untuk skala potret.
- Benda diam dicat ke beberapa mesh (`createPainter`): `Cottage walls scenery`, `Furniture`, `Curtains`. Pemandangan malam di luar jendela dan pintu satu geometri dipakai dua kali (`Night scenery`).
- `cottage-things.js`: api, kursi goyang, rajutan, wol, jam kukuk, hujan, mimpi kolam. Cahaya bayangan datang dari arah api; dinding tidak melempar bayangan.
- Rok nenek (`old-woman.js`) dijahit untuk duduk: `createPerson('oldWoman')` selalu dipakai dengan `sit: 1`.
- Ia memandang keluar dari atas peti di bawah jendela (`ROOM.chest`).

### Scene 6: The Swans Fly South (`swans`)

- File: `swans-scene.js`, `swans-watch.js`, `lake.js`, `lake-life.js`.
- `createLake` (juga Scene 7) memakai `addPools` untuk air atau es, `addNature` untuk hutan dan langit jauh, dan mengembalikan `air` (kilau, kabut, awan).
- Kawanan: di film tiap shot punya ruasnya sendiri (`SWANS_LAYOUT.legs`); ketukan di Play memakai `sky`, sekali lintas 6,6 detik. Arah terbang selalu `SKY_YAW`.
- `lake-life.js`: berang-berang, rusa, ikan, daun gugur (satu instanced mesh), dan bulu angsa (`createFeather`, `fall(k)` 0 sampai 1). Di Play bulu mengapung di sampingnya.

### Scene 7: Winter (`winter`)

- File: `winter-scene.js`, `winter-watch.js`, `winter.js` (pondok, cemara, manusia salju, pagar, tempat makan burung), `winter-life.js` (rubah, burung, kereta luncur, salju turun), `winter-clothes.js` (baju musim dingin petani dan anaknya, dipasang lewat `people.js`).
- `createLake` dengan `winter: true`; panggil `set.air.update/reset`.
- Syal merah ada di tiga bentuk bergantian: di leher petani (`farmer.scarf`), terlipat di tangannya (`Folded scarf`), lalu di leher si itik (`Red scarf`). Di Play hanya yang terakhir yang tampak.
- Itik digendong mengikuti grup `Farmer’s arms` (turun saat petani berlutut). Senja lewat `createNightfall`.
- Tempat makan burung harus jauh dari [-2.6, 2.2]: di sana tiangnya menutupi petani pada shot 2 sampai 4.

### Scene 8: Spring Wings (`spring`)

- File: `spring-scene.js`, `spring-watch.js`, `orchard.js`, `spring-life.js` (domba, kelinci, sarang, kupu-kupu, lebah, kelopak), `spring-clothes.js` (baju musim semi; dipakai lewat `createPerson(..., { season: 'spring' })`, juga baju anak-anak scene 9 dan 10).
- `orchard.js`: bukit kecil (`knoll`) di utara; danau taman dengan angsa ada di bawahnya, memakai set yang sama dengan scene 9 dan 10. Pintu lumbung terbuka ke timur.
- Terbangnya terdiri dari empat jalur (`rise`, `over`, `toLake`, `landing`), satu per shot; posisi berpindah tepat di potongan gelap.
- Anak itik memakai `growth: .55`: lebih besar, leher tiga ruas, bulu abu-abu keputihan.

### Scene 9: A Beautiful Swan (`reflection`)

- File: `reflection-scene.js`, `reflection-watch.js`, `park.js`.
- `park.js`: rumput berlubang oval dengan cekungan di bawah danau; lapisan air bening mempertahankan bayangan. Panggung musik putih di utara, bangku, piknik, dan lampu di selatan. Kembalikan `air` (kilau air dan awan): panggil `update/reset`. Tepian batu, pohon berbunga dan jembatan lengkung dibagi dengan scene 8 dan 10.
- Tokoh utama sekarang angsa: `createBird(..., 'ugly', ..., { growth: 1, name: 'New swan' })`. Bayangannya burung yang sama dengan `scale.y = -1` di garis air (`Reflection`), meniru pose dan bergoyang pelan; ia tidak ikut membuat bayangan matahari.

### Scene 10: Home with the Swans (`home`)

- File: `home-scene.js`, `home-watch.js`.
- `createPark` dari scene 9 di senja (`tint` mewarnai awan dan gunung). `createNightfall` naik selama mereka terbang; lampu jalan (`halo`) dan kunang-kunang ikut menyala.
- Satu lintasan terbang (`L.flight`); `along(t)` membagi lintasan per shot supaya lajunya tetap tenang, dan melompat hanya di potongan gelap.
- Ibu Bebek dari scene 1 berenang di sisi timur danau dan mengenali anaknya; ia harus di luar jari-jari kamera Play (6 m dari `L.home`).

## Penutup dan AR

- `ar-adapter.js`: AR hanya di halaman terakhir (`full-story`), program 45 detik.
- Anak itik dan angsa bertukar di dalam telur bercahaya yang tidak tembus pandang (`CHANGE_SWAP`). Efek dan waktunya di `transformation.js`, dipakai AR dan mewarnai.
- `coloring.js` (pengguna, 2026-12-27: dua model, anak itik dan angsa, dengan transformasi seperti AR): di kertas keduanya bertumpuk dan menoleh sedikit supaya sayap, leher, dan ekor terlihat. Di Play keduanya satu tokoh di tepi parit scene 1 (`createMoatBank` dengan `keep`, tanpa pohon di depan kamera); berubah sendiri dan saat diketuk. Gambar dibuat setelah `pose(.5)`, karena pada detik 0 matanya berkedip.
- Puzzle: petak umpet menurut `docs/PUZZLE.md`: `puzzle.js` dan tempatnya `puzzle-moat.js`. Urutan kotak mengikuti cerita: telur besar di sarangnya, Induk Bebek, si itik, ayam jago, kucing, anak perempuan di taman, lalu angsa. Telur dan angsa tidak bersembunyi.
- Tempatnya tepi parit scene 1 (`createMoatBank`, digeser `MOAT_AT`). Set itu datar; `raise` menaikkan padang di utara mengikuti `createMoatRise`. Segitiga tanahnya lebar (0,85), jadi baris depan tetap di tinggi 0 dan lereng baru mulai di belakangnya, supaya kaki dan bayangan tidak tenggelam.
- `bare(x, z)` di `createMoatBank` mengosongkan rumput, bunga, dan pagar; hanya dipakai puzzle.
- Puzzle keliling (user, 2027-01-02; `docs/PUZZLE.md`): kamera di tengah dan menoleh 180 derajat, benda melengkung di sekelilingnya dekat kamera, lantai datar, isi box acak. Ini menggantikan susunan puzzle lama di atas.
- Gerak tiap benda ada di `ITEMS`, bukan reaksi ketuk cerita; semuanya kembali ke pose siluetnya.
