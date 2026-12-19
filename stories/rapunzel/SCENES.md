# Rapunzel — scene

Rencana disetujui pengguna 2026-12-19 (PLAN.md): delapan scene pendek ditambah halaman bacaan, satu momen utama per scene, latar berbeda-beda, opening ±10–11 detik. Scene ditambahkan satu per satu.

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
- `createTowerClearing` dan `createBraid` dipakai lagi di scene 4 dan 7 (detail lapangan ikut; cahaya tetap per scene). Kepang: rantai mata kepang tiga untai berwarna emas terang (sedikit emissive) dipasang di root Rapunzel: `setLength(meter)` menurunkannya dengan ujung berpita (`Braid tip`) yang memimpin dan sedikit berayun selama jatuh, `sway()` mengayunkannya.
- Kamera: orbit biasa mengelilingi menara, dengan keyframe ringan di opening. Pose akhir lebih dekat (radius ±7,6) dan rendah menengadah, sehingga Dame Gothel yang memanjat dan Rapunzel di jendela sama-sama di bingkai.
- Opening (`TOWER_STEPS`, 12 dtk): close-up Rapunzel bernyanyi di jendela sambil memegang gulungan rambut, not musik melayang (0–3,2) → kamera turun ke Dame Gothel yang berjalan masuk lapangan membawa keranjang, wajahnya ke kamera (1,2–4,4) → wajahnya saat memanggil ke atas, dilihat dari dekat kaki menara (4,2–5,6) → kepang emas jatuh, kamera mengikuti ujungnya turun lalu melihat seluruh menara (5,6–8,4) → Dame Gothel meletakkan keranjang dan berjalan ke kepang (8–9,3) → memegang dan memanjat sampai `CLIMBED` (1,6 m), wajahnya dari samping (9,4–11,6).
- Ketuk cerita: Rapunzel bernyanyi lagi, not musik melayang, kepang berayun, dan ia melambai (`SING_REPLAY`).
- Klik lain: Dame Gothel, sarang (anak burung mencicit), tupai (berdiri dengan biji ek), lingkaran jamur (memantul), menara (bendera berkibar, lonceng).

## Scene 3 — A Song in the Woods (`song`, song-scene.js, woods.js, horse.js)
- Latar: jalan hutan yang menyeberangi sungai jernih lewat jembatan batu melengkung, siang cerah dengan bercak cahaya di tanah. Pohon ek dan birch (dari garden.js), kerikil dan alang-alang di tepi sungai, semak pakis. Puncak menara terlihat samar jauh di timur laut.
- `createHorse` (horse.js): kuda putih berbercak cokelat dengan surai gelap dan kain pelana merah; kaki bergerak dari jam fase, `graze` menunduk merumput, ketuk = kepala mendongak dan ekor dikibas. Pangeran duduk di grup `saddle` dengan kanal pose `ride`; `ear` = tangan di dekat telinga.
- Kamera: satu titik tetap dan berputar di tempat.
- Opening (`SONG_STEPS`, 11 dtk): pangeran menunggang kuda keluar dari pepohonan dan melewati jembatan (0–4,3) → berhenti, menoleh ke arah menara, tangan di telinga, not lagu melayang dari kejauhan, wajahnya dari dekat (4,9–8,2) → tersenyum (7,4–9,4) → membelokkan kuda ke arah lagu, menara terlihat di belakangnya (8,6–10,6). Setelah itu kuda merumput.
- Ketuk cerita: pangeran mendengarkan lagi dengan close-up (`LISTEN_REPLAY`).
- Klik lain: kuda (meringkik), kelinci (melompat), keluarga bebek (berputar), sungai (ikan melompat), bunga liar (kupu-kupu terbang melebar).

## Scene 4 — The Prince Climbs (`climb`, climb-scene.js)
- Latar: menara dan lapangan yang sama (`createTowerClearing` dengan warna senja), senja ungu dengan bulan terbit di barat, kunang-kunang, semak berbunga tempat pangeran bersembunyi, cabang mati dengan burung hantu, dan kuda pangeran merumput di dekat tiang tambatan. Kamera melihat dari barat (scene 2 dari selatan).
- Kamera: orbit biasa mengelilingi menara, dengan keyframe ringan di opening.
- Opening (`CLIMB_STEPS`, 11,2 dtk): Dame Gothel berjalan pergi ke arah pepohonan dan menghilang (0–4,3) sementara Rapunzel menarik kepangnya ke atas (0,8–3) → pangeran mengintip dari balik semak, wajahnya (0,4–3,6) → keluar dan memanggil ke atas (3,4–5,7) → kepang jatuh lagi (5,5–7,4) → pangeran berjalan ke kepang dan memanjat sampai `PRINCE_CLIMBED`, kamera ikut naik (7,7–10,8).
- Ketuk cerita: pangeran memanjat sedikit lebih tinggi lalu kembali, dengan kamera di sampingnya (`CLIMB_REPLAY`).
- Klik lain: Rapunzel di jendela, kuda, semak berbunga (bunga mekar), burung hantu (menoleh), bulan (halo membesar), kunang-kunang (berkumpul dan naik).

## Scene 5 — A Friend in the Tower (`friend`, friend-scene.js, room.js)
- Latar: kamar bundar di puncak menara pada malam hari, diterangi lilin (satu PointLight hangat). Kamar dibuat lebih besar daripada menara dari luar supaya kamera bisa berdiri di dalam dan berputar di tempat tanpa terhalang dinding (tanpa potongan rumah boneka). Isinya: dinding batu dengan satu jendela menghadap -z (bulan dan bintang di luar), tirai, lantai papan, karpet bundar, langit-langit kerucut berbalok, tempat tidur berselimut tambal, kursi pintal, rak buku, meja lilin, peti, cermin, pot bunga, dan pasak tempat tangga sutra digantung (`rungs`).
- `addLongBraid` (characters.js): kepang Rapunzel di dalam ruangan, dari tengkuk sampai lantai dan melingkar di belakangnya. Grup `Long braid` bisa digunting di scene 6.
- Kamera: satu titik tetap di tengah kamar dan berputar di tempat.
- Opening (`FRIEND_STEPS`, 11,2 dtk): pangeran memanjat masuk lewat jendela (0–2,6) → Rapunzel menoleh dari kursi pintal, terkejut, dan mundur, wajahnya dari dekat (2,4–4,6) → perlahan tersenyum (4,4–6,6) → pangeran mendekat dan menyerahkan gulungan benang sutra (5,6–8,4) → Rapunzel ke pasak dan mulai menganyam; anak tangga bertambah dari 2 menjadi 5 (8,6–10,8).
- Ketuk cerita: Rapunzel menganyam satu anak tangga lagi dengan close-up (`WEAVE_REPLAY`).
- Klik lain: pangeran, gulungan sutra (berputar), lilin (nyala membesar), kursi pintal (roda berputar), rak buku (sebuah buku menyembul), burung pipit di ambang jendela (melompat).

## Scene 6 — The Witch Finds Out (`snip`, snip-scene.js)
- Latar: kamar menara yang sama (`createTowerRoom({ day: true })`) di siang terang: dinding lebih cerah, langit biru dan awan di jendela, berkas sinar matahari di lantai, tangga sutra sudah enam anak tangga. Kamera berdiri dekat jendela (scene 5 di seberang kamar) dan berputar di tempat.
- Opening (`SNIP_STEPS`, 11,4 dtk): Dame Gothel memanjat masuk lewat jendela (0–2,4) dan berjalan ke tengah (2,4–3,8) → Rapunzel tidak sengaja berkata pangeran lebih cepat naik, wajahnya (3,7–5,5) → menutup mulut (5,2–6,4) → Dame Gothel mengerutkan dahi dan menunjuk tangga sutra, wajahnya (5,6–7,4) → Rapunzel berpaling ke jendela, Dame Gothel melangkah ke belakangnya dengan gunting besar (6,9–8,1) → "snip!", kepang panjang jatuh lembut ke lantai seperti pita (8,3–9,3) → Rapunzel menunduk sedih, Dame Gothel bersedekap (9,1–11,2). Tidak ada rambut berantakan; rambut Rapunzel tinggal sebahu.
- Ketuk cerita: Dame Gothel mengatupkan gunting lagi dengan close-up (`SCISSORS_REPLAY`).
- Klik lain: Rapunzel, kepang di lantai (berkilau), tangga sutra (berayun), burung pipit, kursi pintal, rak buku.

## Scene 7 — The Prince Falls (`fall`, fall-scene.js)
- Latar: menara dan lapangan yang sama pada malam berangin (`createTowerClearing` warna malam): daun beterbangan, awan melintas di depan bulan, tanpa petir. Semak berduri berbunga mawar merah muda di bawah jendela, burung hantu di cabang mati, kuda pangeran menunggu. Kamera melihat dari timur.
- Kepang yang sudah digunting diikat Dame Gothel pada kait di jendela (`createBraid` dipasang di `Window hook`). Topi pangeran dibuat terpisah (`addPrinceHat`, `createPerson(..., { hat: false })`) supaya bisa terbang.
- Kamera: orbit biasa mengelilingi menara, dengan keyframe ringan di opening.
- Opening (`FALL_STEPS`, 12,2 dtk): pangeran memanggil (0,3–1,9) → kepang turun (1,6–3,4) → ia berjalan ke kepang dan memanjat tinggi sampai `TOP_CLIMB` (3–6,6) → Dame Gothel maju ke jendela dan menunjuk ke bawah, "Rapunzel is gone!", wajahnya tegas tetapi tidak menyeramkan (6,3–8,6) → pangeran melepas pegangan dan turun pelan ke dekat semak, topinya terbang ke rumput (8,4–9,6) → ia berdiri dengan mata terpejam dan meraba jalan (10–12). Tidak ada luka yang ditampilkan.
- Ketuk cerita: pangeran meraba jalan dengan mata terpejam, dengan close-up (`FEEL_REPLAY`).
- Klik lain: Dame Gothel di jendela, kuda, semak berduri (mawar mekar), topi pangeran (melompat dan berputar), burung hantu.

## Scene 8 — Found by a Song (`found`, found-scene.js)
- Latar (`valley.js`, `createValley`): padang rumput di lembah jauh saat matahari terbit keemasan, tanpa menara. Ada pondok kecil Rapunzel (dinding batu, atap rumput berbunga, pintu bundar, asap cerobong), danau dengan tiga bebek, tiga domba, bunga liar, jalan setapak, bukit dan gunung jauh, serta matahari pagi. Kamera berdiri di satu titik dan berputar di tempat (`rotateInPlace`).
- Rapunzel tidak memakai `addLongBraid` karena rambutnya sudah pendek. Pangeran memegang tongkat (`Walking stick` di `grip`), yang diarahkan lurus ke bawah setiap frame.
- Opening (`FOUND_STEPS`, 11,6 dtk): pangeran berjalan pelan dengan tongkat, mata terpejam (0,2–3,6) → berhenti dan mendengar lagu (3,7–5) → Rapunzel berlari dari pintu pondok (4,6–6,4) → memeluknya (6,4 dst.) → air mata bahagia jatuh ke matanya dan berkilau (7,4–9) → pada 9 dtk matanya terbuka, ada kilau emas, dan keduanya tersenyum → kuda datang (9,2–11,2).
- Ketuk cerita (Rapunzel): air matanya berkilau lagi, dengan close-up keduanya (`TEARS_REPLAY`).
- Klik lain: pangeran, kuda, pondok (pintu terbuka), domba (mengangkat kepala, "baa"), bebek (berenang berputar), bunga liar (mekar).
