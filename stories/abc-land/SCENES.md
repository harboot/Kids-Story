# ABC Land: scene

Permainan mencari huruf kapital. Kamera diam di satu titik setinggi mata anak dan
berputar 360° di tempat (`rotateInPlace`); geser atas-bawah untuk menengadah (sampai
45°, `LOOK_UP_LIMIT` di layout.js, supaya langit tidak berputar ke atas kepala) atau menunduk (sampai 25°, `lookDownLimit`). Bukan game serius: setiap benda
bisa diklik dan bereaksi, benda berbentuk huruf memunculkan indikator "A found!", dan
tidak ada syarat menemukan semua huruf, tidak ada skor, progres, petunjuk, atau
penyimpanan (keputusan pengguna, 16 Des 2026). Rencana lengkap: file proyek
`kids-story/stories/abc-land.md`. Scene 1 sampai 6 huruf A-Z, scene 7 dan seterusnya angka (scene 7: 1-5, scene 8: 6-10).

## Scene 1: Letters in Space (`space-scene.js`)

- Lokasi: pangkalan kecil di bulan. Dek pendaratan berbaut di titik kamera (0, 1.6, 0); tanah
  bergelombang faceted dengan kawah cekung dan warna debu (`terrainHeight`, `CRATERS`),
  ratusan kerikil (instanced), batu, jejak kaki astronot dari roket, jejak roda jip, bukit di cakrawala, langit berbintang dengan pita nebula tipis, Bumi di
  cakrawala depan-kiri (345°), planet bercincin di belakang (170°).
- Sudut diukur searah jarum jam dari arah awal (0°), `layout.js`: `around(sudut, jarak, y)`.
- Huruf (`letter-objects.js`, semua menghadap kamera):
  - A (25°, 13 m): rumah bulan beratap A, di antara dua rumah kubah.
  - B (95°, 10 m): menara tangki oksigen, di antara tabung gas dan pagar.
  - C (145°, elevasi ~31°): bulan sabit kecil milik planet bercincin, perlu menengadah.
  - D (215°, 17 m): piringan teleskop radio dilihat dari samping di atas bukit.
  - E (285°, 11 m): menara panel surya, dekat kebun kaca dan panel surya biasa.
- Klik huruf (`letter-reveal.js`): garis huruf menyala mengikuti bentuk benda, percikan
  bintang, indikator "A found!" (`core/scene-badge.js`), denting, nama huruf diucapkan
  dalam bahasa Inggris lewat `audio.speak` (`speechSynthesis`; tanpa suara Inggris cukup
  denting), reaksi benda (jendela A menyala, uap B, C berkelip, piringan D bergoyang dan
  berbunyi bip, panel E berputar), astronot bersorak, lampu antena robot berwarna huruf.
  Warna: A merah, B oranye, C kuning, D hijau, E biru. Bisa diulang tanpa batas.
- Tokoh tetap ABC Land (`characters.js`, tanpa nama), ada di semua scene dengan kostum
  sesuai tema (`costumes.js`, keputusan pengguna 16 Des 2026; tubuh sama, kostum terpisah):
  scene 1 kostum `space`: anak sebagai astronot cilik (tokoh utama, lompat pelan gravitasi
  bulan dan melambai), robot bulat beroda satu (berputar, bip), alien hijau bermata tiga
  di kawah 120° (muncul dan melambai).
- Benda lain (`base-gags.js`): rumah kubah (pintu terbuka, jendela menyala), jip bulan
  (maju-mundur), kebun kaca (tanaman tumbuh), Bumi (berputar), planet (cincin berkilau),
  bendera (berkibar), antena (berkedip), peti (melompat), roket (asap kecil).
- Teks: "A little astronaut landed on the Moon! Five letters are hiding here: A, B, C, D
  and E. Look all around and tap each one."
- Cinematic (12 dtk): roket turun dari langit berbintang dengan api pendorong, mendarat
  dengan kepulan debu, pintu roket terbuka, astronot berjalan ke sebelah kamera dan
  melambai; kamera mengikuti lalu berhenti di titik putar menghadap 0°.
- Tes: `tests/abc-land.test.mjs` (ukuran dan tempo, merge, kamera pembuka bersih dari dek
  dan roket, arah hadap, indikator dan suara huruf, sebaran huruf, pembuka dan putar ulang).

## Scene 2: Letters in the Magic Forest (`forest-scene.js`)

- Lokasi (`forest-set.js`): senja di lapangan bundar berlumut, kamera di atas tunggul kayu
  rata (0, 1.6, 0). Langit kubah gradasi jingga-merah muda-ungu, bintang pertama, bulan sabit
  (200°). Dinding pohon raksasa berbatang tebal dengan tajuk faceted hijau toska/ungu (jenis
  pohon baru, `addGiantTree`), jalan setapak masuk di 0°, pakis, batu berlumut, jamur dan bunga
  bercahaya, kolam (310°, 11 m) dengan teratai dan alang-alang, 150 kunang-kunang (instanced).
  Lantai rata di dalam lapangan (r < 13) lalu naik pelan di bawah pohon (`forestGround`).
- Huruf (`forest-letters.js`, `FOREST_LETTERS`):
  - F (30°, 9 m): papan penunjuk jalan, dua papan panah ke kanan, di samping pagar rendah.
  - G (100°, 11 m): gerbang akar melengkung dengan palang ke dalam, berlumut dan berbunga.
  - H (170°, 13 m): dua pohon kembar dengan jembatan papan dan lentera di tengah.
  - I (240°, 10 m): jamur ajaib tinggi bertopi pipih ungu dan kaki lebar.
  - J (310°, 9.6 m): kail emas tergantung dari pancingan bambu di atas kolam.
  Reaksi: papan F berputar, bunga G mekar dan kelopaknya terbang, jembatan H bergoyang dan
  lenteranya menyala, topi I memantul dan bintiknya berkelip, kail J berayun dan ikan melompat.
  Warna: F merah muda, G ungu, H biru muda, I hijau limau, J emas.
- Tokoh kostum `forest` (`costumes.js`): penjelajah cilik (topi bertepi berdaun, rompi lumut,
  ransel, lentera; lompatnya kecil, `hop`), robot bertopi lumut dengan tunas yang tumbuh saat
  diklik dan lampu antena hijau-kuning berdenyut, alien bermahkota bunga di tunggul berongga (120°).
- Benda lain (`forest-life.js`): burung hantu di batang mati (140°, mata terbuka, kepala
  berputar, "hu-hu"), katak di daun teratai (melompat ke daun lain dan kembali), kelinci di semak
  (205°, muncul lalu sembunyi), tupai di pohon (272°, berlari memutari batang), kawanan
  kunang-kunang (55°, membentuk lingkaran), jamur bercahaya (68°), bunga bercahaya (342°), kolam
  (riak dan ikan).
- Teks: "The little explorer walked into the magic forest at sunset. Five letters are hiding here:
  F, G, H, I and J. Look all around and tap each one."
- Cinematic (12 dtk): kamera turun dari atas pepohonan ke lapangan, penjelajah berjalan masuk
  lewat jalan setapak membawa lentera, robot menyusul, penjelajah melambai di sebelah kamera, alien
  menyembul dari tunggulnya; berakhir di titik putar menghadap 0°.
- Musik: lagu nina bobo hutan 3/4 dalam F mayor (`MUSIC.forest` di `music.js`).

## Scene 3: Letters on the Farm (`farm-scene.js`)

- Lokasi (`farm-set.js`): pagi cerah di halaman peternakan, kamera di atas tutup sumur kayu
  (0, 1.6, 0). Langit biru bergradasi, matahari (220°) dan awan yang bergeser pelan. Lumbung
  merah beratap gambrel di depan (0°, pintu dua daun), kebun sayur, kolam bebek (336°),
  kandang ayam, kincir angin (246°), pohon apel (jenis pohon baru), jerami, gerobak jerami,
  pagar kayu, bukit bulat di cakrawala. Lantai rata di halaman (r < 20) lalu naik pelan
  (`farmGround`).
- Huruf (`farm-letters.js`, `FARM_LETTERS`):
  - K (40°, 10 m): orang-orangan sawah, satu lengan miring ke atas dan satu ke bawah.
  - L (130°, 9 m): sepatu bot karet kuning raksasa sebagai pot bunga.
  - M (220°, 45 m): bukit kembar runcing di cakrawala dengan pohon dan domba.
  - N (300°, 9 m): gerbang pagar kayu, dua tiang dan palang miring.
  Reaksi: orang-orangan sawah melambai, topinya terangkat, dua gagak terbang; bunga di sepatu
  mekar dan sepatunya menghentak; domba di bukit melompat dan matahari bersinar lebih terang;
  gerbang berayun terbuka lalu menutup. Warna: K merah, L oranye, M hijau, N biru.
- Tokoh kostum `farm` (`costumes.js`): petani cilik (topi jerami, celana kodok, sepatu bot
  hijau, keranjang telur), robot bertopi jerami dengan penyiram yang memercikkan air saat
  diklik, alien berkacu merah di tumpukan jerami berongga (162°).
- Hewan dan benda lain (`farm-life.js`): sapi (78°), babi di kubangan (102°), induk ayam dan
  anak ayam (258°), keluarga bebek di kolam, ayam jago di atap lumbung, domba (204°), kuda poni
  (184°; domba dan kuda ditambahkan atas permintaan pengguna), pintu lumbung, kincir angin,
  gerobak jerami, bunga matahari, labu.
- Teks: "The little farmer is up early to help on the farm. Four letters are hiding here: K, L, M
  and N. Look all around and tap each one."
- Cinematic (12 dtk): ayam jago berkokok di atap lumbung, kamera turun ke halaman, pintu lumbung
  terbuka, petani cilik keluar membawa keranjang telur, robot menyusul, petani melambai di sebelah
  kamera, alien menyembul dari jerami; berakhir di titik putar menghadap 0°.
- Musik: lagu pagi yang ceria dalam G mayor (`MUSIC.farm` di `music.js`).

## Scene 4: Letters in the Snow (`snow-scene.js`)

- Lokasi (`snow-set.js`): sore bersalju di desa pegunungan, kamera di atas dek kayu bundar
  bersalju (0, 1.6, 0). Langit pucat, salju turun (instanced), bukit luncur di depan (0°),
  kabin kayu dengan jendela menyala dan cerobong berasap (56°), cemara bersalju (jenis pohon
  baru, `addSnowPine`), gunung bersalju di kejauhan, pagar, kolam beku (246°), tumpukan balok
  es. Lantai rata di lapangan (r < 14) lalu naik pelan, ditambah bukit luncur (`snowGround`).
- Huruf (`snow-letters.js`, `SNOW_LETTERS`):
  - Q (32°, 10 m): cincin balok es dengan satu balok miring sebagai ekor (keputusan pengguna:
    "Balok Es").
  - O (110°, 9 m): ayunan ban di dahan pohon bersalju.
  - P (200°, 8 m): rumah burung bundar di sisi kanan atas tiang.
  - R (290°, 10 m): perosotan salju (tangga, pagar melengkung, papan luncur miring).
  Reaksi: balok es berkilau berurutan dan cahaya biru di tengah; ban berayun dan saljunya
  jatuh; burung keluar dari lubang rumah burung; bola salju meluncur di perosotan lalu
  menggelinding. Warna: O merah, P ungu, Q hijau toska, R biru.
- Tokoh kostum `snow` (`costumes.js`): anak pemain ski (jaket tebal, kupluk berpompom, syal,
  sarung tangan, bola salju), robot dengan penutup telinga dan syal, alien berkupluk di
  gundukan salju (146°).
- Hewan dan benda lain (`snow-life.js`): banyak penguin (keputusan pengguna): barisan tiga
  penguin (334°), penguin meluncur di kolam beku, induk penguin dengan dua anak (266°), dan
  empat penguin hiasan di tepi kolam; rusa kutub (82°), rubah (166°), kelinci salju (66°),
  burung di pagar (216°), manusia salju, kabin, cemara, kereta luncur, kolam beku.
- Teks: "The little skier is out to play in the snow. Four letters are hiding here: O, P, Q and
  R. Look all around and tap each one."
- Cinematic (12 dtk): dari pegunungan saat salju turun, kamera turun ke lapangan, anak berlari
  dari kaki bukit luncur, robot menyusul dan sedikit tergelincir, anak melambai di sebelah
  kamera, alien menyembul dari gundukan salju; berakhir di titik putar menghadap 0°.
- Musik: waltz musim dingin dalam D mayor (`MUSIC.snow` di `music.js`).

## Scene 5: Letters on the Alien Planet (`planet-scene.js`)

Tema dipilih sendiri atas keleluasaan pengguna ("buat sesuai yg seru, baru, mungkin rumah
alien", 18 Des 2026): si alien mengajak teman-temannya ke planet rumahnya.

- Lokasi (`planet-set.js`): siang di desa alien, kamera di atas landasan bundar bercahaya
  (0, 1.6, 0). Tanah ungu-toska, langit merah muda dengan bulan bercincin (30°) dan bulan
  kecil toska, rumah gelembung bertiang (rumah alien di 108°), tanaman bola cahaya (jenis
  tanaman baru, `addBulbPlant`), tanaman spiral, kristal, geiser gelembung (284°), mesa di
  kejauhan, pulau batu melayang (`planetGround`).
- Huruf (`planet-letters.js`, `PLANET_LETTERS`):
  - S (45°, 9 m): cacing manik-manik yang bergelantungan dari dahan pohon aneh.
  - T (135°, 9 m): landasan tinggi di atas satu tiang dengan skuter gelembung.
  - U (225°, 8 m): magnet tapal kuda merah dengan ujung perak, batu kecil melayang.
  - V (315°, 9 m): dua kristal besar yang tumbuh miring dari satu titik.
  Reaksi: cacing menggeliat dan tertawa; skuter naik berputar dan lampu pinggir landasan
  berkedip; batu-batu melompat ke ujung magnet lalu kembali; kristal menyala bergantian dan
  berdenting. Warna: S kuning, T merah muda, U merah, V toska.
- Tokoh kostum `planet` (`costumes.js`): anak sebagai tamu (jaket toska, kacamata pelindung,
  antena bopper, lencana bintang, ransel gelembung), robot dengan cincin yang mengorbit
  (berputar saat diklik), alien di rumahnya sendiri (berdiri, tidak mengintip) dengan topi
  baling-baling yang berputar.
- Makhluk dan benda lain (`planet-life.js`): hewan peliharaan jeli bermata satu (78°), tiga
  ubur-ubur balon melayang (192°), burung bermata tiga di kristal (262°), rumah gelembung
  alien, geiser, tanaman bola cahaya (350°), piring terbang (0°), bulan bercincin.
- Teks: "The little alien invited its friends to its home planet! Four letters are hiding here:
  S, T, U and V. Look all around and tap each one."
- Cinematic (12 dtk): piring terbang turun dari langit merah muda dengan sinar lembut,
  mendarat, pintunya turun, anak keluar dan berjalan ke sebelah kamera, robot menyusul,
  alien melompat menyambut di depan rumahnya.
- Musik: lagu ceria bergelembung (`MUSIC.planet` di `music.js`).

## Scene 6: Letters in Candy Land (`candy-scene.js`)

Tema dari pengguna ("candy land, sungai coklat, jelly, cake", 18 Des 2026).

- Lokasi (`candy-set.js`): siang cerah di negeri permen, kamera di atas kue biskuit bundar
  (0, 1.6, 0). Tanah krim pastel kotak-kotak, sungai coklat melintang di depan (z -7,
  `RIVER`) dengan marshmallow yang hanyut, jembatan wafer, dermaga biskuit, pohon tongkat
  permen bermahkota gulali, gumdrop, lolipop, permen bungkus, bukit gumdrop dan gunung es
  krim di kejauhan, awan gulali (`candyGround`).
- Huruf (`candy-letters.js`, `CANDY_LETTERS`):
  - Z (35°, 13 m, seberang sungai): perosotan jelly hijau dari papan wafer atas ke papan
    wafer bawah, beruang gummy di atas.
  - W (120°, 10 m): pagar tali licorice merah zig-zag di antara tiang permen dan gumdrop.
  - X (205°, 9 m): dua batang peppermint bersilang diikat pita merah muda.
  - Y (290°, 9.5 m): pohon coklat bercabang dua dengan lolipop spiral di tiap ujung.
  Reaksi: beruang meluncur turun lalu muncul lagi di atas; bola mint melompat dan gumdrop
  memantul bergantian; batang bergoyang dan pita membesar; kedua lolipop berputar.
  Warna: W merah muda tua, X biru, Y oranye, Z hijau.
- Tokoh kostum `candy` (`costumes.js`): anak sebagai tukang kue cilik (topi koki, celemek
  berhati, lolipop di tangan kiri), robot dengan krim kocok dan ceri (ceri melompat saat
  diklik), alien dengan pelampung donat bertabur sprinkle dan topi permen, berdiri dekat kue.
- Benda lain (`candy-life.js`): tiga beruang gummy (80°), cupcake (100°), rumah kue tiga
  tingkat (160°, lilin menyala dan ceri melompat), lolipop raksasa (182°), tiga jelly di
  piring (250°, bergoyang), teman roti jahe (270°, melambai dan berputar), perahu biskuit di
  dermaga, awan gulali yang menurunkan sprinkle.
- Teks: "The friends found a land made of sweets, with a chocolate river! Four letters are
  hiding here: W, X, Y and Z. Look all around and tap each one."
- Cinematic (12 dtk): kamera mengikuti perahu biskuit yang hanyut di sungai coklat membawa
  anak dan robot, perahu merapat di dermaga, anak turun dan berjalan ke sebelah kamera lalu
  melambai, robot menyusul, alien melompat menyapa.
- Musik: lagu manis yang melompat-lompat (`MUSIC.candy` di `music.js`).

## Scene 7: Numbers on the Pirate Sea (`pirate-scene.js`)

Scene angka pertama (pengguna, 19 Des 2026): setelah huruf, ABC Land mencari angka 1-10,
scene 7 angka 1-5 dan scene 8 angka 6-10. Angka ditemukan sama seperti huruf: badge
"3 found!", denting, dan suara "three" (`LETTER_NAMES`, id ketuk `number-3`, `markId`).
Tema dari pengguna: perang bajak laut di tengah laut, kamera di dek kapal besar.

- Lokasi (`pirate-set.js`): kamera di dek tengah kapal bajak laut besar milik tiga sahabat
  (0, 1.6, 0). Haluan di 0°, buritan di 180° (`HULL`), dek y = 0, dek buritan (poop) 1.6 lebih
  tinggi, laut di y = -2.6 dengan ombak bergerak (`waveHeight`). Tiga tiang dengan layar
  putih bergaris biru (`MASTS`), sarang gagak di tiang depan, bendera matahari, temali,
  meriam, tong, peti, gulungan tali, tumpukan bola busa. Dek kapal kita diam (tidak
  bergoyang, supaya anak tidak pusing); kapal lain dan laut bergoyang. Kapal musuh (50°,
  250°) berbendera gurita kartun (bukan tengkorak), kapal kawan (120°, 320°), enam kapal kecil
  jauh, pulau kelapa (330°), camar, lumba-lumba, awan (`pirateGround`).
- Perang ramah anak (`pirate-life.js`): tiap ~3 dtk satu kapal menembak bola busa/bola cat
  yang jatuh ke laut dan meletus jadi cincin warna dan konfeti; tidak pernah mengenai kapal
  atau orang.
- Angka (`pirate-numbers.js`, `PIRATE_NUMBERS`, semua di bawah elevasi 30°):
  - 1 (18°, 6 m): pel dek berdiri di ember, kepala pel terkulai ke kiri.
  - 2 (95°, 3.5 m, di pagar kanan): tenggeran burung beo, beo merah di atasnya.
  - 3 (150°, 4.2 m): tali tambang di tiga pasak papan rak, dua lengkung ke kanan.
  - 4 (210°, 7.6 m, dek buritan): tiang bendera dengan bendera segitiga merah dan palang.
  - 5 (285°, 3.6 m): tempat tidur gantung dari palang kayu, kucing kapal tidur di dalamnya.
  Reaksi: pel mengepel dan gelembung naik; beo mengepak; tali berayun; bendera berkibar dan
  lentera menyala; tempat tidur gantung berayun dan kucing menguap. Warna: 1 merah, 2 jingga,
  3 kuning, 4 hijau, 5 biru.
- Tokoh kostum `pirate`: anak sebagai kapten cilik (topi tiga sudut, kemeja bergaris merah,
  sabuk, teropong; tanpa penutup mata), robot dengan bandana merah, kait, dan bendera kecil,
  alien dengan bandana ungu mengintip dari tong (240°).
- Kru dan benda lain: juru meriam (menembak bola busa ke kapal musuh 1, jatuh di laut),
  dua pelaut berduel pedang busa (330°, tiga kali beradu lalu tertawa), pelaut berayun tali
  di pagar kanan (keluar ke atas laut dan kembali sambil berputar), pengintai di sarang gagak
  (melambai, menunjuk), juru mudi (memutar kemudi), kapal musuh (membalas bola cat ke laut,
  kru melambai), kapal kawan (terompet, bendera), lumba-lumba (melompat), camar (menukik),
  peti harta (koin coklat melompat).
- Teks: "Ahoy, the friends sailed into a big, silly pirate battle at sea! Five numbers are
  hiding here: 1, 2, 3, 4 and 5. Look all around and tap each one."
- Cinematic (12 dtk): mulai tinggi di atas pertempuran, turun melewati kapal-kapal, masuk
  lewat atas pagar kanan (di atas beo) ke dek; anak berayun dengan tali dari pagar kiri dan
  mendarat di sebelah kamera lalu melambai, robot meluncur dari haluan, alien menyembul dari
  tong.
- Musik: lagu pelaut yang riang (`MUSIC.pirate` di `music.js`).

## Scene 8: Numbers on the Giant Cake Table (`bakery-scene.js`)

Lanjutan scene 7: angka 6-10 (pengguna, 19 Des 2026: "meja kue raksasa. karakter utama
setinggi gelas saja. semua objek besar"). Ketiga sahabat menyusut setinggi gelas dan berdiri
di tengah meja kue; semua benda raksasa.

- Skala: tokoh tetap ukuran biasa (anak 1.89 dengan topi koki, robot dan alien < 1.545) supaya
  aturan ukuran tetap berlaku; dunianya yang dibesarkan sekitar 12 kali (`SCALE` di
  `bakery-set.js`): gelas di samping anak setinggi anak (1.85), cangkir 1.1, sendok teh 2.2,
  kue tart dua tingkat 3.6, kubus gula .32.
- Lokasi (`bakery-set.js`): meja bundar (jari-jari 11, `TABLE`) bertaplak kotak-kotak merah
  putih, permukaan y = 0, kamera di tengah (0, 1.6, 0). Di luar tepi meja dapur raksasa dengan
  lantai jauh di bawah (`FLOOR` -9): rak toples dan perkakas gantung (0°), jendela dengan sinar
  pagi dan pot bunga (120°), oven menyala (180°), kulkas (250°), jam kukuk (300°). Berkas sinar
  matahari dari jendela dengan debu tepung melayang. `bakeryGround`, `TABLE_PROPS`.
- Angka (`bakery-numbers.js`, `BAKERY_NUMBERS`, semua di bawah elevasi 30°):
  - 6 (20°, 6 m): roti gulung kayu manis berdiri, ujung adonannya melengkung ke atas kanan.
  - 7 (90°, 5 m): stik wafer mendatar di atas menara kubus gula, stik kedua bersandar miring.
  - 8 (150°, 6 m): pretzel raksasa bergaram bersandar ke teko.
  - 9 (215°, 5.5 m): sendok teh tegak, kepala bulat di atas, gagang melengkung ke kiri bawah.
  - 10 (278°, 6 m): lilin ulang tahun bergaris (1) dan donat merah muda berdiri (0) di satu piring.
  Reaksi: roti berputar dan krimnya meletup; wafer berdenting dan kubus gula melompat; pretzel
  bergoyang dan garam berjatuhan; sendok berayun dan madu menetes; api lilin membesar dan donat
  menggelinding sedikit. Warna: 6 ungu, 7 merah muda, 8 jingga, 9 toska, 10 emas.
- Tokoh kostum `bakery`: anak koki cilik (topi koki tinggi, syal merah, celemek berbintik,
  pengocok telur), robot dengan celemek bergaris, sarung tangan oven, dan topi kertas cupcake,
  alien mengintip dari toples kue kering (250°, tutupnya terangkat saat alien muncul).
- Kehidupan dan benda lain (`bakery-life.js`): barisan semut membawa gula dan remah dari balik
  cupcake ke tepi meja (ketuk: berhenti, semut depan melambai, satu menjatuhkan gulanya), uap teko
  dan cokelat panas, asap harum dari oven. Ketuk: gelas (berdenting), kue tart (ceri melompat,
  lilin menyala), teko (bersiul, tutup melompat), cokelat panas (uap berbentuk hati), kantong
  tepung (kepulan tepung), tikus di balik kantong tepung (mengintip dan mengendus), botol sprinkle
  (hujan sprinkle), tiga cupcake, jelly, oven (lampu, "ding", asap), jam kukuk (burung keluar).
- Teks: "Whoa, the friends shrank as small as a glass, on a giant baker's table!
  Five numbers are hiding here: 6, 7, 8, 9 and 10. Look all around and tap each one."
- Cinematic (12 dtk): mulai tinggi di dapur (meja terlihat biasa dari atas), turun ke permukaan
  meja sampai semuanya raksasa; anak meluncur di sendok besar yang bersandar ke mangkuk adonan,
  berjalan ke samping gelas lalu melambai, robot menggelinding keluar dari cangkir terguling,
  alien membuka tutup toples. Berhenti menghadap 0°.
- Musik: waltz dapur yang ringan (`MUSIC.bakery` di `music.js`).
