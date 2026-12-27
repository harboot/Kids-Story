# Snow White and the Seven Dwarfs: catatan kode
## Aturan
- Adaptasi dongeng Grimm versi domain publik, bukan desain adaptasi film. Rancangan disetujui pengguna 2026-12-27: 10 scene dan satu penutup; hanya penutup memiliki AR.
- Tambahkan scene ke metadata, terjemahan dan daftar factory hanya setelah selesai agar tidak ada placeholder yang dapat dibuka.
## Kamera
- Taman dapat diputar 360 derajat. Kastil berada di luar orbit; jangan menambah benda tinggi dalam jalur kamera.
## Tokoh
- `characters.js`: Snow White memakai rig Universal Humanoid, gaun merah anggur dengan bordir emas, mahkota kecil, rambut panjang hitam; dipakai ulang di scene berikutnya.
- `animals.js`: kelinci dan burung dengan kelompok bagian tubuh animasi tersendiri.
## Modul bersama
- `garden.js`: istana, taman, air mancur dan fungsi ketinggian untuk kamera.
- `music.js` skor instrumental asli melalui engine yang sudah ada; `audio.js` efek suara.
## Scene
### Scene 1: The Princess of the Kingdom (`royal-garden`)
- Air mancur menggerakkan instance tetesan secara kontinu; bagian bergerak perlu tetap bernama.
## Penutup dan AR
- AR direncanakan hanya pada The Complete Story, berupa Snow White dan tujuh kurcaci, tanpa diorama lingkungan.
## Belum dikerjakan
- Scene 2–10 dan penutup/AR.
