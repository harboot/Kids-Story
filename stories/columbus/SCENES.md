# Christopher Columbus: Across the Ocean: catatan kode

Kategori Great People (`people`). Cerita tokoh nyata, sepuluh scene direncanakan; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Fakta harus akurat dan bersumber; bagian yang direka (mis. permainan di pelabuhan) tetap masuk akal untuk zamannya.
- Orang Taíno tampil sebagai tuan rumah yang sudah lama tinggal di sana. Jangan menulis Columbus "menemukan Amerika".
- Rupa tokoh rancangan asli, bukan meniru lukisan.

## Kamera

- Christopher menjadi pusat kamera (`christopherPose` di `camera.js`). Ketukan padanya bergantian memutar tiga permainan (`TRICKS`).
- Benda tinggi tetap di luar jarak putar kamera (8,2 di potret) atau tercatat di `friendsGround`.

## Tokoh

- `people.js` — `createPerson` (christopher, domenico, susanna), saluran pose di `POSES`; `habit = 'weave'` untuk ibu di alat tenun.
  Orang tua lebih tinggi dari Christopher (pengecualian ukuran, `scenery` di tes).

## Modul bersama

- `harbour.js` — `createHarbour` (`keep`: tempat tanpa pot dan rumah), `createSea` (laut di -z mulai `QUAY_Z`, tinggi lewat `waveAt`),
  `createSky`, `createShipModel` (haluan ke +x; dipakai lagi untuk kapal-kapal berikutnya).
- `harbour-friends.js` — `HARBOUR_PLACES`, benda ketuk, `createGull`; scene mengatur `state.salute`, `state.weaving`, `sail.x`.

## Scene

### Scene 1: The Boy by the Harbour (`harbour`)

- Christopher kecil: sekitar 1460 di Genoa, keluarga penenun wol (ayah Domenico, ibu Susanna).

## Belum dikerjakan

- Scene 2 sampai 10, halaman penutup, AR, dan thumbnail (sampul bersama dipakai sementara).
