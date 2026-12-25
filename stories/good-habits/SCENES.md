# Kirana and Momo: One Good Day: catatan kode

Kategori Learning. Sepuluh kebiasaan baik dalam satu hari, satu per scene; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Cerita ini terpisah dari cerita keliling Nusantara (pengguna, 2026-12-26): tanpa provinsi, tanpa tokoh dari cerita itu.
- Pola tiap scene: Momo keliru dengan lucu, Kirana menunjukkan caranya, berhasil, satu bunga mekar. Tidak ada yang dimarahi atau dipermalukan.
- Bunga di kepala Momo bukan skor: selalu ada setelah pembuka dan tidak pernah berkurang.

## Kamera

- Momo menjadi pusat kamera (`momoPose` di `camera.js`). Ketukan padanya bergantian memutar tiga permainan (`TRICKS`).

## Tokoh

- `momo.js`: `createMomo`, saluran di `REST`. `flowers` = jumlah bunga (scene n: n-1 sebelum mekar, n sesudahnya); bunga pertama di ujung tunas, sembilan lainnya melingkar. `wrap` menggulungnya dalam selimut.
- `people.js`: `createPerson`, pose di `POSES`, pakaian di `PEOPLE`. Saat ini hanya `pyjamas`; pakaian siang ditambahkan sebagai `dress` baru.

## Modul bersama

- `props.js`: pakai `createKit`, bukan `createSceneKit`: tanpa skala, `mesh` dari CORE menghasilkan benda yang tidak terlihat.
- `quilt.js`: selimut empat lajur; engsel tiap lipatan ada di tengah dua tumpukan supaya tidak saling menembus.
- `bedroom.js` dan `bedroom-friends.js`: kamar Kirana, dipakai lagi di scene 10 (malam).

## Scene

### Scene 1: Good Morning, Momo! (`good-morning`)

- Benda di lantai tetap di belakang z 2,6 karena kamera melihat dari depan; Kirana berjalan memutari kaki tempat tidur (x 0,95 sampai 1,6), jadi jalur itu harus kosong.
- `mergeColoredParts` dijalankan saat semua bagian terlihat (10 bunga, selimut gulung, gundukan, bantal besar), sebelum `reset`.

## Belum dikerjakan

- Scene 2 sampai 10, halaman penutup (Cerita Lengkap) dengan AR, thumbnail.
