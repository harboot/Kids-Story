# The Three Little Pigs: scenes

Cerita interaktif 10 adegan (ditambah halaman penutup "The Complete Story") berdasarkan dongeng rakyat Inggris "The Three Little Pigs" (domain publik), dengan nada ceria untuk anak. Serigala tidak menakutkan dan tidak ada yang dimakan: rumah jerami dan ranting roboh dengan lembut, dan di akhir cerita serigala ternyata hanya lapar lalu semua makan bersama. Teks cerita dan UI berbahasa Inggris, tanpa narasi suara. Dokumen ini mengikuti hasil akhir di kode (`metadata.js` dan file scene di folder ini).

## Tokoh

- **Pip**: babi paling kecil, syal kuning, suling.
- **Pod**: topi jerami, biola.
- **Penny**: kakak, celemek hijau, sekop.
- **Mother Pig** (Ibu Babi): gaun, celemek, kerudung merah, sapu tangan.
- **Wolfie**: serigala abu-abu kebiruan, telinga besar terkulai, syal tambal merah, ekor lebat. Ia lucu, suka meniup dan bersin.

Semua berjalan tegak dengan tubuh Universal Humanoid, kepala hewan, sarung tangan putih, dan ekor (`characters.js`). Desainnya sendiri, bukan tampilan film kartun mana pun.

## Aturan

- Tanpa NPC manusia. Hewan boleh dan disukai, dan scene sebaiknya ramai dan detail.
- Ukuran ketiga babi sama. Supaya tokoh utama tetap terbesar, pakai properti (misalnya tumpukan bata di bawah kaki), bukan memperbesar babinya.
- Malam hari tetap cukup terang untuk dilihat.
- Scene berikutnya memakai ulang lokasi sebelumnya: scene 5 memakai scene 2, scene 6 memakai scene 3, dan scene 7 sampai 10 memakai bukit scene 4.
- Rumah:
  - Rumah selalu solid dari luar. Konsep dinding memudar menurut arah kamera tidak dipakai.
  - Di scene 5, 6, dan 8 babi ada di dalam rumah. Di scene 7 mereka berlari masuk lewat pintu. Di scene 5 dan 6 babi baru terlihat saat rumah roboh. Di scene 8 babi mengintip dari jendela rumah bata.
  - Rumah jerami dan ranting hanya roboh kalau ditiup Wolfie. Klik saat rumah masih berdiri hanya membuatnya goyang. Klik tumpukannya membuat rumah kembali seperti semula.
  - Untuk melihat interior (scene 9 dan 10), hanya dinding depan yang dihilangkan, seperti rumah boneka. Dinding depan, pintu, dan jendelanya hanya tampil sebagai garis kerangka (`createBrickHouse` dengan `finished` dan `cutaway`).
- Saat idle, tokoh tidak hanya diam (scene 10: bernyanyi, tertawa, bersulang, bertepuk, makan).
- Aset cerita ini hanya ada di folder ini, dengan jenis pohon sendiri, dan tidak mengimpor dari `stories/little-mermaid/`.
- Aturan umum (ukuran minimal 1,4 unit, tokoh utama terbesar, reaksi tenang 1,6 sampai 2,6 detik, cinematic 10 detik atau sampai 14 detik bila ada aksi cerita, kamera maju 30% saat klik) sama dengan cerita lain (lihat `AGENTS.md`).

## Adegan

**scene1: Off Into the World** (`farm`, `farm-scene.js`, `farm.js`): Ibu Babi menyuruh ketiga anaknya membangun rumah sendiri.

- Lokasi: peternakan Ibu Babi di pagi hari. Pondok kayu dekoratif dengan atap papan dan sirap (burung di bubungan, cerobong), pagar, sumur, jemuran, ayam dan anak ayam, kebun sayur, kincir angin di kejauhan, pohon apel, bunga dan kupu-kupu, banyak awan, pohon, bukit, dan gunung. Tanpa rumah lain atau desa.
- Klik: Ibu Babi, tokoh utama (melambaikan sapu tangan, lalu memeluk); Pip (meniup suling, nada musik melayang); Pod (melempar topi jerami lalu menangkapnya); Penny (mengangkat sekop, lalu memberi hormat); induk ayam dan anaknya (berbaris berputar, lalu mengepak dan melompat); tiga burung di atap (melompat dan berkicau, lalu terbang memutar); sumur (ember naik dengan percikan); jemuran (kain berkibar); pohon apel; pondok; kincir angin.
- Teks: "Once upon a time, three little pigs lived with their mother on a sunny farm. One morning she said, 'You are big now. Go and build houses of your own!'"
- Pembukaan (12 detik, `FARM_STEPS`, diulang lewat tombol replay): ketiga babi mulai berdiri di depan Ibu Babi. Ia melambaikan sapu tangan (2,6), memeluk mereka (5,3), lalu ketiganya berjalan bergiliran menyusuri jalan tanah (6,9 sampai 10,1) dan berbalik melambai ke ibunya (10). Kamera turun dari langit ke sapu tangan, close-up pelukan, di depan mereka saat berjalan, lalu dari samping saat mereka melambai. Setelah pembukaan, ketiga babi berdiri di jalan tanah menghadap pondok.
- Klik cerita (setiap klik kedua pada Ibu Babi, `FAREWELL_CINEMATIC` 7 detik): Ibu Babi melambaikan sapu tangan, ketiga babi melambai balik dari jalan, kamera dari samping Ibu Babi ke babi-babi lalu ke wajahnya. Klik di antaranya tetap sapu tangan atau pelukan.

**scene2: The Straw House** (`straw`, `straw-scene.js`, `meadow.js`): Pip membangun rumah jerami.

- Lokasi: padang kuning di tepi jalan desa, jalan setapak ke pintu Pip, sungai kecil dengan jembatan di belakang, genangan berlumpur, bal jerami, rumput dan batu, pohon apel, bunga, awan, bukit, dan gunung.
- Klik: Pip, tokoh utama (menari sambil meniup suling, lalu melambai); rumah jerami bulat yang besar dan detail (atap bergoyang dan jerami beterbangan, lalu rumah bergoyang); gerobak jerami (berguling, lalu menumpahkan muatan); sapi (menguap dan melenguh, lalu mengibas ekor); bebek di genangan (berbaris berputar, lalu memercik); dua kelinci (melompat, lalu duduk mengendus); burung pipit (terbang ke atap, lalu mematuk); ladang gandum (gelombang berjalan).
- Teks: "The first little pig found a cart full of golden straw by the meadow. He built a straw house in no time at all, while the ducks and rabbits watched, then sat down to play his flute."
- Pembukaan (12 detik, `STRAW_STEPS`, diulang lewat tombol replay): Pip berjalan dari jalan desa ke gerobak jerami dan menepuknya (jerami melompat), lalu berjalan ke dekat rumah. Jerami terbang dari gerobak sementara rumah tumbuh: dinding naik dulu, lalu atap turun ke atasnya (3,8 sampai 7,9). Bebek dan kelinci menoleh, lalu Pip berjalan ke tempatnya, menari, dan meniup suling. Kamera turun dari jalan desa ke gerobak, ke jerami yang terbang, memutari rumah saat atapnya turun, lalu ke Pip.
- Klik cerita (setiap klik kedua pada rumah jerami, `REBUILD_CINEMATIC` 7 detik): jerami terlepas dari dinding, lalu rumah dibangun lagi (dinding lalu atap) dengan jerami terbang dari gerobak, kamera memutar setengah lingkaran, dan Pip bersorak. Klik di antaranya tetap goyang atap atau goyang rumah.

**scene3: The Stick House** (`sticks`, `sticks-scene.js`, `forest.js`): Pod membangun rumah ranting.

- Lokasi: tepi hutan sore hari: matahari rendah keemasan, bayangan panjang, kunang-kunang, hutan oak dan cemara, sungai dengan jembatan, semak, jamur kecil, daun gugur.
- Klik: Pod, tokoh utama (main biola sambil berputar, lalu melambai); rumah ranting yang sangat detail, dekoratif (atap bergoyang dan berderit, lalu ranting lepas melompat); tumpukan ranting; dua tupai (berlomba naik pohon oak, lalu berceloteh); kelinci; lingkaran jamur (memantul dan menyemburkan spora berkilau); rusa (mendongak, lalu melompat); pohon oak (daun berguguran).
- Teks: "The second little pig gathered sticks at the edge of the woods. He built a stick house with a round little door, then danced and played his fiddle."
- Pembukaan (12 detik, `STICKS_STEPS`, diulang lewat tombol replay): Pod keluar dari hutan ke tumpukan ranting (ranting melompat saat ia menambah bawaannya), lalu berjalan ke dekat rumah. Ranting terbang dari tumpukan sementara rumah tumbuh: dinding naik dulu, lalu atap turun, dan lentera menyala (3,8 sampai 8). Tupai dan kelinci melompat, lalu Pod berjalan ke tempatnya dan main biola sambil berputar. Kamera dari sungai ke Pod di tumpukan, ke ranting yang terbang, menyusuri rumah yang jadi, lalu memutari Pod.
- Klik cerita (setiap klik kedua pada Pod, `DANCE_CINEMATIC` 7 detik): Pod menari sambil main biola satu putaran di lapangan depan rumahnya, tupai dan kelinci ikut melompat, dan kamera mengikutinya. Klik di antaranya tetap reaksi biasa.

**scene4: The Brick House** (`bricks`, `bricks-scene.js`, `bricks.js`): Penny bekerja sampai malam membangun rumah bata.

- Lokasi: bukit di malam hari yang cukup terang (bulan, bintang berkelip, kunang-kunang), obor menyala di sekitar lokasi bangunan, hutan birch dan poplar.
- Rumah bata besar dan belum jadi (7 x 5,6, 26 lapis bata): dinding bertingkat di bagian yang belum selesai, kusen pintu dan jendela, sebagian rangka atap dengan beberapa genteng, perancah, dan tangga. Cerobongnya besar dan berongga, cukup lebar untuk Wolfie nanti.
- Klik: Penny, tokoh utama, berdiri di atas tumpukan bata supaya lebih tinggi, sementara ukuran ketiga babi sama (selalu sibuk; saat diklik ia memasang bata, lalu mengangkat sekop dengan bangga); rumah bata (bata teratas melompat, lalu obor berkobar); tumpukan bata (melompat membentuk barisan); Pip dan Pod (tertawa, lalu melambai); burung hantu di tunggul (berhoot dan menoleh, lalu membentangkan sayap); dua domba (mengembik, lalu melompat). Ada juga gerobak dorong, bak adukan, dan gundukan pasir.
- Teks: "The third little pig bought a pile of bricks and worked late into the night on a strong brick house. Her brothers laughed, 'You work too hard!' But Penny just smiled."
- Pembukaan (12 detik, `BRICKS_STEPS`, diulang lewat tombol replay): Penny memasang bata satu per satu, dan dua lapis teratas dinding depan di ujungnya bertambah dengan bunyi klik dan debu adukan (2 sampai 7,2). Pip dan Pod berjalan naik bukit lalu berhenti dan tertawa (7,1), Penny mengangkat sekop dengan bangga (9,2), dan burung hantu berhoot. Kamera turun dari bintang ke bata yang dipasang, naik ke cerobong, ke kedua saudara yang tertawa, lalu ke Penny.
- Klik cerita (setiap klik kedua pada Penny, `ROW_CINEMATIC` 6 detik): lapisan teratas diangkat, lalu dipasang lagi bata demi bata, dengan kamera dekat menyusuri dinding lalu ke wajah Penny. Klik di antaranya tetap reaksi biasa.

**scene5: Huff and Puff** (`huff`, `huff-scene.js`): Wolfie meniup rumah jerami sampai roboh.

- Lokasi: padang scene 2 di hari yang sama, berangin: garis angin, jerami dan rumput beterbangan, gandum melengkung.
- Klik:
  - Wolfie, tokoh utama: menarik napas dan pipinya menggembung, lalu meniup. Embusan putih besar keluar dari mulutnya, disertai garis angin tebal, debu, daun, dan jerami beterbangan, dan seluruh ladang gandum melengkung. Rumah bergoyang dulu lalu roboh. Variasi lainnya bersin besar.
  - Rumah jerami: klik saat berdiri hanya membuatnya goyang. Klik tumpukannya membuat rumah kembali seperti semula.
  - Pip: bersembunyi di dalam dan tidak terlihat. Setelah rumah roboh ia terlihat panik di tumpukan jerami (tangan di kepala, kaget saat diklik).
  - Juga gerobak, sapi, bebek, kelinci, burung pipit, dan gandum.
- Teks: "Along came Wolfie the wolf. 'Little pig, little pig, let me come in!' 'Not by the hair on my chinny chin chin!' So Wolfie huffed and puffed, the straw house blew down, and there was Pip, squealing in the heap of straw!"
- Pembukaan (12 detik, `HUFF_STEPS`, diulang lewat tombol replay): Wolfie berjalan dari jalan desa ke pintu rumah jerami dan mengetuk tiga kali (suara tok tok tok, tanpa gelembung kata, rumah bergoyang). Ia mundur ke tempatnya, menarik napas, dan meniup (6,6). Rumah roboh, Pip terlihat panik di tumpukan jerami, dan rumah tetap roboh sampai pembukaan selesai. Saat bermain dimulai, rumah langsung berdiri lagi dan Pip kembali bersembunyi di dalam (keputusan pengguna). Kamera dari belakang Wolfie, ke ketukan di pintu, close-up pipinya, lebar saat rumah roboh, lalu ke Pip di tumpukan.
- Klik cerita (klik Wolfie selama rumah berdiri, `BLOW_CINEMATIC` 7 detik): tiupan besar, kamera dari samping Wolfie mengikuti embusan ke rumah yang roboh, lalu ke Pip. Selama rumah roboh, klik Wolfie tetap tiup atau bersin biasa, dan klik tumpukan membangun rumah lagi.

**scene6: The Sticks Tumble Down** (`puff`, `puff-scene.js`): Wolfie meniup rumah ranting sampai roboh.

- Lokasi: tepi hutan scene 3 di sore yang sama, berangin.
- Klik: Wolfie, tokoh utama (meniup kencang atau bersin besar, dan keduanya merobohkan rumah; embusan putih, ranting, daun gugur, dan debu beterbangan); rumah ranting (aturannya sama dengan scene 5; lentera meredup saat roboh); Pod dan Pip (selama rumah berdiri mereka terlihat mengintip dari dua jendela dan sesekali menunduk, lalu keduanya panik di tumpukan ranting); tumpukan ranting; tupai; kelinci; jamur; rusa; pohon oak.
- Teks: "Pip ran to Pod's stick house, but Wolfie came knocking. 'Little pigs, little pigs, let me come in!' He huffed and he puffed, the stick house tumbled down, and two little pigs squealed in the sticks."
- Pembukaan (12 detik, `PUFF_STEPS`, diulang lewat tombol replay): Pod dan Pip mengintip dari jendela rumah ranting. Wolfie berjalan dari jalan setapak ke pintu bulat (2,2 sampai 4) dan mengetuk tiga kali (suara tok tok tok, tanpa gelembung kata); kedua babi menunduk dan rumah bergoyang. Ia mundur ke tempatnya dan meniup (6,5). Rumah roboh, dua babi panik di tumpukan ranting, dan rumah tetap roboh sampai pembukaan selesai. Saat bermain dimulai, rumah langsung berdiri lagi dan kedua babi kembali di jendela (keputusan pengguna). Kamera turun ke jendela, ke ketukan di pintu, close-up pipi Wolfie, lebar saat rumah roboh, lalu ke tumpukan.
- Klik cerita (klik Wolfie selama rumah berdiri, `PUFF_BLOW_CINEMATIC` 7 detik): tiupan besar, kamera dari samping Wolfie mengikuti embusan ke rumah yang roboh, lalu ke dua babi di tumpukan. Selama rumah roboh, klik Wolfie tetap tiup atau bersin biasa, dan klik tumpukan membangun rumah lagi.

**scene7: Run to Penny's House** (`chase`, `chase-scene.js`): Pip dan Pod lari ke rumah bata, Wolfie mengejar, dan pintu tertutup tepat di depan hidungnya.

- Lokasi: bukit scene 4 saat senja yang mendung (cahaya dipakai bersama scene 8), dengan sungai kecil dan jembatan kayu di kaki bukit. Rumah bata sudah jadi, pintunya bisa dibuka (`createBrickHouse` dengan `openingDoor`), dan lentera Penny menggantung di samping pintu.
- Klik:
  - Wolfie, tokoh utama: klik pertama terpeleset ke sungai lalu mengibaskan badan sampai kering; klik di antaranya meniup atau bersin.
  - Pip dan Pod: mengintip dari jendela. Klik pertama membuatnya lari terbirit keluar, memutari halaman, lalu masuk lagi dan pintu dibanting; klik berikutnya cekikikan atau melambai.
  - Pintu: "BLAM!" sekali lagi (klik cerita), atau Penny membuka pintu, melambai, lalu menutupnya.
  - Rumah bata (bergetar sedikit); lentera (berayun dan bersinar lebih terang); jembatan (papan melompat bergantian); bebek di sungai; kelinci; domba; tumpukan bata.
- Teks: "Pip and Pod ran and ran, over the little bridge and up the hill. 'Quick, come in!' called Penny. SLAM went the door, right before Wolfie's nose!"
- Pembukaan (14 detik, `CHASE_STEPS`, diulang lewat tombol replay): Pip dan Pod berlari menyeberangi jembatan dan naik bukit, Wolfie di belakang mereka (mulai 1,4). Penny membuka pintu (2,2), keluar, dan memanggil (3,7). Ketiganya masuk, lalu pintu dibanting (7,15) tepat di depan hidung Wolfie. Ia kaget, menggosok hidungnya (8,3), dan berjalan lesu kembali ke dekat sungai (9,8 sampai 12,4), sementara Pip dan Pod muncul di jendela sambil cekikikan. Kamera dari atas jembatan, ke samping jalur lari, dekat ke pintu, ke wajah Wolfie, lalu mundur ke halaman.
- Klik cerita: setiap klik kedua pada pintu (`SLAM_CINEMATIC` 7,4 detik: Penny melambai menggoda, Wolfie menerjang, pintu dibanting lagi) dan setiap klik kedua pada Wolfie (`SLIP_CINEMATIC` 6,2 detik).

**scene8: The Strong Brick House** (`strong`, `strong-scene.js`): rumah bata tidak bisa ditiup roboh.

- Lokasi: bukit scene 4 saat senja yang mendung dan berangin (cahaya senja yang sama dengan scene 7). Langit abu-abu keunguan dengan sisa cahaya hangat di cakrawala, awan bergerak, daun dan debu tertiup angin.
- Rumah bata versi jadi: dinding penuh dengan gevel bata, atap genteng utuh, jendela terbuka dengan daun jendela. Rumahnya solid, tanpa interior.
- Klik:
  - Wolfie, tokoh utama: satu klik membuatnya meniup tiga kali dengan efek angin seperti scene 5 dan 6, lalu ia kelelahan (membungkuk, tangan di lutut, lidah terjulur, terengah-engah).
  - Rumah bata: hanya bergetar sangat sedikit, dengan debu di kaki dinding.
  - Pip, Pod, Penny: mengintip dari jendela dan sesekali menunduk. Mereka menunduk saat angin bertiup, lalu muncul lagi sambil cekikikan saat Wolfie kelelahan.
  - Juga tumpukan bata, domba, kelinci, dan bebek.
- Teks: "Safe inside the brick house, the three little pigs peeked out of the windows. Wolfie huffed and he puffed, and he puffed and he huffed, but the brick house did not move at all. Poor Wolfie was all out of breath!"
- Pembukaan (14 detik, `STRONG_STEPS`, diulang lewat tombol replay): ketiga babi sudah di dalam dan hanya terlihat mengintip dari jendela, tanpa adegan lari (keputusan pengguna). Wolfie berjalan naik bukit ke pintu (2,2 sampai 4,4) dan mengetuk tiga kali (suara tok tok tok, babi menunduk). Ia mundur ke tempatnya dan meniup tiga kali (7,2); babi menunduk di setiap tiupan, rumah hanya bergetar sedikit dan berdebu. Lalu Wolfie membungkuk kelelahan, dan babi mengintip lagi sambil cekikikan. Kamera melintasi bukit ke jendela, ke ketukan di pintu, close-up pipi Wolfie, lebar ke rumah yang tidak bergeming, lalu ke Wolfie yang terengah.
- Klik cerita (setiap klik kedua pada rumah bata saat bermain, `STAND_CINEMATIC` 8 detik): Wolfie meniup tiga kali, kamera dari pipinya ke rumah yang tetap berdiri, ke babi di jendela, lalu ke Wolfie yang kelelahan. Klik di antaranya tetap getaran biasa, dan klik Wolfie tetap tiga tiupan.

**scene9: Down the Chimney** (`chimney`, `chimney-scene.js`, `interior.js`): Wolfie meluncur lewat cerobong dan jatuh ke bak busa.

- Lokasi: bukit scene 4 di malam hari (bulan, bintang, kunang-kunang). Dinding depan rumah bata dihilangkan dan hanya tampil sebagai garis kerangka. Dua obor berdiri di samping kiri dan kanan rumah supaya tidak menghalangi pandangan ke dalam.
- Interior: lantai papan, karpet, tiga tempat tidur kecil, meja bundar dan bangku, rak toples, lukisan, jam, lentera gantung, kompor kecil dengan panci sup, perapian dengan bak busa tepat di bawah cerobong, jemuran, dan kucing di kursi berlengan.
- Klik:
  - Wolfie, tokoh utama: saat bermain ia sudah di bak busa. Klik membuatnya meniup atau bersin sampai busa beterbangan, dan setiap klik kedua ia memanjat kembali lewat cerobong lalu meluncur lagi ("Wheee!", "plop") sambil ketiga babi tertawa.
  - Juga bak busa (busa mengembang, gelembung), ketiga babi, panci sup (tutup naik, uap), jemuran (berayun), kucing (bangun dan menggeliat, atau ekornya bergoyang sambil mendengkur), burung hantu, dan domba.
- Teks: "Wolfie climbed onto the roof and slid down the chimney, whoosh! Plop, he landed right in a big tub full of soap bubbles! The three little pigs laughed and laughed."
- Pembukaan (12 detik, `CHIMNEY_STEPS`, diulang lewat tombol replay): Wolfie sudah di atap (tanpa tangga; keputusan pengguna) dan berjalan mengendap-endap di sepanjang atap ke cerobong (0,4 sampai 2,6), berhenti mengintip (2,9), lalu meluncur turun "Wheee!" (4,5) dan jatuh "plop" ke bak busa; ketiga babi tertawa. Di 9 ia meniup busa dari janggutnya dan babi tertawa lagi. Saat bermain dimulai, Wolfie ada di bak. Kamera dari Wolfie di atap, close-up puncak cerobong, turun di sepanjang cerobong ke bak, ke ketiga babi yang tertawa, lalu dekat ke Wolfie di bak.
- Klik cerita (setiap klik kedua pada Wolfie di bak, `CLIMB_CINEMATIC` 8 detik): ia memanjat kembali lewat cerobong ke atap, lalu meluncur turun lagi, dengan kamera mengikuti naik dan turun.

**scene10: Friends for Dinner** (`dinner`, `dinner-scene.js`): Wolfie ternyata hanya lapar dan kesepian, lalu semua makan sup bersama.

- Lokasi: rumah bata yang sama dengan scene 9 di malam hari (dinding depan berupa garis kerangka, obor di samping). Ruang makannya punya meja panjang dengan taplak kotak-kotak, bangku, mangkuk sup, roti, cangkir susu, bunga, dan pai apel. Panci sup ada di perapian di atas api kecil yang berkedip.
- Klik:
  - Wolfie, tokoh utama: perutnya berbunyi lalu ia menunduk minta maaf, atau ia makan sup dengan sendok sambil ekornya bergoyang.
  - Ibu Babi: melambaikan sapu tangan, atau memeluk.
  - Pip dan Pod: tertawa, atau melambai.
  - Penny: menyodorkan sendok sayur berisi sup, atau memberi hormat.
  - Juga panci sup, jemuran, kucing, burung hantu, dan domba.
- Idle (tanpa klik, waktunya tidak serempak): Pip bernyanyi dengan nada musik melayang, Pod tertawa terbahak, Penny bersulang, Ibu Babi bergoyang sambil bertepuk tangan, dan Wolfie terus menyendok sup sambil mengunyah.
- Teks: "Then Wolfie's tummy rumbled very loudly. 'I'm sorry,' he said. 'I was only hungry, and I had no friends.' So the three little pigs and Mother Pig shared their warm soup with him, and from that night on, they were the best of friends."
- Pembukaan (13 detik, `DINNER_STEPS`, diulang lewat tombol replay): semua diam memandangi Wolfie. Perutnya berbunyi dan ia menunduk minta maaf (1,5). Penny mengangkat sendok sayur dan menyodorkan sup (4). Ibu Babi masuk dari pintu membawa pai apel (5,2 sampai 8,4, keputusan pengguna) dan meletakkannya di meja. Wolfie makan dengan ekor bergoyang (8,8), lalu pesta dimulai: bernyanyi, tertawa, bersulang, bergoyang (9,4). Kamera dari perut Wolfie, ke wajahnya yang malu, ke sendok sayur Penny, ke pintu tempat Ibu Babi masuk, ke Ibu Babi di ujung meja, lalu memutari meja.
- Klik cerita (setiap klik kedua pada panci sup saat bermain, `SHARE_CINEMATIC` 7,6 detik): Penny berjalan ke panci, mengisi sendok sayur, membawanya ke Wolfie yang lalu makan, dan kembali ke tempatnya. Kamera mengikuti sendok sayur.
