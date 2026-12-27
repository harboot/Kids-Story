# How Electricity Reaches Our Homes: catatan kode

## Aturan

- Kategori Learning; Niko dan Lumi adalah karakter asli. Lumi robot khayalan yang memakai baterai, bukan listrik dari rumah.
- Presentasi listrik berupa simulasi aman; tidak ada kabel terbuka, stopkontak interaktif, atau anak yang memperbaiki instalasi listrik.
- Judul dan teks tersedia dalam bahasa Inggris dan Indonesia.

## Kamera

- Scene rumah boneka: dinding depan, pintu, jendela dan atap pelana berupa wireframe non-interaktif; tiga dinding memiliki bukaan nyata. Scene 9 memakai denah persegi empat ruang dengan dinding dan atap wireframe agar kamera bebas berputar 360° mengelilingi pusat rumah. Scene 10 tetap di sisi depan ruang keluarga.

## Tokoh

- `characters.js`: Niko menggunakan Universal Humanoid; Lumi adalah robot berbentuk bulat dengan lampu indikator yang tetap hidup ketika listrik rumah padam.

## Modul bersama

- `props.js`: kit bentuk low-poly untuk scene baru; `neighborhood.js`: lingkungan sampai cakrawala, menggunakan `core/outside.js`.
- `audio.js`, `music.js`: efek dan musik asli menggunakan engine skor yang sudah ada.

## Scene

- Scene 1: cahaya bulan dan warna langit sedikit lebih terang saat padam; kunang-kunang bergerak independen dari kelistrikan kota. Scene 8 mempertahankan warna langit yang sama.

### Scene 1: A World Without Electricity (`power-outage`)

- `city-night-scene.js`: Niko dan Lumi berjalan di plaza pedestrian tengah kota malam. Gedung tinggi, neon kotak pertokoan, layar iklan logo asli Harboot dan lampu jalan serentak padam, termasuk jendela gedung jauh. Kota tetap padam setelah cinematic; cahaya bulan, Lumi berbaterai dan tiga senter genggam milik NPC menjaga plaza terlihat. Lima NPC berjalan saat kota terang, lalu berhenti dan bereaksi. Niko dan Lumi ingin mencari tahu asal listrik, menuju Scene 2. Tap Niko mengulang cinematic; tap lampu, neon, layar, NPC dan Lumi memberi reaksi. Model rumah dan perangkat lama tetap tersedia di `home-scene.js` untuk Scene 9–10.
- `night-city.js`: jalan hingga cakrawala, gedung bertingkat, pertokoan dengan etalase, neon, layar logo, trotoar dan lampu. Semua materi bercahaya terhubung ke satu status daya; kamera berputar di plaza dengan clearance gedung.

### Scene 2: Power from Water (`hydropower`)

- `hydro-model.js`: potongan pembangkit disederhanakan untuk anak; aliran biru menuju runner, poros bersama memutar rotor generator, indikator kuning menunjukkan keluaran listrik. Bukan instalasi yang terbuka untuk pengunjung.
- `hydro-valley.js`: area pengunjung berpagar, bendungan, waduk, sungai dan desa. Bendungan dan platform turbin menyatu di atas fondasi beton, dengan saluran intake dari waduk melalui bukaan bendungan menuju penstock dan tailrace menurun langsung ke sungai; dek pengunjung berada di samping, tidak melintang di atas outlet. Ketinggian kamera mengikuti `hydroGround`. Pose normal mendekat sekitar 40% ke runner; arus permukaan di waduk, sungai, pelimpah dan buih hilir bergerak terus; arus di intake dan tailrace terhubung ke aliran model.
- `hydro-scene.js`: aliran mulai sebelum generator dan lampu desa; simulasi dapat diulang melalui pintu air.

### Scene 3: Power from Wind (`windpower`)

- `wind-model.js`: tiga bilah taper dengan satu poros horizontal; generator direct-drive dipotong di sisi untuk memperlihatkan stator dan rotor. Putaran poros dan rotor sama, indikator hanya menyala ketika rotor bekerja.
- `wind-farm.js`: ladang angin dengan turbin utama 2.5× dan turbin latar lebih dari 2×; Niko dan Lumi berada di dek observasi edukatif berpagar pada ketinggian 19.65, di belakang bidang rotor, bukan pada bilah. Dek memiliki lantai tunggal tanpa lapisan coplanar dan terpisah dari nacelle; posisi kedua tokoh di tengah dek. Turbin utama memiliki detail baut, sambungan menara, ventilasi, hub dan warna ujung bilah. Kamera mendekat ke kedua tokoh; windsock, gardu; turbin jauh memakai geometri bilah yang sama. Riak angin adalah ilustrasi, bukan partikel nyata.
- `wind-scene.js`: opening dan tap cerita memperagakan angin → turbin → generator. Kamera 360° dengan `windGround`.

### Scene 4: Power from the Sun (`solarpower`)

- `solar-model.js`: panel fotovoltaik enam modul dengan sel biru, rangka dan penyangga, inverter tertutup dan lampu demonstrasi. Garis kuning sinar dan garis hijau keluaran listrik adalah visualisasi edukatif. Tidak ada turbin, kabel terbuka, atau baterai yang menyimpan daya.
- `solar-farm.js`: barisan panel di ladang surya, jalan, desa, bukit, awan dan matahari. Awan menutupi matahari saat demonstrasi; daya berkurang ketika cahaya berkurang.
- `solar-scene.js`: kamera 360°, cinematic dan tap ulang panel memperlihatkan awan lewat, sinar matahari kembali, dan lampu bertambah terang. Inverter, lampu, Niko dan Lumi juga dapat ditap. Memakai musik tema rumah yang sudah ada.

### Scene 5: Power from Steam (`steampower`)

- `steam-model.js`: model simulasi siklus uap tertutup berskala 2× di scene (AR tetap skala lama), bukan rancangan ketel tekanan. Pemanas berpendar, air mendidih, aliran uap putih (visualisasi), tiga tingkat runner pada satu poros, rotor generator, indikator listrik, kondensor dan aliran air kembali berwarna biru. Detail tambahan pada pengikat, kumparan dan penukar panas.
- `steam-plant.js`: halaman pengunjung di pembangkit, balai turbin, menara pendingin dengan kabut air putih, jalan dan desa. Niko/Lumi di area demonstrasi, tidak mengoperasikan peralatan asli.
- `steam-scene.js`: cinematic dan tap berulang menunjukkan panas → uap → turbin → listrik → kondensasi. Tiga reaksi tambahan pada turbin, generator, kondensor; kamera normal 30% lebih dekat dan tetap 360°. Musik memakai tema air yang sudah ada.

### Scene 6: The Generator (`generator`)

- `generator-model.js`: generator AC potongan terbuka berskala 2× pada scene, dengan detail baut bingkai, kutub magnet, kumparan dan penggerak (AR tetap skala lama); magnet dua kutub merah-biru, delapan kumparan tembaga tetap, poros dan roda penggerak satu fase rotasi. Garis medan magnet ikut berputar dan tetap terlihat saat diam; indikator kumparan dan gelombang tegangan AC merupakan visualisasi edukatif. Amplitudo dan terang lampu mengikuti kecepatan rotor.
- `generator-park.js`: taman sains dengan pusat edukasi, plaza, patung energi, pepohonan dan pemukiman. Niko/Lumi berada di depan model, bukan mengoperasikan mesin asli.
- `generator-scene.js`: cinematic dari penggerak ke rotor dan meter; tap rotor mengulang siklus lambat → cepat; kumparan menyoroti medan magnet, penggerak/meter mempercepat demonstrasi, lampu dapat diredupkan sementara. Kamera normal 30% lebih dekat dan tetap 360°. Musik memakai tema angin yang sudah ada.

### Scene 7: The Power Lines (`powerlines`)

- `grid-model.js`: jaringan listrik edukatif berurutan dari pembangkit, transformator step-up, tiga menara transmisi rangka baja dengan konduktor melengkung, transformator step-down, tiang distribusi lebih pendek, dan lampu bangunan. Penanda emas adalah visualisasi perpindahan energi, bukan arah pergerakan elektron.
- `grid-landscape.js`: dek observasi berpagar di tengah plaza persegi, jalan, sungai berarus, ladang, desa dan jaringan di kejauhan. Tokoh tidak menyentuh saluran asli; semua tap adalah pada simulasi edukatif.
- `grid-scene.js`: tata letak mengelilingi dek persegi, dari sumber di kiri depan hingga kota di depan; kabel dan penanda mengikuti sambungan yang diputar. Kamera normal lebih dekat dengan Niko/Lumi sebagai pusat orbit; cinematic mendekat mengikuti sumber, step-up, kabel transmisi, step-down, distribusi dan kota sesuai animasi listrik; tap menara utama memutar ulang urutannya. Kamera 360° dan semua tahap punya reaksi. Menggunakan musik tema air yang sudah ada.

### Scene 8: Electricity in Our Town (`townpower`)

- `town-model.js`: alun-alun kota malam, toko, rumah, klinik, gedung kantor, lampu jalan, lampu lalu lintas dengan dua mobil yang melambat dan berhenti saat merah, serta air mancur berpumpa. Warna lampu dan indikator adalah simulasi edukatif. Tap gedung meredupkan jendela, bukan memadamkan peralatan medis; tap lampu lalu lintas meminta fase kuning yang aman; tap air mancur mengurangi aliran.
- `town-world.js`: kota luas dengan langit malam yang sama seperti Scene 1, cahaya bulan redup, jalan hingga cakrawala, gedung dan permukiman dengan jendela emissive yang mengikuti daya. Rumah dan pohon berada di luar jejak jalan, termasuk margin atap dan tajuk. Niko/Lumi di plaza pejalan kaki.
- `town-scene.js`: cinematic memperlihatkan lampu jalan → gedung → lalu lintas → air mancur. Tap lampu jalan memutar ulang demonstrasi. Kamera 360°; memakai tema rumah yang sudah ada.

### Scene 9: Electricity at Home (`homepower`)

- `house-model.js`: rumah boneka persegi dengan empat kuadran: kamar tidur, ruang keluarga, dapur dan area cuci, masing-masing menghadap sisi berbeda. Meteran tertutup, atap/dinding/pintu/jendela wireframe, lantai ruang berbeda dan lorong pusat. Lampu interior kulkas menyala hanya saat pintu terbuka dan daya tersedia. Lampu meja, laptop, kipas, TV, lampu ruang, kulkas, microwave dan mesin cuci memiliki reaksi; putaran kipas, turntable dan drum menggambarkan kerja motor listrik. Jendela alat berupa potongan edukatif, bukan alat tanpa pelindung. Pintu kulkas yang terbuka adalah demonstrasi isi kulkas, bukan gerakan yang disebabkan listrik.
- `house-scene.js`: cinematic 14 detik zoom dekat ke kamar tidur, ruang keluarga, dapur saat kulkas terbuka dan ruang cuci; Niko memutar ulang demonstrasi. Kamera normal lebih dekat serta mengorbit 360° dengan pusat empat ruang sebagai pivot dan Niko/Lumi di lorong tengah; lampu, kipas dan TV menggunakan ulang model lama. Musik tema rumah yang sudah ada. Diorama penutup tetap menggunakan tata letak linier miniatur yang sudah ada dengan lampu interior kulkas.
- Model peralatan dan meteran adalah simulasi, bukan petunjuk mengoperasikan instalasi listrik. Ukuran alat adalah pengecualian dari aturan ukuran tokoh demi proporsi rumah.

### Scene 10: Saving Energy (`saving-energy`)

- `saving-model.js`: kembali ke ruang keluarga pada siang hari. Tirai bergerak membuka jendela sehingga cahaya alami masuk; lampu, TV dan kipas bisa dimatikan atau dinyalakan lagi dengan tap. Display edukatif memperlihatkan tiga indikator perangkat yang aktif dan daun hijau ketika penggunaan berkurang; bukan meter watt, skor, atau petunjuk memutus listrik rumah. Hanya perangkat yang sedang tidak diperlukan dimatikan.
- `saving-scene.js`: cinematic 13.5 detik membuka tirai, mematikan lampu, TV dan kipas, kemudian kembali ke Niko/Lumi. Tap pada alat menyimpan status hingga tap berikutnya; Niko mengulang demonstrasi. Kamera tetap di sisi depan rumah; menggunakan model ruang keluarga dan musik yang sudah ada.
- Penghematan listrik juga ditampilkan pada akhir diorama AR penutup; kulkas tetap menyala sebelum siklus peragaan diulang.

### Scene 11: The Complete Story (`full-story`)

- `reading.js`: halaman bacaan bersama dari CORE; enam bagian merangkum semua sepuluh scene, lima fakta dan sumber EIA/DOE; terjemahan Indonesia di `lang/id.js`.
- `ar-journey.js`: satu diorama otomatis, lebar awal 106 cm, empat pembangkit di kiri (air, angin, surya dan uap), gardu step-up, dua menara dan gardu step-down di tengah, kota dan rumah boneka di kanan. Keempat sumber memasok jaringan secara paralel. Penanda emas menunjukkan perpindahan energi, bukan partikel elektron atau ukuran teknik nyata.
- Siklus 28 detik: pembangkit mulai bekerja, penanda transmisi dan distribusi bergerak, lampu kota dan peralatan rumah menyala, lalu beberapa peralatan rumah yang tidak diperlukan dimatikan. Mode reduced motion memperlihatkan keadaan akhir tanpa gerak. Bayangan lembut dan kontrol ukuran/rotasi memakai CORE.
- Keputusan pengguna: AR tampil pada Scene 2–6 dan halaman penutup, dengan model dan label sesuai scene. Adapter lain tetap tersedia untuk pengujian modul.

## Penutup dan AR

- Semua 10 scene interaktif dan halaman penutup selesai. Tombol AR tersedia pada Scene 2–6 dan `full-story` pada perangkat yang mendukung.
