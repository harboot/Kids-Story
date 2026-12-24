# The Ugly Duckling: catatan kode

Sepuluh scene dan halaman bacaan, mengikuti satu tahun: musim panas, gugur, dingin, semi. Judul dan teks kartu ada di `metadata.js`; waktu pembukaan di `*_STEPS` tiap scene.

## Aturan

- Satu momen utama per scene; warna dan cahaya menandai musim. Desain asli, bukan tampilan film atau kartun.
- Ejekan lembut (tertawa dan menjauh), tanpa mematuk, pemburu, atau anjing pemburu. Kesedihan ditunjukkan dengan kepala menunduk (keputusan pengguna).
- Di rumah petani tidak ada adegan kacau, hanya petani yang menolong. Pondok nenek tetap ada (keputusan pengguna).
- Pohon cerita ini: dedalu, alder, dan apel berbunga.
- `camera-track.js`: `aimKey` (kunci kamera dari titik berdiri ke titik bidik; `reach` memendekkannya supaya portrait hanya mundur sedikit), `mix3`, dan `createSplinePath`. Kunci kamera untuk burung terbang dihitung dari jalur burungnya, jadi kamera tidak tertinggal.
- Benda baru tidak boleh berdiri di jalur kamera pembuka; tes kamera memeriksanya.

## Tokoh burung (birds.js)
- `createBird(THREE, scene, kit, kind, x, z, yaw, sound, options)` untuk semua bebek, anak itik, dan angsa. Satu rig: `object › model › body › (tail, wings, neck › … › head › beak, eyes, brows), legs`. Jenis (`KINDS`): `mother` (Induk Bebek putih, pita biru di leher), `chick` (anak itik kuning), `ugly` (anak itik abu-abu), `swan`, `wild` (bebek liar), `farm` (bebek halaman). `growth` 0…1 mengubah anak itik abu-abu perlahan menjadi angsa muda (warna, leher, ukuran).
- Bentuk (`bird-shapes.js`, 2026-12-23): badan, kepala, dan leher adalah permukaan loft berwarna per titik, tanpa sambungan bola dan tabung. Leher angsa (`createNeckTube`) dibengkokkan di CPU mengikuti sendi leher; sayapnya benar-benar melipat. Semua bebek lain memakai rig yang sama.
- Kanal pose (default 0): walk (berjalan terhuyung), swim (badan rendah di air, kaki mengayuh), sit (mengeram), flap, spread, fly, bow (menunduk malu/sedih), stretch, look, lookUp, tilt (memiringkan kepala, heran), peck, huddle, proud, hop, curl (meringkuk di dalam telur), quack (paruh membuka), expression ('happy' | 'sad' | 'surprised'), closed. Mata berkedip sendiri; alis miring sesuai ekspresi.
- Reaksi ketuk: tubuh memantul, sayap mengepak, paruh membuka, suara (`tapSound`). `react()` = reaksi tanpa suara (sekelompok burung menjawab satu ketukan). Nilai reaksi mengikuti targetnya dengan halus, jadi ketukan di tengah reaksi tidak membuat sendi melompat.
- Ukuran: anak itik abu-abu bukan tokoh terbesar (Induk Bebek, angsa, dan manusia lebih besar). Pengecualian ini disetujui pengguna (2026-12-20); kamera rendah dan close-up membuatnya tetap menonjol. Semua tokoh yang bisa diketuk tetap ≥ 1,4.

## Tanaman (flora.js)
- Pohon khusus cerita ini: dedalu menjuntai (`addWillow`), alder (`addAlder`), apel berbunga (`addAppleTree`); musim lewat `season` (`LEAVES`: summer, autumn, spring, winter = ranting gundul, bisa bersalju).
- Tepi air: `addReeds` (alang-alang dan cattail), `addLilyPad`, `addBurdock` (daun burdock besar; tiap daun di tangkai sendiri, `userData.lean` untuk animasi). Lainnya: `addFlowers`, `addStone`, `addShrub`, `addHills`, `addFence`.

## Scene 1 — The Big Egg (`hatch`, hatch-scene.js, moat.js)
- `createMoatBank` di `moat.js`; tepi parit mengikuti `moatEdge(z)`, di sisi barat.
- Sebelum menetas, setiap anak itik meringkuk di dalam telurnya yang tertutup (tidak disembunyikan), jadi ukurannya terukur sejak awal. Anak itik abu-abu dan telur besarnya satu target ketuk (`Grey duckling and his egg`); anak-anak itik kuning dan telurnya juga satu target (`Yellow ducklings`).

## Scene 2 — The Best Swimmer (`swim`, swim-scene.js)
- `createMoatBank` lagi, teratai dipindah lewat `pads`. Capung, katak, dan teratai dari `moat-life.js` (juga scene 1); cipratan, riak, dan jejak air dari `water-effects.js`.

## Hewan peternakan (farm-animals.js)
- `createChicken` (ayam jago; `hen: true` ayam betina cokelat), `createTurkey` (kalkun dengan ekor kipas yang mengembang, `puff`), `createCat` (kucing oranye gemuk; dipakai scene 5). Kanal pose: ayam walk, crow, laugh, proud, peck, look; kalkun puff, laugh, look; kucing arch, purr, look, talk. Reaksi ketuk halus seperti burung.

## Scene 3 — The Farmyard (`yard`, yard-scene.js, yard.js)
- `YARD.pond`: kolam bebek. Pagar melingkar dengan gerbang di barat daya.

## Scene 4 — Running Away (`marsh`, marsh-scene.js, marsh.js)
- `MARSH.pools` (air sedikit emissive) dan `MARSH.clumps` (alang-alang). Pagar tua punya celah di bawah palang; matahari rendah di barat.
- Alis burung (birds.js): dalam keadaan biasa ujung dalam alis sedikit naik, supaya wajah tidak terlihat marah.

## Orang (people.js)
- `createPerson(THREE, scene, kit, id, x, z, yaw, sound)` untuk nenek (`oldWoman`: sanggul abu-abu, selendang rajut, kacamata bundar, celemek), petani (`farmer`: jaket musim dingin, syal merah, topi wol, janggut), anak petani (`child`), dan dua anak di taman (`girl`, `boy`). Universal Humanoid diperbesar `PERSON_SCALE` (1,45) supaya burung tetap seukuran mainan di sampingnya. Kanal pose: walk, sit, knit, beckon, point, crouch, carry, clap, throw, look, lookUp, bow, expression, talking. `grip` = grup di tangan kanan.

## Scene 5 — The Old Cottage (`cottage`, cottage-scene.js, cottage.js)
- Satu ruangan (x ±6, z ±5), sedikit lebih besar dari tampak luar, supaya kamera bisa berdiri di dalam. Perapian: `Fire` (PointLight).

## Danau hutan (lake.js), dipakai scene 6 dan 7
- `createLake(THREE, scene, kit, { winter })`: danau oval (pusat [-2,-5], radius 11×8) di tepi hutan, terbuka ke barat-barat laut tempat matahari terbenam. Musim gugur: dedalu dan alder kuning-merah, daun mengapung, tumpukan daun di tepi. `winter: true`: air jadi es (`Frozen lake`), salju di tanah dan di tepi es, pohon gundul bersalju. `lakeGround` menjaga kamera dari pohon, alang-alang, rusa, dan kayu apung.

## Scene 7 — Winter (`winter`, winter-scene.js, winter.js)
- `createLake` dengan `winter: true`; pondok petani dan benda musim dingin di `winter.js`.

## Scene 8 — Spring Wings (`spring`, spring-scene.js, orchard.js)
- `orchard.js`: bukit kecil (`knoll`) di utara; danau taman dengan angsa ada di bawahnya. Pintu lumbung terbuka ke timur.
- Anak itik memakai `growth: .55`: lebih besar, leher tiga ruas, bulu abu-abu keputihan.

## Scene 9 — A Beautiful Swan (`reflection`, reflection-scene.js, park.js)
- `park.js`: rumput berlubang oval dengan cekungan di bawah danau; airnya agak tembus pandang supaya bayangan terlihat.
- Tokoh utama sekarang angsa: `createBird(..., 'ugly', ..., { growth: 1, name: 'New swan' })`. Bayangannya burung yang sama dengan `scale.y = -1` di garis air (`Reflection`), meniru pose dan bergoyang pelan.

## Scene 10 — Home with the Swans (`home`, home-scene.js)
- `createPark` dari scene 9 di senja.

## Patterned ground (2026-12-20)

Every outdoor set's floor is one mesh from `createSetGround` in `ground.js` (CORE
`createPatternGround`): each triangle takes its colour from the set's tint (grass greens,
clover and flower speckles, worn paths, dirt, mud rims, wet banks, fallen leaves or blossom,
snow drifts, mown stripes in the park). Patches and rims are colours of that surface, not
pieces laid on it, so nothing z-fights. The floor sits at y -.015 (the park lawn at -.01,
with an oval hole over the basin); the orchard's knoll is the floor raised by `knollHeight`.
The cottage keeps its floorboards.

## Si itik di pusat kamera (2026-12-21)

Permintaan pengguna: "Ugly Duck menjadi pusat kamera". Setelah opening, kamera tidak lagi
berputar di tempat (`rotateInPlace`), tetapi mengorbit di sekeliling si itik (scene 8: angsa
baru) di titik tempat ia berakhir. `heroPose` di `camera-track.js` membuat pose ini dari sisi
pose lama, jadi bingkai awal tetap sama arahnya, hanya si itik sekarang di tengah.
- Lebih jauh (pengguna, 2026-12-21: "mundurkan lagi"): jarak orbit 4,5–5,5 (kamar pondok 3,6), kamera sedikit lebih tinggi.
- Semua scene: orbit bebas 360° tanpa batas yaw, mendongak hingga 55° di atas cakrawala. Sudut ke bawah tetap sama; radius atau tinggi kamera menyesuaikan jika terhalang properti atau tanah.
- Tes `<scene>: the camera orbits round the duckling …` memeriksa bahwa target pose ada di
  tengah si itik setelah opening dan bahwa orbit (biasa dan direndahkan, landscape dan portrait)
  tetap di atas tanah dan properti sepanjang putarannya.

## AR (2026-12-23, `ar-adapter.js`)
- Tombol AR hanya di halaman terakhir (`full-story`). Program 45 detik: anak itik (0–18: berjalan memutar, melompat, mematuk, sedih, menatap ke atas) → berubah (18–22,5) → angsa (22,5–40,5: membuka sayap, menunduk, terbang satu putaran, mengepak) → berubah kembali (40,5–45).
- Perubahan: bulu berputar naik dan menutup menjadi telur bercahaya (abu-abu ke putih, atau sebaliknya); pertukaran model terjadi di dalam telur yang tidak tembus pandang (`AR_CHANGE_SWAP`), lalu telur pecah dan bulu beterbangan.
