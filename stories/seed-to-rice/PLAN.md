# From Seed to Rice — Rencana cerita (10 scene)

Status: **tokoh dan scene 1–4 selesai dibuat** (2026-12-23). Scene 5–10 belum.
Id cerita: `seed-to-rice`. Judul tampil: **From Seed to Rice**. Kategori: **Learning**.
Keputusan pengguna (2026-12-23): ladang hanya 2 scene (tanam dan panen), sisanya perjalanan beras sampai ke kota dan meja makan.

## 1. Prinsip

- Satu langkah perjalanan beras per scene. **Pak Tani dan Shania ada di setiap scene**, dan Pak Tani menjadi pusat kamera
  yang dekat (`farmerPose` di `camera.js`).
- Tiap scene punya tempat, waktu, dan warna sendiri. Benda yang dibawa ke scene berikutnya selalu terlihat: bibit, padi,
  goni, lalu nasi.
- Pembuka paling lama 14 detik. Satu teks pendek per scene, tanpa halaman. Ketukan pada Pak Tani bergantian memutar tiga aksi.
- Ketuk Shania: sudut pandang anak, tombol BACK untuk kembali.
- Aturan tetap Kids Story: teks Inggris sederhana, tanpa narasi suara, tanpa petunjuk tangan, benda ketuk ≥ 1,4 unit,
  reaksi 1,6–2,6 detik, langit berawan, tanah tidak satu warna, banyak benda kecil yang bergerak sendiri.

## 2. Tokoh (desain asli)

- **Pak Tani**: caping anyaman, kemeja biru, sarung kotak merah di bahu, kantong benih di pinggang, kumis.
- **Shania**, satu-satunya anak (keputusan pengguna, 2026-12-23): rambut bob hitam berponi, anting emas kecil, baju penjelajah
  (kaus merah muda berbunga, celana pendek oranye, kaus kaki kuning), jepit bunga, mata besar yang berkedip, dan ransel ungu
  dengan tikar gulung, botol minum, dan gantungan padi. Saat diam ia memegang tali ranselnya.
- **Tamu per scene**: penjaga toko benih dan Kakek (scene 1), tetangga (scene 2), pekerja pabrik dan pengepak (scene 4), sopir, awak kapal, pedagang, Ibu.

## 3. Scene

scene1: The Seed Shop (`seed-shop`) — selesai
- Lokasi: toko benih desa di pagi cerah, dengan sawah, bukit terasering, dan gunung di kejauhan.
- Cinematic (13,9 detik): Pak Tani datang bersama Shania → meraup benih emas dan menuangkannya kembali → memilih nampan bibit
  dan membayar → menaruh nampan di gerobak → semua bersorak.
- Klik Pak Tani, bergantian: benih melingkar seperti pita emas, satu benih tumbuh jadi padi matang di pot, caping dilempar tinggi.
- Klik lain: karung benih, rak bibit, timbangan, gerobak, pot, sepeda, orang-orangan sawah, kincir kertas, pohon kelapa, ayam,
  penjaga toko, Kakek, mobil bak, angkot.
- Teks: "Good morning! Pak Tani the farmer and Shania are at the seed shop. He checks the golden seeds and buys a tray of young green rice plants."

scene2: Planting the Rice (`planting`) — selesai
- Lokasi: petak sawah berair yang memantulkan langit pagi dan awan, dengan pematang, kincir air, gubuk, dan desa di kejauhan.
- Cinematic (13,9 detik): Shania berlari di pematang membawa nampan → Pak Tani mengambil seikat bibit dan turun ke sawah →
  menanam baris pertama dengan tangan → baris lain tumbuh satu per satu → bersorak, bebek berenang lewat.
- Klik Pak Tani, bergantian: seikat bibit dilempar dan tertanam sendiri jadi satu baris, kerbau meratakan lumpur mengelilinginya,
  hujan pendek yang membuat padi meninggi lalu muncul pelangi.
- Klik lain: kerbau, bebek, katak, burung kuntul, tetangga yang ikut menanam, kincir air, gubuk, layang-layang, gerobak, mobil bak, angkot.
- Teks: "Splash! Pak Tani plants the little green plants in rows. Rice loves to stand in warm, muddy water."

scene3: Harvest Time (`harvest`) — selesai
- Lokasi: sawah yang sama, kini kering dan kuning keemasan di sore hari, dengan mesin perontok dan tumpukan jerami.
- Cinematic (13,9 detik): matahari melintas dan padi menguning → Pak Tani memotong baris depan dengan sabit → Shania dan Pak Tani
  membawa ikatan padi → mesin perontok mengisi goni → bersorak.
- Klik Pak Tani, bergantian: menampi gabah di tampah, satu ayunan sabit memotong satu baris yang lalu bertumpuk sendiri,
  melempar ikatan padi ke mesin sampai goni penuh, terikat, dan melompat ke barisan goni.
- Klik lain: mesin perontok, tumpukan jerami (ada tikus sawah), burung pipit, kerbau, tetangga, Kakek, kincir air, gubuk,
  layang-layang, gerobak, mobil bak, angkot.
- Teks: "Weeks go by, and the green field turns to gold. Time to cut the rice and fill the sacks!"

scene4: The Rice Mill (`mill`) — selesai
- Lokasi: dalam pabrik penggilingan di tepi jalan desa, ruangan tinggi beratap tertutup, dengan papan nama RICE MILL di depannya.
- Cinematic (13,9 detik): Pak Tani membawa goni masuk dan menuangkan gabah → roda dan sabuk berputar, gabah naik lewat elevator →
  kulit padi beterbangan keluar jendela → beras putih mengalir ke bak kayu → bersorak.
- Klik Pak Tani, bergantian: butir gabah raksasa membuka kulitnya, badai kulit padi berputar mengelilinginya, seluruh pabrik menari.
- Klik lain: pekerja pabrik, pengepak, tumpukan goni, kucing pabrik, panel dengan peluit uap, tumpukan kulit padi, troli, kipas
  dinding, burung merpati, mobil bak, angkot.
- Teks: "Rumble, rumble! The mill takes off the brown husks. Out comes shiny white rice."

scene5: Into the Sacks (`warehouse`)
- Lokasi: gudang dengan cahaya dari jendela atas.
- Cinematic: beras mengisi goni → ditimbang → dijahit → goni disusun jadi menara oleh forklift.
- Teks: "Fill it, weigh it, sew it shut! The sacks of rice are ready to travel."
- Klik Pak Tani, bergantian: goni terbang ke bawah kakinya dan mengangkatnya tinggi; ia melempar-tangkap tiga goni kecil; seluruh jalur mengisi tiga goni yang melompat ke tumpukan.

scene6: On the Road (`road`)
- Lokasi: jalan desa, jembatan, dan bukit. Kendaraan di tengah, dunia yang bergerak.
- Cinematic: goni terakhir melompat ke truk → Pak Tani dan Shania duduk di atas muatan → bukit → jembatan merah → truk berhenti untuk keluarga bebek.
- Teks: "Beep, beep! The truck carries the rice past villages, over hills and across the big bridge."
- Klik Pak Tani, bergantian: balon mengangkat truk terbang; benih yang ia lempar menjadi bunga di tepi jalan; semua goni dan kendaraan menari.

scene7: The Harbour (`harbour`)
- Lokasi: pelabuhan di sore jingga.
- Cinematic: crane mengangkat jaring berisi goni → goni masuk ke kapal → kapal membunyikan klakson dan berlayar.
- Teks: "Up go the sacks, high in the air! The big ship takes the rice across the sea."
- Klik Pak Tani, bergantian: lumba-lumba melompat; ia naik ayunan crane di atas laut; lampion terbang ke langit sore.
- Klik crane: cinematic pendek, crane memindahkan jaring goni dari truk ke dermaga, lalu kembali lagi.

scene8: The City Market (`market`)
- Lokasi: pasar dan supermarket di kota dengan gedung tinggi.
- Cinematic: truk tiba → beras dituang ke kotak kayu → pembeli memilih → Ibu membeli satu kantong.
- Teks: "The rice is in the city now. People choose their favourite, and Mum takes a bag home."
- Klik Pak Tani, bergantian: lengkungan beras merah, putih, dan hitam di atas kepalanya; enam makanan dari beras melayang mengelilinginya; ia melempar kantong beras ke semua orang.
- Klik mesin beras mekar: cinematic pendek, tabungnya berputar lalu meletup dan butiran beras mekar beterbangan.

scene9: Cooking the Rice (`kitchen`)
- Lokasi: dapur rumah yang hangat, ruangan tinggi beratap tertutup.
- Cinematic: Ibu dan Shania mencuci beras → menanak → tutup panci menari → nasi mengepul.
- Teks: "Wash the rice, add water and wait. Bubble, bubble, puff! It smells so good."
- Klik Pak Tani, bergantian: uap panci membentuk gambar (semangkuk nasi, ikan, hati); ia melempar nasi goreng makin tinggi; gelembung besar mengangkatnya.
- Klik panci: cinematic pendek, tutup panci menari lalu melompat di tengah uap dan nasi putih mengembang.

scene10: Rice for Everyone (`dinner`)
- Lokasi: teras dengan meja panjang di malam berlampion.
- Cinematic: nasi dibagi ke piring, juga dari warung nasi → tetangga datang → semua orang dari perjalanan makan bersama.
- Teks: "Thank you, Pak Tani! From one tiny seed came dinner for everyone."
- Klik Pak Tani, bergantian: kembang api (bulir padi, hati, bola); tumpeng raksasa tumbuh dari meja; wayang bayangan yang menceritakan seluruh perjalanan padi.
- Klik warung nasi: cinematic pendek, pengukus terbuka dan tiga mangkuk nasi terbang ke meja.

scene11: The Complete Story (`full-story`), halaman penutup
- Isi (`reading.js`): ringkasan cerita, "Did You Know?" dengan sumbernya, dan pesan untuk berterima kasih kepada petani.
- AR (`ar-adapter.js`): truk kecil penuh goni beras (80 cm), dengan bayangan lembut di bawahnya. Sopir melambai, goni melompat, truk maju dan mundur.

## 4. Yang masih bisa diganti

- Pak Tani ikut di semua scene, juga di kapal, kota, dan dapur, supaya pusat cerita tetap satu.
- Thumbnail belum ada; untuk sementara memakai sampul bersama.
