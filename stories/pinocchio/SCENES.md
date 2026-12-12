# Pinocchio: scenes

Cerita interaktif 9 adegan berdasarkan novel Carlo Collodi "Le avventure di Pinocchio" (1883, domain publik), dengan nada ceria untuk anak. Boneka kayu yang nakal tapi baik hati belajar jujur dan berani, menyelamatkan ayahnya dari perut paus yang ramah, lalu menjadi anak manusia sungguhan. Tanpa bagian yang menakutkan. Teks cerita dan UI berbahasa Inggris, tanpa narasi suara. Dokumen ini mengikuti hasil akhir di kode (`metadata.js` dan file scene di folder ini); rencana lengkap ada di file rencana cerita proyek.

Status: Tahap 2 (tokoh). Scene 1 sudah lengkap dengan tokohnya; scene 2 sampai 9 menyusul.

## Tokoh (`characters.js`)

- **Pinocchio** (`createPinocchio`): boneka kayu berproporsi anak, kepala besar bulat, mata biru, pipi merah, rambut hitam berukir. Topi jerami hijau zaitun dengan pita oranye dan sehelai daun, pita leher kuning mustard, kemeja gading, rompi hijau daun, celana pendek oranye bata bertambalan (tanpa tali bahu), sarung tangan putih empat jari, sendi bola kayu, sepatu cokelat, hidung pasak pendek. Satu rig `core/humanoid`; `becomeBoy()` mengganti material dan detail saja: kulit lembut, rambut ikal cokelat, hidung kecil bulat, tanpa sendi bola dan sarung tangan, pakaian sama.
  - Klik saat belum hidup (scene 1): kepala miring sendiri dan berkedip sekali. Saat hidup: melompat dan menari dengan bunyi "klotak", atau melambai.
  - Klik hidung (`noseTarget`): setiap klik memanjang "boing"; klik ketiga tumbuh daun dan burung pipit hinggap; klik berikutnya "pop" kembali pendek. Sebagai anak manusia hidungnya tidak memanjang lagi (bersin kecil).
- **Geppetto** (`createGeppetto`): tinggi dan sedikit bungkuk, rambut putih mengembang, alis dan kumis putih melengkung, kacamata bulat kecil, kemeja krem, rompi hijau lumut, celemek kulit penuh serutan, celana abu-abu, baret cokelat, pensil di telinga, pahat. Idle: memahat dan sesekali meniup serutan. Klik: bersiul (not musik melayang) lalu meniup serutan, atau menggaruk kepala. `scratch()` dan `saw()` (gergaji kecil) dipanggil scene.
- **Chirp** (`createChirp`): jangkrik hijau berdiri tegak, kacamata baca, syal daun, antena panjang, di atas tumpukan dua buku. Klik: mengerik "cri-cri" lalu membetulkan kacamata, atau kaget melompat tinggi.
- **Stella** (`createStella`): peri kecil bercahaya hijau laut, rambut seperti nyala cahaya, sayap kunang-kunang, gaun bercahaya, tongkat ranting berujung bintang, melayang. Klik: berputar menaburkan debu bintang, atau mengayunkan tongkat.
- **Bruno** (`createBruno`): beruang cokelat besar, kepala beruang, topi kecil hijau, rompi merah berkancing emas, dasi kupu-kupu kuning. Klik: bersin besar "HAA-CHOO!", atau menangis haru dengan sapu tangan raksasa.
- **Big Blue** (`createBigBlue`): paus biru raksasa (sekitar 14 unit) berperut pucat, mata mengantuk, sirip, ekor lebar. Klik: menyembur air, menguap lebar, atau menepuk air dengan ekor.
- Menyusul: **Wick** (kelinci), penduduk desa (campuran manusia dan hewan).

## Aturan

- Semua desain sendiri, bukan tampilan film kartun mana pun.
- Scene interior membatasi putaran kamera (tidak 360°) supaya kamera tidak menabrak dinding; scene luar tetap 360°.
- Interior (bengkel Geppetto, perut paus) memakai potongan tetap seperti rumah boneka: hanya dinding depan yang dihilangkan dan tampil sebagai garis kerangka, bersama pintu dan jendelanya. Dinding lain solid. Tanpa dinding memudar menurut arah kamera (`createWorkshopRoom` dan `createOutline` di `rooms.js`).
- Klik hidung Pinocchio ada di setiap scene (memanjang "boing", daun dan burung, lalu "pop").
- Lokasi dipakai ulang: bengkel (scene 1, 2, 9), alun-alun desa (scene 3, 4).
- Aset cerita ini hanya ada di folder ini, dengan pohon sendiri (cemara Italia, zaitun, lemon), dan tidak mengimpor dari `stories/little-mermaid/` atau `stories/three-little-pigs/`.
- Aturan umum (ukuran minimal 1,4 unit, tokoh utama terbesar, reaksi tenang 1,6 sampai 2,6 detik, cinematic 10 detik, kamera maju 30% saat klik) sama dengan cerita lain (lihat `AGENTS.md`).

## Adegan

**scene1: The Woodcarver's Wish** (`workshop`, `workshop-scene.js`, `rooms.js`): Geppetto mengukir Pinocchio dan berharap ia menjadi anak sungguhan.

- Lokasi: bengkel Geppetto di sore keemasan, potongan tetap seperti rumah boneka (`workshop.js`). Dinding plester kuning hangat, atap genteng terakota dengan cerobong di atas perapian, lantai papan, balok kayu, jendela bulat di dinding belakang dengan sinar matahari sore, jendela persegi berdaun jendela hijau di dinding kanan. Dinding depan, pintu, jendela depan, dan lubang angin bundar hanya berupa garis. Kamera dekat ke bengkel (jarak sekitar 7,4) dan putarannya dibatasi sekitar 46° ke kiri dan kanan (`turnLimit`), jadi selalu melihat dari sisi depan yang terbuka dan tidak pernah menembus dinding. Di dalam: meja kerja dengan ragum, balok pinus, pahat, palu kayu, dan gergaji; serutan kayu di lantai; perapian batu dengan api, panci tembaga, dan lilin di rak; jam kukuk; rak mainan (kapal kecil, burung kayu, balok, gasing); kuda goyang; tempat tidur kecil berselimut tambal; tumpukan kayu; rak perkakas; bangku; meja cat di bawah jendela samping (pot cat, kuas, sketsa boneka) dan pot geranium di ambang jendela; kuda-kuda gergaji dengan papan; tumpukan papan; tong dan sapu; karpet bundar; lukisan berbingkai; rak dinding berisi stoples; lentera gantung dan ikatan daun kering di balok; kepala dan lengan boneka cadangan di meja; bola dan kereta mainan di lantai; tiga marionet tergantung di dinding; mantel Geppetto di gantungan. Di luar: halaman berbatu, rumah-rumah desa beratap genteng, pohon lemon dan zaitun, cemara Italia, bukit, dan bintang senja pertama di langit.
- Klik: Geppetto, tokoh utama (bersiul sambil memahat lalu meniup serutan, atau menggaruk kepala); Pinocchio berdiri di meja kerja, belum hidup (kepala miring sendiri dan berkedip, lalu Geppetto menggaruk kepala heran); hidung Pinocchio (memanjang "boing" tiga kali, daun dan burung pipit, lalu Geppetto memotongnya dengan gergaji kecil "zrrt" dan hidung kembali "pop"); jam kukuk (burung kayu keluar "koo-koo"); kuda goyang (bergoyang sendiri); kapal kecil di rak (layar terkembang, kapal terayun); perapian (api menari, percikan); serutan kayu (berputar terbang seperti pita); meja kerja (serutan beterbangan); marionet di dinding (menari di talinya); mantel di gantungan (berayun, kancing berkilau); jendela bulat (bersinar keemasan, bintang berkilau); tiga cemara Italia (bergoyang).
- Teks: "In a little village, an old woodcarver named Geppetto made a puppet out of pine wood. He called him Pinocchio. That night he looked at the stars and wished, 'If only he were a real boy.'"
- Cinematic: dari langit sore di atas atap desa, turun ke jendela bulat, mendekat ke meja kerja tempat Geppetto memahat Pinocchio, lalu berputar ke jendela dan bintang pertama.
