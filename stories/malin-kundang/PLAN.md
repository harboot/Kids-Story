# Malin Kundang

Rencana v2 (pengguna, 2026-12-18): **8 scene pendek** + halaman bacaan. Satu momen utama per scene, opening ±9–11 detik, dan setiap scene memakai latar atau waktu yang berbeda. Doa Ibu ditampilkan lembut (menangis dan berdoa, tanpa kata kutukan).

1. **A Promise** (`promise`, selesai) — Halaman rumah panggung kecil Ibu di atas bukit; kampung dan laut terlihat di bawah. Kamera naik dari arah kampung ke rumah; pintu terbuka, Malin keluar dan turun tangga sementara Ibu menoleh mengikutinya; Malin mencium tangan Ibu, menerima bekal, lalu berjalan menuruni jalan setapak ke arah laut, berbalik, dan melambai. Ketuk Ibu untuk saling melambai lagi (close-up), ayam, jemuran ikan, atau pohon pisang. Set: `home.js` (pintu `House door`). Opening 12,6 dtk.
2. **Sailing Away** (`farewell`, selesai) — Pantai tanpa dermaga, kano nelayan di pasir. Malin mengarungi air dangkal, naik ke perahu, layar terbentang, dan berlayar; Ibu berjalan ke tepi air dan melambai. Ketuk Ibu (setiap ketukan kedua) untuk mengulang lambaian dengan close-up. Opening 11,2 dtk (`FAREWELL_STEPS`): pantai dan perahu dari laut, Malin berjalan dan naik, shot dari balik bahu Ibu ke perahu, close-up Ibu, lalu kamera akhir menatap Ibu dan perahu yang sudah jauh. Dermaga di `createCoast` kini opsional (`jetty: false`).
3. **A Rich Trader** (`rantau`, selesai) — Pelabuhan kota rantau saat sore keemasan: dermaga batu, gudang beratap genting merah, kios kain, peti rempah, untaian lentera. Malin dewasa turun dari kapalnya sendiri, istrinya datang menyambut, mereka saling memberi salam lalu menoleh ke kapal sambil melambai ke awak. Ketuk istri untuk mengulang salam (close-up), peti rempah, lentera, kios kain, atau kapal. Ibu tidak muncul di scene ini. Set: `rantau.js`.
4. **Mother Waits** (`waiting`, selesai) — Tanjung karang berumput saat senja jingga, laut di tiga sisi, kampung jauh di belakang. Ibu berjalan ke ujung tanjung, menaungi mata dengan tangan, melambai ke perahu layar yang lewat (bukan Malin), lalu menunduk sementara matahari terbenam. Ketuk Ibu untuk mengulang (close-up), camar, kepiting karang, atau perahu. Set: `headland.js` (`mood: dusk` / `storm`); pose baru `shade` dan `pray` di characters.js.
5. **The Great Ship Returns** (`return`, selesai) — Dermaga kayu kampung, siang (satu-satunya latar dermaga, bersama scene 6). Kapal merapat, Malin dan istri turun, nelayan mengenali Malin lalu berlari pergi. Kamera tidak lagi mengikuti nelayan ke Ibu, dan Ibu tidak ada di scene ini. Opening 11,8 dtk (sebelumnya 13,6).
6. **The Mother He Denied** (`denial`, selesai) — Dermaga yang sama dengan cahaya sore sejak awal. Ibu datang dan merentangkan tangan, Malin menggeleng dan berpaling selama 3 detik (sebelumnya 1,6 detik), lalu kembali naik titian bersama istrinya. Kapal tetap berlabuh; keberangkatannya pindah ke scene 7. Opening 12,4 dtk.
7. **Mother’s Tears** (`tears`, selesai) — Tanjung yang sama dengan scene 4 (`mood: storm`), petang kelabu. Kapal Malin menjauh di laut; Ibu menunduk, berlutut, dan berdoa (tanpa kata kutukan). Awan badai mendekat, langit menggelap, kilat dua kali, hujan turun, kapal terombang-ambing. Ketuk Ibu untuk mengulang doa (close-up), awan (kilat), kapal, atau pohon kelapa. Hujan dipindah ke `storm.js` (dipakai juga scene 8). Opening 11,4 dtk.
8. **Stone by the Sea** (`stone`, selesai) — Pantai Air Manis: pantai berkarang tanpa rumah gadang dan dermaga (`createCoast` opsi `village: false`), dengan pulau kecil di lepas pantai. Kapal kandas, Malin turun dan berlutut, lalu berubah menjadi batu lebih perlahan (±3,8 dtk, sebelumnya ±2,5 dtk). Badai reda dan pelangi muncul. Teks bacaan disesuaikan (Ibu menangis dan berdoa).
9. **The Complete Story** — halaman bacaan.

## Catatan versi lama (4 scene)

Adaptasi empat scene di kampung pesisir Sumatera Barat. Keempat scene sudah dapat dimainkan.

1. **A Promise by the Sea** — Kamera turun dari atap gonjong dan menemukan Malin bersama Ibu di dekat jemuran ikan. Malin menunduk untuk berpamitan, berjalan ke dermaga, dan berlayar. Ketuk keranjang ikan, perahu, atau warga. [Buka Scene 1](../../index.html?story=malin-kundang&scene=farewell)
2. **The Great Ship Returns** — Kapal dagang kayu bergaya pinisi memasuki teluk. Ketuk katrol untuk menurunkan peti atau keranjang untuk melihat kepiting membawa tali. Malin dewasa turun bersama istrinya dan seorang nelayan berlari memberi kabar kepada Ibu.
3. **The Mother He Denied** — Ibu menghampiri Malin di dermaga. Malin menyangkal mengenalnya dan kembali ke kapal. Ketuk Ibu untuk lambaian pelan atau lentera dermaga untuk menyalakannya.
4. **Stone by the Sea** — Badai mendorong kapal kembali ke pantai. Malin berlutut, lalu berubah menjadi batu saat ombak surut. Ketuk batu untuk memunculkan buih atau genangan agar kepiting bersembunyi.

## Referensi desain

- [Balai Arkeologi, rumah gadang dan rangkiang di Nagari Situmbuk](https://prosidingbalarjabar.kemdikbud.go.id/index.php/seminar/article/download/8/24/109#page=5) — Siluet atap gonjong, rumah bertiang, lumbung kecil, dan panel berornamen pada fasad. Panel 3D memakai motif geometris orisinal.
- [Pakaian adat Minangkabau dan aksesorinya, koleksi Museum Adityawarman](https://library.isi-padangpanjang.ac.id/index.php?id=31035&keywords=&p=show_detail) — Rujukan koleksi untuk arah kostum. NPC pelabuhan dibuat dengan busana kerja sederhana, dengan siluet baju kurung pada Ibu dan deta pada nelayan.
- [Perahu nelayan kayu di pantai Padang, foto Firman Rusda](https://commons.wikimedia.org/wiki/File:Perahu_Nelayan_Tradisional_di_Tepi_Pantai.jpg) — Rujukan bentuk lambung pesisir. Layar kain pada perahu Malin merupakan interpretasi visual untuk cerita. Kapal dagang pada scene pulang akan memakai model tersendiri.

- Scene 5 — The Complete Story. Halaman bacaan berisi legenda lengkap dan empat fakta tentang Pantai Air Manis dan budaya Minangkabau.
