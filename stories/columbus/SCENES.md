# Christopher Columbus: Ocean Exploration: catatan kode

Kategori Great People (`people`). Cerita tokoh nyata, sepuluh scene direncanakan; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Fakta harus akurat dan bersumber; bagian yang direka (mis. permainan di pelabuhan) tetap masuk akal untuk zamannya.
- Orang Taíno tampil sebagai tuan rumah yang sudah lama tinggal di sana. Jangan menulis Columbus "menemukan Amerika".
- Rupa tokoh rancangan asli, bukan meniru lukisan.

## Kamera

- Christopher menjadi pusat kamera (`christopherPose` di `camera.js`). Ketukan padanya bergantian memutar tiga permainan (`TRICKS`).
- Benda tinggi tetap di luar jarak putar kamera (8,2 di potret) atau tercatat di `friendsGround`.

## Tokoh

- `people.js` — `createPerson` (christopher, columbus dan mapman = Christopher dewasa, domenico, susanna, fisher, king, queen), saluran pose di `POSES`; `habit = 'weave'` untuk ibu di alat tenun.
  Orang tua lebih tinggi dari Christopher (pengecualian ukuran, `scenery` di tes).

## Modul bersama

- `crowd.js` — warga yang bekerja atau berjalan (ketuk: berhenti dan menyapa); daftarnya di `townsfolk.js`. Orang dewasa tetap
  di luar jarak putar kamera (sekitar 9 dari tengah), dan `crowdGround` masuk ke fungsi ground scene.

- `harbour.js` — `createHarbour` (`keep`: tempat tanpa pot dan rumah), `createSea` (laut di -z mulai `QUAY_Z`, tinggi lewat `waveAt`),
  `createSky`, `createShipModel` (haluan ke +x; dipakai lagi untuk kapal-kapal berikutnya).
- `harbour-friends.js` — `HARBOUR_PLACES`, benda ketuk, `createGull`; scene mengatur `state.salute`, `state.weaving`, `sail.x`.

- Kapal Niña, Pinta, Santa María: selalu `createCaravel` (`caravel.js`, sama dengan AR) di scene 5, 7, 8; `createShipModel` hanya kapal kecil lain. Geladak scene 6 (`deck.js`) memakai warna dan bentuk yang sama.

## Scene

### Scene 1: The Boy by the Harbour (`harbour`)

- Christopher kecil: sekitar 1460 di Genoa, keluarga penenun wol (ayah Domenico, ibu Susanna).

### Scene 2: Swimming to Shore (`shore`)

- 1476: kapalnya tenggelam di lepas pantai Portugal dan ia berenang ke darat dengan sepotong kayu. Pertempurannya tidak diperlihatkan.
  Nelayan dan lumba-lumba adalah tambahan rekaan.
- `shore.js` — `createShore`, `sandAt`; lautnya `createSea` dari `harbour.js` dengan `edge` dan `level`.
- Id ketuk tokoh utama di sini `columbus` (bukan `christopher`).

### Scene 3: The Big Idea (`idea`)

- Ruang peta di Lisbon, interior rumah boneka: bagian depan terbuka, `turnLimit` .75, semua orang di belakang z 2,5.
- Saudaranya, Bartholomew, adalah pembuat peta di Lisbon (Wikipedia). Globe di sini kecil: ia mengira Bumi lebih kecil.
- `chartroom.js` (ruangan), `idea-friends.js` (benda ketuk, `ROUTE`).

### Scene 4: No, No, Yes! (`court`)

- 1492: Raja Portugal menolak; Ratu Isabella dan Raja Ferdinand mula-mula menolak, lalu setuju. Ia sempat pergi dan dipanggil kembali.
- `court.js` (aula rumah boneka), `court-friends.js`. Raja dan ratu duduk (`seated`, y .42). Panji Kastilia dan Aragon disederhanakan.

### Scene 5: Three Ships Set Sail (`sail`)

- Palos, 3 Agustus 1492, pagi. Belum ada teropong pada 1492 (baru 1608): jangan pakai di scene mana pun.
- Pelabuhan memakai `createHarbour` (warna rumah `tints`); kapal `createShipModel` dengan `cross` dan `furls`.

### Scene 6: Where Is the Land? (`deck`)

- Samudra Atlantik, September-Oktober 1492: senja ke malam. Kapal masa itu dikemudikan dengan tiller, bukan roda kemudi.
- `deck.js`: `setNight(0..1)` mengubah langit, lampu, dan bintang; `setLand(0..1)` memunculkan pantai.
- Rodrigo berdiri di keranjang pengintai (grup terangkat), bukan bagian dari `createCrowd`.

### Scene 7: The Island of Guanahani (`island`)

- 12 Oktober 1492, dari sisi orang Taíno: tokoh utama scene adalah anak Taíno, bukan Columbus. Anak itu rekaan, tanpa nama.
- Orang Taíno digambar hormat: kain katun, kalung kerang, ikat kepala (`look.island` di `people.js`). Jangan gambar mereka sebagai orang liar atau takut, dan jangan pakai senjata.
- `island.js`: pantai, `bohío`, palem; `island-friends.js`: kano, hamaka, roti singkong.

### Scene 8: Help from Guacanagarí (`reef`)

- Malam Natal 1492, Hispaniola. Tokoh utama: Guacanagarí, pemimpin Taíno (tokoh nyata); Columbus di sampingnya.
- Pantai memakai `island.js`; `reef-friends.js`: langit malam, kapal miring di karang, kano, muatan.

### Scene 9: What Was Not Fair (`unfair`)

- Desa Taíno sepi saat hujan lembut. Aturan scene: tanpa kekerasan, tanpa ketukan lucu, tanpa suara sorak, wajah `mood: 'sad'`, tidak ada Columbus.

### Scene 10: We Are Still Here (`today`)

- Kota Amerika masa kini (`city.js`): keluarga keturunan Taíno berbaur dengan warga lain di taman kota (keputusan pengguna, 2026-12-25). Pakaian sekarang (`look.modern`), keluarga memakai ikat kepala merah. Areíto: gendang di tengah, penari bermaraka berkeliling; pasar kecil, balon, piknik (permainan bola diganti atas permintaan pengguna, 2026-12-26; jangan dikembalikan). Scene ini harus ramai orang dan objek.
- Latar scene 7-9 (`island.js`) harus ramai: tanah bercorak, rumput, bunga, pohon, gunung, bohío bertiang dan beratap jerami (pengguna: jangan polos).

## Penutup dan AR

- Halaman penutup `full-story` (`reading.js`, scene 11); `words.reading.cardText` mengganti teks kartu. Fakta hanya yang bersumber.
- AR hanya di halaman penutup: `ar-adapter.js`, Santa María 1 m berombang-ambing di laut kecil. Tanpa teriakan (keputusan pengguna, 2026-12-25).

## Belum dikerjakan

- Thumbnail (sampul bersama dipakai sementara).
