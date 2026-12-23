# When I Grow Up — isi kode

Rencana sepuluh scene ada di `PLAN.md`. Tiap scene: cinematic profesi, satu deskripsi pendek di story card
(tanpa halaman/navigasi), lalu bermain bebas dengan satu story tap.

## Modul bersama

- `people.js` — `createPerson`: satu pembuat tokoh (Universal Humanoid) untuk semua orang. Pose dicampur 0..1 lewat `travel`
  atau reaksi ketukan: walk, wave, cheer, clap, salute, sit, slide, hose, carry, lean, listen, whistle, stop. Profesi baru menambah pose di sini bila perlu.
- `cast.js` — `LOOKS` (pekerja dan warga, lengkap dengan seragam) dan `createChild` (anak perempuan berkuncir, anak laki-laki
  berambut keriting). Dua anak hadir di setiap scene: `hat` memberi topi mainan profesi itu, `copies` pose yang mereka tiru.
- `vehicles.js` — `createVehicle`: car, taxi, van, lorry, bus, police. `ambient.js` — burung, kupu-kupu, dan pembantu reaksi ketukan.
- `childrenView` (cast.js) — `humanView` untuk story shell: ketuk salah satu anak membuka satu sudut pandang bersama (`eyes` di
  LAYOUT tiap scene) dan kedua anak disembunyikan. Scene baru wajib memberi `eyes`.
- `pets.js` — kucing dan anjing stasiun. `sky.js` — langit gradasi, matahari, awan. `audio.js` — suara; `music.js` — musik per adegan.

## Scene 1 — The Firefighter (`firefighter`)

- `town.js` — jalan kota kecil saat sore: stasiun pemadam dengan menara tiang dan lonceng, pohon platan emas, toko, rumah,
  lampu, bangku. `townGround` adalah tinggi yang harus dihindari kamera.
  Rumah, pohon, dan bukit (`HOUSES`, `TOWN_TREES`, `TOWN_HILLS`) tidak boleh menyentuh jalan; tesnya memeriksa ini.
- `street-life.js` — yang bergerak sendiri: mobil kuning dan van bunga di lajur jauh (menunggu di zebra cross sampai opening
  selesai), balon udara, kawanan burung, merpati, kupu-kupu, daun gugur. Mobil, van, balon, dan merpati bisa diketuk.
- `sky.js` — tiga lapis awan (33 awan) yang bergerak dengan kecepatan berbeda, dipakai scene 1 dan 2.
- `fire-truck.js` — truk dengan kabin terbuka, pintu, lampu putar, tangga dua bagian dan keranjang yang selalu datar
  (`aimLadder` menghitung arah tangga untuk sebuah titik).
- `fire-effects.js` — api, asap/uap, semburan air, pelangi.
- `firefighter-scene.js` — opening 14 dtk: lonceng, meluncur di tiang, naik truk, memadamkan api di tempat sampah, naik
  keranjang ke pohon, membawa kucing turun. Story tap (pemadam): tempat sampah berasap lagi, ia menyemprot, muncul pelangi.
- Klik lain: sopir truk, dua anak (meniru menyemprot / memberi hormat), tukang roti, nenek, kucing, anjing, truk (lampu dan
  sirene), tangga (keranjang naik turun), lonceng, pohon, tempat sampah, hidran.
- Kamera setelah opening berputar mengelilingi pemadam (`FIRE_POSE`).

- Selama api menyala, anjing menghadap tong dan menggonggong (`watchFire`, `pet.bark`).

## Scene 2 — The Doctor (`doctor`)

- `clinic.js` — ruangan rumah sakit (tinggi 6,6, langit-langit tertutup, dinding sampai `front`, lantai sampai `floor`) dan
  `createBuilding` untuk bagian luar gedung. Benda yang bereaksi memakai `react`. `clinicGround` untuk tes kamera.
- `teddy.js` — Teddy si pasien (`poorly`, `glad`, `bandage`), gerobak merah, bentuk bintang dan hati.
- `doctor-scene.js` — opening 13,4 dtk: Teddy datang di gerobak, dokter membungkuk menyapa, menggendongnya ke ranjang,
  mendengar jantungnya (hati besar berdenyut), menempel plester bintang. Tiap ketukan dokter
  menjalankan pemeriksaan berikutnya (`EXAM.order`): senter, palu, suntik, stetoskop. Tidak berselang-seling dengan reaksi biasa.
- Pose `reach` (people.js) mengulurkan alat di tangan kanan; sudut `aim` dicocokkan supaya ujung alat tepat di mulut, lutut,
  atau lengan Teddy. Kalau posisi Teddy atau `EXAM.stand` berubah, sudutnya perlu dicocokkan lagi (tesnya memeriksa jaraknya).
- Selang stetoskop adalah manik-manik instanced dari leher dokter ke tangannya, dihitung tiap frame saat pose `listen`.

## Scene 3 — The Police Officer (`police`)

- `crossroads.js` — perempatan (`createCrossroads`: gedung, lampu lalu lintas, air mancur, helikopter), lalu lintas
  (`createTraffic`: mobil menjaga jarak dan berhenti di garis selama `hold`; yang terlalu dekat untuk mengerem lewat dulu)
  dan keluarga bebek di jalur melingkar (`createDucks`). Kendaraan berjalan di lajur kiri.
- Tidak ada rumah, pohon, atau bukit di kedua jalan, dan tidak ada yang menyeberang di depan mobil berjalan; tesnya memeriksa ini.
- `skyline.js` — gedung tinggi di kejauhan (`TOWERS`) dan rumput berwarna (`createMeadow`: warna per segi, rumpun, bunga, semak).
- `police-scene.js` — opening 13 dtk (`POLICE_STEPS`). Story tap (polisi, 9 dtk): mobil berhenti, bebek menyeberang balik.

## Scene 4 — The Pilot (`pilot`)

- Pesawat selalu diam di titik asal (hanya miring); dunianya yang bergerak. Saat lepas landas grup bandara bergeser ke belakang dan
  turun, lautan awan turun melewati pesawat, celahnya menutup, lalu bandara disembunyikan.
- `plane.js` — pesawat dan kursinya; koordinat di `cabin`: x kiri pesawat, z depan. Pilot dan dua anak ada di dalam `cabin`.
- `airport.js` — bandara. Landasan harus bebas di sepanjang x (`AIRPORT.clear`, tesnya memeriksa). Memakai `skyline.js`.
- `above-clouds.js` — laut awan, awan berbentuk hewan, balon, angsa, pesawat kertas; `rise`, `near`, `closed`, `turn`, `flow`.
- `pilot-scene.js` — tiap ketukan pilot menjalankan penerbangan berikutnya (`FLIGHTS.order`): turn, rings, heart.

## Scene 5 — The Builder (`builder`)

- `building-site.js` — lembah, sungai (sepanjang z), jembatan (sepanjang x, `bridgeHeight` = tinggi dek), dinding bata (`built` 0..1),
  bagian tengah (`middle`), dermaga, gambar rencana, perahu, kincir. Sungai dan jalan harus bebas (tesnya memeriksa).
- `machines.js` — crane (`aim(x, y, z)` membawa kait ke titik itu; `load` menggambar tali), ekskavator (`dig`), molen (`mix`).
- `builder-scene.js` — tiap ketukan builder menjalankan pekerjaan berikutnya (`JOBS.order`): gate, birdhouse, bricks. Gerbang bendera
  berpindah antara jembatan dan tumpukan di tepi kanan. Palu memakai pose `reach` dengan sudut yang sama seperti palu dokter.
- `createJoinIn` (people.js) — orang di sekitar ikut bersorak tanpa gerakan menumpuk dengan reaksi ketukannya sendiri (scene 4 dan 5).

## Scene 6 — The IT Engineer (`it-engineer`)

- `lab.js` — ruangan, fasad, kota malam, dan semua properti. `code` = balok kode (`out`, `bad`, `order` → `next` lewat `swap`);
  `picture(nama)` membalik piksel layar dinding (`PICTURES`, 14 x 9 huruf warna); `flow` = cahaya dari kode ke robot.
- `robot.js` — robot (`mood` 0 merah..1 hijau, `dance`, `twirl`, tiga tarian di `DANCES`), kutu (`at`, `size`), roket.
- `it-scene.js` — tiap ketukan engineer menjalankan ide berikutnya (`IDEAS.order`): dance, rocket, print. Mainan hasil cetak tetap ada
  sampai pencetakan berikutnya.
- `addSky` punya pilihan `clouds` (warna awan malam); `addLetters` di clinic.js dipakai juga untuk papan nama lab.

## Scene 7 — The Chef (`chef`)

- `kitchen.js` — ruangan, fasad, jalan di balik jendela, dan properti. `fire`, `ring`, `steam` + `hot` digerakkan oleh scene.
- `pizza.js` — pizza (`spread`, `fall`, `baked`, `size`, `layout`), susunan topping di `TOPPINGS` (24 buah tiap gambar), adonan, tomat juggling.
- `chef-scene.js` — tiap ketukan chef menjalankan trik berikutnya (`TRICKS.order`): toss, picture, juggle.
- Pose baru `raise` (people.js): kedua tangan tinggi di depan untuk mengangkat sesuatu.

## Scene 8 — The Farmer (`farmer`)

- `farm.js` — tanah, bangunan, awan hujan, peti panen, dan properti. `rain`, `crow`, `days` (matahari melintas sekali per hari) digerakkan
  oleh scene. Jalan traktor harus bebas (tesnya memeriksa).
- `crops.js` — empat baris tanaman (`grow[baris]` 0..1, `pick` menerbangkan wortel dan labu ke peti), percikan air dan benih.
- `farm-life.js` — traktor dengan gerobak (`x`, `run`), sapi, lima ayam (`feed` membawa mereka ke makanan).
- `farmer-scene.js` — tiap ketukan petani menjalankan pekerjaan berikutnya (`CHORES.order`): water, harvest, feed.
- `createMeadow` punya pilihan `level(x, z)` untuk meratakan lereng jauh di jalur jalan.

## Scene 9 — The Teacher (`teacher`)

- `classroom.js` — gedung sekolah, kelas, dan properti yang bisa diketuk. `foam`, `whoosh`, `open` (buku), dan `ring` (lonceng) digerakkan
  oleh scene. Pesawat kertas dan bus sekolah bergerak terus.
- `chalk.js` — `DRAWINGS` adalah garis gambar kapur; `drawn` dan `there` mengatur titik kapur di papan, `fly` menampilkan makhluknya.
  Gambar baru perlu garis di `DRAWINGS` dan makhluk dengan nama yang sama.
- `teacher-scene.js` — tiap ketukan guru menjalankan pelajaran berikutnya (`LESSONS.order`): draw, volcano, read.

## Scene 10 — The Astronaut (`astronaut`)

- Kamera berputar bebas ke segala arah (`freeOrbit` di `ASTRONAUT_POSE`, `core/free-orbit.js`), berpusat di stasiun. Jalurnya lebih lebar
  ke samping karena stasiunnya lebar; benda baru di dekat stasiun harus tetap di dalam jalur itu (`tests/free-orbit.test.mjs`).
- `earth.js` — Bumi: `earth-day.webp` (warna) dan `earth-info.webp` (merah lampu kota, hijau laut, biru awan), sisi siang dan malam menurut
  arah matahari (`SUN`). Kedua gambar dibuat dari Natural Earth (domain publik, npm `world-atlas`) dengan skrip `bake.py` di file project
  `kids-story/when-i-grow-up/earth-source/`.
- `solar-system.js` — langit: Bima Sakti, bintang, matahari, Bulan, Mars, Jupiter, Saturnus, Neptunus (`PLANETS`), komet, dan batu-batu.
- `space.js` — benda di dekat stasiun: bintang jatuh (`shower`), roket kargo, satelit, dan robot kecil (`joy`).
- `station-back.js` — sisi belakang, atas, dan bawah stasiun: modul panjang, kapal yang merapat, radiator, tangki.
- `space-station.js` — stasiun di belakang z = -3 dan panel surya di depan. `hatch`, `wing`, dan `power` (0..1) digerakkan oleh scene;
  `tie` menggambar tali pengaman ke punggung astronaut.
- `astronaut-scene.js` — astronaut berada di dalam grup `Floating astronaut` (titik putar di pinggang), jadi salto memutar grup itu.
  Tiap ketukan menjalankan kegiatan berikutnya (`WALKS.order`): flip, mend, call.
- `cast.js` — anak dengan `hat: 'all'` punya sepuluh topi (`TOY_HATS`); `gear.wear(index)` memilih satu.
