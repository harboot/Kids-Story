# Thomas Edison and the Bright Idea: catatan kode

## Aturan
- Kisah nyata: fakta mengikuti sumber. Kisah telur dari biografi lama (Meadowcroft), usia sekitar 6.
- Edison bukan orang pertama yang membuat lampu listrik, dan ia bekerja bersama tim.
- Glim, kunang-kunang rekaan, ada di setiap scene (pengguna, 2026-12-26, menyetujui rencana).
- Tokoh rancangan asli; tidak meniru foto.

## Modul bersama
- `people.js` (`createPerson`, `LOOKS`, `POSES`), `glim.js` (`createGlim`: `bright`, `fly`), `props.js`, `camera.js` (`thomasPose`).
- `country.js`: dunia di sekeliling semua scene, satu fungsi per tempat (`createMilan`, `createPortHuron`, `createFarCountry`, `createMountClemens`, `createMenloPark`, `createNewYork`, `createWestOrange`), dibangun di atas `core/outside.js`.
- Scene 3: yang dekat bergerak (`flow` di `train.js`), yang di `createFarCountry` diam karena sangat jauh.
- Depan ruangan (z > -2, |x| < 15) dikosongkan untuk kamera.

## Scene
### Scene 1: Sitting on Eggs (`eggs`)
- Interior kandang; kamera hanya berputar di sisi depan yang terbuka. `barn.js` dan `geese.js`.

### Scene 2: The Cellar Laboratory (`cellar`)
- Interior seperti scene 1; `cellar.js` (ruangan, meja botol `createLabTable`: `brew` 0..1). Percobaan aman: hanya gelembung, tanpa api.

### Scene 3: The Newsboy on the Train (`train`)
- Gerbong bagasi; `train.js` (pemandangan lewat, gerbong, mesin cetak `createPress`: `run` 0..1). Teks tidak menyebut nama koran atau usia (sumber berbeda).

### Scene 4: A Brave Jump (`rescue`)
- Luar ruangan; `station.js` (stasiun, gerbong `createBoxcar`, meja telegraf `send` 0..1). Harus lembut: Al mengangkat Jimmie jauh sebelum gerbong tiba (tes memeriksa jaraknya).

### Scene 5: The Invention Factory (`menlo`)
- `lab.js` (ruangan, meja gambar `createPlanTable`: `draw`, mesin bubut `createLathe`: `turn`, `light` lampu). Dash masih bayi (lahir 1876). Organ pipa sengaja tidak ada (baru datang sesudahnya).

### Scene 6: The Talking Machine (`phonograph`)
- `lab.js` dengan `day: true` (salju, tanpa bekal); `phonograph.js` (mesin: `crank`, `talk`; anak domba rekaan). Kalimat "Mary had a little lamb" tetap bahasa Inggris di teks Indonesia.

### Scene 7: Try and Try Again (`bulb`)
- `bulb.js`: lampu (`level`, `smoke`), pompa udara, bahan yang dicoba. Dua benang putus, yang ketiga terus menyala.

### Scene 8: A Street Full of Light (`city`)
- `city.js`: rumah (`lit` menyalakan jendela satu per satu), kabel, sakelar, dinamo "Jumbo", kereta kuda.

### Scene 9: Achoo! Pictures That Move (`movies`)
- `studio.js`: "Black Maria" (`open` membuka atap, `turn` memutar rumahnya), kamera film, kotak intip dengan gambar bergerak. Latar: pohon, pagar, menara air, kota dan bukit di kejauhan.

### Scene 10: One More Glow (`jubilee`)
- `memories.js` (gelembung kenangan, lampu gantung dan rumah di luar); memakai meja lampu `bulb.js` dan `lab.js` dengan `supper: false`.

## Penutup dan AR

- Halaman penutup (`full-story`, `reading.js`): kisah hidup, fakta nyata, sumber.
- AR (`ar-adapter.js`) dibuka hanya dari halaman penutup: meja dengan lampu dan fonograf, Thomas berdiri di belakangnya menghadap kamera, Glim terbang. Ketuk lampu, fonograf, atau Thomas.
