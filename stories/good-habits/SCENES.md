# Good Daily Habits: catatan kode

Kategori Learning. Sepuluh kebiasaan baik dalam satu hari, satu per scene; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Cerita ini terpisah dari cerita keliling Nusantara (pengguna, 2026-12-26): tanpa provinsi, tanpa tokoh dari cerita itu.
- Pola tiap scene: Momo keliru dengan lucu, Kirana menunjukkan caranya, berhasil, satu bunga mekar. Tidak ada yang dimarahi atau dipermalukan.
- Bunga di kepala Momo bukan skor: selalu ada setelah pembuka dan tidak pernah berkurang.

## Kamera

- Momo menjadi pusat kamera (`momoPose` di `camera.js`). Ketukan padanya bergantian memutar tiga permainan (`TRICKS`).

## Tokoh

- `momo.js`: `createMomo`, saluran di `REST`. `flowers` = jumlah bunga (scene n: n-1 sebelum mekar, n sesudahnya); bunga pertama di ujung tunas, sembilan lainnya melingkar. `wrap` menggulungnya dalam selimut, `dye` dan `tint` mewarnai bulunya, `sprout` membesarkan tunas (-1 = terlipat di bawah topi), `grin` memperlihatkan gigi, `foam` busa di mulut (1 = janggut panjang).
- `people.js`: `createPerson`, pose di `POSES`, pakaian di `PEOPLE`. Pakaian ada di `DRESSES` (`pyjamas`, `pinafore`, `apron`).

## Modul bersama

- `props.js`: pakai `createKit`, bukan `createSceneKit`: tanpa skala, `mesh` dari CORE menghasilkan benda yang tidak terlihat.
- `quilt.js`: selimut empat lajur; engsel tiap lipatan ada di tengah dua tumpukan supaya tidak saling menembus.
- `bedroom.js` dan `bedroom-friends.js`: kamar Kirana, dipakai lagi di scene 10 (malam).
- `pets.js`: kucing Kirana, muncul di beberapa scene. `hopSquash` di `props.js` untuk setiap rangkaian lompatan Momo.
- `food.js`: pelangi enam baris (`show(count)`) dan tiga makanan besar.
- `village.js`: kampung di sekeliling semua scene. Scene luar (4 sampai 8) memakai `garden: false` dan `keep(x, z)` agar tidak menabrak benda scene; scene 6 memakai tanahnya sendiri karena ada sungai. Langit kamar tidur ada di `bedroom-friends.js` karena warnanya mengikuti matahari.
- Depan ruangan (z > -2, |x| < 15) dikosongkan untuk kamera.

## Scene

### Scene 1: Good Morning, Momo! (`good-morning`)

- Benda di lantai tetap di belakang z 2,6 karena kamera melihat dari depan; Kirana berjalan memutari kaki tempat tidur (x 0,95 sampai 1,6), jadi jalur itu harus kosong.
- `mergeColoredParts` dijalankan saat semua bagian terlihat (10 bunga, selimut gulung, gundukan, bantal besar), sebelum `reset`.

### Scene 2: A Rainbow Breakfast (`breakfast`)

- Meja rendah (`TABLE`) berada di antara Momo dan kamera; tetap rendah supaya wajahnya tidak tertutup, dan makanan yang ia gigit ada di samping mulutnya (`HAND`).
- Bahan bulu Momo berubah warna, jadi memakai `userData.recolors`; bagian baru yang ikut berwarna juga harus begitu.
- Kirana masih berpiyama di scene 2 dan 3; pakaian siang mulai scene 4.

### Scene 3: Brush, Brush, Brush (`brush`)

- Sikat Momo adalah anak dari `momo.object` (koordinat Momo sendiri: `TEETH`, `HAIR`); sikat Kirana mengikuti sendi pergelangan tangannya setiap frame (`follow`).
- Gelembung transparan (`brushing.js`) tidak ikut digabung; jumlah gelembung mengikuti `foamy`.
- Cermin di dinding tidak memantulkan gambar, hanya bintang di bingkainya (`state.shine`).

### Scene 4: The Magic Words (`magic-words`)

- Satu-satunya scene di luar ruangan sejauh ini (`bakery.js`); Kirana memakai `kirana-day` mulai di sini (id targetnya tetap `kirana`).
- `buns(t)` di `magic.js` menghitung tempat setiap roti hanya dari waktu pembuka; jalur gelindingnya melewati depan Momo dan Kirana, jadi periksa `SPOTS` kalau tata letak berubah.
- Roti yang jatuh masuk peti burung dan tidak dimakan; roti hangat untuk Momo datang dari tangan tukang roti.

### Scene 5: My Turn, Your Turn (`my-turn`)

- `slide.js`: semua gerakan Momo dan temannya adalah `createRoute` (daftar jalur lompatan dan seluncuran menurut waktu). Tiap jalur mulai di tempat jalur sebelumnya berakhir; kalau tidak, tokohnya melompat tiba-tiba.
- Teman pulang ke antrean lewat depan Momo (z 2,4), jadi jalur itu harus kosong. Di seluncuran tidak pernah ada dua anak berdekatan setelah semua antre (diuji).
- `playmates.js`: kelinci, bebek, kura-kura, landak (desain asli); boleh dipakai lagi di scene berikutnya.

### Scene 6: Clean Little River (`river`)

- Aturan: semua anak tetap di sisi pagar (`RIVER.fence`), tidak ada yang masuk atau condong ke air.
- `litter.js`: bungkus terbang mengikuti `FLIGHT` lalu menempel di tangan kiri Momo (posisi lengannya dibaca setiap frame); ikan dan pelangi juga di sini.
- Tiga tempat sampah dibuka dari scene lewat `state.open` (kertas, botol, daun) atau dengan ketukan.
- Warna air ada di `river.js` (`clean(0..1)`): kusam sebelum bungkus dibuang, jernih sesudahnya.

### Scene 7: Bubble Hands (`wash`)

- `front` di `momo.js` mempertemukan kedua tangan Momo di depan perut, `rub` menggosoknya, `mud` dan `suds` ada di kedua tangan (saluran umum, boleh dipakai scene lain).
- Bak cuci (`BASIN`) berada di antara Momo dan kamera; tetap rendah supaya mulutnya terlihat. Air keluar dari belalai keran gajah (`state.pour`).
- Urutan cuci tangan harus tetap: basahi, sabun, gosok sela jari, bilas, baru makan (diuji).

### Scene 8: A Slice for Everyone (`share`)

- Kue (`picnic-food.js`) terdiri dari enam potong yang selalu ada; di pembuka dan permainan kue, tiap potong dibagikan ke piring menurut `ORDER` dan `PLATES` (lima teman dan semut). Posisi tiap potong diatur scene setiap frame.
- Tempat duduk, gelas, dan mulut setiap tamu ada di `SEATS`; kue, jus, dan burung memakai data yang sama.
- Tidak ada yang memaksa Momo berbagi: ia melihat kotak bekal yang kosong dan memutuskan sendiri. Landak ada di `playmates.js`.

### Scene 9: Toys Go Home (`tidy`)

- Mainan dan rumahnya ada di `toys.js` (`HOMES`, `boxSlot`, `basketSlot`, `shelfSlot`); posisi mainan diatur scene setiap frame. Setelah pembuka dan setiap permainan, ruangan harus rapi lagi (diuji).
- Kereta berjalan di rel oval (`railAt`, menurut panjang rel); `AT_BOX` adalah posisi parkir dengan gerbong di samping kotak. Rel tidak boleh mengenai Momo atau Kirana.
- Hujan hanya di luar jendela (`playroom.js`).

### Scene 10: Good Night, Momo (`good-night`)

- Kamar scene 1 dipakai lagi: `createBedroomFriends(..., { night: true })` mengganti matahari dengan bulan dan ayam dengan burung hantu.
- `night-book.js`: buku, sembilan gambar kebiasaan (urutan sama dengan urutan scene), cahaya di bunga Momo, dan huruf Z saat mendengkur.
- Setelah pembuka Momo tetap berselimut dan mengantuk (`sleepy` di `momo.js`, `DROWSY`): sesekali menguap dan terangguk, menunggu hari baru (permintaan pengguna).
- Ketukan "page" menampilkan gambar berikutnya setiap kali, lalu kembali ke gambar pertama.

## Penutup dan AR

- Cerita Lengkap: `reading.js` (ringkasan, 10 kebiasaan, fakta dengan sumber), teks Indonesia di `lang/id.js`.
- AR (`ar-adapter.js`): hanya Momo (permintaan pengguna). Ia memperagakan 10 kebiasaan (`AR_HABITS`), satu bunga tiap kebiasaan, lalu menyodorkan kue ke kamera. `yaw: 0` supaya ia menghadap penonton. Belum dicoba di HP.
