# Wright Brothers: The Invention of the Airplane: catatan kode

Kategori Great People (`people`): kisah nyata. Sepuluh scene direncanakan; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Fakta harus sesuai sumber (daftar sumber ada di rencana cerita di file proyek). Dot, percakapan, dan mainan lain di
  ruangan adalah rekaan dan tidak boleh mengubah fakta. Tulis "terbang dengan mesin", bukan "orang pertama yang terbang".
- Dekor kaya dan banyak orang di sekitar (kebiasaan yang disukai pengguna di cerita Tokoh lain).

## Kamera

- Kedua kakak beradik menjadi pusat kamera (`brothersPose` di `camera.js`).

## Tokoh

- `people.js` — `createPerson` (`wilbur`, `orville`, `father`, `mother`, `katharine`), saluran pose di `POSES`; `hop` melompat kecil.
  Wilbur selalu lebih tinggi daripada Orville.
- `dot.js` — `createDot`: burung pipit rekaan yang ada di setiap scene (`fly`, `look`). Ia lebih kecil daripada batas ukuran
  tokoh (`scenery` di tes), dengan kotak sentuh yang besar.

## Modul bersama

- `props.js` — `createKit`: pakai ini, bukan `createSceneKit`. `mesh` dari CORE tanpa skala menghasilkan NaN (benda tak terlihat).
- `flying-toy.js` — `createFlyingToy` (helikopter Pénaud: gabus, bambu, kertas, karet) dan `flightAt`, jalur satu penerbangan.
  Baling-balingnya mesh bernama, bukan grup, karena berputar lebih cepat daripada batas sendi di tes.
- `parlour.js` — ruang keluarga, malam di luar, dan `parlourGround`.
- `hill.js` — bukit di atas Richmond (`hillHeight`, `hillGround`), kota, kereta uap; `hill.wind.gust` menguatkan angin.
- `kite.js` — `createKite` dan `modelKite`: rangka tipis yang melengkung ditiup angin (fakta dari Kelly), jangan dibuat kaku.
- `bicycle.js` — `createBicycle` dan ukuran `BIKE`; pose `ride` di `people.js` menghitung tangan ke setang dan kaki ke pedal dari `BIKE`.
  Roda adalah mesh bernama, dan `gear` menjaga putaran pedal di bawah batas sendi di tes.
- `street.js` — sudut kota Dayton, bengkel terbuka ke depan, trem listrik, dan `streetGround`.
- `twist.js` — `createTwister`: satu aturan puntir untuk kotak (`createTwistyBox`) dan layang-layang (`createTwistKite`), serta burung
  yang melayang (`createSoarer`). Sayap yang tepi depannya terpuntir turun akan miring ke bawah; jangan dibalik.
  `size: GLIDER` membuat pesawat luncur tahun 1900; sayap kemudi di depan condong turun supaya wajah Tom terlihat.
- `beach.js` — bukit pasir Kitty Hawk (`beachHeight`, `beachGround`), laut, tenda yang diikat ke pohon ek; `beach.air.gust` menguatkan angin.
- `tunnel.js` — `createWindTunnel`: terowongan angin 1901, sayap mungil (`WINGS`, `lift` 0..1), dan jarum timbangannya. Kipas dan puli
  adalah mesh bernama karena berputar lebih cepat daripada batas sendi di tes.
- `workshop.js` — bengkel malam musim gugur (`workshopGround`), mesin bensin dengan poros dan sabuk; topi dan kertas ikut angin terowongan.
- `flyer.js` — `createFlyer`: Flyer 1903 (`FLYER`), depan = +z; baling-baling adalah mesh bernama karena berputar cepat.
- `flats.js` — pasir Kill Devil Hills, rel peluncur (`RAIL`, `railSpot(s, side)`), dua gudang kayu, kain tanda, pengukur angin.
- `prairie.js` — padang Huffman (`CIRCLE`, `prairieGround`), menara katapel, pagar, sarang burung, sarang lebah, trem.
- `sky.js` — langit senja, awan yang bisa diketuk (`CLOUDS`), ladang jauh di bawah.
- `racecourse.js` — pacuan Hunaudières: tribun dengan penonton instanced (topi naik saat `excited`), balon, lapak roti.
- `ar-adapter.js` — AR halaman penutup: `AR_STAGES` berganti otomatis di satu lingkaran kecil (`AR_FLIGHT`, `AR_SCALE` meter per satuan).
- `field.js` — lapangan di dekat seminari di Dayton, dan `fieldGround`.
- `music.js` — nada kakak beradik (`RISE`) ikut di setiap scene.

## Scene

### Scene 1: The Little Flying Toy (`toy`)

- Ruangan rumah boneka, terbuka ke depan (`turnLimit` .8). Mainan tersembunyi (`shown` 0) sampai Ayah membuka tangannya.
- Ketukan pada mainan bergantian: terbang ke langit-langit, lalu berputar di tempat.

### Scene 2: Kites for Everyone (`kites`)

- Ujung tali mengikuti pergelangan tangan kanan pemilik layang-layang (pose `point`), jadi reaksi mereka hanya `wave` (tangan kiri)
  dan `hop`. Ketukan cerita pada Orville membuat semua layang-layang berputar bergantian.
- Wilbur (15) lebih tinggi daripada Orville (11): pengecualian ukuran tokoh utama. Orang digabung dengan `mergeColoredParts`.

### Scene 3: The Bicycle Shop (`bicycles`)

- Mulai scene ini kakak beradik sudah dewasa: `mechanic` (Orville, berkumis) dan `builder` (Wilbur, tanpa kumis), sekitar tahun 1896.
- Ketukan cerita pada Orville: ia bersepeda berkeliling lewat `RIDE`. Jalur ini harus bebas dari orang dan bengkel (ada tesnya).
- Tangan Orville mengikuti gagang pompa lewat `pumping`. Bengkel juga berisi mesin cetak karena mereka memang punya usaha cetak.

### Scene 4: The Twisty Box (`box`)

- Orville sengaja tidak ada: menurut sumber ia sedang berkemah saat Wilbur menerbangkan layang-layang ini.
- Empat tali selalu dari ujung dua tongkat di tangan Wilbur ke sudut depan sayap; `travel.twist` menggerakkan tangan, tongkat, dan sayap.
- Ketukan cerita pada Wilbur: miring ke dua sisi, lalu menukik sementara anak-anak tiarap (pose `prone`).

### Scene 5: Camp in the Sand (`camp`)

- Pesawat luncur diterbangkan seperti layang-layang: dua tali dari tangan tiap kakak beradik ke ujung sayapnya, Tom Tate tiarap di sayap bawah.
- Tom adalah anak dari grup pesawat (`lying`), jadi ia ikut bergerak. Ketukan cerita pada Wilbur memanggil angin kencang lagi.
- Mesin jahit milik Addie Tate benar dipakai untuk kain sayap; istana pasir, kuda poni, dan perahu penolong adalah hiasan.

### Scene 6: Wind in a Box (`wind`)

- Terowongan asli berkaca di atas saja; di sini sisi depannya juga kaca supaya pembaca bisa melihat ke dalam.
- Tiga sayap diuji bergantian dan jarum naik setiap kali; sayap panjang dan ramping (`BEST`) menang. Ketukan cerita mencoba sayap berikutnya.
- Bengkel ini rumah boneka yang terbuka ke depan (`turnLimit`). Charlie Taylor adalah montir asli mereka.

### Scene 7: Twelve Seconds! (`first-flight`)

- Posisi semua ditentukan jarak `along` di sepanjang garis rel; truk berhenti di ujung rel, Flyer mendarat di `LANDING`.
- Orville anak dari Flyer (tengkurap). Wilbur berlari di samping ujung sayap. Ketukan cerita: Flyer dibawa kembali lalu terbang lagi.
- Kamera foto John Daniels adalah target ketuk sendiri (`camera`).

### Scene 8: Around the Cow Field (`circle`)

- Flyer mengikuti lingkaran `CIRCLE`, mulai dan selesai di truknya. Sapi (`COWS`) digiring ke tepi dulu.
- `hold` baru kembali ke 0 pada `b + edge`: jendela sorak harus selesai sebelum jam adegan habis.

### Scene 9: Hello, France! (`france`)

- Terbang satu lingkaran (`CIRCUIT`) dari rel dan kembali; anjing (`DOG`) berlari mendekat setelah mendarat. Nama Flyer untuk anjing itu dari sumber, hari adopsinya tidak diketahui.

### Scene 10: Higher, Orville! (`higher`)

- Flyer dua kursi (`createFlyer` dengan `front: false`); Orville dan Ayah duduk di tepi depan sayap bawah.
- Mainan, layang-layang, dan pesawat luncur melayang di langit sebagai kenangan.
- Pesawat tinggi (`HEIGHTS`, pengguna 2026-12-26): di bawah ada desa, gereja, sungai (`riverX`), jembatan, rel (`RAILWAY`) dan kereta uap.
- Mesh berskala tidak rata jangan diberi `scale.setScalar`: bungkus dalam grup (bola merah di scene 7).

## Penutup dan AR

- Halaman penutup (`full-story`, `reading.js`): kisah hidup, fakta nyata, sumber.
- AR dibuka hanya dari halaman penutup: mainan, layang-layang, pesawat luncur, lalu Flyer terbang melingkar kecil.  Tanpa alas rumput; Wilbur dan Orville diam menghadap kamera, hanya kepala menoleh ke benda yang lewat di depan (`AR_LOOK`). Tanpa ketukan: sentuhan di AR memindahkan model (pengguna 2026-12-26: radius kecil).
