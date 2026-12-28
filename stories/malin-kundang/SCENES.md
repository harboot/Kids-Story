# Malin Kundang: The Disobedient Son: catatan kode

Sepuluh scene dan halaman bacaan. Judul dan teks kartu ada di `metadata.js`; waktu pembukaan di `*_STEPS` tiap scene.

## Aturan

- Satu momen utama per scene, dan setiap scene memakai latar atau waktu yang berbeda.
- Doa Ibu ditampilkan lembut: menangis dan berdoa, tanpa kata kutukan.
- Ibu tidak muncul di scene 4 dan 6. Bungkusan masakan dari scene 7 masih di tangannya di scene 8. Kapal baru berangkat di scene 9.
- Panel rumah memakai motif geometris orisinal; Ibu bersiluet baju kurung, nelayan memakai deta. Rujukan:
  [rumah gadang dan rangkiang di Nagari Situmbuk](https://prosidingbalarjabar.kemdikbud.go.id/index.php/seminar/article/download/8/24/109#page=5),
  [pakaian adat, Museum Adityawarman](https://library.isi-padangpanjang.ac.id/index.php?id=31035&keywords=&p=show_detail),
  [perahu nelayan di pantai Padang](https://commons.wikimedia.org/wiki/File:Perahu_Nelayan_Tradisional_di_Tepi_Pantai.jpg).

## Kamera

- Kamera bermain mengitari tokoh utama dari dekat (`camera.js`).

## Tokoh

- Semua tokoh melambai dengan tangan kanan (pengguna, 2026-12-28). Benda yang dibawa saat itu ada di tangan kiri.
- Pose `shade` dan `pray` ada di `characters.js`.

## Modul bersama

- Langit gradasi dan awan (`sky.js`): kubah mengikuti warna `scene.background` (atas) dan `scene.fog` (cakrawala) setiap frame, jadi scene cukup mengubah keduanya.
- Tanaman (`plants.js`): satu model per jenis, digambar sebagai instance. Tanaman tinggi yang dekat kamera harus masuk `PALMS`/`TREES` di fungsi `*Ground`.
- Ikan asin (`drying-fish.js`): scene 1, 2, 6, 7, 8.
- Rumah gadang (`createGadang` di `village.js`): tiap lapisan dinding punya jarak sendiri; tes menolak dua muka sebidang (z-fighting). Ukurannya untuk kamera dan tanaman: `GADANG`, `GRANARY`.
- Rumah Ibu di bukit (`home.js`; pintu harus lebih tinggi dari kepala Malin, pengguna 2026-12-28): scene 1, dan scene 7 dengan `mood: 'noon'` dan dapur luar `yard-kitchen.js`.
- Pantai (`createCoast`): scene 2 dengan `jetty: false`; scene 6 dan 8 adalah satu-satunya latar dermaga; scene 10 dengan `village: false`.
- Tanjung (`headland.js`): scene 5 dengan `mood: dusk`, scene 9 dengan `mood: storm`.
- Hujan (`storm.js`): scene 9 dan 10.

## Scene

### Scene 3: A Hard Worker (`work`)

- `open-sea.js` dan `work-gags.js`.

### Scene 4: A Rich Trader (`rantau`)

- `rantau.js`.

## Penutup dan AR

- AR (`ar-adapter.js`): Malin batu yang berlutut dengan batu pantai di sekitarnya, tanpa animasi (pengguna, 2026-12-23).
