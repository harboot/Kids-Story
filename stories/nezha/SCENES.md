# Nezha: The Little Fire Hero — scene yang tersedia

## Scene 1 — The Magical Birth (`birth`)
- Lokasi: kompleks kediaman Li Jing, aula keluarga beratap bertingkat, empat paviliun, halaman batu, taman, pegunungan dan pepohonan.
- NPC: Li Jing, Lady Yin, bayi Nezha dalam kain bedong merah-emas (berbagi rig wajah Universal Humanoid), tukang kebun dan pelayan yang berjalan otomatis.
- Opening 12 detik: lihat kompleks, bola teratai mulai melayang, kelopak terbuka, bayi muncul perlahan dan orang tua menyambut dengan gestur gembira.
- Tap: bola mengulang reveal bergantian dengan reaksi biasa; ayah, ibu, tukang kebun, pelayan menyapa; ikan koi meloncat, lentera menyala dan bergoyang, lonceng berayun. Semua dapat diulang.
- Kamera orbit 360°, look-up 55°, cinematic landscape/portrait. Reduced motion langsung memperlihatkan bayi tanpa mengulang cinematic tap.

## Scene 2 — The Mischievous Child (`child`)
- Lokasi: kota Chentang dengan 11 rumah tradisional khas Tiongkok, jalan batu, pepohonan, gunung, gerobak kayu, dan tiga kios (buah, roti kukus, teh).
- NPC: Nezha anak, tiga penjaga kios, porter, shopper, pengunjung, ayam berjalan otomatis.
- Opening 12.4 detik: Nezha melompat, keranjang berhamburan, Nezha mendekat dan membungkuk membantu menata kembali, lalu menyapa pedagang.
- Tap: Nezha melompat atau menunjukkan cincin; keranjang mengulang cinematic; barang dagangan melompat, batu melayang, ayam mengepak, lentera menyala, dan NPC menyapa. Barang pulih otomatis.
- Kamera berpusat pada Nezha, 360°, look-up 55°. Scene memakai kembali environment builder Chentang, model Phase 1 dan CORE; bagian statis dibatch tanpa menggabungkan bagian yang bergerak.

## Scene 3 — The Immortal Master (`master`)
- Lokasi: tempat latihan di puncak gunung, kuil Taiyi beratap dua tingkat dengan tangga batu, dua paviliun, tebing, puncak karst, awan bergerak, dua air terjun, pohon persik, pinus, kolam lotus dan jalan batu.
- NPC: Nezha, Taiyi Zhenren (jubah putih berlapis, ornamen giok, janggut putih panjang, fly-whisk), dua pelajar yang beraktivitas otomatis, dan burung bangau.
- Opening 13 detik: kamera memperlihatkan kuil, Taiyi menyambut Nezha, Nezha mengarahkan dan melempar Universe Ring ke target, cincin memantul kembali, Nezha melompat ke tonggak latihan dan Taiyi bermeditasi melayang.
- Tap: Taiyi melayang, Nezha bereaksi, target mengulang latihan lempar cincin atau bergoyang, batu terbelah dan menyatu kembali, tonggak kayu melompat, bangau mengepak, koi meloncat, lonceng berbunyi, lentera menyala, NPC menyapa. Semua aksi bisa diulang.
- Model Taiyi dan animasi meditasi reusable untuk scene kelahiran kembali. Cincin terbang memakai model Universe Ring yang sama dengan cincin yang dipakai Nezha. Semua geometri dibuat saat build dan scene dibuang saat keluar.
- Kamera orbit 360° berpusat pada Nezha, look-up 55°, opening dan ring tap cinematic.

## Scene 4 — Trouble at the Eastern Sea (`sea`)
- Lokasi: garis pantai melengkung dengan pasir basah/kering, laut luas berombak, lapisan buih yang bergerak, enam rumah nelayan, pepohonan, pegunungan, dermaga kayu, jaring, keranjang dan meja ikan.
- NPC: Nezha, nelayan, penjual ikan dan penduduk yang berjalan/beraktivitas otomatis; burung camar, kepiting, kura-kura dan sekolah ikan.
- Opening 13.4 detik: kamera memperlihatkan pantai, Nezha mendekat ke garis pantai, selendang merah memanjang dari tangan ke laut, air berputar membentuk cekungan dengan spiral buih dan cahaya magis dari bawah. Ikan meloncat dan laut kembali tenang.
- Tap: Nezha atau lingkaran air mengulang cinematic selendang/pusaran bergantian dengan reaksi biasa; kapal nelayan bergoyang dengan layar dan dayung, kepiting membuka capit, kura-kura menyembunyikan kepala, ikan meloncat, camar menukik, ikan di meja melompat, NPC menyapa, lentera menyala.
- Model laut menggunakan satu mesh grid dengan vertex dinamis (koefisien gelombang dihitung saat build, update permukaan 30 Hz); pusaran mendepresikan tinggi air dan menggelapkan pusat. Efek spray dan sparkles memakai CORE pooled instances.
- Kamera 360° berpusat pada Nezha, look-up 55°, opening dan whirl tap cinematic. Tidak ada kapal masuk ke pusaran; seluruh aksi dapat diulang/reset.

Thumbnail akhir, dragon dan scene 5–10 masih menunggu fase selanjutnya.
