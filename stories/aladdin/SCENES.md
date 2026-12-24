# Aladdin and the Magic Lamp: catatan kode

Kategori Fairy Tales. Sepuluh scene direncanakan; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Cerita sederhana: satu kejadian per scene (keputusan pengguna, 2026-12-24). Tokoh utama hanya lima: Aladdin, ibunya, Jin Lampu,
  Putri Badra, dan Penyihir. Tanpa jin cincin, Sultan, pernikahan, tukar lampu, atau istana terbang.
- Desain asli, bukan tampilan film Disney: tanpa rompi ungu, jin biru, monyet, harimau, burung beo, atau karpet terbang.

## Kamera

- Aladdin menjadi pusat kamera di setiap scene (`aladdinPose` di `camera.js`). Ketukan padanya bergantian memutar tiga aksi (`TRICKS`),
  masing-masing dengan kamera sendiri.
- Benda tinggi tetap di luar jarak putar kamera (6,9 di potret) atau tercatat di fungsi `…Ground`.

## Tokoh

- `cast.js` — `LOOKS`, `createCharacter`. Aladdin paling besar di antara tokoh yang bisa diketuk (tes). `brightFace` memberi mata besar yang
  berkedip; `headscarf` dan `turban` bisa dipakai tokoh lain. `people.js` — pembangun tokoh dan saluran pose (`POSES`).
- Tokoh dengan `idle: 'strum'` selalu memegang alat musiknya; jangan memberinya pose tangan lain.

## Modul bersama

- `city.js` — `buildCity` (lapangan, rumah, istana jauh, bukit pasir), `createStrollers` (24 pejalan, instans). `bazaar.js` — kios dan benda
  yang bisa diketuk. `sky.js`, `props.js`, `crowd.js` — pembantu kecil.
- `silks.js` — pita sutra, kain bintang, bola benang, dan koin; semuanya digambar dari rumus.
- `music.js` — band gurun kecil (kecapi, seruling, siter, gendang tangan) dalam tangga nada hijaz, tanpa bas, dawai, atau akor lembut.

## Scene

### Scene 1: The Busy Bazaar (`bazaar`)

- Lapisan bintang di tengah lapangan masing-masing berbeda tinggi; jangan menyamakannya (z-fighting).
- Tiga gulungan kain (`Carried roll`) tetap di atas kios setelah pembukaan; tengah meja dibiarkan kosong untuk itu.

## Belum dikerjakan

- Scene 2 sampai 10, halaman penutup, AR, dan thumbnail (sampul bersama dipakai sementara).
