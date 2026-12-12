# Pinocchio: scenes

Cerita interaktif 9 adegan berdasarkan novel Carlo Collodi "Le avventure di Pinocchio" (1883, domain publik), dengan nada ceria untuk anak. Boneka kayu yang nakal tapi baik hati belajar jujur dan berani, menyelamatkan ayahnya dari perut paus yang ramah, lalu menjadi anak manusia sungguhan. Tanpa bagian yang menakutkan. Teks cerita dan UI berbahasa Inggris, tanpa narasi suara. Dokumen ini mengikuti hasil akhir di kode (`metadata.js` dan file scene di folder ini); rencana lengkap ada di file rencana cerita proyek.

Status: Tahap 1 (fondasi). Baru scene 1 yang terdaftar, berupa bengkel kosong; tokoh dan properti lain menyusul di tahap berikutnya.

## Tokoh (rencana)

- **Pinocchio**: boneka kayu bersendi berproporsi anak. Topi jerami hijau zaitun dengan pita oranye dan sehelai daun, pita leher kuning mustard, kemeja gading, rompi hijau daun, celana pendek oranye bata bertambalan (tanpa tali bahu), sarung tangan putih, sepatu kayu bulat, hidung pasak pendek. Dua model dengan satu rig `core/humanoid`: boneka kayu dan anak manusia (scene 9).
- **Geppetto**: tukang kayu tua, rambut dan kumis putih, kacamata bulat, kemeja krem, rompi hijau lumut, celemek kulit, baret cokelat.
- **Chirp** (jangkrik, kacamata baca, syal daun), **Stella** (peri bintang bercahaya), **Bruno** (beruang dalang), **Wick** (kelinci), **Big Blue** (paus biru ramah).
- Penduduk desa: campuran manusia dan hewan.

## Aturan

- Semua desain sendiri, bukan tampilan film kartun mana pun.
- Interior (bengkel Geppetto, perut paus) memakai potongan tetap seperti rumah boneka: hanya dinding depan yang dihilangkan dan tampil sebagai garis kerangka, bersama pintu dan jendelanya. Dinding lain solid. Tanpa dinding memudar menurut arah kamera (`createWorkshopRoom` dan `createOutline` di `rooms.js`).
- Klik hidung Pinocchio ada di setiap scene (memanjang "boing", daun dan burung, lalu "pop").
- Lokasi dipakai ulang: bengkel (scene 1, 2, 9), alun-alun desa (scene 3, 4).
- Aset cerita ini hanya ada di folder ini, dengan pohon sendiri (cemara Italia, zaitun, lemon), dan tidak mengimpor dari `stories/little-mermaid/` atau `stories/three-little-pigs/`.
- Aturan umum (ukuran minimal 1,4 unit, tokoh utama terbesar, reaksi tenang 1,6 sampai 2,6 detik, cinematic 10 detik, kamera maju 30% saat klik) sama dengan cerita lain (lihat `AGENTS.md`).

## Adegan

**scene1: The Woodcarver's Wish** (`workshop`, `workshop-scene.js`, `rooms.js`): Geppetto mengukir Pinocchio dan berharap ia menjadi anak sungguhan.

- Lokasi: bengkel Geppetto di sore keemasan, potongan tetap seperti rumah boneka. Dinding plester kuning hangat, atap genteng terakota dengan cerobong, lantai papan, dua balok kayu melintang, jendela bulat di dinding belakang dengan sinar matahari sore yang masuk, jendela persegi berdaun jendela hijau di dinding kanan. Dinding depan, pintu, jendela depan, dan lubang angin bundar di atapnya hanya berupa garis. Halaman berbatu, padang rumput keemasan, bukit, dan cemara Italia di sekeliling.
- Klik (Tahap 1): jendela bulat (bersinar keemasan, kilau, denting); meja kerja (serutan kayu berputar naik seperti pita); tiga cemara Italia (bergoyang pelan tertiup angin).
- Menyusul: Geppetto, Pinocchio (belum hidup) dan hidungnya, perkakas, rak mainan (kuda goyang, kapal kecil), jam kukuk, perapian, atap desa di luar jendela.
- Teks: "In a little village, an old woodcarver named Geppetto made a puppet out of pine wood. He called him Pinocchio. That night he looked at the stars and wished, 'If only he were a real boy.'"
- Cinematic: dari langit sore di atas atap, turun ke jendela bulat, masuk ke meja kerja, lalu berputar kembali ke jendela.
