# The Three Little Pigs: cinematic plan (v2)

Salinan rencana dari file rencana proyek (kids-story/stories/three-little-pigs.md, bagian "Rencana v2"). SCENES.md tetap mengikuti kode; dokumen ini rencana yang belum dikerjakan.

Tujuan: pola yang sama dengan Little Mermaid v2 (`stories/little-mermaid/PLAN.md`). Setiap scene benar-benar *memperlihatkan* kejadian utamanya: tokoh bergerak dan beraksi, kamera mengikuti aksi. Zoom atau kamera berkeliling saja tidak cukup. Teks cerita (bahasa Inggris) tetap seperti di SCENES.md.

### Review kondisi sekarang (kode di `stories/three-little-pigs/`)

- Kesembilan scene punya cinematic pembuka 10 detik (`FARM_INTRO` sampai `DINNER_INTRO`, 4 kunci kamera masing-masing). Semuanya **hanya tur kamera**: tidak ada `*_STEPS`, tidak ada jam cerita (`story += dt`), dan tidak ada `cinematic()` pada klik. Selama pembukaan tokoh hanya idle atau menjalankan loop bawaannya (Pip menari, Pod main biola, Penny memasang bata, pesta makan malam).
- Akibatnya kejadian di teks tidak terlihat terjadi saat scene dibuka:
  - Scene 1: Ibu Babi tidak menyuruh anak-anaknya pergi, dan tidak ada yang berangkat. Ketiga babi berdiri saja.
  - Scene 2: rumah jerami sudah berdiri sejak awal. Pip tidak mengambil jerami dari gerobak, rumah tidak dibangun, bebek dan kelinci tidak menonton.
  - Scene 3: rumah ranting sudah jadi. Pod tidak mengumpulkan ranting.
  - Scene 4: dinding bata tidak bertambah. Pip dan Pod tertawa hanya kalau diklik, dan Penny tidak tersenyum.
  - Scene 5: Wolfie tidak datang dan tidak mengetuk. Rumah baru roboh kalau anak mengklik Wolfie, jadi pembukaan memperlihatkan rumah yang masih utuh dan Pip yang tidak terlihat.
  - Scene 6: Pip tidak berlari ke rumah Pod, Wolfie tidak mengetuk, rumah hanya roboh lewat klik.
  - Scene 7: Pip dan Pod tidak berlari ke rumah bata. Wolfie meniup tiga kali hanya kalau diklik.
  - Scene 8: Wolfie tidak memanjat atap. Ia sudah di atas, dan meluncur turun hanya lewat klik.
  - Scene 9: perut Wolfie berbunyi dan ia minta maaf hanya lewat klik. Ibu Babi sudah duduk, dan tidak ada momen berbagi sup.
- Yang sudah ada dan bisa dipakai ulang:
  - Core tahap 0 sudah merge (PR 80): tombol replay me-reset scene aktif, sehingga aksi pembukaan ikut diulang untuk semua cerita. `core/path-mover.js` siap dipakai untuk jalur jalan. Tes `tests/story-replay.test.mjs` (pembukaan paling lama 14 detik, suara pembukaan terdengar lagi setelah reset) sudah mencakup cerita ini.
  - `createPig().dashTo(x, z, yaw)` (berlari ke titik baru) dan `place()`. Belum ada langkah *berjalan* yang tenang.
  - `createWolf` punya tiup, bersin, tiga kali tiup lalu kelelahan (`huffs: 3`), dan pose makan malam. Ia belum bisa berjalan, mengetuk pintu, atau memanjat.
  - `makeCollapsible` (rumah jerami dan ranting) punya `level` 0 (berdiri) sampai 1 (roboh) dan `blowDown()`. Level yang sama bisa diputar mundur untuk memperlihatkan rumah *dibangun* dari tumpukan.
  - Scene 8 sudah punya lintasan meluncur di cerobong (`pose(s)` 0 di atap sampai 1 di bak) yang tinggal digerakkan dari jam cerita.
- Klik tokoh tetap seperti sekarang: kamera maju 30%, lalu reaksi 1,6 sampai 2,6 detik.

### Pola yang dipakai (sama dengan Little Mermaid v2)

1. **Pembukaan bercerita** (`*_STEPS` + `*_INTRO`): kejadian utama dimainkan otomatis saat scene dibuka, serempak dengan kamera, 10 sampai 14 detik. Aksi digerakkan dari jam cerita scene (`story += dt`, reset di `reset()`), bukan dari reaksi klik. Replay mengulangnya.
2. **Klik cerita** (`cinematic()`, `fromPose: true, absolute: true`): satu target per scene memutar ulang beat terpenting dalam bentuk pendek (5 sampai 9 detik) dengan kamera berpindah, lalu kembali. Klik yang sama tidak memulai ulang selama cinematic berjalan. Klik lain tetap reaksi biasa.
3. **Akhir pembukaan = keadaan awal bermain.** Setelah pembukaan, scene berada di keadaan yang sesuai teks (misalnya rumah jerami sudah roboh di scene 5), dan klik biasa tetap berfungsi dari situ.
4. Aturan yang tetap berlaku:
   - Gerakan tenang tanpa gemetar (sendi < 0,13 rad per frame), reduced motion langsung ke akhir pembukaan.
   - Tokoh utama tetap yang terbesar. Ketiga babi sama besar.
   - Tanpa NPC manusia, malam tetap cukup terang.
   - Scene 5 sampai 7: babi di dalam rumah yang solid (tanpa dinding memudar). Scene 8 sampai 9: dinding depan berupa garis kerangka.
   - Rumah jerami dan ranting hanya roboh oleh tiupan Wolfie.
   - Kamera tidak menembus tanah, rumah, atau atap (`tests/story-intro.test.mjs`).
   - Aset tetap di folder cerita ini.
   - Pelajaran dari Little Mermaid: jaga `busy` saat cerita memicu `onTap` sebuah tokoh, `reset()` variasi reaksi setelah pembukaan, beri waktu minimal 2,4 detik untuk lompatan kamera yang jauh.

### Rencana per scene

**scene1: Off Into the World** (11 dtk)
- Beat: Ibu Babi menyuruh anak-anaknya membangun rumah sendiri, dan mereka berangkat.
- Pembukaan:
  - 0 sampai 2,5: pagi di peternakan, ayam berbaris, burung di atap.
  - 2,5: Ibu Babi keluar ke depan pintu dan melambaikan sapu tangan.
  - 4: ia memeluk ketiga anaknya bergantian (Pip, Pod, Penny).
  - 6,5: ketiga babi berjalan beriringan di jalan tanah menuju pagar, masing-masing membawa alatnya (suling, biola, sekop).
  - 9: di pagar mereka berbalik dan melambai. Ibu Babi melambai balik.
- Kamera: dari langit turun ke pondok, close-up pelukan, mengikuti ketiga babi dari belakang di jalan, lalu berbalik melihat mereka melambai dengan pondok di belakang.
- Klik cerita: Ibu Babi = "selamat jalan" 7 dtk. Ia melambai, ketiga babi melambai balik dari pagar dan melompat kecil, kamera dari bahu Ibu Babi ke wajah babi-babi.
- Kode: langkah berjalan tenang untuk babi (`walkTo`, berbeda dari `dashTo` yang berlari), pelukan memakai pose `hug` yang ada.

**scene2: The Straw House** (12 dtk)
- Beat: Pip menemukan gerobak jerami, membangun rumah dengan cepat, hewan menonton, lalu ia bermain suling.
- Pembukaan:
  - 0 sampai 2: Pip berjalan di jalan desa ke gerobak jerami.
  - 2,5: ia menepuk gerobak, jerami tumpah.
  - 3,5 sampai 7: jerami beterbangan dari gerobak ke tempat rumah, dan rumah jerami tumbuh dari tumpukan (level rumah diputar mundur dari 1 ke 0, dinding lalu atap).
  - 6: bebek dan kelinci menoleh ke rumah.
  - 8: Pip berlari kecil ke depan pintu, duduk, dan meniup suling. Nada melayang.
- Kamera: mengikuti Pip ke gerobak, sejajar dengan jerami yang terbang, memutari rumah yang tumbuh, lalu turun ke Pip dan suling.
- Klik cerita: rumah jerami = "bangun lagi" 7 dtk. Jerami berputar naik, rumah tersusun ulang dari bawah ke atap, Pip bersorak, kamera memutar setengah lingkaran.
- Kode: `createStrawHouse` dengan `collapsible` dipakai di scene 2, plus `build(level)` dari jam cerita; jerami terbang terarah dari gerobak ke rumah.

**scene3: The Stick House** (12 dtk)
- Beat: Pod mengumpulkan ranting di tepi hutan, membangun rumah dengan pintu bulat, lalu menari dan main biola.
- Pembukaan:
  - 0 sampai 2,5: Pod berjalan dari hutan membawa seikat ranting, tupai memperhatikan dari pohon oak.
  - 3: ia menjatuhkan ranting di tumpukan.
  - 4 sampai 8: rumah ranting tersusun dari tumpukan, pintu bulat terakhir, lentera menyala.
  - 8,5: Pod membuka pintu bulat lalu berputar sambil main biola, kunang-kunang muncul.
- Kamera: dari jalan setapak mengikuti Pod, menyusuri rumah yang tumbuh (cahaya senja dari samping), close-up pintu bulat, lalu memutari Pod.
- Klik cerita: Pod = "tarian biola" 7 dtk. Pod menari mengelilingi rumahnya, tupai dan kelinci ikut melompat, kamera ikut di sampingnya.
- Kode: rumah ranting dengan `collapsible` di scene 3 juga (bangun dari tumpukan), `walkTo` dengan ikat ranting di tangan (properti ditempel ke `Wrist`), Pod mengikuti jalur melingkar (`createPathMover`).

**scene4: The Brick House** (12 dtk)
- Beat: Penny bekerja sampai malam, saudaranya menertawakan, Penny tersenyum.
- Pembukaan:
  - 0 sampai 2: bintang muncul, obor menyala satu per satu.
  - 2 sampai 6: Penny memasang bata, dan dua atau tiga lapis bata teratas benar-benar bertambah satu per satu.
  - 6,5: Pip dan Pod lewat sambil tertawa dan menunjuk ("You work too hard!").
  - 9: Penny berdiri, mengangkat sekop, dan tersenyum. Burung hantu menoleh.
- Kamera: turun dari bintang, close-up tangan Penny dan bata yang bertambah, menoleh ke saudara yang tertawa, lalu Penny dengan rumah setengah jadi di belakang.
- Klik cerita: Penny = "satu lapis lagi" 6 dtk. Satu baris bata tersusun di bawah tangannya, debu adukan berkilau, kamera dari dekat bergerak sepanjang dinding.
- Kode: `createBrickHouse` dengan `progress` (jumlah bata terlihat dari jam, instanced count), Pip dan Pod `walkTo` lalu pose `laugh`.

**scene5: Huff and Puff** (13 dtk)
- Beat: Wolfie datang dan mengetuk, menarik napas dan meniup, rumah jerami roboh, Pip menjerit di tumpukan.
- Pembukaan:
  - 0 sampai 3: Wolfie berjalan santai di jalan desa ke rumah jerami, ekornya bergoyang.
  - 3,5: ia mengetuk pintu tiga kali (tok tok tok). Rumah bergoyang sedikit.
  - 5: ia menggaruk kepala, lalu menarik napas, dada dan pipi menggembung.
  - 6,5: tiupan besar (`onBlow`), gandum melengkung, rumah menahan lalu roboh.
  - 8,5: Pip terlihat panik di tumpukan jerami.
  - 10: Wolfie tertawa kecil, Pip menutup kepala.
- Kamera: dari belakang Wolfie mengikuti langkahnya, close-up tangan di pintu, close-up pipi, menyeberang mengikuti embusan ke rumah, lalu lebar ke tumpukan dan Pip.
- Klik cerita: Wolfie = "tiupan besar" 7 dtk, hanya setelah pembukaan selesai. Rumah tersusun lagi sebentar (Pip bersembunyi lagi), Wolfie menarik napas dan meniup, kamera melambat seperti gerak lambat saat rumah roboh.
- Kode: `createWolf` mendapat `travel` (berjalan di jalur, `createPathMover`) dan pose `knock`. Rumah dirobohkan dari jam cerita lewat `onBlow` yang sudah ada.

**scene6: The Sticks Tumble Down** (13 dtk)
- Beat: Pip berlari ke rumah Pod, Wolfie mengetuk, rumah ranting roboh, dua babi menjerit.
- Pembukaan:
  - 0 sampai 2,5: Pip berlari dari jembatan ke rumah ranting (`dashTo`). Pod membuka pintu, keduanya masuk dan pintu menutup.
  - 3,5: Wolfie muncul dari jalan setapak dan berjalan ke pintu.
  - 5: mengetuk pintu bulat. Lentera di dalam bergetar.
  - 6,5: menarik napas, lalu meniup atau bersin besar.
  - 8: rumah ranting roboh, daun dan ranting beterbangan, lentera meredup.
  - 9,5: Pip dan Pod panik di tumpukan ranting.
- Kamera: mengikuti Pip berlari dari samping, ke pintu yang menutup, ke Wolfie yang datang, close-up pipinya, lalu lebar ke tumpukan ranting.
- Klik cerita: Wolfie = "bersin" 7 dtk, hanya setelah pembukaan. Rumah berdiri lagi, Wolfie bersin keras, ranting meledak keluar dan rumah roboh, kamera dari belakang tumpukan ke wajah Wolfie.
- Kode: babi masuk rumah (berlari ke pintu lalu `root.visible = false` di ambang), `travel` dan `knock` Wolfie dari scene 5.

**scene7: The Strong Brick House** (14 dtk)
- Beat: dua babi berlari ke rumah Penny, Wolfie meniup tiga kali, rumah diam saja, Wolfie kehabisan napas.
- Pembukaan:
  - 0 sampai 2,5: Pip dan Pod berlari naik bukit ke rumah bata. Penny membuka pintu dan melambai cepat, semuanya masuk.
  - 3: ketiga babi muncul di jendela.
  - 4,5: Wolfie datang dan berdiri di depan rumah.
  - 6 sampai 10: tiga tiupan (`huffs: 3` yang ada), babi menunduk di setiap tiupan, rumah hanya bergetar sedikit dan berdebu.
  - 10,5: Wolfie membungkuk kelelahan dengan lidah terjulur. Babi muncul lagi dan cekikikan.
- Kamera: mengikuti kedua babi berlari, ke jendela, ke Wolfie, memutar lebar saat tiupan, lalu close-up Wolfie yang terengah dengan jendela di belakang.
- Klik cerita: rumah bata = "tidak bergerak" 7 dtk. Kamera dari jendela (bahu Penny) melihat Wolfie meniup, rumah tetap diam, lalu ke babi-babi yang tertawa. Klik Wolfie tetap tiga kali tiup seperti sekarang.
- Kode: babi berlari lalu pindah ke posisi `peek` di jendela, pintu rumah bata bisa terbuka dan tertutup.

**scene8: Down the Chimney** (13 dtk)
- Beat: Wolfie memanjat atap, meluncur lewat cerobong, jatuh ke bak busa, para babi tertawa.
- Pembukaan:
  - 0 sampai 3: Wolfie memanjat tangga di sisi rumah ke atap, mengendap-endap ke cerobong.
  - 3,5: mengintip ke dalam cerobong. Di dalam, babi-babi menaruh bak busa di bawah perapian.
  - 5 sampai 8: meluncur turun "Wheee!" (lintasan `pose(s)` yang ada, digerakkan jam cerita).
  - 8: "plop", busa meledak.
  - 9,5: Wolfie muncul dari busa dengan janggut busa, ketiga babi tertawa terpingkal.
- Kamera: dari luar mengikuti Wolfie memanjat (dinding depan tetap kerangka), close-up puncak cerobong, turun di sepanjang cerobong di dalam, lalu ke babi-babi yang tertawa.
- Klik cerita: Wolfie di bak = "naik lagi dan meluncur" 8 dtk. Ia memanjat kembali dan meluncur lagi, kamera mengikuti dari dalam cerobong. Klik pertama setelah pembukaan langsung masuk ke sini.
- Kode: tangga di sisi rumah (dari perancah scene 4), pose memanjat, bak busa yang didorong Penny ke perapian.

**scene9: Friends for Dinner** (13 dtk)
- Beat: perut Wolfie berbunyi, ia minta maaf, semua berbagi sup dan bersahabat.
- Pembukaan:
  - 0: Wolfie duduk basah dengan handuk di bangku, babi-babi memandanginya.
  - 1,5: perut berbunyi (gelombang lucu), ia menunduk malu dan minta maaf.
  - 4: Penny mengisi mangkuk dengan sendok sayur dan menyodorkan.
  - 5,5: Ibu Babi masuk dari pintu membawa pai apel dan tersenyum.
  - 8: Wolfie makan dan ekornya bergoyang, semua bersulang.
  - 10: pesta idle dimulai (bernyanyi, tertawa, bergoyang).
- Kamera: close-up perut, naik ke wajah malu, ke sendok sayur Penny, ke pintu tempat Ibu Babi masuk, lalu mundur memutari meja.
- Klik cerita: panci sup = "berbagi sup" 7 dtk. Penny menyendok sup ke setiap mangkuk bergiliran, uap berbentuk hati, kamera mengikuti sendok sayur keliling meja.
- Kode: Ibu Babi `walkTo` dari pintu ke kursinya, Penny bergerak di jalur dengan sendok sayur, mode `party` baru mulai setelah pembukaan.

### Urutan tahap pengerjaan (satu PR per tahap)

0. **Bantuan tokoh dan rumah** (tanpa ubah scene): `createPig` `walkTo` (jalan tenang) dan properti di tangan; `createWolf` `travel` (jalan di jalur), `knock`, `climb`; rumah jerami dan ranting `build(level)`; `createBrickHouse` `progress` dan pintu yang bisa dibuka. Tes di `tests/three-little-pigs-characters.test.mjs` (langkah halus, berhenti di tujuan, sendi < 0,13 rad per frame).
1. **Scene 1** sampai **Scene 9** berurutan, satu PR per scene, dan bertanya dulu sebelum scene berikutnya (sama seperti keputusan Little Mermaid).
2. Poles: SCENES.md, sw.js, cek durasi dan ritme semua cinematic.

Setiap tahap:
- `*_STEPS` + `*_INTRO` baru, `cinematic()` pada satu target, dan tes perilaku per scene (`tests/three-little-pigs-<scene>-story.test.mjs`: aksi terjadi pada detiknya, reset mengulang, klik cerita mengembalikan pose dan tidak memulai ulang di tengah).
- Entri jarak aman kamera di `tests/story-intro.test.mjs` (juga untuk klik cerita).
- Tes skala, tempo, dan `three-little-pigs-huff` tetap lulus, SCENES.md diperbarui.

### Pertanyaan untuk pengguna

1. Setelah pembukaan scene 5 dan 6, rumah tetap roboh dengan babi panik di tumpukan (sesuai teks, disarankan), atau berdiri lagi supaya anak bisa merobohkannya sendiri?
2. Dialog ("Little pig, little pig, let me come in!") cukup lewat teks cerita dan suara ketukan (disarankan), atau perlu gelembung kata kecil di atas tokoh?
3. Scene 5: Pip tetap di tumpukan jerami di akhir (aturan sekarang, disarankan), lalu adegan larinya ke rumah Pod diperlihatkan di awal scene 6?
4. Scene 8: Wolfie naik ke atap lewat tangga yang bersandar di dinding samping (disarankan), atau lewat pohon?
5. Scene 9: Ibu Babi masuk membawa pai di pembukaan (disarankan), atau sudah duduk sejak awal seperti sekarang?
6. Urutan: scene 1 sampai 9 berurutan dengan tanya dulu sebelum scene berikutnya (seperti Little Mermaid, disarankan), atau mulai dari scene 5 sampai 7 yang aksinya paling penting?
