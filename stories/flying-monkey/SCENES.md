# The Little Monkey Who Wanted to Fly: catatan kode

## Aturan
- Dongeng original Harboot, tidak berdasarkan cerita lain (user, 2027-01-02). Kategori Fairy Tales. Alur 10 babak dari user; rencananya ada di file proyek.
- Perubahan tubuh (sayap, tangan dan kaki mengecil, paruh) adalah sihir, bukan anatomi nyata. Pesan: hargai kemampuan sendiri, tetap aktif, jangan kehilangan jati diri.
- Hanya scene yang siap yang didaftarkan. Watch memakai subtitle EN/ID; narasi rekaman belum ada.

## Kamera
- Tiap scene mengekspor pose, rencana kamera klik (`*_CINEMATIC`) dan fungsi tanahnya untuk `tests/flying-monkey-camera.test.mjs`.
- Scene 1 dan 10: dahan yang dipakai Miko (TREES di grove.js) ada di depan kanopi, jadi shot selalu dari arah clearing.

## Tokoh
- characters.js `createMonkey`: satu rig untuk Miko, Lulu (pita), Koko. Bentuk halus (tidak faceted) seperti di thumbnail; tiap sendi satu mesh berwarna. Semua gerak lewat `state` (CHANNELS); monyet sendiri yang menghaluskan perubahan, scene boleh memberi 0 atau 1.
- MAGIC: `wings`, `shortArms`, `shortLegs` (lengan dan kaki tinggal SHRUNK), `beak`. Keadaan awal scene diberikan lewat `base`.
- Kontak: kaki di y = tinggi dahan; saat `hang`, tangan di y + GRIP. Tangan kanan di -X.
- Loncatan posisi lebih dari .6 dianggap pindah tempat (cut): pose langsung ikut, jangan dipakai dalam Play.
- birds.js: `createBird` (jenis `great` = rangkong besar di scene 2), `createFlock` (latar yang bisa diklik). fairy.js: peri bunga malam; `show` 0 menyembunyikannya.

## Modul bersama
- stage.js `createStage`: cahaya, bayangan, film Watch dan story tap untuk semua scene. Scene hanya memberi set, pemain, dan `part`.
- director.js `part(figure)`: gerak satu tokoh menurut waktu (walk, climb, leap, fly, put, face, on). Dipakai film dan story tap. `put` hanya tepat pada cut film. Part untuk tap harus berakhir di tempat awal.
- land.js: langit, tanah, hutan (core/greenery.js), air, pohon panjat, tanaman, kupu-kupu, buah; `createThing` untuk benda klik lain.

## Scene
### Scene 1: The Little Climber (`tree-play`)
- Film scene 2 dan seterusnya ada di file scene-nya sendiri (SHOTS dan `film`), tidak di file `-watch.js`.
- tree-play-watch.js: `climbPart` dipakai story tap; film punya jalur sendiri dengan dahan yang sama.

### Scene 2: A Dream of Flying (`big-bird`)
- Di belakang EDGE tanah turun 7 unit ke hutan dan laut; burung besar lebih besar dari Miko (dikecualikan di tes skala).
### Scene 3: The Fairy’s Gift (`fairy-gift`)
- Miko tidur terus; peri yang bergerak. Setelah story tap sayapnya tetap ada sampai reset (`hero.base`).
### Scene 4: The First Flight (`first-flight`)
- Dahan puncak ada di TOP; `GRIP`, jalur terbang dan shot memakai ketinggian itu.
### Scene 5: Proud Miko (`showing-off`)
- Lulu berayun di sulur: `ride` menghitung posisinya dari sudut ayun, jadi ia tidak memakai `part` saat berayun.
### Scene 6: Smaller and Smaller (`shrinking`)
- Puncak gunung di atas lautan awan. Besar tangan dan kaki diatur lewat `hero.base`; story tap tidak mengembalikannya, reset yang melakukannya.
### Scene 7: A Strange Change (`strange-mouth`)
- Mangga punya jalur sendiri (`place`): tergantung, jatuh ke batu, terlepas, dimakan; sesudah story tap tumbuh lagi di dahan. Paruh tetap sampai reset.
### Scene 8: In the Pond (`reflection`)
- Bayangan di air adalah Miko kedua di dalam grup `Mirror world` (skala y -1) yang meniru `state` Miko, digeser FORWARD ke depan supaya berada di dalam kolam. Tanah kasar turun di bawah kolam; tepi halusnya adalah `Pond bank`. Jangan taruh teratai di tengah.
### Scene 9: A Second Chance (`second-chance`)
- Urutan berubah: sayap, lalu tangan dan kaki, terakhir paruh (`become`). Story tap berikutnya mengubahnya dulu menjadi burung lagi.
### Scene 10: Happy to Be Me (`being-me`)
- Memakai grove.js dan `climbPart` dari scene 1. Burung besar lebih besar dari Miko (dikecualikan di tes skala).

## Penutup dan AR
- Cerita Lengkap hanya berisi pesan moral dan fakta monyet asli, bukan ringkasan cerita (user, 2027-01-02). Tiap fakta harus ada di sumber di reading.js.
- AR (ar-adapter.js): Miko sendirian; melambai, sayap tumbuh, terbang berputar, mendarat, sayap hilang, melompat senang.
- Mewarnai (`coloring.js`, user 2027-01-02): Miko sendirian, 10 bagian; lengan dan kaki agak terbuka, ekor ke samping; `soften` karena bentuk bulatnya saling masuk. "Mainkan" di halaman mangga scene 1 bersama Lulu dan Koko: melambai, lompat senang, melayang dengan sayap peri (sayapnya tidak diwarnai).
- Puzzle (`puzzle.js`, tempatnya `puzzle-grove.js`; `docs/PUZZLE.md`): petak umpet di halaman hutan, kamera di tengah menoleh 180 derajat, isi box acak. Tujuh benda: Koko, peri, Lulu, pohon mangga, Miko, mangga, dan burung besar; yang bersembunyi melompat keluar lalu menyapa.
