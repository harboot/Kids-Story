# The Little Mermaid: scenes

Cerita interaktif 10 adegan berdasarkan dongeng Hans Christian Andersen (1837, domain publik), dengan nada lembut untuk anak. Di akhir cerita putri duyung menjadi peri udara, bukan menikah dengan pangeran. Teks cerita dan UI berbahasa Inggris, tanpa narasi suara. Dokumen ini mengikuti hasil akhir di kode (`metadata.js` dan file scene di folder ini).

## Aturan

- Desain sendiri, bukan tampilan film: putri duyung berambut emas dengan ekor aqua, kakak **Coral** dan **Pearl**, pangeran, dan penyihir laut yang lembut (putri duyung tua dengan tongkat kerang, bukan wanita gurita).
- Tanpa pertarungan, tanpa pernikahan putri duyung dengan pangeran, dan tanpa bagian keras dari versi Andersen.
- Kamera berputar 360° dengan seret jari, naik dan turun sedikit, tanpa tombol putar. Klik membuat kamera maju 30% ke objek, reaksi berjalan, lalu kamera kembali.
- Benda yang bisa diklik berukuran minimal 1,4 unit, dan tokoh utama selalu yang terbesar. Reaksi tenang selama 1,6 sampai 2,6 detik, tanpa gemetar.
- Setiap scene dibuka dengan cinematic 10 detik yang mengikuti teks dan bisa diulang dengan tombol kamera di kartu cerita.
- Scene berikutnya boleh memakai ulang objek scene sebelumnya. Aset cerita ini hanya ada di folder ini.

## Adegan

**scene1: Life Under the Sea** (`under-the-sea`): putri duyung hidup di dasar laut bersama ikan, kepiting, bintang laut, gurita, dan dua kakaknya.

- Lokasi: diorama bawah laut yang bulat: pasir, dinding tebing batu, taman karang, rumput laut bergoyang, kubah air, berkas cahaya, gelembung, istana raja laut di kejauhan.
- Saat scene dibuka (bersama cinematic, `UNDER_THE_SEA_STEPS`): putri duyung berenang turun dari dekat permukaan (0 sampai 3,2 detik), Coral dan Pearl berenang masuk dari kiri dan kanan (2,2 sampai 3,9) lalu bersalto (4), kawanan ikan melesat berputar (5), ia melambai dan gurita melambaikan delapan tentakelnya (6,1), lalu kakak-kakak, bintang laut, dan kepiting ikut berputar dan menari (8). Tombol replay memutar aksi ini lagi.
- Klik cerita: putri duyung, klik bergantian. Klik pertama memutar cinematic klik `PLAY_CINEMATIC` (7,4 detik): ia memimpin berenang satu putaran besar mengelilingi taman karang dan kembali, ikan-ikan melesat, dan kamera mengikuti dari luar lingkarannya. Klik berikutnya memutar reaksi biasanya.
- Klik: putri duyung (berenang keliling taman karang, atau berputar sambil melambai); kakak Coral dan Pearl (salto); tiga jenis ikan dalam kawanan (gelembung dari mulut); dua kepiting; tiga bintang laut; kerang; dua ubur-ubur; gurita (delapan tentakel melambai); rumput laut dan karang. Setiap klik bergantian antara dua reaksi.
- Teks: "Deep in the blue sea lives the Little Mermaid. Every day she plays with the fish, the crabs, the starfish, the octopus and her two big sisters."
- Cinematic: dari atas melihat putri duyung, berputar turun ke dasar laut, close-up putri duyung, lalu memutar dan mundur memperlihatkan kehidupan laut di sekitarnya.

**scene2: Treasures from Above** (`treasures`): putri duyung menemukan barang dari dunia atas.

- Lokasi: dasar laut scene 1 dengan susunan baru, perahu kecil yang karam dan peti terbuka.
- Saat scene dibuka (bersama cinematic, `TREASURE_STEPS`): putri duyung berenang keluar dari perahu karam, berhenti di sendok (sendok melayang berkilau, 3,4 detik), cermin (memantulkan kilau, 4,9), dan kotak musik (terbuka dan berbunyi, 6,4), lalu kembali dan bertanya-tanya "Who made these?" (8,1).
- Klik cerita: kotak musik memutar cinematic klik `MUSIC_CINEMATIC` (7,6 detik, kamera mengitari kotak musik): putri duyung berenang ke kotak musik, kotak terbuka dan berbunyi, ia berputar pelan mengikuti melodi di sampingnya, lalu berenang pulang.
- Klik: sendok perak berkarat; cermin retak; kotak musik tua dengan penari (klik cerita); peti; perahu karam; putri duyung (gaya "wonder", takjub); makhluk laut dari scene 1.
- Teks: "One day, the Little Mermaid found strange treasures from the world above: a rusty silver spoon, a cracked mirror and an old music box. 'Who made these?' she wondered."
- Cinematic: turun ke perahu karam, menyusuri sendok, cermin, dan kotak musik sesuai urutan teks, lalu wajah putri duyung yang bertanya-tanya.

**scene3: The Fifteenth Birthday** (`birthday`): ulang tahun ke-15, naik ke permukaan pertama kali.

- Lokasi: permukaan laut malam, langit berbintang, bulan besar setengah tenggelam di laut dengan jalur cahaya bulan.
- Saat scene dibuka (bersama cinematic, `BIRTHDAY_STEPS`): putri duyung naik dari bawah air dan menembus permukaan (0,4 sampai 2,8 detik) dengan kibasan ekor yang memercik (2,9), kakak-kakak melambai lalu menyelam (3,6), kembang api pertama meletus (5 dan 5,8), kapal penuh lentera berlayar masuk dari barat (3,6 sampai 7,4), dan pangeran tertawa sambil melambai ke langit (8).
- Klik cerita: pangeran memutar cinematic klik `PRINCE_CINEMATIC` (8 detik): kamera rendah dari arah putri duyung memandang pangeran yang melambai di bawah kembang api, lalu close-up wajah putri duyung yang terpesona.
- Klik: bulan (bersinar, bintang berkelip); langit (kembang api); kapal berhias lentera; pangeran yang tertawa di dek (klik cerita); empat lumba-lumba (dan lumba-lumba yang melompat jauh di laut); kakak-kakak di kejauhan (melambai lalu menyelam); putri duyung (muncul dari air dengan percikan ekor).
- Teks: "On her fifteenth birthday, the Little Mermaid swam up to the surface for the very first time. She saw a big ship full of lanterns, and a young prince laughing on the deck."
- Cinematic: dari langit berbintang turun ke air saat putri duyung muncul, close-up wajahnya, kapal penuh lentera, lalu pangeran di dek.

**scene4: The Storm** (`storm`): badai, pangeran jatuh ke laut, putri duyung menolongnya.

- Lokasi: laut badai di malam hari: ombak tinggi, awan gelap, hujan, petir lembut otomatis setiap 3 sampai 6 detik.
- Saat scene dibuka (bersama cinematic 12 detik, `STORM_STEPS`): petir (0,3 dan 5,2), ombak meninggi (1,6), kapal miring (2), pangeran yang berdiri di pagar dek tergelincir dan jatuh ke laut dengan cipratan (3,4 sampai 4,6), putri duyung melesat ke arahnya (5,8 sampai 7,6), memeluknya erat (7,6), membawanya berenang menjauh dari kapal (8,4 sampai 10,8), lalu membiarkannya mengapung di tempatnya dan kembali ke tempatnya sendiri (10,8 sampai 12).
- Klik cerita: putri duyung memutar cinematic klik `RESCUE_CINEMATIC` (8 detik, kamera di samping mereka): ombak besar menyeret pangeran menjauh, putri duyung mengejar, menangkapnya, membawanya kembali ke tempatnya, lalu berenang pulang.
- Klik: ombak (makin tinggi); langit (petir); kapal miring; empat papan terapung dan puing; pangeran yang mengapung terpisah (bergoyang); putri duyung (klik cerita).
- Teks: "Suddenly a storm came. The waves grew tall and the prince fell into the sea. The Little Mermaid held him tight and swam with him through the night."
- Cinematic: di antara awan badai di atas kapal, rendah di atas ombak, kembali ke kapal, putri duyung memeluk pangeran, lalu ikut berenang bersama mereka.

**scene5: Saved on the Shore** (`beach`): pagi hari, pangeran di pantai ditemukan gadis baik hati.

- Lokasi: pantai pagi: batu besar, pohon palem dan pohon lain, kapel dengan lonceng dan desa di kejauhan, kapal karam setengah tenggelam.
- Saat scene dibuka (bersama cinematic 12 detik, `BEACH_STEPS`): putri duyung mendorong pangeran dari air dangkal ke pasir (0,4 sampai 3,4), lonceng kapel berbunyi (4), ia berenang memutari batu dan bersembunyi (4,6 sampai 6,4), gadis baik hati berlari dari arah kapel (5,8 sampai 8,4) lalu berlutut di samping pangeran (8,5), pangeran membuka mata dan menoleh padanya (9,3), dan putri duyung mengintip dari balik batu (9,8).
- Klik cerita: putri duyung memutar cinematic klik `SHORE_CINEMATIC` (7,4 detik): ia naik di samping batu, kamera dari balik bahunya melihat gadis berlutut dan pangeran menoleh padanya, lalu close-up wajahnya, ia menyelam dan kembali ke tempatnya.
- Klik: pangeran berbaring (mengangkat kepala lalu tangan); gadis baik hati (bergegas berlutut menolong, lalu melambai minta bantuan); dua kepiting; burung pelikan di batu; lonceng kapel; pohon jeruk; kerang; putri duyung di balik batu (klik cerita).
- Teks: "In the morning, she laid the prince on a sandy beach. A kind girl found him and helped him wake up. The Little Mermaid watched from behind a rock, but the prince never saw her."
- Cinematic: tinggi di atas laut pagi, turun ke pantai dan batu besar, pangeran di pasir, gadis yang menemukannya, lalu putri duyung yang mengintip.

**scene6: The Palace by the Sea** (`palace`): putri duyung setiap senja melihat istana pangeran.

- Lokasi: pantai scene 5 saat senja, istana marmer besar jauh di daratan, desa terlihat.
- Saat scene dibuka (bersama cinematic 12 detik, `PALACE_STEPS`): ketiga putri duyung berenang bersama dari laut lepas ke tempat masing-masing (0,3 sampai 3,6), Pearl menghadap dan menunjuk istana (4,4 sampai 6,6), jendela istana menyala satu per satu dan pangeran keluar ke balkon (6), lalu putri duyung menghela napas (8,6).
- Klik cerita: istana memutar cinematic klik `PALACE_CINEMATIC` (9,8 detik): jendela menyala dan pangeran keluar ke balkon, kamera ke balkon, lalu ke wajah putri duyung yang menghela napas, lalu mundur memandang istana dari belakangnya.
- Klik: istana (klik cerita; jendela menyala satu per satu, pangeran keluar ke balkon sekitar 4,8 detik); perahu kecil; dua angsa; putri duyung di atas batu (menghela napas, lalu bermimpi); kakak-kakak (berenang mendekat dan memeluk).
- Teks: "Back home, she could not stop thinking about the prince. Her sisters showed her where his palace stood, and every evening she swam there to watch the lights."
- Cinematic: dari langit senja turun ke putri duyung di batu, kakak-kakaknya, lalu menyeberang air ke istana dan lampunya.

**scene7: The Sea Witch's Cave** (`cave`): penyihir laut memberi kaki dengan imbalan suara.

- Lokasi: gua bercahaya ungu dan hijau yang lembut, pusaran air kecil di pintu masuk.
- Saat scene dibuka (bersama cinematic 12 detik, `WITCH_STEPS`): putri duyung berenang masuk lewat pusaran di gerbang gua (0,3 sampai 1,7), berhenti di tengah jalan dan menoleh ragu (1,7 sampai 2,3), lalu melanjutkan ke tempatnya (2,3 sampai 3,4); penyihir berbalik dari kualinya (3,4 sampai 4,3), mengangkat tongkat kerang dan kuali bergelembung warna-warni (5); putri duyung bernyanyi dan nada-nada suaranya terbang masuk ke botol yang lalu bersinar (7).
- Klik cerita: putri duyung memutar cinematic klik `VOICE_CINEMATIC` (7 detik): ia bernyanyi lagi, kamera dari wajahnya mengikuti nada-nada ke botol, lalu kembali ke wajahnya yang kini diam.
- Klik: kuali (gelembung warna-warni, ramuan ganti warna); anemon bercahaya; botol ramuan; tiga ikan buntal; hiu ramah yang berputar di atas; buaya yang tersenyum lebar di dasar; pusaran air; penyihir laut (mengangkat tongkat kerang); putri duyung (klik cerita: nada musik kecil keluar dari mulutnya masuk ke botol).
- Teks: "The Little Mermaid visited the old sea witch in her glowing cave. 'I will give you legs,' said the witch, 'but you must give me your lovely voice.' The Little Mermaid said yes."
- Cinematic: masuk ke gua, putri duyung tiba, penyihir di kualinya, botol ramuan, lalu wajah putri duyung saat setuju.

**scene8: Dancing at the Palace** (`garden`): putri duyung berkaki dan menari di taman istana.

- Lokasi: taman istana pagi yang cerah, istana besar jauh di belakang, dekorasi pesta (bendera, lentera, meja, balon).
- Saat scene dibuka (bersama cinematic 12 detik, `GARDEN_STEPS`): ia terbaring di jalan menuju istana dan membuka mata, menatap kakinya yang baru (1,8 sampai 2,8), berdiri (2,8 sampai 3,8) dan bergoyang belum mantap (3,6 sampai 5,6); pangeran datang lewat jalan (3,4 sampai 5,2) dan mengulurkan tangan (5 sampai 6,6); mereka berjalan bersama ke taman (6,4 sampai 8,4), ia mulai menari dan tamu-tamu bertepuk (8,6).
- Klik cerita: putri duyung memutar cinematic klik `DANCE_CINEMATIC` (7,4 detik): ia berputar lalu ber-arabesque sementara kamera memutar penuh di sekelilingnya, lalu pangeran dan tamu bertepuk.
- Klik: putri duyung berkaki (berputar dengan gaun mengembang, lalu arabesque); pangeran (bertepuk, lalu membungkuk); air mancur besar; petak bunga dan kupu-kupu; merpati di bangku; pemain harpa; istana (lampu jendela dan kembang api); pengunjung: penjaga, tukang kebun, anak-anak, dan tamu lain.
- Teks: "She woke on the palace steps with two legs. The prince found her and took her inside. She could not speak, but when she danced, everyone smiled."
- Cinematic: turun di atas istana ke tangga marmer, rendah menyusuri kakinya yang baru, pangeran yang menemukannya, memutari taman, lalu wajahnya saat menari.

**scene9: The Party Ship** (`party`): pangeran bahagia bersama gadis dari pantai, putri duyung mendoakan mereka.

- Lokasi: kapal besar di malam hari di laut tenang, dek sebagai lantai, tenda bergaris, untaian lentera, bendera besar, bulan di laut, pulau-pulau di kejauhan, prasmanan dan balon.
- Saat scene dibuka (bersama cinematic 12 detik, `PARTY_STEPS`): kembang api di atas kapal (0,4 dan 1,3), gadis dari pantai naik ke dek dan berjalan ke pangeran (1,4 sampai 3,6), pangeran mengenalinya dan membuka tangan (3,4 sampai 5), mereka mulai berdansa dan gadis berputar (5,5); putri duyung di pagar menatap laut dan menghela napas (6,5), lalu menoleh dengan tangan di dada mendoakan mereka (9,4) saat kembang api mekar (9,8 dan 10,4).
- Klik cerita: putri duyung memutar cinematic klik `WISH_CINEMATIC` (7,4 detik): dari belakangnya terlihat pasangan yang berdansa, lalu wajahnya saat ia mendoakan mereka, lalu kembang api di langit.
- Klik: lentera (menyala warna baru, lalu berkedip bergantian); pangeran dan gadis berdansa (berputar, lalu membungkuk); tamu, pelaut, anak, pemain harpa; kembang api; putri duyung di pagar kapal (memandang laut dan menghela napas, lalu mendoakan dengan tangan di dada).
- Teks: "One day, the prince met the girl from the beach again. He thought she had saved him, and they were very happy together. The Little Mermaid felt sad, but she wished them joy with all her heart."
- Cinematic: dari langit berbintang turun ke kapal penuh lentera, pangeran dan gadis berdansa, memutari mereka, lalu putri duyung di pagar kapal.

**scene10: Daughter of the Air** (`air`): putri duyung menjadi busa lalu menjadi peri udara.

- Lokasi: diorama dua lapis. Bawah: laut saat matahari terbit (langit jingga dan merah muda), lumba-lumba, kapal yang berlayar pergi. Atas: awan, pelangi.
- Saat scene dibuka (bersama cinematic 14 detik, `AIR_STEPS`): matahari terbit di atas laut, kakak-kakak naik dari bawah ombak (1,6 sampai 3,2) dan melambai berpamitan (3,3), cipratan tempat ia terjun dan buih berkilau (4,4), cahaya buih naik berputar ke awan, ia muncul di awan sebagai putri udara (8,6 sampai 10) lalu berputar (10,4), dan peri-peri lain menyambutnya sementara pelangi bersinar (11,8).
- Klik cerita: buih memutar cinematic klik `FOAM_CINEMATIC` (8 detik): cahaya buih naik lagi, kamera ikut naik bersamanya ke awan, dan putri udara berputar.
- Klik: matahari (naik sedikit, sinarnya memancar); kakak-kakak (melambai, lalu meniup cium); busa berkilau (pecah menjadi cahaya yang naik ke awan); awan (memantul lembut); pelangi (warnanya menyala bergantian); peri-peri udara bergandengan (berputar, lalu berayun); putri duyung sebagai peri udara (berputar meninggalkan jejak kilau, lalu mengirim angin harapan baik).
- Teks: "At sunrise, her sisters rose from the waves to say goodbye. The little mermaid jumped into the sea and turned into sparkling foam that floated up to the sky. There she became a daughter of the air, bringing cool breezes and kind wishes to children everywhere."
- Cinematic: matahari terbit di atas laut, kakak-kakak muncul untuk berpamitan, busa tempat ia menyelam, lalu naik bersama cahayanya ke awan tempat ia menjadi peri udara.

## Tokoh dan hewan (sejak 2026-12-23)

- Semua tokoh dibangun oleh `figure.js` (tubuh dan pakaian) dan `figure-head.js` (wajah, rambut, topi) di atas rig Universal Humanoid, jadi semua pose lama tetap berlaku. Satu mesh per sendi dengan warna per titik: sekitar 20 mesh per tokoh, dulu sekitar 70.
- Tambahan pakaian ditulis di `costume` (daftarnya di `createFigure`), di samping config humanoid biasa. Panggil `character.life(dt)` setelah `character.reset()` supaya tokoh berkedip dan rambutnya berayun; `life(dt, true)` menutup matanya.
- Ekor putri duyung ada di `tail.js`; ikan, lumba-lumba, dan hiu memakai `creature-shapes.js`; alat bentuknya di `sculpt.js`.
- `fine: true` membangun bentuk yang sama jauh lebih halus untuk AR; scene memakai versi bersegi yang ringan.
