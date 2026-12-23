# Rapunzel — scene

Rencana disetujui pengguna 2026-12-19 (PLAN.md): delapan scene pendek ditambah halaman bacaan (sejak 2026-12-23 sepuluh: scene 7 "Far, Far Away" dan scene 10 "Home at Last" ditambahkan), satu momen utama per scene, latar berbeda-beda, opening ±10–11 detik. Scene ditambahkan satu per satu.

## Tokoh (characters.js)
- `createPerson(THREE, scene, kit, id, x, z, yaw, sound)` untuk Rapunzel, Dame Gothel, Pangeran, Ayah, dan Ibu. Semua memakai Universal Humanoid dengan wajah `createNpcFace` (berkedip, bicara, senyum, sedih, kaget, marah).
- Pakaian di sendi rig: rok panjang untuk tokoh perempuan, celemek Rapunzel, tudung dan jubah ungu Dame Gothel, topi berbulu dan jubah pendek Pangeran, rompi Ayah, celemek dan kerudung Ibu.
- Kanal pose: walk, bow, point, cross (tangan bersedekap, tegas), wag (jari teracung), crouch, reach, climb, cheek, think, open, look, lookUp, wave, hold. `grip` adalah grup di tangan kanan untuk benda yang dibawa.

## Scene 1 — The Witch's Garden (`garden`, garden-scene.js, garden.js)
- Latar: pondok jerami Ayah dan Ibu di samping kebun bertembok batu milik penyihir, saat senja. Langit kubah gradasi (`sky.js`, `addSkyDome`): ungu di atas, jingga di cakrawala, matahari rendah di barat. Di dalam kebun ada bedeng rapunzel berdaun besar, kubis, wortel, rambatan buncis, pagar tanaman bergumpal dengan bunga putih kecil, lengkung mawar (di belakang, jalur kerikil), orang-orangan sawah, gerbang kayu, bunga di kaki tembok, batu pijakan, kaleng siram, keranjang daun, dan cangkul. Rumah batu Dame Gothel di balik tembok belakang dengan jendela menyala dan pot tanaman. Asap mengepul dari dua cerobong, burung terbang pulang, kunang-kunang muncul dekat pagar tanaman saat penyihir datang. Di sisi jalan ada sumur, tumpukan jerami, gerobak, pagar kayu, pohon ek dan birch, serta rumah-rumah jauh.
- Kamera: satu titik tetap **di dalam kebun** (dekat gerbang) dan berputar di tempat (`rotateInPlace`); pose akhir adalah two-shot Ayah dan Dame Gothel (keduanya sedikit diputar ke kamera, wajah tiga perempat) dengan Ibu dan bayi di balik tembok kiri di antara mereka.
- Opening (`GARDEN_STEPS`, 12 dtk): Ibu menunjuk kebun, wajah keduanya ke kamera (0,3–2,4) → Ayah berjalan ke tembok, kamera menunggu di depannya (0,9–2,4) → memanjat tembok, kamera naik melewati tembok dan melihat wajahnya dari dalam kebun (2,4–3,8) → berjongkok memetik, close-up daun dan wajahnya yang senang (4,3–5,7) → menoleh kaget (5,5–6,6) → Dame Gothel keluar dari balik pagar tanaman dengan lentera menyala (5,6–7,1) → bersedekap dan mengacungkan jari, wajahnya dari dekat; lentera diletakkan di tanah (7–9,4) → Ayah menoleh dan membungkuk minta maaf (8,3–9,7) → Dame Gothel menunjuk ke balik tembok: Ibu kini menggendong bayi perempuan mereka (9,5–10,9), kamera mendekat ke Ibu lalu mundur di antara Ayah dan penyihir ke titiknya.
- Lentera: satu di tangan (`Witch’s lantern`) dan satu di tanah (`Lantern on the ground`); `Lantern light` (PointLight) dan halo mengikuti yang terlihat.
- Ketuk cerita: Dame Gothel (setiap ketuk kedua) bersedekap dan mengacungkan jari lagi dengan close-up `STERN_REPLAY` (kamera di sisi gerbang, tidak melewati tembok).
- Klik lain: Ayah, Ibu, bedeng rapunzel (daun bergoyang dan membesar), orang-orangan sawah (lengan berayun, gagak terbang dari topinya), kucing di tembok (meregang), sumur (ember turun), gerbang kebun (berderit terbuka).

## Scene 2 — The Tall Tower (`tower`, tower-scene.js, tower.js)
- Latar: lapangan hutan pinus di pagi berkabut tipis dengan langit biru muda ke krem, matahari rendah di timur, dan berkas sinar (`Sunbeam`) menembus kabut. Menara batu bundar tanpa pintu dan tangga (lebih banyak balok batu, lumut dan batu di kaki, tanaman rambat di dua sisi, burung di atap), satu jendela di puncak menghadap +z dengan kamar hangat terlihat di dalam (`Tower room glow`, tirai, rak buku). Di sekelilingnya ada batu berlumut, pakis, kelompok bunga liar, semak beri, batang kayu tumbang dengan jamur, pohon mati dengan sarang anak burung, tunggul dengan tupai, lingkaran jamur, pinus muda (`YOUNG_PINES`, radius 17–20) dan pinus besar di luar orbit kamera.
- `createTowerClearing` dan `createBraid` dipakai lagi di scene 4 dan 8 (detail lapangan ikut; cahaya tetap per scene). Kepang: rantai mata kepang tiga untai berwarna emas terang (sedikit emissive) dipasang di root Rapunzel: `setLength(meter)` menurunkannya dengan ujung berpita (`Braid tip`) yang memimpin dan sedikit berayun selama jatuh, `sway()` mengayunkannya.
- Kamera: orbit biasa mengelilingi menara, dengan keyframe ringan di opening. Pose akhir lebih dekat (radius ±7,6) dan rendah menengadah, sehingga Dame Gothel yang memanjat dan Rapunzel di jendela sama-sama di bingkai.
- Opening (`TOWER_STEPS`, 12 dtk): close-up Rapunzel bernyanyi di jendela sambil memegang gulungan rambut, not musik melayang (0–3,2) → kamera turun ke Dame Gothel yang berjalan masuk lapangan membawa keranjang, wajahnya ke kamera (1,2–4,4) → wajahnya saat memanggil ke atas, dilihat dari dekat kaki menara (4,2–5,6) → kepang emas jatuh, kamera mengikuti ujungnya turun lalu melihat seluruh menara (5,6–8,4) → Dame Gothel meletakkan keranjang dan berjalan ke kepang (8–9,3) → memegang dan memanjat sampai `CLIMBED` (1,6 m), wajahnya dari samping (9,4–11,6).
- Ketuk cerita: Rapunzel bernyanyi lagi, not musik melayang, kepang berayun, dan ia melambai (`SING_REPLAY`).
- Klik lain: Dame Gothel, sarang (anak burung mencicit), tupai (berdiri dengan biji ek), lingkaran jamur (memantul), menara (bendera berkibar, lonceng).

## Scene 3 — A Song in the Woods (`song`, song-scene.js, woods.js, horse.js)
- Latar: jalan hutan yang menyeberangi sungai jernih lewat jembatan batu melengkung, siang cerah. Langit gradasi (`addSkyDome`) dengan matahari tinggi dan berkas sinar tipis di antara pohon. Sungai berkelok (`streamZ(x)`: lurus di bawah jembatan, berbelok menjauh), dibangun dari potongan air pendek di atas dasar gelap, dengan teratai, batu pijakan, buih di kaki lengkung, kerikil dan alang-alang. Pohon ek dan birch (dari garden.js) plus lingkar luar yang rapat (`WOODS.backTrees`, ada celah di timur), pakis, batu berlumut, jamur, batang tumbang. Menara jauh pucat berkabut di timur (`WOODS.farTower`) dengan burung berputar di atapnya.
- `createHorse` (horse.js): kuda putih berbercak cokelat dengan surai gelap, kain pelana merah yang menjuntai di kedua sisi dengan tepi emas tipis, pelana kulit (pommel, cantle), sanggurdi, tali kekang dan kendali. Pangeran duduk di grup `saddle` dengan kanal pose `ride`; `ear` = tangan kiri di samping telinga. Jubah pangeran berupa setengah silinder melengkung (characters.js).
- Kamera: satu titik tetap dan berputar di tempat; pose akhir di belakang-samping pangeran dengan menara jauh di bingkai.
- Opening (`SONG_STEPS`, 12 dtk): pangeran menunggang kuda keluar dari pepohonan ke arah kamera, lalu melewati jembatan dengan kuda terlihat utuh dari samping (0–4,6) → berhenti, tangan di telinga, menoleh ke arah lagu, not cerah (gaya scene 2) melayang dari arah menara melewati wajahnya, close-up (5–8,6) → dari balik bahunya terlihat menara asal lagu (±8,7) → tersenyum (7,8–9,6) → membelokkan kuda ke arah lagu (9–11). Not tetap melayang pelan setelahnya.
- Ketuk cerita: pangeran mendengarkan lagi dengan close-up (`LISTEN_REPLAY`).
- Klik lain: kuda (meringkik), kelinci (melompat), keluarga bebek (berputar), sungai (ikan melompat), bunga liar (kupu-kupu terbang melebar).

## Scene 4 — The Prince Climbs (`climb`, climb-scene.js)
- Latar: menara dan lapangan yang sama (`createTowerClearing` dengan warna senja, `roomGlow` jendela hangat), langit senja (`addSkyDome` ungu ke merah muda-jingga), bintang (`THREE.Points`), bulan terbit di belakang menara (barat laut) dengan halo, cahaya bulan biru (DirectionalLight), kunang-kunang, semak berbunga rimbun, cabang mati dengan burung hantu, kuda pangeran merumput diikat ke tiang di sisi barat, sungai kecil dari scene 3 melingkar di barat dan belakang menara (`CLIMB_LAYOUT.stream`), semak lebat di tepi timur tempat Dame Gothel menghilang. Kepang memakai `glow: 1.9` agar tetap emas di senja.
- Kamera: orbit biasa mengelilingi menara, dengan keyframe ringan di opening. Pose akhir dari tenggara: pangeran di kepang, Rapunzel di jendela, bulan di samping menara.
- Opening (`CLIMB_STEPS`, 12 dtk): dari balik bahu pangeran yang bersembunyi, Dame Gothel berjalan pergi membawa keranjang dan menghilang di semak (0–5) sementara Rapunzel menarik kepangnya ke atas (1–3,4) → wajah pangeran mengintip di atas semak, lalu tersenyum (0–4,2) → keluar dan memanggil ke atas (4–6,4) → kamera naik ke jendela: close-up Rapunzel melongok, bingung (6,2–7,8) → kepang jatuh, kamera mengikuti ujungnya (7,4–9,1) → pangeran berjalan ke kepang dan memanjat sampai `PRINCE_CLIMBED`, wajahnya dari samping, kamera ikut naik (9,4–11,7).
- Ketuk cerita: pangeran memanjat sedikit lebih tinggi lalu kembali, dengan kamera di sampingnya (`CLIMB_REPLAY`).
- Klik lain: Rapunzel di jendela, kuda, semak berbunga (bunga mekar), burung hantu (menoleh), bulan (halo membesar), kunang-kunang (berkumpul dan naik).

## Scene 5 — A Friend in the Tower (`friend`, friend-scene.js, room.js)
- Latar: kamar bundar di puncak menara pada malam hari. Kamar dibuat lebih besar daripada menara dari luar supaya kamera bisa berdiri di dalam dan berputar di tempat tanpa terhalang dinding. Isinya (`createTowerRoom`): dinding batu dengan satu jendela menghadap -z, tirai, bantal di ambang jendela, lantai papan, karpet bundar, langit-langit kerucut berbalok, tempat tidur berselimut tambal, kursi pintal dan keranjang benang, rak buku, meja lilin (dekat dinding barat, `ROOM.table`), peti, cermin oval berbingkai kayu, permadani pohon dan burung, bunga kering, dua pot gantung, dua lilin dinding, lilin di ambang jendela (`Sill candle`), dan pasak tangga sutra **di samping kanan jendela setinggi tangan** (`ROOM.peg`, 9 anak tangga). Pemandangan luar jendela lebar (12 m) supaya tetap terisi dilihat dari samping kamar; malam: bulan bergerak (`Moon`) dan bintang.
- Cahaya malam: hemisfer ungu redup, cahaya bulan biru dari jendela, dua PointLight hangat (meja lilin dan lilin ambang yang diletakkan di sisi kamar agar wajah Rapunzel terang saat menganyam). Nyala lilin memakai lingkar cahaya transparan.
- `addLongBraid` (characters.js): kepang Rapunzel di dalam ruangan, dari tengkuk sampai lantai dan melingkar di belakangnya. Bahan emas bercahaya sendiri (`braidMaterials`). Grup `Long braid` bisa digunting di scene 6.
- Opening (`FRIEND_STEPS`, 12 dtk): pangeran memanjat masuk lewat jendela, bulan di belakangnya (0–2,4) → Rapunzel menoleh dari kursi pintal, kaget, mundur, tangan di pipi; kamera dari arah pangeran (1,9–4,2) → perlahan tersenyum (4–6) → pangeran menyerahkan gulungan sutra, dua tokoh dari samping (5,2–7,9) → Rapunzel ke tangga di samping jendela dan menganyam, kamera dari sisi tangga (wajah, tangan, anak tangga) (8,6–11,4) sementara malam-malam berlalu (`EVENINGS`: bulan bergeser, lilin ambang memendek, anak tangga 2 → 7) → Rapunzel berbalik ke kamar dan tersenyum. Pose akhir dekat tempat tidur: keduanya, tangga, dan bulan dalam satu bingkai.
- Ketuk cerita: Rapunzel menghadap tangga lagi dan menganyam satu anak tangga dengan close-up (`WEAVE_REPLAY`).
- Klik lain: pangeran, gulungan sutra (berputar), lilin (nyala membesar), kursi pintal (roda berputar), rak buku (sebuah buku menyembul), burung pipit (`addSparrow`, bersayap dan berekor) di ambang jendela (melompat).

## Scene 6 — The Witch Finds Out (`snip`, snip-scene.js)
- Latar: kamar menara yang sama (`createTowerRoom({ day: true })`) di siang terang: dinding krem hangat, langit biru dan awan di jendela, lilin padam, petak sinar matahari terang di lantai, berkas sinar transparan dari jendela dan butir debu berkilau (`Dust motes`). Tangga sutra delapan anak tangga.
- Opening (`SNIP_STEPS`, 13 dtk): Dame Gothel memanjat masuk (0–2,4) dan berjalan masuk (2,4–3,6) → Rapunzel keceplosan bahwa pangeran lebih cepat naik, wajahnya dekat (3,5–5,2) → menutup mulut (5–6,2) → Dame Gothel mengerutkan dahi dan menunjuk tangga di samping jendela; keduanya dalam satu bingkai dari samping (5,4–7,3) → Rapunzel berpaling, Dame Gothel melangkah ke belakangnya dengan gunting perak besar (7,2–8,4) → "snip!" dilihat dari samping dengan kilau kecil di tengkuk; kepang jatuh lembut ke lantai di belakangnya (8,6–9,7) → Dame Gothel mundur ke sisi tempat tidur, Rapunzel berbalik menatap kepangnya dengan sedih (9,4–11) → Dame Gothel menunjuk ke jendela: Rapunzel harus pergi; Rapunzel membawa buntelan kecil dan melangkah ke arah jendela dengan kepala tertunduk (11–12,6). Pose akhir dari sisi jendela: keduanya dan kepang di lantai.
- Ketuk cerita: Dame Gothel mengatupkan gunting lagi dengan close-up (`SCISSORS_REPLAY`).
- Klik lain: Rapunzel, kepang di lantai (berkilau), tangga sutra (berayun), burung pipit, kursi pintal, rak buku.

## Scene 7 — Far, Far Away (`away`, away-scene.js)
- Latar: lembah yang sama dengan scene 9, tetapi masih sunyi (`createValley(..., { quiet: true })`: tanpa domba, ternak, dan perabot kebun), dari sore pucat sampai senja. Pondok belum ada; bagian-bagiannya (`cottageParts`: walls, roof, trim) muncul saat dibangun. Sumur tua di samping pondok ada di kedua scene.
- Kamera: satu titik tetap dan berputar di tempat, menghadap pondok (arah lain dari scene 9).
- Opening (`AWAY_STEPS`, 13,6 dtk): Rapunzel berjalan sedih membawa buntelan, rambut pendeknya tertiup angin (0,2–3) → berhenti, melihat sekeliling, lalu tersenyum tegar, wajahnya dekat (2,9–4,2) → membangun pondok dengan palu kayu: dinding naik, atap turun, lalu pintu, jendela, dan kebun (5,5–8,3) → burung pipit hinggap di tangannya, kelinci melompat mendekat (9–10,7) → malam turun dan ia bernyanyi: bunga di dekatnya mekar, jendela menyala, not lagu melayang ke balik bukit (9,4–13,3).
- Ketuk cerita: Rapunzel bernyanyi lagi dengan close-up (`EVENING_SONG_REPLAY`); ketukan berikutnya ia melambai dan rambut pendeknya (`addShortHair`, characters.js) tertiup angin.
- Klik lain: burung pipit (terbang memutar lalu kembali ke tangan), kelinci, sumur (ember turun), bunga (mekar), pondok (pintu terbuka).

## Scene 8 — The Prince Falls (`fall`, fall-scene.js)
- Latar: menara dan lapangan yang sama pada malam berangin (`createTowerClearing` warna malam): daun beterbangan, awan melintas di depan bulan, tanpa petir. Semak berduri berbunga mawar merah muda di bawah jendela, burung hantu di cabang mati, kuda pangeran menunggu. Kamera melihat dari timur.
- Kepang yang sudah digunting diikat Dame Gothel pada kait di jendela (`createBraid` dipasang di `Window hook`). Topi pangeran dibuat terpisah (`addPrinceHat`, `createPerson(..., { hat: false })`) supaya bisa terbang.
- Kamera: orbit biasa mengelilingi menara, dengan keyframe ringan di opening.
- Opening (`FALL_STEPS`, 12,2 dtk): pangeran memanggil (0,3–1,9) → kepang turun (1,6–3,4) → ia berjalan ke kepang dan memanjat tinggi sampai `TOP_CLIMB` (3–6,6) → Dame Gothel maju ke jendela dan menunjuk ke bawah, "Rapunzel is gone!", wajahnya tegas tetapi tidak menyeramkan (6,3–8,6) → pangeran melepas pegangan dan turun pelan ke dekat semak, topinya terbang ke rumput (8,4–9,6) → ia berdiri dengan mata terpejam dan meraba jalan (10–12). Tidak ada luka yang ditampilkan.
- Ketuk cerita: pangeran meraba jalan dengan mata terpejam, dengan close-up (`FEEL_REPLAY`).
- Klik lain: Dame Gothel di jendela, kuda, semak berduri (mawar mekar), topi pangeran (melompat dan berputar), burung hantu.

- Pembaruan (review v2): langit malam `addSkyDome` dengan bintang, bulan ber-halo di `FALL_LAYOUT.moon` dengan awan yang melintas, cahaya bulan, 30 daun beterbangan, mawar dan duri semak lebih besar. Opening 13 dtk (`FALL_STEPS`): pangeran memanggil dilihat dari samping kirinya (wajah) → kepang turun dengan bulan di bingkai → memanjat dari samping → Dame Gothel menunjuk → ia meluncur turun di kepang sampai `LET_GO` (8,4–9,3) → melepas dan jatuh pelan ke belakang, terduduk di semak (9,3–10,7), topi terbang ke rumput → keluar dari semak dengan mata terpejam, memegang ranting (`Walking branch`), lalu berjalan pelan menjauh ke `prince.wander` (11,6–12,8). Pose akhir: pangeran, menara dengan kepang, dan bulan.

## Scene 9 — Found by a Song (`found`, found-scene.js)
- Latar (`valley.js`, `createValley`): padang rumput di lembah jauh saat matahari terbit keemasan, tanpa menara. Ada pondok kecil Rapunzel (dinding batu, atap rumput berbunga, pintu bundar, asap cerobong), danau dengan tiga bebek, tiga domba, bunga liar, jalan setapak, bukit dan gunung jauh, serta matahari pagi. Kamera berdiri di satu titik dan berputar di tempat (`rotateInPlace`).
- Rapunzel tidak memakai `addLongBraid` karena rambutnya sudah pendek. Pangeran memegang tongkat (`Walking stick` di `grip`), yang diarahkan lurus ke bawah setiap frame.
- Opening (`FOUND_STEPS`, 11,6 dtk): pangeran berjalan pelan dengan tongkat, mata terpejam (0,2–3,6) → berhenti dan mendengar lagu (3,7–5) → Rapunzel berlari dari pintu pondok (4,6–6,4) → memeluknya (6,4 dst.) → air mata bahagia jatuh ke matanya dan berkilau (7,4–9) → pada 9 dtk matanya terbuka, ada kilau emas, dan keduanya tersenyum → kuda datang (9,2–11,2).
- Ketuk cerita (Rapunzel): air matanya berkilau lagi, dengan close-up keduanya (`TEARS_REPLAY`).
- Klik lain: pangeran, kuda, pondok (pintu terbuka), domba (mengangkat kepala, "baa"), bebek (berenang berputar), bunga liar (mekar).
- Pembaruan (review v2): langit matahari terbit `addSkyDome` (biru muda ke emas) dengan matahari di `VALLEY.sun` (timur, terlihat dari kamera), kebun berpagar dan jendela menyala di pondok, burung terbang. Opening 13 dtk (`FOUND_STEPS`): pangeran berjalan ke arah kamera dengan mata terpejam → mendengar lagu → Rapunzel berlari dan memeluknya (wajahnya di atas bahu pangeran) → dua tetes air mata (`Happy tear`) jatuh dari matanya ke mata pangeran → ia membuka mata, tongkat jatuh (`Dropped stick`) → kuda datang → keduanya naik ke pelana (pangeran di depan, Rapunzel di belakang, duduk menurut tinggi pinggul seperti scene 3) → berkuda pulang ke `horse.home` (`RIDE_YAW`). `reset` mengembalikan keduanya ke rumput.

## Busier sets for scenes 1-3 (2026-12-19)

`critters.js` holds still props and animals (hens, sheep, deer, rabbits, ducks,
hedgehog, frog, snail, songbird, butterfly, flower clumps, ferns, bushes, rocks).
Each set lists its taller props in `GARDEN_PROPS`, `TOWER_PROPS` and `WOODS_PROPS`
([x, z, radius, height]); the set's ground function keeps the camera above them.
The clearing's props (shared by scenes 2, 4 and 8) stay off the stage in front of
the tower and off scene 4's stream, and the tall ones sit where no opening flies low
(the openings dip low to the south of the tower).

## Busier sets for scenes 4-6 (2026-12-19)

- Scene 4 (`climb-scene.js`): dusk life by the stream and forest edge on top of the
  shared clearing props: lily pads with water lilies and frogs, cattails at the bends,
  a heron, resting ducks, a fox, hay and a bucket by the horse, a lantern lit on its
  post, pale night flowers, glowing toadstools, meadow fireflies (they bob together) and
  bats wheeling in front of the moon. Taller ones are in `CLIMB_PROPS`; `climbGround`
  adds them to `towerGround`.
- Scenes 5 and 6 (`room.js`, `addRoomDecor`): Rapunzel's wall paintings (vines, a sun,
  a moon with stars, a flower frieze), bunting and a hanging lantern (lit at night), a
  wall shelf of jars, a lute and quilts on the chest, a book and a teacup on the table,
  candles on the bookshelf (lit at night), her easel (`ROOM.easel`, in `roomGround`)
  with paint pots, floor cushions, a stack of books and slippers. All against the wall,
  on furniture or above head height, since the cameras keep to the middle of the room.
- Scene 5 only: moonlight on the floor, fireflies outside, a moth circling the sill
  candle. Scene 6 only: a jug of flowers, Dame Gothel's food basket by the window, two
  butterflies.

## Busier sets for scenes 8-9 (2026-12-19)

- Scene 8 (`fall-scene.js`): windy-night life on top of the shared clearing props: grass
  tufts bending in the wind, the prince's lantern swinging on a pole by his horse, his
  bedroll and saddlebag, a signpost at the forest path, piles of blown leaves, rose
  petals swirling off the thorn bush, puddles with the moon in them, glow-worms at the
  tower's foot, a badger, moths round the lit window and a shooting star every 7 s.
  Taller ones are in `FALL_PROPS`; `fallGround` adds them.
- Scene 9 (`valley.js`, `addValleyLife`): hens and chicks, a washing line with flapping
  clothes, beehives with bees, a vegetable patch and scarecrow, a cat asleep on the
  bench, a well beside the cottage (also in scene 7), a fence and gate behind the camera, a haystack, a hay cart, a goat,
  a doe and fawn, rabbits, a rowboat at a pier with lily pads, flower clumps, butterflies,
  low morning mist and a windmill on a far hill. Taller ones are in `VALLEY_PROPS` (in
  `valleyGround`); all stand round the edge, never between the camera (near
  (-1.5, 4.2)) and the middle where the characters walk, run and ride.

## Scene 10 — Home at Last (`home`, home-scene.js, lanterns.js)
- Latar: pondok dan kebun scene 1 (`createCottageGarden`) bertahun-tahun kemudian, dari matahari terbenam sampai malam berbintang. Gerbang kebun kini terbuka. Tiga tiang dan empat tali lentera di halaman, lentera di atas tembok kebun, dan meja kue.
- Lentera (`lanterns.js`): satu InstancedMesh untuk kertas, tutup, dan cahaya. Lentera **tetap di talinya** (saat diketuk hanya terangkat sedikit), bukan lentera terbang ke langit, karena itu milik film (PLAN.md, desain asli).
- Kamera: satu titik tetap di halaman, menghadap ke barat (arah lain dari scene 1).
- Opening (`HOME_STEPS`, 13,5 dtk): Rapunzel dan pangeran berkuda di jalan, Rapunzel melambai (0,1–2,9) → Ibu dan Ayah kaget lalu berlari (1,3–5) → Rapunzel turun dan berlari; ketiganya berpelukan, dari dekat (5,1–7,6) → pangeran turun, membungkuk, dan disambut (5–9,1) → malam turun, lentera menyala satu per satu (8,7–11,2) → Rapunzel dan pangeran menari berputar (10,4–13,2). Posisi akhir: `HOME_REST`.
- Ketuk cerita: pangeran menari sekali putaran dengan Rapunzel (`DANCE_REPLAY`).
- Klik lain: Rapunzel (bernyanyi), Ibu, Ayah, kuda, lentera (terangkat, lebih terang, berkilau), sumur.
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
