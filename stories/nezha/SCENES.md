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
- Dua kapal nelayan di laut (`BOATS`) berskala 3,2 (panjang sekitar 13 unit, tiang 9 unit) agar tampak sebagai kapal sungguhan di samping Nezha.

## Scene 5 — The Dragon Palace (`palace`)
- Lokasi: dasar Laut Timur. Plaza mosaik teratai mutiara, gerbang kerajaan (empat pilar emas berlilit naga, tiga atap, dua daun pintu bertabur paku emas), balairung naga tiga tingkat di atas tiga teras marmer, dua pagoda, empat paviliun mutiara, enam pilar naga emas, tembok istana, lampu mutiara, taman terumbu karang (lima jenis), hutan kelp, lengkung karang di belakang plaza, menara karang di kejauhan.
- Cahaya: permukaan laut bergelombang dilihat dari bawah, tujuh berkas matahari, jaring cahaya (caustics) bergerak di lantai, gelembung dari enam celah.
- Karakter: Nezha (kanal `swim` dan `dive` baru), Ao Bing manusia dan naga, dua penjaga udang, dua penjaga kepiting yang berpatroli menyamping, kura-kura tua, dua keluarga ikan karang, empat kawanan ikan, lima ubur-ubur. Semua bergerak otomatis.
- Opening 13.8 detik: Nezha menyelam melewati ikan dan berkas cahaya, istana terlihat, gerbang terbuka, naga biru berenang keluar dan melingkar di samping Nezha, lalu berubah menjadi Pangeran Ao Bing; keduanya memberi hormat dan melambai. Reduced motion langsung ke posisi bermain.
- Tap Ao Bing (berurutan, bisa diulang terus): manusia menjadi naga → naga berenang satu putaran mengelilingi Nezha → kembali menjadi manusia. Tap saat berenang membuat naga berputar (corkscrew); tap saat berubah menambah gelembung. Kedua aksi punya kamera sinematik.
- Tap lain: gerbang membuka/menutup, dua kerang raksasa memperlihatkan mutiara, penjaga udang hormat atau helmnya melorot, penjaga kepiting menari atau menabuh cangkang, kura-kura berguling, ikan berputar, karang mengeluarkan gelembung dan ikan kecil, Nezha melompat atau menunjukkan cincin.
- Kamera orbit 360° berpusat pada Nezha, look-up 60°, `palaceGround` menjaga kamera dari bangunan.

### Dragon Engine (`dragon.js`)
- `createDragon(THREE, parent, kit, { kind, track, ...override })`. Konfigurasi `ao-bing` dan `ao-guang` ada di `DRAGONS`: panjang, tebal, warna sisik/perut/surai/tanduk, ukuran kepala, tanduk, moncong, mahkota, kumis, surai, kaki dan jumlah cakar, sirip punggung, ekor, gelombang tubuh. Nilai apa pun dapat ditimpa per scene, misalnya `{ kind: 'ao-guang', length: 36 }`.
- Naga berbaring di sebuah *track* (`createDragonTrack`, terbuka atau tertutup): kepala di `distance`, tubuh mengikuti jalur yang sama di belakangnya. Track berlaku di air maupun udara, jadi terbang memakai cara yang sama.
- Kulit adalah satu mesh; sisik, sirip, kepala, kaki dan ekor ditempatkan dari rangka tulang belakang yang sama pada setiap frame, dan panjang ruas selalu tetap, sehingga tidak ada bagian yang lepas (`tests/nezha-dragon.test.mjs` memeriksa kedua naga).
- `motion`: `swim`, `roll`, `mouth`, `nod`, `look`. `setGrow(k, titik)` dipakai untuk transformasi. `createAoBing` (`ao-bing.js`) menggabungkan bentuk manusia dan naga.
- Ao Guang memakai preset `ao-guang` lewat `createDragonKing` (`ao-guang.js`, scene 7 dan 9). Naga lain yang selalu berbentuk naga memakai `createFlyingDragon` dari file yang sama.

## Scene 6 — Battle of the Dragon Prince (`prince`)
- Lokasi: laut terbuka saat badai. Pulau berbatu tempat Nezha berdiri, batu karang Ao Bing dengan kristal biru, 13 tiang batu dan pulau di sekeliling, mercusuar pagoda, puting beliung air, ombak bergulung, awan gelap berlapis, celah cahaya di cakrawala dan petir jauh yang menyala lembut (tidak berkedip).
- Karakter: Nezha (kanal `tuck` baru untuk lompatan tinggi), Ao Bing manusia dan naga, tiga lumba-lumba, kepiting dan camar. Semua bergerak otomatis.
- Opening 14 detik: Nezha melempar Universe Ring dan perisai air memantulkannya, Ao Bing berubah menjadi naga dan menyemburkan air, selendang merah menjadi kubah pelindung, Nezha melompati ombak besar, lalu naga terbang di atas Nezha dan menyelam pulang dengan selamat sementara Nezha melambai. Sesudahnya Ao Bing muncul kembali di batunya agar bisa di-tap. Reduced motion langsung ke posisi bermain.
- Tap Nezha (bergantian): lempar cincin → lompati ombak → perisai selendang. Tap Ao Bing (bergantian): menjadi naga → menyemburkan air ke perisai → terbang satu putaran mengelilingi Nezha → kembali menjadi manusia. Tap ombak besar: Nezha melompat. Semua aksi ini punya kamera sinematik.
- Tap lain: awan petir, puting beliung, mercusuar (sinar berputar), lumba-lumba, kepiting, camar.
- Tidak ada yang terluka: cincin selalu memantul di perisai air, semburan selalu berhenti di selendang.
- File: `storm-sea.js` (laut, langit, pulau, mercusuar, hewan; bisa dipakai lagi di scene 7), `battle-magic.js` (semburan, perisai air, perisai selendang, ombak besar), `battle-scene.js` (layout, beat, opening, tap). Opening dan tap memainkan fungsi beat yang sama.
- Kamera orbit 360° dekat Nezha, look-up 60°, `stormGround` menjaga kamera dari batu dan mercusuar.

## Scene 7 — The Dragon King's Wrath (`storm`)
- Lokasi: kota Chentang dari scene 2 dalam badai (`createChentang` dengan opsi `storm` dan `clear`). Hujan miring, awan gelap, petir lembut, air laut yang naik ke jalan, teras pengungsian berpaviliun dengan dua tangga, panggung marmer tempat Nezha berdiri, gong peringatan, perahu penolong, kios dan lentera.
- Karakter: Nezha, Raja Naga Ao Guang (naga 30 unit), empat penduduk yang berjalan sendiri antara alun-alun dan teras, satu keluarga bebek.
- Opening 14 detik: gong berbunyi, penduduk naik ke teras, Ao Guang menembus awan dan melayang di atas alun-alun, semburan airnya ditahan kubah selendang di atas teras, lalu Nezha menyerahkan cincin dan selendangnya; hujan berhenti, air surut dan langit menjadi cerah. Sesudahnya kekuatan Nezha kembali agar permainan bisa diulang. Reduced motion langsung ke posisi bermain.
- Tap Nezha (bergantian): kubah selendang → menyerahkan kekuatan (badai berhenti sebentar). Tap Ao Guang (bergantian): mengaum dengan petir dan air naik → terbang satu putaran mengelilingi kota. Tap gong: semua penduduk naik ke teras. Empat aksi pertama punya kamera sinematik.
- Tap lain: penduduk, perahu, bebek, kios, lentera, awan petir.
- File: `ao-guang.js` (`createDragonKing`, dipakai lagi di scene 9), `flood-town.js` (air, hujan, teras, panggung, gong, bebek), `wrath-scene.js` (layout, beat, opening, tap). Penduduk memakai `trail` dan `goTo(0..1)` di `villagers.js`.
- Kamera orbit 360° dekat Nezha, look-up 60°, `floodGround` menjaga kamera dari bangunan.

## Scene 8 — Rebirth of the Lotus (`lotus`)
- Lokasi: danau surgawi di atas lautan awan. Air danau tumpah di enam celah tepi, delapan pulau kecil berpohon bunga, sepuluh pulau melayang (delapan dengan air terjun, empat dengan paviliun), puncak gunung di kejauhan, daun teratai, bunga teratai kecil dan pelangi.
- Karakter: Nezha dengan kostum teratai (`nezha-hero`), Taiyi Zhenren, tiga koi yang melompat, bangau dan kawanan kupu-kupu.
- Perlengkapan baru: Fire-Tipped Spear dan Wind Fire Wheels. Cincin dan selendang juga kembali.
- Opening 14 detik: Taiyi mengirim kelopak cahaya ke teratai raksasa yang tertutup, kelopaknya terbuka, Nezha bangkit dengan kostum baru, menerima tombak api, roda api menyala, lalu ia terbang satu putaran di atas danau dan kembali ke teratai. Reduced motion langsung ke posisi bermain.
- Tap Nezha (bergantian): memutar dan mengarahkan tombak api → terbang satu putaran. Tap teratai raksasa: kelopak menutup dan mekar lagi (kelahiran kembali diulang). Ketiganya punya kamera sinematik.
- Tap lain: Taiyi bermeditasi, dua kuncup teratai mekar, koi, kupu-kupu, bangau.
- File: `hero-gear.js` (armor teratai, tombak, roda; dipakai lagi di scene 9 dan 10), `lotus.js` (bunga teratai berengsel), `lotus-lake.js` (danau, pulau, air terjun, hewan), `lotus-scene.js` (layout, beat, opening, tap). Kanal `ride` dan `rush` di `characters.js` mengatur roda api.
- Kamera orbit 360° dekat Nezha, look-up 60°, `lakeGround` menjaga kamera dari teratai, pohon dan pulau.

## Scene 9 — The Hero of Fire and Wind (`hero`)
- Lokasi: di atas lautan awan yang bergulung. Lima belas gunung melayang dengan menara batu, pinus, pohon bunga, paviliun dan air terjun, batu pijakan kecil dan lentera sutra. Langit, warna awan dan kabut berubah dari badai gelap menjadi pagi cerah berpelangi.
- Karakter: Nezha (`nezha-hero`) yang melayang di atas roda api, Raja Naga Ao Guang, Ao Bing dalam bentuk naga, lima bangau yang terbang berbaris.
- Opening 14 detik: Nezha terbang datang, Raja Naga muncul dari badai dan menyemburkan air, Nezha hanya berlindung dengan selendang, lalu putaran tombak apinya mengembuskan awan badai. Langit cerah, Ao Bing terbang mengelilingi Nezha, dan Nezha serta Raja Naga saling menunduk tanda damai. Reduced motion langsung ke posisi bermain.
- Tap Nezha (bergantian): terbang satu putaran → memutar tombak → perisai selendang menahan semburan Ao Bing. Saat badai sedang datang, tap Nezha atau awan gelap menghalau badai.
- Tap Raja Naga (bergantian): mengaum dan memanggil badai → terbang satu putaran. Tap Ao Bing (bergantian): terbang mengelilingi Nezha → menyembur ke perisai. Semua aksi ini punya kamera sinematik.
- Tap lain: bangau dan lentera. Nezha tidak pernah menyerang naga.
- File: `cloud-realm.js` (lautan awan, gunung, awan badai, cincin angin, bangau), `peace-scene.js` (layout, beat, opening, tap). Batu, air terjun, paviliun dan pohon memakai bagian dari `lotus-lake.js`.
- Kamera orbit 360° dekat Nezha, look-up 60°, `realmGround` menjaga kamera dari gunung.

## Scene 10 — The Guardian of Chentang (`festival`)
- Lokasi: kota Chentang dari scene 2 pada malam festival. Jendela rumah menyala, untaian lentera merah di antara delapan tiang berhias emas, panggung beratap dengan latar matahari emas, bintang, bulan dan lampion yang melayang di langit.
- Karakter: Nezha (`nezha-hero`), empat penduduk yang menari dengan kipas sutra (dua di panggung), barongsai, dan Ao Bing dalam bentuk naga yang datang bila dipanggil. 64 penonton (`crowd.js`) bersorak, bertepuk tangan, melompat dan melambaikan bendera atau lampion di depan panggung dan di sekeliling alun-alun; tiap bagian tubuh adalah satu instanced mesh, sehingga semuanya hanya 13 draw call. Tap penonton: semua bersorak.
- Opening 14 detik: genderang berbunyi, Nezha terbang datang dan mendarat di tengah alun-alun, lampion naik ke langit, penduduk menari dan kembang api mekar di atas panggung. Reduced motion langsung ke posisi bermain.
- Ending (sekitar 14 detik): Nezha dan Ao Bing terbang bersama menuju matahari terbit. Sesudahnya Nezha pulang dan malam festival berlanjut, sehingga ending bisa diulang.
- Tap Nezha (bergantian): terbang mengelilingi kota → memanggil Ao Bing → ending. Tap Ao Bing: terbang mengelilingi Nezha → ending.
- Tap lain: meja lampion menerbangkan lampion, rak kembang api, genderang membuat semua penduduk menari, tiap penduduk menari sendiri, barongsai, kios bakpao. Kembang api kecil muncul sendiri secara berkala.
- File: `festival-town.js` (panggung, lentera, langit, lampion, kembang api, genderang, barongsai), `festival-scene.js` (layout, beat, opening, ending, tap). Tarian kipas adalah opsi `dancer` di `villagers.js`.
- Kamera orbit 360° dekat Nezha, look-up 60°, `festivalGround` menjaga kamera dari bangunan, panggung dan tiang.

## Scene 11 — The Complete Story (`full-story`)
- Halaman penutup (`reading.js`, `createReadingScene` dari CORE): 5 bagian cerita lengkap, 4 fakta, 2 sumber. Versi lembut: tidak ada yang terluka.
- Tombol AR hanya di halaman ini (`ar-adapter.js`). Nezha teratai setinggi 1 m di atas roda api, dan Ao Bing (naga kecil, Dragon Engine) mengitarinya: rendah di depan, tinggi di belakang.
- Program 32 detik (`AR_NEZHA_STEPS`): melambai → memutar dan mengarahkan tombak → Universe Ring lepas dari pergelangan dan berputar di atas tangan → terbang berputar sementara naga ikut lebih cepat → membungkuk. Reduced motion tanpa putaran.
- Jarak naga (`LOOP`) menjaga tubuhnya bebas dari putaran tombak; tesnya di `tests/ar-nezha.test.mjs`.

