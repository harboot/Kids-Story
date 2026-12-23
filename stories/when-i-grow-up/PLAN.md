# When I Grow Up — Rencana cerita 10 profesi (Learning)

Status: **scene 1 The Firefighter, scene 2 The Doctor, scene 3 The Police Officer, scene 4 The Pilot, scene 5 The Builder, scene 6 The IT Engineer, scene 7 The Chef, scene 8 The Farmer, scene 9 The Teacher, dan scene 10 The Astronaut selesai** (2026-12-23). Semua scene dan thumbnail selesai.
Id cerita: `when-i-grow-up`. Judul tampil: **When I Grow Up** (usulan). Kategori: **Learning**.
Permintaan pengguna: 10 profesi (termasuk Builder dan IT), tiap profesi dibuka **cinematic dulu**, lalu **deskripsi**.

## 1. Alur tiap scene

1. **Cinematic profesi** (±12 detik, maks. 14): tokoh terlihat bekerja dari awal sampai tugasnya berhasil.
   Berakhir dekat, wajah tokoh terlihat tiga perempat.
2. **Deskripsi**: satu teks pendek di story card, tanpa navigasi, seperti Little Mermaid (keputusan pengguna, 2026-12-23).
3. **Bermain bebas**: putar scene dan ketuk benda. Satu **story tap** per scene mengulang momen utama profesi itu
   (ketukan pada tokoh utama atau alatnya).

Ketuk anak perempuan atau anak laki-laki: kamera pindah ke sudut pandang anak (sama untuk keduanya), kedua anak
menghilang, dan tombol BACK mengembalikan kamera, seperti di Dinosaur World (keputusan pengguna, 2026-12-23). Berlaku di semua scene.

Tidak ada tugas wajib, skor, lencana, atau menyeret benda (aturan Kids Story). Ide "membantu satu tugas" dari
obrolan awal menjadi story tap: anak mengetuk, lalu tugasnya terjadi.

## 2. Prinsip

- Teks dan UI bahasa Inggris sederhana, tanpa narasi suara, tanpa petunjuk tangan. Reaksi tenang 1,6–2,6 detik,
  benda yang bisa diketuk ≥ 1,4 unit, tokoh utama paling besar.
- Nada hangat dan aman: api kecil tanpa orang terjebak, dokter tanpa jarum suntik, polisi tanpa senjata.
- Tiap profesi punya tempat, waktu, dan warna sendiri supaya sepuluh scene tidak terasa sama.
- Tokoh profesi beragam: perempuan dan laki-laki, warna kulit dan usia berbeda. Desain asli, seragam tanpa logo nyata.
- Aset di `stories/when-i-grow-up/`; hanya `core/` yang dipakai bersama. Tubuh tokoh: Universal Humanoid.

## 3. Tokoh

- **Tokoh profesi** (utama, satu per scene, tanpa nama): disebut dengan profesinya, misalnya "the firefighter".
- **Dua anak** (perempuan berkuncir dan laki-laki berambut keriting): muncul di semua scene sebagai pengunjung yang
  menonton dan meniru gerakan. Diketuk: melambai atau meniru alat profesi itu. Mereka pengikat sepuluh scene.
- **NPC** per scene: rekan kerja dan warga, bergerak sendiri, tidak semua bisa diketuk.

## 4. Ringkasan

| # | Profesi | Id | Tempat | Suasana | Momen utama |
|---|---|---|---|---|---|
| 1 | Firefighter | `firefighter` | Jalan kota kecil | Sore jingga | Memadamkan api, menurunkan kucing |
| 2 | Doctor | `doctor` | Klinik anak (interior) | Pagi lembut | Memeriksa anak dan bonekanya |
| 3 | Police Officer | `police` | Perempatan kota | Siang cerah | Menyeberangkan anak-anak |
| 4 | Pilot | `pilot` | Bandara lalu langit | Matahari terbit | Lepas landas menembus awan |
| 5 | Builder | `builder` | Proyek jembatan | Pagi biru | Crane memasang bagian terakhir |
| 6 | IT Engineer | `it-engineer` | Studio komputer (interior) | Malam neon lembut | Menemukan bug, robot hidup lagi |
| 7 | Chef | `chef` | Dapur restoran (interior) | Hangat | Melempar dan memanggang pizza |
| 8 | Farmer | `farmer` | Ladang dan lumbung | Fajar ke siang | Benih tumbuh sampai panen |
| 9 | Teacher | `teacher` | Kelas (interior) | Pagi terang | Gunung api percobaan meletus busa |
| 10 | Astronaut | `astronaut` | Stasiun luar angkasa | Bintang dan Bumi | Memperbaiki panel surya |

## 5. Scene

scene1: The Firefighter (`firefighter`)
- Lokasi: jalan kota kecil dengan stasiun pemadam, truk merah bertangga, toko roti, pohon besar, hidran.
- Cinematic: lonceng berbunyi → pemadam meluncur di tiang dan memakai helm → truk melaju dengan lampu berputar →
  selang menyemprot api kecil di tong sampah sampai tinggal uap → tangga naik ke pohon, kucing dipeluk turun.
- Kamera: ikut turun di tiang, samping truk, rendah saat menyemprot, berakhir dekat pemadam dan kucing.
- Klik: pemadam (story tap: menyemprot, muncul pelangi), truk (lampu, sirene pelan), tangga (naik turun), hidran
  (percikan), kucing (mengeong, menggesek kaki), lonceng, anjing stasiun, dua anak.
- Teks: "Ding, ding, ding! The firefighter races to put out the fire. Then she helps a little cat down from the tree."

scene2: The Doctor (`doctor`) — selesai, diperluas atas masukan pengguna
- Lokasi: rumah sakit anak: ruangan tinggi dengan langit-langit tertutup, terbuka ke depan, lantai memanjang ke arah kamera.
  Bagian luar gedung: papan nama HOSPITAL, palang merah besar di atap, jendela lantai dua dengan pot bunga, pilar, bendera.
- Cinematic (13,4 dtk): gedung dari luar → anak laki-laki mendorong Teddy yang "sakit" di gerobak merah, anak perempuan
  menyusul → dokter menyapa → menggendong Teddy ke ranjang → stetoskop, hati besar berdenyut → plester bintang → bersorak.
- Klik: dokter (tiap ketukan satu pemeriksaan bergantian: senter ke mulut, palu kecil di lutut, suntik mainan lalu plester,
  stetoskop), Teddy, dua anak, perawat, jerapah, akuarium, kerangka, timbangan, papan tes mata, kuda goyang, boneka
  kelinci dan gajah, kursi roda dengan balon, hiasan gantung, ambulans.
- Teks: "Teddy does not feel well today. The doctor listens to his heart, thump, thump, and puts on a star bandage."

scene3: The Police Officer (`police`) — selesai
- Lokasi: perempatan kota siang hari: zebra cross di empat sisi, lampu lalu lintas, sekolah, pos polisi, taman dengan air
  mancur. Jalan bebas dari rumah dan pohon sampai ke kejauhan.
  Di kejauhan berdiri gedung-gedung tinggi kota; rumputnya bermacam hijau dengan garis pangkas, bunga, dan semak.
- Cinematic (13 dtk): lalu lintas ramai → polisi meniup peluit dan merentangkan tangan → mobil berhenti di garis → dua anak
  menyeberang di satu sisi, keluarga bebek di sisi lain → ibu menyeberang dan memeluk anaknya yang tersesat → polisi hormat.
- Kamera: dari atas perempatan turun ke peluit, melihat anak-anak, bebek, lalu pelukan ibu dan anak.
- Klik: polisi (story tap: mobil berhenti, bebek menyeberang balik), lampu lalu lintas, taksi, truk, van, mobil, bus
  sekolah, mobil polisi, helikopter, air mancur, bebek, ibu, anak kecil, dua anak.
- Teks: "Stop, cars! The police officer raises his arms so everyone can cross safely. He helps a lost child find Mum, too."

scene4: The Pilot (`pilot`) — selesai
- Lokasi: bandara kecil saat matahari terbit (terminal, menara, hanggar, landasan bebas, kota di kejauhan); setelah lepas
  landas scene berada di atas lautan awan dengan pesawat baling-baling terbuka di tengah.
- Cinematic (13,4 dtk): pilot memeriksa roda, memberi hormat, naik, memakai headset dan menyalakan panel → petugas mengayunkan
  tongkat menyala → pesawat melaju dan naik → keluar lewat celah awan ke cahaya emas.
- Klik: pilot (bergantian: berputar mengelilingi awan, terbang menembus tiga cincin, menggambar hati dari asap), baling-baling,
  awan berbentuk domba, paus, kelinci, dan siput, balon udara, tukang roti dan nenek di balon, angsa, pesawat kertas,
  dua anak (sudut pandang dari kursi belakang).
- Teks: "Seat belts on! The pilot checks every button, and the plane zooms up, up, up above the fluffy clouds."

scene5: The Builder (`builder`) — selesai
- Lokasi: lembah dengan sungai di antara dua desa, siang cerah: jembatan bata yang bagian tengahnya belum ada, crane menara,
  ekskavator, truk molen, dermaga kayu tempat builder bekerja, kincir angin, gedung kota di kejauhan.
- Cinematic (13,6 dtk): builder menunjuk gambar rencana → ekskavator menggali, molen berputar → dinding bata tersusun sendiri →
  crane mengangkat bagian tengah dan memasangnya, "klik" → tukang roti dan nenek dari dua desa bertemu di tengah.
- Klik: builder (bergantian: crane memasang gerbang bendera atau mengembalikannya, memalu rumah burung sampai burungnya
  muncul, dinding bata membongkar dan menyusun diri), crane, ekskavator, sopirnya, truk molen, gambar rencana (jembatan mini
  muncul), perahu, kincir angin, tukang roti, nenek, dua anak (sudut pandang anak).
- Teks: "Dig, lift, build! The builder follows the plan, piece by piece. Now the new bridge brings two villages together."

scene6: The IT Engineer (`it-engineer`) — selesai
- Lokasi: lab robot di malam berbintang, ruangan tinggi dengan atap tertutup dan jendela besar ke kota: meja tiga layar, layar
  dinding piksel, rak server, printer 3D, papan ide, tanaman, kucing. Gedungnya bertanda ROBOT LAB dengan kepala robot di atap.
- Cinematic (13,8 dtk): robot berputar-putar dengan lampu merah → engineer mengetik, balok kode melayang keluar → satu balok
  berkedip dan muncul kutu kecil yang lucu → kutu hinggap di tangannya lalu pindah ke tanaman → balok terpasang, cahaya mengalir
  lewat server ke robot → robot hijau dan menari.
- Klik: engineer (bergantian: balok kode bertukar tempat dan robot menari tarian baru, roket terbang keluar dari layar besar,
  printer 3D mencetak robot mainan), robot, kutu (bersembunyi), layar dinding (gambar berganti), server, papan ide, lampu, printer,
  drone, robot penyedot debu, kucing, coder di beanbag, dua anak (sudut pandang anak).
- Teks: "Oh no, the robot is all mixed up! The IT engineer finds a tiny bug in the code and fixes it. Beep, boop, hooray!"

scene7: The Chef (`chef`) — selesai
- Lokasi: restoran pizza di sore keemasan, dapur tinggi dengan atap tertutup: meja adonan, oven bata, kompor dengan tiga panci
  tembaga, meja tamu, jendela ke jalan dengan mobil lewat. Gedungnya bertanda PIZZA dengan kerai dan potongan pizza raksasa di atap.
- Cinematic (14 dtk): bel pesanan berbunyi → adonan diputar dan dilempar tinggi → saus, keju, dan sayur menari turun → pizza
  dibawa ke oven bata yang menyala → keluar keemasan dan mengepul, kembali ke meja, semua bersorak.
- Klik: chef (bergantian: melempar adonan dua kali, pizza baru dengan gambar senyum/hati/klasik, juggling tiga tomat), oven,
  panci (tutup menari), wajan gantung, keranjang sayur, penggiling lada, bel pesanan, asisten yang mengaduk sup, ibu dan nenek di
  meja tamu, dua anak (sudut pandang anak).
- Teks: "Spin, toss, catch! The chef makes a big round pizza with tomatoes, cheese and vegetables. Dinner is ready!"

scene8: The Farmer (`farmer`) — selesai
- Lokasi: pertanian di pagi cerah: ladang empat baris (wortel, kubis, labu, jagung), jalan tanah untuk traktor, lumbung merah, silo,
  rumah petani, kandang ayam, menara angin, ladang gandum, bukit, dan kota di kejauhan.
- Cinematic (13,9 dtk): ayam jago berkokok → petani berjalan menabur benih → menyiram, awan kecil menurunkan hujan → matahari
  melintas dua kali dan tanaman tumbuh → traktor datang membawa hasil panen, petani menggigit wortel.
- Klik: petani (bergantian: menyiram sampai ladang tumbuh lagi, panen yang melompat ke peti, memberi makan ayam), traktor, sopirnya,
  ayam betina (bertelur), ayam jago, sapi, anjing gembala, orang-orangan sawah, labu raksasa (ada tikus di dalamnya), menara angin,
  dua anak (sudut pandang anak).
- Teks: "Good morning, farm! The farmer plants tiny seeds and gives them water. Day by day, they grow into food for everyone."

scene9: The Teacher (`teacher`) — selesai
- Lokasi: ruang kelas tinggi beratap di pagi cerah, pintu di kiri, jendela ke taman bermain dan jalan bus sekolah. Gedungnya punya papan
  nama SCHOOL, pilar pensil raksasa, dan menara lonceng berjam.
- Cinematic (13,9 detik): lonceng menara berbunyi → dua anak masuk, guru melambai → guru menggambar burung di papan tulis →
  **burung kapur keluar dari papan** dan terbang mengelilingi kelas → murid menuang cairan ke gunung api, busa merah muda meluap →
  semua tertawa, murid pemalu mengangkat tangan.
- Klik guru, bergantian: gambar baru yang hidup (kupu-kupu, ikan, burung), gunung api, buku raksasa dengan istana pop-up.
- Klik lain: gunung api, buku raksasa, globe, tata surya, hamster, lonceng, balok huruf, dua murid. Dua anak: sudut pandang anak.
- Teks: "What will we learn today? The teacher draws, reads and makes a volcano go whoosh! Every question is a good question."

scene10: The Astronaut (`astronaut`) — selesai
- Lokasi: di luar stasiun luar angkasa. Bumi besar berputar di bawah, dengan bintang, matahari, Bulan, empat planet, komet, bintang jatuh,
  dan roket kargo. Kamera berputar bebas 360° ke samping dan ke atas/bawah, berpusat di stasiun (user, 2026-12-23).
- Cinematic (13,8 detik): pintu bundar terbuka → astronaut melayang keluar dengan tali pengaman → memperbaiki kotak panel surya →
  panel terbuka seperti lipatan kertas dan lampu stasiun menyala → kamera mendekat ke layar video besar: **dua anak di atap rumah
  mencoba topi sepuluh profesi** secara bergantian → kembali ke astronaut yang melambai.
- Klik astronaut, bergantian: salto pelan di bawah hujan bintang jatuh, memperbaiki panel lagi, panggilan video dengan sepuluh topi.
- Klik lain: Bumi (lampu kota menyala), matahari, Bulan, planet, badan stasiun, panel surya, lengan robot, satelit, robot kecil, tanaman, kawan di jendela.
  Dua anak: sudut pandang anak.
- Teks: "Floating high above Earth, the astronaut fixes the space station. What will you be when you grow up?"

## 6. Teknis

- Story card, `turnLimit` untuk interior, timeline, dan `mergeRigidParts` sudah ada di repo.
- Perlu dibuat: `workers.js` (tokoh dan seragam), `kids.js` (dua anak), `vehicles.js` (truk pemadam, mobil, pesawat, crane,
  traktor), `town.js` (jalan dan rumah untuk scene 1 dan 3), lalu satu set per scene.
- Anggaran per scene: 700 mesh dan 500 ribu segitiga; lampu tidak dibatasi.

## 7. Tahapan (satu PR per tahap)

1. Kerangka cerita, tokoh, dua anak, scene 1 Firefighter sebagai contoh gaya untuk ditinjau.
2. Scene 2–3 (Doctor, Police Officer).
3. Scene 4–5 (Pilot, Builder).
4. Scene 6–7 (IT Engineer, Chef).
5. Scene 8–9 (Farmer, Teacher).
6. Scene 10 (Astronaut, penutup) dan thumbnail.

## 8. Keputusan

- 2026-12-23 (pengguna): deskripsi cukup satu per scene, tanpa navigasi. Mulai tahap 1 dan scene 1.
- Judul **When I Grow Up** dan daftar 10 profesi dipakai seperti di atas; masih mudah diganti sebelum scene-nya dibangun.
