# Cinderella: catatan kode

Dongeng Charles Perrault (Fairy Tales). Judul dan teks kartu ada di `metadata.js`.

## Aturan

- Desain asli, bukan tampilan film: rambut cokelat berkepang, rok merah bata bertambal; tikus tidak berbaju dan tidak bicara. Gaun pesta
  nanti emas dan perak, bukan biru.
- Saudara dan ibu tiri sombong dan konyol, tidak kejam; di akhir cerita mereka dimaafkan.
- Scene 3: Cinderella hanya melihat dari jendela kamarnya kereta di depan rumah yang siap berangkat; ia tidak membantu saudara tirinya
  berdandan (keputusan pengguna, 2026-12-24).

## Kamera

- Cinderella menjadi pusat kamera di setiap scene (`cinderellaPose` di `camera.js`). Ketukan padanya bergantian memutar tiga aksi (`WONDERS`).

## Tokoh

- `people.js` — `createPerson(..., 'cinderella' | 'prunella' | 'marigold')`; saluran pose di `POSES`, tampilan di `cast.js`. Rok ada di grup
  `Skirt` yang memendek saat berlutut. Tinggi Cinderella 2,12 supaya tetap paling besar di antara tokoh.
- Sapu Cinderella selalu melewati tangan kanannya, jadi ia melambai dan memberi roti dengan tangan kiri. Kalau pose lengan kanan diubah,
  periksa jarak tangan kiri ke gagang (`sweep`, `waltz`).
- `animals.js` — `createMice`: enam tikus, satu bidang ketuk. Scene memberi tujuan dengan `mice.go(i => ({ x, y, z, yaw }))` dan mereka
  berlari sendiri; `place()` langsung menempatkan. `createCat`.

## Modul bersama

- `cookroom.js` — dapur (`ROOM`, `roomGround`), pemandangan jendela dengan istana jauh, dan `createFireDream` (percikan api yang menggambar).
- `props.js`, `sky.js`, `audio.js` (semua suara), `music.js` (satu lagu per scene; nada `CINDERS` ikut di setiap scene).

## Scene

### Scene 1: The Girl by the Fire (`hearth`)

- File: `hearth-scene.js`. Saudara tiri masuk dari lorong di balik pintu; benda tinggi jangan ditaruh di antara kamera depan dan pintu itu.
- `WONDERS`: `waltz` (berdansa dengan sapu), `dream` (istana lalu kereta dari percikan api), `tower` (menara tikus, `TOWER`).
- Jam, labu, dan istana di jendela sengaja mendahului scene berikutnya.

## Belum dikerjakan

- Scene 2 sampai 10, halaman penutup, AR, dan thumbnail (sementara memakai logo bersama).
