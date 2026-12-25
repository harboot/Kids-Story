# How Bees Make Honey: catatan kode

Cerita Learning tentang lebah madu. Judul dan teks kartu ada di `metadata.js`.

## Aturan

- Semua dilihat dari dunia lebah: ruang sarang sebesar istana. Ukuran benda ramah anak, tidak sesuai skala.
- Faktanya harus benar: lebah pekerja betina, ratu bertelur, lebah tidur di dalam sel, nektar menjadi madu karena dioper dan dikipasi. Bibi tidak menyengat.
- Bibi dan Titi ada di setiap scene. Ketuk teman hanya memainkan animasinya; jangan pakai `humanView`.
- Bibi berwarna kuning terang, jadi lantai dan dinding di belakangnya harus lebih gelap (cokelat lilin).
- Nama Titi dan judul bahasa Inggris dipilih Claude, belum dikonfirmasi pengguna.

## Kamera

- `camera.js`: `bibiPose([x, y, z])`, dekat dan berpusat pada Bibi. Pakai di setiap scene. Ketukan padanya bergantian memutar tiga aksi (`WONDERS`).

## Tokoh

- `bee.js`: `createBee` untuk semua lebah (`BIBI`, `TITI`, ratu dengan `crown` dan `parts: 5`). Kanal: `rear` (merangkak .. tegak), `flap`, `walk`, `sleep`,
  `open`, `wave`, `cheer`, `bow`, `pitch`, `roll`, `look`, `nod`. Titik asalnya tengah badan; `footing(size, rear)` memberi tingginya di atas pijakan.
- `crowdBeeShape`: lebah kecil satu geometri untuk kerumunan (instanced); atas = +z, depan = +y.

## Modul bersama

- `hive.js`: `createHive` (`dawn`, `glow`, `light(rig)`), kubah sel (`domePoint`), `DOOR`, `DAIS`, `COMBS`, `BED`, `PLACES`, `floorAt`, dan `hiveGround` untuk kamera.
  `CLEAR` adalah lingkaran kamera: benda yang tinggi berada di luarnya. `hexRing` dan `hexLid` menghadap +z.
- `hive-life.js`: `addHiveLife`, semua benda dan lebah lain yang bisa diketuk. `props.js`: `createPropSet`; `update(dt, joy)` membuat semua ikut bergembira.
- `music.js`: `BIBI` adalah lagu Bibi dan kembali di setiap scene; birama 4.

## Scene

### Scene 1: Good Morning, Hive! (`morning`)

- File: `morning-scene.js`.
- Bibi bermain di atas sisir lilin tempat tidurnya (`BED.top`), jadi ia terlihat dari semua sisi. Ratu naik ke bukit lilin (`DAIS`) di sampingnya.
- Memakai `mergeColoredParts`: warna bagian lebah tidak boleh diubah sesudah dibuat. Debu warna saat bersin adalah `Pollen dots`, bukan perubahan warna.
- `WONDERS`: `organ`, `sneeze`, `whirl`.

### Scene 2: The First Flight (`flight`)

- File: `flight-scene.js`, `yard.js`, `hivetree.js`, `path.js`, `sky.js`.
- Sarangnya bergantung di pohon besar, bukan kotak kayu; latarnya gunung dan banyak tanaman (keputusan pengguna, 2026-12-25). Jangan pakai sarang kotak di scene lain.
- `hivetree.js`: `createHiveTree` (pohon), `createNest` (satu sarang gantung), `NEST` (ukuran pintu dan bibir lilin tempat Bibi berdiri), `HANGING` (sarang lain). Pakai lagi di scene 10.
- `yard.js`: lembah (`landAt`, `POND`, `HIVE`, `atHive(x, y, z)` dari ruang sarang ke kebun). Di dalam `CLEAR` tanaman paling tinggi 3,3. Taruh tanaman baru lewat `freeAt`, supaya tidak menutupi jalan, kolam, atau benda ketuk.
- `ROUTE` dipakai Bibi dan kamera pembuka: kamera berada dekat pusat dan melihat ke luar mengikuti Bibi (`follow`), jadi rute harus melingkari pusat.
- Bibi berputar vertikal lewat `object.rotation.x`, bukan `pitch` (kepala mengimbangi `pitch`).
- `WONDERS`: `loops`, `bounce`, `friends`.

### Scene 3: Sweet Nectar (`nectar`)

- File: `nectar-scene.js`, `bloom.js`, `meadow.js`, `woods.js`.
- `bloom.js`: bunga raksasa (`open`, `level`, `wave` dan `front`). `petalAt(r)` memberi tinggi kelopak, `lift(x, z)` kenaikannya oleh gelombang; yang berdiri di kelopak harus memakai keduanya.
- `meadow.js`: di dalam `CLEAR` tanaman paling tinggi sekitar 4,5; bunga menara (`TOWERS`) di luarnya. Lebah pekerja (`sisters`) hanya hiasan, bukan target ketuk.
- `woods.js`: gunung, semak, pakis, dan hutan, dipakai bersama `yard.js`. Pakai lagi untuk scene luar ruangan.
- Lebah dengan opsi `drinks` punya lidah (`straw`) dan perut madu (`full`). Lidah selalu lurus ke bawah.
- `WONDERS`: `drink`, `ride`, `fountain`.

### Scene 4: Golden Dust (`pollen`)

- File: `pollen-scene.js`, `orchard.js`, `orchard-life.js`, `blossom.js`.
- Bibi di atas dahan pohon apel tua, setinggi `BOUGH`; kebun apel yang berbunga ada di bawahnya. Posisi bunga ada di `FLOWERS`, kuncup di `BUDS`.
- `blossom.js`: `createBlossom` (`open`, `shed`) dan `createApple` (`ripe`, `drop`, `wobble`). Kulit apel berubah warna, jadi memakai `userData.recolors`.
- Lebah dengan opsi `dusty` punya serbuk sari di bulu dan kaki belakang (`pollen` 0..1).
- `limbShape` (dahan) sekarang di `woods.js`, dipakai juga oleh `hivetree.js`.
- `WONDERS`: `wreath`, `apple`, `whirl`.

### Scene 5: The Bee Dance (`dance`)

- File: `dance-scene.js`, `dancehall.js`, `dance-friends.js`.
- Aula baru, bukan aula scene 1: panggung di tengah (`STAGE`), kursi bertingkat (`ROWS`), dan jendela senja (`WINDOW`). Sel dinding memakai `domePoint`, `hexRing`, dan `hexLid` dari `hive.js`.
- Tarian: `EIGHT` adalah angka delapan; `straight(u)` membuat Bibi bergoyang hanya di bagian lurus, seperti lebah asli.
- `hall.warm(x, z)` menyalakan ubin, `hall.cheer` membuat penonton melompat, `hall.disco` mewarnai semua ubin.
- Empat saudari menunggu di lantai (jarak `HOME`), di bawah lingkaran kamera; jangan taruh benda lebih tinggi dari 1,6 di sana.
- `WONDERS`: `ring`, `meadow`, `ball`.

### Scene 6: Here Comes the Rain (`rain`)

- File: `rain-scene.js`, `raingarden.js`, `rain-friends.js`.
- Bibi berteduh di batu (`ROCK`) di tengah kolam, di bawah daun raksasa (`LEAF`). Daunnya lebih tinggi dari kamera, jadi tidak menutupi Bibi.
- `createRainGarden`: `rain` (deras hujan) dan `clear` (matahari dan pelangi) mengubah kabut, langit, awan, dan lampu sekaligus.
- Benda di kolam harus lebih rendah dari batu; bebek berenang di lingkaran kecil di depan batu supaya tidak menabrak daun teratai.
- `WONDERS`: `bubble`, `tune`, `rainbow`.

### Scene 7: Pass It On (`sharing`)

- File: `sharing-scene.js`, `gallery.js`, `sharing-friends.js`.
- Ruang simpan madu dengan sisir raksasa dan gerbang tinggi ke kebun (`GATE`). Ruang besar (`VAT`) terisi lewat `level`; `stir` membuatnya bergelembung, `shine` menyalakan sel dinding.
- Barisan saudari ada di `LINE`, perhentian tetes di `STOPS`; `passAt(v)` memberi posisi tetes sesudah `v` perhentian. Barisan lebih rendah dari podium supaya tidak menutupi Bibi.
- Saat tenang, satu tetes kecil tetap lewat dari lebah ke lebah.
- `WONDERS`: `juggle`, `tower`, `heart`.

### Scene 8: Busy Little Wings (`fanning`)

- File: `fanning-scene.js`, `loft.js`, `night-friends.js`.
- Lantai bawah sarang yang terbuka di malam hari. Sembilan lengkung lilin; satu membingkai bulan (`MOON`), penghuni malam berdiri di depan pilar (`pillarAt`) supaya lembah tetap terlihat.
- `loft.thick` mengubah nektar dari encer ke madu, `wind` mengatur uap dan riak, `wave` ombak saat aksi.
- Tetes di tongkat madu Titi (`lift`) menunjukkan encer lalu kental.
- `WONDERS`: `cloud`, `galaxy`, `crown`.

### Scene 9: A Lid of Wax (`wax`)

- File: `wax-scene.js`, `treasury.js`, `treasury-friends.js`.
- Aula segi enam di pagi hari: dinding genap berupa jendela terbuka (`wallAt`), dinding ganjil gambar kaca madu (`PICTURES`).
- `ROOMS` adalah enam kamar besar. Kamar 0 ditutup Bibi, 1 sampai 3 oleh lebah pembangun, 4 tempat Titi, 5 sudah tertutup. `room.lid` mengecilkan madu yang terbuka, `room.mark` memunculkan segel bunga, `hall.seal` menutup kamar kecil di lantai.
- `WONDERS`: `carousel`, `stairs`, `wings`.

### Scene 10: A Sweet Breakfast (`breakfast`)

- File: `breakfast-scene.js`, `table.js`, `people.js`, `breakfast-friends.js`.
- Dilihat dari ukuran lebah: permukaan meja adalah tinggi 0, orang (`createPerson`) seperti raksasa di belakang tepi meja, dan kebun ada di bawahnya. Pohon sarang memakai `hivetree.js`.
- `hands` seseorang adalah dua titik di ruangnya sendiri; lengan mengikutinya. `beside` dan `seenBy` mengubah titik antara ruang orang dan scene.
- `serve` mengatur sendok madu, madu di roti, dan roti di tangan anak.
- `WONDERS`: `nose`, `memories`, `spiral`.

## Penutup dan AR

- `reading.js`: ringkasan, ajakan menolong lebah, dan fakta yang diperiksa pada 2026-12-25 di sumber yang tertera.
- `ar-adapter.js`: sarang yang bergantung di dahan (80 cm), depannya terbuka seperti rumah boneka supaya isinya bisa diintip (user, 2026-12-25). Program 32 detik (`AR_HIVE_STEPS`): bunga, pulang, menari, mengoper nektar, kamar terisi dan ditutup, setetes madu jatuh.
- Bunga pendek dan berdiri di depan sarang, lebih rendah dari dasar sarang (user, 2026-12-25).
- Lantai atas (tempat Ratu) dibuat pendek supaya lantai bawah tetap terlihat dari atas. Empat bayangan: sarang, dahan, bunga, dan Bibi.
- Dengan gerak dikurangi, Bibi tetap di rumah; madu dan tutup tetap berjalan.

## Belum dikerjakan

- Thumbnail (memakai sampul bersama). AR belum dicoba di ponsel Android.
