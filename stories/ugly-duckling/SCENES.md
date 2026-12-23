# The Ugly Duckling — scene

Rencana disetujui pengguna 2026-12-20 (PLAN.md): delapan scene pendek ditambah halaman bacaan (sejak 2026-12-23 sepuluh scene: scene 2 `swim` dan scene 10 `home` baru), mengikuti satu tahun (musim panas → gugur → dingin → semi), satu momen utama per scene, opening ±12 detik (maks. 13). Scene ditambahkan satu per satu.

## Tokoh burung (birds.js)
- `createBird(THREE, scene, kit, kind, x, z, yaw, sound, options)` untuk semua bebek, anak itik, dan angsa. Satu rig: `object › model › body › (tail, wings, neck › … › head › beak, eyes, brows), legs`. Jenis (`KINDS`): `mother` (Induk Bebek putih, pita biru di leher), `chick` (anak itik kuning), `ugly` (anak itik abu-abu), `swan`, `wild` (bebek liar), `farm` (bebek halaman). `growth` 0…1 mengubah anak itik abu-abu perlahan menjadi angsa muda (warna, leher, ukuran).
- Bentuk (2026-12-23, permintaan pengguna "perbaiki model sebelum dan sesudah menjadi swan"; `bird-shapes.js`): badan, kepala, dan leher adalah permukaan loft berwarna per titik, jadi tidak ada lagi sambungan bola dan tabung. Anak itik abu-abu gemuk dan berbulu halus: perut dan wajah pucat, pipi merona, jambul, mata gelap besar berkilau dengan kelopak berbulu (tanpa alis lepas). Angsa: leher S mulus (`createNeckTube`, dibengkokkan di CPU mengikuti sendi leher), topeng hitam, paruh oranye berujung hitam, sayap bulu berlapis yang benar-benar melipat dan membuka, dan jambul kecil dari masa kecilnya. Semua bebek lain memakai rig yang sama.
- Kanal pose (default 0): walk (berjalan terhuyung), swim (badan rendah di air, kaki mengayuh), sit (mengeram), flap, spread, fly, bow (menunduk malu/sedih), stretch, look, lookUp, tilt (memiringkan kepala, heran), peck, huddle, proud, hop, curl (meringkuk di dalam telur), quack (paruh membuka), expression ('happy' | 'sad' | 'surprised'), closed. Mata berkedip sendiri; alis miring sesuai ekspresi.
- Reaksi ketuk: tubuh memantul, sayap mengepak, paruh membuka, suara (`tapSound`). `react()` = reaksi tanpa suara (sekelompok burung menjawab satu ketukan). Nilai reaksi mengikuti targetnya dengan halus, jadi ketukan di tengah reaksi tidak membuat sendi melompat.
- Ukuran: anak itik abu-abu bukan tokoh terbesar (Induk Bebek, angsa, dan manusia lebih besar). Pengecualian ini disetujui pengguna (2026-12-20); kamera rendah dan close-up membuatnya tetap menonjol. Semua tokoh yang bisa diketuk tetap ≥ 1,4.

## Tanaman (flora.js)
- Pohon khusus cerita ini: dedalu menjuntai (`addWillow`), alder (`addAlder`), apel berbunga (`addAppleTree`); musim lewat `season` (`LEAVES`: summer, autumn, spring, winter = ranting gundul, bisa bersalju).
- Tepi air: `addReeds` (alang-alang dan cattail), `addLilyPad`, `addBurdock` (daun burdock besar; tiap daun di tangkai sendiri, `userData.lean` untuk animasi). Lainnya: `addFlowers`, `addStone`, `addShrub`, `addHills`, `addFence`.

## Scene 1 — The Big Egg (`hatch`, hatch-scene.js, moat.js)
- Latar: tepi parit rumah pertanian tua di pagi awal musim panas. Langit kubah gradasi (`sky.js`) biru ke krem dengan matahari rendah di timur. Sarang ranting dan jerami di tengah, berlapis bulu halus, di depan rumpun burdock besar. Parit di barat (`moatEdge(z)`, berkelok) dengan teratai, kilau air, alang-alang dan cattail di kedua tepi, batu tepi, dedalu condong ke air, batu katak. Di seberang parit: rumah pertanian tua beratap genteng merah dan tembok batu. Sisi lain: padang dengan bunga, semak, pohon alder, pagar kayu, gerobak jerami, kupu-kupu, bukit jauh.
- Kamera: satu titik tetap di tepi parit, berputar di tempat (`rotateInPlace`). Pose akhir: Induk Bebek, anak itik abu-abu, dan anak-anak itik kuning di sekitar sarang.
- Opening (`HATCH_STEPS`, 12 dtk): parit pagi, teratai dan dedalu → Induk Bebek di sarang berdiri (0,6–1,2) dan melangkah ke samping (1,2–2,3) → empat telur kecil bergoyang, retak, tutupnya meloncat, dan anak itik kuning menyembul "peep!" satu per satu (2,8 / 3,4 / 4 / 4,6), lalu melompat ke tempatnya; bulu halus melayang → Induk mendekat dan mengetuk telur besar dengan paruh (5–6,6) → telur besar bergoyang dan retak (6,4–7,6) → anak itik abu-abu meringkuk lalu bangun keluar dari telur (7,6–8,6), berkedip, tersenyum, mengepak sayap kecil, close-up wajah (8,6–10) → melangkah keluar ke depan (9,4–10,4) → anak-anak itik kuning memiringkan kepala, heran (9,6–11,6), ia sedikit menunduk → Induk menunduk dan membuka sayap menyambutnya (10,4–11,8).
- Sebelum menetas, setiap anak itik meringkuk di dalam telurnya yang tertutup (tidak disembunyikan), jadi ukurannya terukur sejak awal. Anak itik abu-abu dan telur besarnya satu target ketuk (`Grey duckling and his egg`); anak-anak itik kuning dan telurnya juga satu target (`Yellow ducklings`).
- Ketuk cerita: anak itik abu-abu (setiap ketuk kedua) mengepak sayap kecilnya dan mencicit dengan close-up `GREY_REPLAY`.
- Klik lain: Induk Bebek, anak-anak itik kuning (melompat bersama, "peep"), burdock (daun memantul), katak (melompat berputar), capung (terbang memutar lebar), teratai (bunga mekar, ikan melompat).

## Scene 2 — The Best Swimmer (`swim`, swim-scene.js)
- Latar: parit yang sama dengan scene 1 (`createMoatBank`, teratai dipindah lewat `pads`), siang cerah. Capung, katak, dan teratai dari `moat-life.js` (dipakai juga scene 1); cipratan, riak, dan jejak air dari `water-effects.js`.
- Opening (`SWIM_STEPS`, 13,2 dtk; kamera dari atas air menghadap barisan): Induk memimpin barisan ke air (0,2–3,6) → anak itik kuning melompat masuk satu per satu (2,2 / 2,85 / 3,5 / 4,15) → si abu-abu ragu di tepi (4,9–5,8) → melompat, cipratan terbesar (5,7–6,4) → meluncur mulus mengelilingi semua (7–11, momen utama) → semua kagum, Induk membuka sayap bangga (10,8–12,7).
- Ketuk cerita: anak itik abu-abu menyelam, ekor ke atas, lalu muncul lagi (`DIVE_REPLAY`). Klik lain: Induk, anak itik kuning (berbaris mengelilingi Induk), katak, capung, teratai.

## Hewan peternakan (farm-animals.js)
- `createChicken` (ayam jago; `hen: true` ayam betina cokelat), `createTurkey` (kalkun dengan ekor kipas yang mengembang, `puff`), `createCat` (kucing oranye gemuk; dipakai scene 5). Kanal pose: ayam walk, crow, laugh, proud, peck, look; kalkun puff, laugh, look; kucing arch, purr, look, talk. Reaksi ketuk halus seperti burung.

## Scene 3 — The Farmyard (`yard`, yard-scene.js, yard.js)
- Latar: halaman peternakan siang terik. Tanah halaman cokelat muda dengan biji-bijian, lumbung merah berlis putih dengan pintu besar dan loteng jerami, bunga matahari di sisi lumbung, kolam bebek berlumpur dengan alang-alang dan teratai (`YARD.pond`), sumur beratap, kandang ayam berkaki, jerami bal, palung air, kandang babi, gerobak dorong, pagar kayu melingkar dengan gerbang di barat daya, pohon alder dan bukit. Langit biru tua dengan matahari tinggi.
- Kamera: satu titik tetap di halaman, berputar di tempat. Pose akhir: Induk Bebek melindungi anak itik abu-abu dengan sayapnya; kalkun dan ayam jago di belakang.
- Opening (`YARD_STEPS`, 13 dtk): Induk Bebek memimpin barisan masuk lewat gerbang; anak-anak itik menunggu di antrean lalu mengikuti, anak itik abu-abu paling belakang (0,3–4,4) dan tersandung (3–3,7) → bebek halaman, ayam jago (berkokok), dan kalkun (ekor mengembang) menoleh dan tertawa (4,6–6,9) → anak itik kuning ikut terkikik (5,8–6,9) lalu berlari ke kolam dan berenang (6,5–8,7) → anak itik abu-abu berhenti sendirian, menoleh ke kamera dan menunduk sedih, close-up (7,4–10,6) → Induk Bebek kembali (8,8–10,6) dan membentangkan sayap di sampingnya (10,6–12,8) → ia mendongak dan tersenyum (11,3–12,8). Ejekan tetap lembut: tertawa dan menjauh, tanpa mematuk.
- Ketuk cerita: anak itik abu-abu menunduk sedih lalu Induk membentangkan sayap lagi (`COMFORT_REPLAY`).
- Klik lain: Induk Bebek, anak-anak itik kuning (memercik di kolam), bebek halaman (tertawa), ayam jago (berkokok), kalkun (ekor mengembang), anak babi (berguling), ember (air memercik).

## Scene 4 — Running Away (`marsh`, marsh-scene.js, marsh.js)
- Latar: rawa alang-alang luas di sore keemasan. Kolam-kolam air tenang memantulkan senja (`MARSH.pools`, air sedikit emissive hangat), rumpun alang-alang dan cattail (`MARSH.clumps`) dan rumput pendek di antaranya, teratai, batang kayu tumbang berlumut dengan jamur di tepi air, ujung pagar tua peternakan dengan celah di bawah palang, batu, bunga liar, dedalu dan alder di tepi jauh. Langit ungu muda ke jingga, matahari rendah di barat.
- Kamera: satu titik tetap di barat daya batang kayu, berputar di tempat. Pose akhir: wajah anak itik (tiga perempat, diterangi cahaya senja) yang duduk di batang kayu.
- Opening (`MARSH_STEPS`, 12,6 dtk): anak itik menyelinap lewat celah pagar dan berlari melewati alang-alang ke tepi air (0,3–3,6) → tiga bebek liar berenang lewat dalam formasi V (2,4–6,2) → ia melangkah ke arah mereka sambil mengepak penuh harap (4,8–6,2), mereka melirik (5–6,2) → bebek liar terbang melintasi alang-alang ke kolam jauh di barat, tanpa dia (6,2–9) → ia menatap mereka pergi (6,4–8,6) → melompat ke batang kayu dan duduk (8,7–9,3) → menunduk sedih, close-up (9,3–10,8) → menatap matahari terbenam (10,6–12,6); kunang-kunang mulai muncul.
- Ketuk cerita: anak itik kembali menatap jauh dengan sedih, close-up (`LONELY_REPLAY`).
- Klik lain: bebek liar (di kolam jauh, berkwek dan menjulurkan leher), alang-alang (bergoyang), katak di daun teratai (tenggorokan menggembung, melompat), siput di batang kayu (bersembunyi), kunang-kunang (berkumpul dan naik).
- Alis burung (birds.js): dalam keadaan biasa ujung dalam alis sedikit naik, supaya wajah tidak terlihat marah.

## Orang (people.js)
- `createPerson(THREE, scene, kit, id, x, z, yaw, sound)` untuk nenek (`oldWoman`: sanggul abu-abu, selendang rajut, kacamata bundar, celemek), petani (`farmer`: jaket musim dingin, syal merah, topi wol, janggut), anak petani (`child`), dan dua anak di taman (`girl`, `boy`). Universal Humanoid diperbesar `PERSON_SCALE` (1,45) supaya burung tetap seukuran mainan di sampingnya. Kanal pose: walk, sit, knit, beckon, point, crouch, carry, clap, throw, look, lookUp, bow, expression, talking. `grip` = grup di tangan kanan.

## Scene 5 — The Old Cottage (`cottage`, cottage-scene.js, cottage.js)
- Latar: di dalam pondok nenek pada malam hujan awal musim gugur. Satu ruangan hangat (x ±6, z ±5) sedikit lebih besar dari tampak luar supaya kamera bisa berdiri di dalam dan berputar: lantai papan, dinding plester, balok langit-langit, perapian batu dengan api berkedip (`Fire`, PointLight), ketel dan toples di rak perapian, jendela dengan hujan dan pot geranium, pintu kayu yang terbuka (hujan di luar), kursi goyang di atas karpet anyaman bundar, keranjang kayu bakar, tempat tidur berselimut tambal, meja dengan teko dan lilin, lemari piring, ikatan rempah dan bawang bergantung, sapu, sulaman di dinding.
- Kamera: satu titik tetap di dalam ruangan, berputar di tempat; tidak pernah keluar dinding (`cottageGround` = 9 di dekat dinding). Pose akhir: pintu dengan anak itik di ambangnya, nenek di kursi goyang, dan kucing.
- Opening (`COTTAGE_STEPS`, 14 dtk): pintu berderit terbuka, anak itik basah masuk meringkuk dengan tetes air (0,3–2,6) lalu mengibaskan bulu (2,4–3,2) → nenek berhenti merajut, mengintip di balik kacamata dan melambai memanggil (2,8–4,8) → ayam betina membusungkan dada "Can you lay eggs?" dan bertelur (4,8–6,8; telur 5,7) → kucing melengkungkan punggung "Can you purr?" (6,6–8,4) → anak itik menggeleng (8,2–9) → berjalan ke jendela (8,8–10) dan membayangkan berenang: kolam berkilau dengan riak dan anak itik kecil muncul samar di kaca (`Dream pond`), wajahnya dari samping (9,8–11,8) → keluar lagi lewat pintu (11,6–13,6) dan berhenti di ambang, menoleh ke dalam.
- Ketuk cerita: anak itik membayangkan air lagi di pintu (`DREAM_REPLAY`).
- Klik lain: nenek (mengangguk, kursi berayun lebih kencang), ayam betina, kucing (mendengkur), api (berkobar), bola wol (menggelinding).

## Danau hutan (lake.js), dipakai scene 6 dan 7
- `createLake(THREE, scene, kit, { winter })`: danau oval (pusat [-2,-5], radius 11×8) di tepi hutan, terbuka ke barat-barat laut tempat matahari terbenam. Musim gugur: dedalu dan alder kuning-merah, daun mengapung, tumpukan daun di tepi. `winter: true`: air jadi es (`Frozen lake`), salju di tanah dan di tepi es, pohon gundul bersalju. `lakeGround` menjaga kamera dari pohon, alang-alang, rusa, dan kayu apung.

## Scene 6 — The Swans Fly South (`swans`, swans-scene.js)
- Latar: senja akhir musim gugur, langit ungu-merah muda, kabut tipis di atas air, daun berguguran di sekitar anak itik.
- Kamera: satu titik di atas air di tenggara, berputar di tempat. Pose akhir: anak itik di danau dengan matahari terbenam di belakangnya.
- Opening (`SWANS_STEPS`, 12,6 dtk): anak itik berenang sendirian (0,3–3,6) → mendengar panggilan dari langit (3,4) → lima angsa dalam formasi V terbang rendah melintas di atasnya dengan kecepatan tetap lalu menjauh ke arah matahari terbenam (3,1–9,7), kamera dari belakangnya mendongak → close-up wajah: ia menjulurkan leher dan mengepak kecil (8,6–11) → menatap mereka, berharap (10,6–12,6).
- Ketuk cerita: angsa terbang lewat sekali lagi dan kamera ikut mendongak (`WISH_REPLAY`).
- Klik lain: angsa (terbang lewat lagi), daun gugur (berputar ditiup angin), ikan (melompat jungkir balik), berang-berang di kayu apung (berguling), rusa di tepi hutan (mengangkat kepala, telinga bergerak).
- birds.js: leher angsa saat terbang lebih condong ke depan.

## Scene 7 — Winter (`winter`, winter-scene.js, winter.js)
- Latar: danau yang sama (`createLake` dengan `winter: true`), siang kelabu kebiruan, salju turun pelan. `winter.js`: pondok petani di tepi tenggara (jendela kuning menyala, cerobong berasap, tumpukan kayu, pagar bersalju), manusia salju dengan burung gereja di topinya, semak bersalju tempat rubah bersembunyi.
- Kamera: satu titik di tepi es, berputar di tempat. Pose akhir: petani menggendong anak itik berselimut syal merah, menghadap kamera, pondok di belakangnya.
- Opening (`WINTER_STEPS`, 13 dtk): anak itik meringkuk di tepi es dan gemetar pelan (kamera tidak bergetar) → petani (memanggul kayu bakar) dan anaknya (menarik kereta luncur berisi kayu) berjalan di salju (1–5) → anak petani menunjuk (4,2–5,8) → petani berlutut (5–6), menyelimutinya dengan syal merah (6–7,6) dan mengangkatnya (7,6–8,8) → berjalan ke arah pondok (9–11,6) → berbalik dan tersenyum, anak melambai (11,4–13).
- Ketuk cerita: anak itik meringkuk nyaman di syal dalam gendongan petani (`WARM_REPLAY`).
- Klik lain: petani, anak petani, manusia salju (bergoyang), kereta kayu bakar, rubah (mengintip keluar dan mengibas ekor), burung gereja (melompat dan mengepak).

## Scene 8 — Spring Wings (`spring`, spring-scene.js, orchard.js)
- Latar: pagi musim semi di peternakan. `orchard.js`: padang hijau, lumbung kecil merah dengan pintu terbuka ke timur dan jerami di dalam, pohon-pohon apel berbunga, bukit kecil berumput (`knoll`) di utara, dan di bawahnya danau taman dengan tiga angsa, dedalu musim semi, dan sungai kecil dari kebun ke danau.
- Anak itik memakai `growth: .55`: lebih besar, leher tiga ruas, bulu abu-abu keputihan.
- Kamera: satu titik di belakang bukit kecil, berputar di tempat. Pose akhir: dari atas bahunya ke danau dengan tiga angsa.
- Opening (`SPRING_STEPS`, 12,6 dtk): ia keluar dari lumbung ke sinar matahari (0,3–2,8) → merentangkan sayap (2,6–4,2) → berlari sambil mengepak (4–5) → terbang pertama kali naik melewati pohon apel berbunga (5–11,4; kelopak beterbangan, kamera di sampingnya) → melihat danau dan angsa (9,4) → meluncur turun dan mendarat di bukit kecil (11–11,8).
- Ketuk cerita: ia terbang memutar sekali di atas kebun lalu mendarat lagi (`LOOP_REPLAY`).
- Klik lain: angsa di danau (menegakkan leher dan memanggil), pohon apel (bergoyang, kelopak jatuh lebih banyak), domba kecil (melompat, mengembik), kelinci (melompat), kupu-kupu (terbang memutar lebih lebar), sarang burung di tiang (anak burung mencicit).

## Scene 9 — A Beautiful Swan (`reflection`, reflection-scene.js, park.js)
- Latar: danau taman musim semi, siang cerah keemasan. `park.js`: rumput berlubang oval dengan cekungan di bawah danau (air agak tembus pandang supaya bayangan terlihat), dedalu, teratai, batu di tepi, sungai kecil dengan jembatan kayu melengkung di timur, bangku taman, bedeng bunga.
- Tokoh utama sekarang angsa: `createBird(..., 'ugly', ..., { growth: 1, name: 'New swan' })`. Bayangannya burung yang sama dengan `scale.y = -1` di garis air (`Reflection`), meniru pose dan bergoyang pelan.
- Kamera: satu titik rendah di tepi tenggara, berputar di tempat. Pose akhir: dia di tengah tiga angsa yang menunduk menyambut.
- Opening (`REFLECTION_STEPS`, 13 dtk): ia meluncur turun dan mendarat di air dengan cipratan (0,3–2,4) → berenang pelan ke arah angsa dengan kepala menunduk malu (2,4–5) → melihat ke bawah: bayangannya angsa putih yang cantik (5–8,4), terkejut lalu gembira (6,4) → tiga angsa berenang menghampiri (7,8–10,2) dan menundukkan leher (9,4) → anak-anak di tepi bertepuk tangan (9,4–11,8) → ia menegakkan leher dan tersenyum, sayap sedikit terbuka (10,8–13).
- Ketuk cerita: ia melihat bayangannya lagi (`MIRROR_REPLAY`).
- Klik lain: tiga angsa (menunduk), anak-anak (melempar remah roti), riak air di bayangan, katak di teratai.

## Scene 10 — Home with the Swans (`home`, home-scene.js)
- Latar: danau taman scene 9 (`createPark`) di senja keemasan, pohon apel berbunga di tepi, perahu kertas.
- Opening (`HOME_STEPS`, 13,8 dtk): tiga angsa berenang melingkarinya → satu menunduk mengajak "Come with us" → mereka terbang bersama satu putaran di atas danau (6,4–12,4) dan anak-anak bersorak → mendarat dan berkumpul. Kunci kamera terbang dihitung dari jalur terbangnya.
- Ketuk cerita: angsa baru mengepakkan sayap lebar (`WINGS_REPLAY`). Klik lain: kawanan (melingkar sekali lagi), anak-anak (melempar roti), pohon apel (kelopak jatuh), perahu kertas (berlayar memutar).

> Bagian di bawah ini ditulis sebelum 2026-12-23 dan memakai nomor lama: scene 2–8 waktu itu sekarang scene 3–9.

## Review v2 scene 1–4 (2026-12-20)
Perbaikan setelah review (temuan di PLAN file bagian 7, lembar gambar di `kids-story/ugly-duckling/review-s1-s4/`):
- Scene 1: shot pembuka dari tepi selatan parit; Induk mengetuk dari sisi barat telur (`knock` [-1,15, -,6]) dan untuk menyambut melangkah ke `welcome` [-1, ,55] (kiri depan sarang), jadi di pose akhir ia di kiri dan anak itik abu-abu (`grey.out` [,35, ,1]) di kanan, keduanya menghadap kamera tiga perempat; anak itik kuning disebar (`chicks`) supaya tidak ada yang menutupi lensa.
- Scene 2: shot tersandung dari depan jalur, shot tertawa dari samping anak itik (wajah penertawa ke kamera), Induk kembali lewat belakang anak itik ke `comfort` [-2,25, 2,55]. Lumbung: bingkai pintu dan silang putih di depan daun pintu, garis papan, dua jendela berkotak bunga. Halaman: tumpukan jerami, karung, peti, kaleng susu, genangan, bunga di kaki pagar, ayam betina mematuk (dekor, bukan target ketuk).
- Scene 3: kamera berlari di depan anak itik; shot bebek liar dari timur (wajahnya dan bebek dalam satu bingkai); shot terbang lebar dari seberang kolam (puncak terbang 3,6); melompat ke batang kayu dan close-up dari depan; `SUNSET_YAW` sedikit menghadap kamera. Air kolam lila dengan kilau keemasan; cahaya kurang jingga. Dua rumpun alang-alang digeser untuk jalur kamera.
- Scene 4: pembuka dekat di pintu; keranjang ayam pindah ke `ROOM.basket` (3,4, 2,2) agar tidak menghalangi kamera; ayam dan kucing dari depan; mimpi di samping jendela (`window` [4,5, -3,9]) dengan kolam oval, alang-alang, teratai, riak tipis, dan anak itik kecil; pose akhir dekat pintu (`COTTAGE_POSE` [-1, 1,8, 2,5]). Dinding: tirai kotak-kotak, jam, rak toples, tiga gambar berbingkai, rak piring, mantel dan topi di gantungan, kalender; cahaya perapian lebih terang.

## Review v2 scene 5–8 (2026-12-20)
Perbaikan setelah review (temuan di PLAN file bagian 8, lembar gambar di `kids-story/ugly-duckling/review-s5-s8/`):
- `camera-track.js`: `aimKey` (kunci kamera dari titik berdiri ke titik bidik; `reach` memendekkan titik bidik di garis yang sama supaya portrait hanya mundur sedikit), `mix3`, dan `createSplinePath` (spline Catmull-Rom tanpa THREE di atas `createPathMover`). Kunci kamera untuk burung yang terbang dihitung dari jalur yang sama dengan burungnya, jadi kamera tidak tertinggal.
- Scene 5: ia berenang ke arah kamera; mendengar panggilan dengan close-up depan; kamera berdiri di selatannya (`SWANS_LAYOUT.watch`) dan berputar mengikuti kawanan (`flockKeys`), angsa melintas rendah dari timur tepat di atasnya lalu menjauh ke matahari terbenam (`sky` baru); ia menoleh mengikuti angsa, lalu di pose akhir menghadap tiga perempat ke kamera (`SETTLE_YAW`). Kawanan tersembunyi sebelum terbang. Ketuk cerita memakai kunci yang sama.
- Scene 6: pembuka close-up depan anak itik di tepi es, petani dan anaknya kecil di belakang; menyelimuti dari samping dengan petani dan anak itik sedikit menghadap kamera (`WINTER_CHEAT`); berjalan pulang dari depan-samping. Set: cemara bersalju, tempat makan burung dengan dua burung, lentera di tiang pagar, alang-alang beku, jejak rubah, kilau dan retakan es; manusia salju dan semak rubah digeser untuk jalur kamera. Warna buah beri semak diperbaiki.
- Scene 7: kamera lurus di depan pintu lumbung; berlari, lepas landas, dan terbang dengan kamera ikut terbang di sisi timurnya (`besideKey`); jalur terbang dan putaran ketuk cerita memakai `createSplinePath`; close-up depan saat mendarat; pose akhir dari samping dengan danau dan angsa di bingkai, kepalanya menoleh ke kamera (`LOOK_BACK`). Pohon apel yang bergoyang dan satu pohon lain digeser. Set: semak berbunga, sarang lebah, dua tumpukan jerami, bunga liar di sekitar bukit.
- Scene 8: pendaratan lebih lebar; berenang malu dari depan-samping; shot bayangan dari depan-samping rendah (kepala menunduk dan bayangan di air dalam satu bingkai); close-up wajah dari depan; tiga angsa di kiri, kanan, dan belakang-kanan; pose akhir tiga perempat (`PROUD_YAW`). Satu dedalu digeser untuk jalur kamera.
- Scene 1: anak itik yang meringkuk di telur besar sedikit lebih kecil dan lebih tinggi (`EGG_LIFT`, `EGG_SHRINK`), jadi tidak menembus cangkang. Scene 4: kamera tidak lagi lewat dekat anak itik saat ia masuk dan saat kucing bertanya.
- Sisa kecil (2026-12-20, setelah review): scene 5 mencampur arah (bukan titik) ke anak itik dan angsa, jadi di portrait ia tetap di bingkai saat angsa menjauh; scene 6 meringkuk dengan kepala tegak (wajah sedih terlihat di pembuka) dan petani tidak lagi tertutup kepalanya; scene 4 kamera menunggu di dekat dinding selatan saat ia keluar, jadi ia berjalan ke arah kamera dan tidak lewat di bawahnya.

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
