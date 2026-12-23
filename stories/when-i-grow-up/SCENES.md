# When I Grow Up — isi kode

Rencana sepuluh scene ada di `PLAN.md`. Tiap scene: cinematic profesi, satu deskripsi pendek di story card
(tanpa halaman/navigasi), lalu bermain bebas dengan satu story tap.

## Modul bersama

- `people.js` — `createPerson`: satu pembuat tokoh (Universal Humanoid) untuk semua orang. Pose dicampur 0..1 lewat `travel`
  atau reaksi ketukan: walk, wave, cheer, clap, salute, sit, slide, hose, carry. Profesi baru menambah pose di sini bila perlu.
- `cast.js` — `LOOKS` (pekerja dan warga, lengkap dengan seragam) dan `createChild` (anak perempuan berkuncir, anak laki-laki
  berambut keriting). Dua anak hadir di setiap scene: `hat` memberi topi mainan profesi itu, `copies` pose yang mereka tiru.
- `pets.js` — kucing dan anjing stasiun. `sky.js` — langit gradasi, matahari, awan. `audio.js` — suara dan musik.

## Scene 1 — The Firefighter (`firefighter`)

- `town.js` — jalan kota kecil saat sore: stasiun pemadam dengan menara tiang dan lonceng, pohon platan emas, toko, rumah,
  lampu, bangku. `townGround` adalah tinggi yang harus dihindari kamera.
- `fire-truck.js` — truk dengan kabin terbuka, pintu, lampu putar, tangga dua bagian dan keranjang yang selalu datar
  (`aimLadder` menghitung arah tangga untuk sebuah titik).
- `fire-effects.js` — api, asap/uap, semburan air, pelangi.
- `firefighter-scene.js` — opening 14 dtk: lonceng, meluncur di tiang, naik truk, memadamkan api di tempat sampah, naik
  keranjang ke pohon, membawa kucing turun. Story tap (pemadam): tempat sampah berasap lagi, ia menyemprot, muncul pelangi.
- Klik lain: sopir truk, dua anak (meniru menyemprot / memberi hormat), tukang roti, nenek, kucing, anjing, truk (lampu dan
  sirene), tangga (keranjang naik turun), lonceng, pohon, tempat sampah, hidran.
- Kamera setelah opening berputar mengelilingi pemadam (`FIRE_POSE`).
