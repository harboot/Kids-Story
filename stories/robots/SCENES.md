# Meet the Robots: catatan kode

Kategori Learning. Satu jenis robot per scene; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Bentuk robot dibuat detail, dan **tiap scene punya AR** yang menampilkan robot scene itu (pengguna, 2026-12-26).
- Semua robot desain asli tanpa merek; tidak ada robot senjata. Fakta tiap robot diperiksa ke sumber sebelum scene dibuat.
- Tobo adalah tokoh khayalan; robot sungguhan tidak punya perasaan.

## Kamera

- Scene rumah boneka: `HOME_POSE`, `FACTORY_POSE` , `WAREHOUSE_POSE` dan `FARM_POSE` di `camera.js`, putaran dibatasi ke sisi depan.

## Mode Tonton

- Film tiap scene di `<scene>-watch.js` (`core/paced-film.js`, `docs/WATCH.md`). Tidak ada pembuka: scene terbuka siap dimainkan.
- `opening(t)` dan `*_STEPS` di `<scene>-scene.js` hanya dipakai film. Kalau langkahnya digeser, periksa `pace`, `shots` dan `cues` di berkas film itu.
- Jumlah `narration` di `metadata.js` dan `lang/id.js` = jumlah `shots` tanpa `more`. Tes: `robots-watch.test.mjs`, dan seluruh film di `robots.test.mjs`.

## Tokoh

- `raka.js`, `tobo.js` (`TOBO_REST`), `cat.js` (Miko), robot pembersih di `vacuum.js` (`VACUUM_REST`, `createDock`).

- Klik Raka: kamera mendekat ke Raka (`rakaView` di `raka.js`), di setiap scene.

## Modul bersama

- `props.js`: pakai `createKit`, bukan `createSceneKit` langsung. `room.js` dan `friends.js`: ruang keluarga Raka.

- `core/outside.js`: dunia di luar ruangan scene 1, 2, 3, 4 dan 6 (`wallWithHoles` = dinding berlubang jendela, `createOutside` = langit, tanah, rumah, pohon, mobil). Tanah di `LAND`, di bawah lantai. Jangan menutup jendela dengan papan langit.
- Ruang di depan ruangan (z > 0, |x| < 14) dikosongkan untuk kamera.
- Scene 5: `createFarValley` (`valley.js`) memakai `hole: 34`, karena tanah dekat punya sungai yang lebih rendah.

## Scene

### Scene 1: The Cleaning Robot (`home`)

- Robot pembersih tidak boleh menembus benda; Tobo berdiri dekat Raka; remah jatuh di `HEAP` di depan sapu Tobo (pengguna, 2026-12-26).
- `CRUMBS` mengikuti jalur `CLEAN`; kalau jalur diubah, semua remah harus tetap termakan (diuji).
- Dek kiri punya jalan landai untuk permainan tepi; robot berhenti di `EDGE_STOP`, tidak pernah jatuh.

### Scene 2: The Robot Arm (`factory`)

- `arm.js`: `aim` menaruh ujung alat (kinematika balik), alat selalu menggantung lurus. Pintu mobil mengikuti ujung itu.
- Pintu dibawa lewat atas atap (`HIGH`); lengan, pintu, dan mobil tidak boleh saling menembus (diuji).
- Raka dan Tobo selalu di belakang pagar (`FENCE`), memakai helm.

### Scene 3: The Warehouse Robots (`warehouse`)

- `carrier.js`: robot pengangkat, rak (`createPod`) dan kado. Robot hanya lewat di bawah rak pada garis tengahnya, di antara kaki rak.
- Semua jalur robot di `warehouse-scene.js` tidak boleh menembus robot, rak, atau orang (diuji tiap frame). Pengunjung di depan garis kuning (`LINE`).

### Scene 4: The Farm Robot (`farm`)

- `picker.js`: robot petani (tangan lunak geser, kipas, keranjang), stroberi dan bedeng. `farm-scene.js`: `pick()` menggerakkan satu petikan.
- Robot berjalan di `lane` di depan bedeng; lengan hanya keluar saat berhenti di depan buah (diuji: tidak menembus bedeng atau orang).

### Scene 5: The Flying Robot (`drone`)

- `drone.js`: drone dan kotak obat berparasut. `valley.js`: bukit, sungai, klinik, `valleyHeight`. `doctor.js`: dokter.
- Drone terbang lewat titik-titik (`along`); awan menyingkir (`part`) sehingga tidak ditembus (diuji tiap frame).

### Scene 6: The Cuddle Robot (`friend`)

- Latar: halte bus saat hujan (`busstop.js`, `street-friends.js`), bukan lagi ruang bermain rumah sakit (permintaan pengguna).
- `fox.js`: robot rubah (rancangan sendiri, bukan tiruan produk). `child.js`: anak berjas hujan duduk di bangku bulat.
- Klik anak juga mendekatkan kamera. Tobo tidak boleh menembus bangku, bantal atau anak (diuji tiap frame).

### Scene 7: The Deep-Sea Robot (`ocean`)

- `rov.js`: robot penyelam (lampu, lengan geser) dan gurita. `sea.js`: kapal, derek (`CRANE`), laut. `sea-life.js`: ubur-ubur dan ikan bercahaya.
- Aturan: Raka, Tobo dan kapten tetap di kapal; hanya robot yang menyelam. Robot tidak menembus gurita, ikan, atau dasar laut (diuji tiap frame).

### Scene 8: The Snake Robot (`rescue`)

- `snake.js`: robot ular (tiap ruas mengikuti jalur `makePath`) dan anak kucing. `ruins.js`: rumah batu runtuh dengan tumpukan puing (referensi foto dari pengguna), celah, tiang, pipa, pita.
- Tidak ada orang terluka; Raka dan penyelamat di belakang pita. Ular tidak menembus tiang, pipa, dinding celah, atau orang (diuji tiap frame).

### Scene 9: The Robot on Mars (`mars`)

- `rover.js`: robot enam roda (rancangan sendiri). `mars.js`: Mars dan ruang kendali di Bumi (pojok kiri depan); Raka dan Tobo tetap di Bumi.
- Mars luas sampai cakrawala (`createFarMars`: kawah, gunung meja, tempat mendarat, jejak roda dari +x). Batu di dekat kamera (radius < 26) tetap rendah.
- Di Mars, Tobo hanya muncul sebagai bayangan khayalan tembus pandang (`createDream`). Matahari terbenam di Mars berwarna kebiruan.

### Scene 10: The Walking Robot (`humanoid`)

- `walker.js`: robot humanoid (rancangan sendiri). `festival-scene.js` memakai ulang pembuat robot scene 1 sampai 9 sebagai tamu (`GUESTS`).
- Panggung berdiri di halaman festival malam (`createGrounds`, tanah di `MEADOW` di bawah panggung). Depan panggung (z > 6, |x| < 13) dikosongkan untuk kamera.
- Satu kaki selalu menapak; tamu tidak saling menembus (jarak diuji).

### Perbaikan 2026-12-26

- Scene 2 (`ar-arm.js`): tangan menggantung terbalik, jadi putaran dunianya = putaran lengan dikurangi `spin`; pintu mengikutinya.
- Scene 4: rak tinggi (`RACK`), stroberi menggantung di bawahnya, robot di belakang rak menghadap kamera; ke Raka lewat ujung kanan rak.
- Scene 5 (`river.js`): sungai lebar (±5,8 m, mengelilingi garis `MID`) berkelok di bawah daratan, klinik jauh dari tepi, ombak dan busa mengalir ke +x, tanah satu lembar sampai cakrawala. Kamera berpusat pada drone. AR tanpa landasan.

- Kamera (`close-ups.js`): tampilan awal berpusat pada robot; klik robot = kamera dekat yang mengikuti robot sampai permainan selesai. Permainan minimal 10 detik (yang lebih pendek diputar lebih pelan), tidak pernah dipercepat. Kalau jalur robot berubah, perbarui `path` di sana.

- Peta luas (`core/outside.js`: kubah langit + tanah sampai cakrawala, `framing.far`): scene 7 di laut lepas dangkal (`ocean.js`: dasar pasir, karang, pulau, permukaan air bergerak), scene 8 satu desa runtuh (`ruins-far.js`).
- Scene 6: rubah diberi sendi, cincin leher, jahitan logam, dan antena. AR tanpa bantal.
- Tinggi kamera di `close-ups.js` dihitung dari titik yang dilihat.

## Penutup dan AR

- AR per scene di `arModels` dan `arText` (`index.js`, `lang/id.js`). Scene 1: `ar-vacuum.js`, 35 cm. Scene 2: `ar-arm.js`, lengan dan pintu. Scene 3: `ar-carrier.js`, robot dan satu rak. Scene 4: `ar-farm.js`, robot dan bedeng pendek. Scene 5: `ar-drone.js`, drone, parasut dan landasannya. Scene 6: `ar-fox.js`, rubah di bantal. Scene 7: `ar-rov.js`, robot penyelam melayang. Scene 8: `ar-snake.js`, ular merayap melingkar. Scene 9: `ar-rover.js`, robot Mars. Scene 10: `ar-walker.js`, robot humanoid. Semua dengan bayangan lembut.

## Belum dikerjakan

- Cerita Lengkap.

- Scene 1 (2026-12-26): ruangan tertutup empat sisi, kamera dekat dan berputar 360 derajat tanpa keluar ruangan (diuji), luar jendela hanya taman dan tetangga. Kamera permainan semua scene 25% lebih dekat (`NEAR` di `close-ups.js`). Scene lain menyusul bertahap.
- Scene 1: dinding berpintu tanpa jendela, lis berhenti di kusen. Scene 2 (2026-12-26): pabrik tertutup empat sisi (pintu gulung di depan, tanpa jendela di sisi itu), kamera dekat dan 360 derajat.
- Scene 2 (2026-12-26): pabrik 2x lebih lebar, konveyor panjang, dinding ujung konveyor tanpa jendela, `stations.js` menambah 4 lengan robot (di luar jangkauan kamera) dan 2 robot kereta. Scene 3: gudang tertutup empat sisi, kamera dekat 360 derajat, jendela hanya di dinding belakang.
- Scene 3: tonjolan kuning rak sedikit di depan tiang dan kusen pintu dok menimpa tepi dinding (tidak boleh ada dua muka sebidang: z-fighting); pintu dok 6,2 lebarnya. Scene 4: rumah kaca tertutup empat sisi dengan pintu hijau di depan, kamera dekat 360 derajat.
- Scene 5: kamera dekat drone dan berputar 360 derajat; klinik punya jendela di keempat sisinya.
- Scene 6: kamera dekat rubah dan berputar 360 derajat di bawah atap halte; kota, hujan, dan jalan ada di semua sisi.
- Scene 3: robot yang menganggur memindahkan dus antar palet (errands.js); dus berlogo (assets/harboot-story-logo.webp, berkas yang sama dengan logo app) di rak teratas belakang kanan, diklik keluar kilau warna-warni.
- Scene 7: kamera di bawah air dekat robot dan berputar 360 derajat; karang, pulau, dan awan di semua sisi.
- Scene 6: jalan ada di depan sisi terbuka halte (bukan di belakang kaca), tidak ada gedung melintang di jalan; bus lewat tiap 22 detik dan berhenti sebentar.
- Scene 8: kamera dekat robot ular, di atas tembok, berputar 360 derajat; lempeng beton berbesi, pintu dan jendela lepas, perabot, dan kerucut pengaman.
- Scene 9: Raka dan Tobo (juga layar, globe, meja) berupa hologram (hologram.js); matahari besar dan panas (permintaan pengguna, walau aslinya tampak lebih kecil dari Mars); kawah besar cekung (marsHeight); kamera dekat robot, 360 derajat.
- Scene 10: tanpa tirai dan dinding; banyak lampu neon panjang (neon.js); badan humanoid membulat (juga di AR); kamera dekat robot, 360 derajat.
- Scene 10: penonton (crowd.js) di depan panggung dan di kedua sisi, tangannya melambai.
- Scene 5: drone lebih detail; parasut berbentuk kubah 8 gore; AR hanya drone (tanpa kotak medis).
- Scene 6: rubah lebih halus, sendi menempel di kaki, ekor bersendi.
- Scene 7: robot penyelam lebih detail (juga AR).
- Scene 8: kamera human view di titik pengguna (-0.19, 0.14, 5.46), mata 1.7 di atasnya, berputar di tempat; semua menghadap ke sana.
- Scene 9: ruang hologram diputar (mars.js: EARTH_TURN) sehingga Raka, Tobo, dan layar menghadap/membelakangi dengan benar: semua melihat robot; robot Mars lebih detail (juga AR).
