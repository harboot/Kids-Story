# Pinocchio: cinematic plan (v2)

Salinan rencana dari file rencana proyek (kids-story/stories/pinocchio.md, bagian "Rencana v2"). SCENES.md tetap mengikuti kode; dokumen ini rencana yang belum dikerjakan.

Tujuan: pola yang sama dengan Little Mermaid v2 (`stories/little-mermaid/PLAN.md`) dan Three Little Pigs v2 (`stories/three-little-pigs/PLAN.md`). Setiap scene benar-benar *memperlihatkan* kejadian utamanya: tokoh bergerak dan beraksi, kamera mengikuti aksi. Zoom atau kamera berkeliling saja tidak cukup. Teks cerita (bahasa Inggris) tetap seperti di SCENES.md.

### Review kondisi sekarang (kode di `stories/pinocchio/`)

Pinocchio sedikit lebih maju daripada dua cerita lain sebelum v2: enam scene sudah punya jam cerita (`story += dt`) dan beberapa aksi di pembukaan, dan empat scene punya klik dengan cinematic. Tetapi semua pembukaan masih 10 detik dan sebagian besar beat cerita belum terlihat.

| Scene | Pembukaan sekarang | Klik cinematic sekarang | Yang belum terlihat |
|---|---|---|---|
| 1 workshop | hanya tur kamera | tidak ada | Geppetto tidak mengukir sampai selesai, tidak menamai, tidak ke jendela dan berharap pada bintang |
| 2 alive | bintang jatuh, Stella muncul, tongkat, Pinocchio hidup, Geppetto bangun (`STEPS`) | Pinocchio `DANCE_CINEMATIC` 4,4 dtk | Geppetto hanya mengucek mata: tidak bangkit, tidak menghampiri, tidak menangis bahagia |
| 3 square | hanya tur kamera | tidak ada | mantel tidak dijual, buku tidak diberikan, tidak ada "Off you go", Pinocchio tidak menyeberangi alun-alun |
| 4 show | tirai, tarian, bersin, koin berkilau (`STEPS`) | tidak ada | Pinocchio sudah di panggung (tidak datang dan bergabung), Bruno tidak memberikan koin |
| 5 treehouse | Stella melayang turun saja | Pinocchio `NOSE_CINEMATIC` 9 dtk | Pinocchio tidak bermain di hutan, Stella tidak bertanya |
| 6 playtime | perahu berlayar masuk, telinga keledai muncul 7,4 (`PLAYTIME_STEPS`) | bianglala `FERRIS_CINEMATIC` 10 dtk | Pinocchio dan Wick tidak turun dari perahu (sudah di trampolin sejak awal), Pinocchio tidak memutuskan pulang |
| 7 shore | paus muncul, menyembur, Chirp mengerik, Pinocchio menyelam lalu naik lagi (`SHORE_STEPS`) | tidak ada | Chirp tidak datang membawa kabar, Pinocchio tidak berenang menuju paus |
| 8 belly | pelukan 5,6, gelitik pertama 8,3 (`BELLY_STEPS`) | tidak ada (bersin di klik bulu ketiga) | Pinocchio tidak masuk lewat mulut paus, bersin besar tidak terlihat di pembukaan |
| 9 home | mantel, Stella, lambaian, sorak teman (`HOME_STEPS`) | kayu `CHANGE_CINEMATIC` 8,4 dtk | Pinocchio tidak membawa mantel dan memberikannya (mantel hanya berayun) |

Yang sudah ada dan bisa dipakai ulang:

- Core tahap 0 dari Little Mermaid (PR 80): replay me-reset scene aktif, `core/path-mover.js` untuk jalur jalan, `tests/story-replay.test.mjs` (pembukaan paling lama 14 detik).
- Core PR 103: klik di tempat kosong mana pun mendekatkan kamera ke titik itu (`createScenePointPicker`), kecuali selama pembukaan, tap cinematic, atau reduced motion. Tidak perlu diubah, tetapi tokoh yang berjalan harus membawa hit area-nya, supaya klik pada mereka tetap kena target dan bukan jatuh ke titik pemandangan.
- Pinocchio: `setAlive()`, roboh dan berdiri (scene 1), `lively`, `book`, `show`, `lie` dan hidung, lompatan trampolin, menyelam dan berenang (`DIVE`), `becomeBoy()`.
- Geppetto: memahat, `saw()`, `scratch()`, pose duduk, peluk dan angkat (scene 8 dan 9).
- Belum ada: langkah berjalan atau melompat-lompat kecil (*skip*) untuk tokoh mana pun, dan membawa benda di tangan (buku, mantel, kantong koin).

### Pola yang dipakai (sama dengan Little Mermaid dan Three Little Pigs v2)

1. **Pembukaan bercerita** (`*_STEPS` + `*_INTRO`): kejadian utama dimainkan otomatis saat scene dibuka, serempak dengan kamera, 12 sampai 14 detik. Aksi digerakkan dari jam cerita scene (`story += dt`, reset di `reset()`). Replay mengulangnya. Hurry hanya mempercepat kamera.
2. **Klik cerita** (`cinematic()`, `fromPose: true, absolute: true`): satu target per scene memutar ulang beat terpenting dalam bentuk pendek (6 sampai 9 detik) dengan kamera berpindah, lalu kembali. Setiap klik kedua pada target itu (seperti Three Little Pigs), dan tidak dimulai ulang selama berjalan. Klik lain tetap reaksi biasa.
3. **Akhir pembukaan = keadaan awal bermain.** Tokoh kembali ke tempat bermainnya, lalu variasi reaksi di-`reset()`.
4. Aturan yang tetap berlaku:
   - Hidung memanjang hanya di scene 5 (di pembukaan dan lewat klik Pinocchio).
   - Pinocchio berubah jadi anak manusia hanya lewat klik di scene 10 (tidak di pembukaan).
   - Gerakan tenang tanpa gemetar (sendi < 0,13 rad per frame), reduced motion langsung ke akhir pembukaan.
   - Tokoh utama tetap yang terbesar per scene (MAIN di `pinocchio-scale-tempo`).
   - Interior (scene 1, 2, 8, 9) tetap rumah boneka dengan `turnLimit`; kamera tidak menembus dinding, tanah, atau paus (`story-intro.test.mjs`, `pinocchio-belly`).
   - Mesh yang dianimasikan sendiri harus diberi nama (`merge-parts.js`).
   - Pelajaran dari dua cerita sebelumnya: jaga `busy` saat cerita memicu `onTap` sebuah tokoh, beri minimal 2,4 detik untuk lompatan kamera jauh, kunci terakhir cinematic minimal 1,4 detik sebelum akhir, putar arah tokoh dengan batas kecepatan.

### Tahap 0: alat bersama (`characters.js`)

- `travel` untuk Pinocchio, Geppetto, Bruno, Wick dan Chirp: `{ weight, x, z, yaw, walk }` (Pinocchio juga `skip`, lompat-lompat kecil gembira), diatur scene setiap frame dari `createPathMover`, plus `busy`. Hit area ikut bergerak.
- `carry(prop)`: menempelkan benda ke `Wrist` (buku ABC, mantel terlipat, kantong koin, bulu camar) dengan pose lengan membawa.
- Geppetto `wish` (tangan tergenggam di dada, menengadah) dan `wipe` (mengusap air mata bahagia, kilau kecil di pipi).
- Tes baru `tests/pinocchio-travel.test.mjs` (berjalan halus, `busy`, hit area ikut).

### Rencana per scene

**scene1: The Woodcarver's Wish** (SELESAI, 12 dtk; Geppetto tidak menamai dengan gelembung kata, jam kukuk menandai momen itu)
- Beat: Geppetto selesai mengukir Pinocchio, menamainya, lalu berharap pada bintang.
- Pembukaan:
  - 0 sampai 2,5: langit sore turun ke bengkel. Geppetto memahat, serutan beterbangan, Pinocchio terduduk lemas di meja (pose roboh yang ada).
  - 3: Geppetto meniup serutan, lalu mendirikan Pinocchio (berdiri tegak, pose yang ada) dan mengangguk puas ("Pinocchio!"), jam kukuk berbunyi.
  - 5,5 sampai 7,5: Geppetto berjalan ke jendela bulat.
  - 8: menengadah dengan tangan tergenggam (`wish`), bintang pertama berkilau terang dan memancarkan sinar.
  - 10 sampai 12: kembali ke meja kerja dan memahat lagi (keadaan bermain).
- Kamera: dari langit ke jendela, close-up tangan dan serutan, wajah Pinocchio yang berdiri, mengikuti Geppetto ke jendela, dari balik bahunya ke bintang.
- Klik cerita: Geppetto = "harapan" 8 dtk. Ia berjalan ke jendela, berharap, bintang berkilau, kamera dari bahunya ke langit lalu kembali.

**scene2: Pinocchio Comes Alive** (SELESAI, 13 dtk; disederhanakan: Pinocchio tidak melompat ke pelukan, ia menari di depan Geppetto yang mengusap air mata)
- Beat: Stella menghidupkan Pinocchio, Pinocchio menari, Geppetto menangis bahagia.
- Pembukaan: urutan bintang sampai Pinocchio hidup tetap (sedikit dipadatkan), lalu:
  - 7,5: Geppetto bangun, mengucek mata, terkejut.
  - 8,5 sampai 10: ia berjalan ke Pinocchio.
  - 10,5: Pinocchio melompat ke pelukannya, Geppetto mengusap air mata bahagia (kilau), Stella berputar menabur debu bintang.
  - 12,5: kembali ke tempat masing-masing.
- Klik cerita: Stella = "keajaiban" 7 dtk. Ia terbang melingkari Pinocchio, tongkat menyentuhnya, Pinocchio melompat menari, kamera dari tongkat ke Pinocchio. Klik tari Pinocchio (`DANCE_CINEMATIC`) tetap ada.

**scene3: Off to School** (SELESAI, 13 dtk; Pinocchio menunggu di depan Geppetto, tidak di pintu rumahnya; Geppetto melambai, tidak menepuk kepala)
- Beat: Geppetto menjual mantel demi buku, "Off you go!", Pinocchio melompat-lompat menyeberangi alun-alun.
- Pembukaan:
  - 0 sampai 2,5: di kios baju bekas Geppetto menggantungkan mantelnya (mantel muncul di kait) dan menerima buku ABC.
  - 3 sampai 5: berjalan ke Pinocchio di depan pintu rumahnya, memberikan buku (buku pindah ke tangan Pinocchio), menepuk kepalanya.
  - 5,5 sampai 9,5: Pinocchio melompat-lompat menyeberangi alun-alun mengitari air mancur, sambil menoleh dan melambai. Penduduk melambai, bebek bergegas, merpati terbang.
  - 10: Pinocchio naik ke batu pijakan dan melambai, Geppetto melambai balik dengan tangan terlipat (keadaan bermain).
- Kamera: dari kios ke wajah Geppetto, close-up serah buku, mengikuti Pinocchio dari samping di alun-alun, lalu lebar ke batu pijakan dengan Geppetto di belakang.
- Klik cerita: Pinocchio = "berangkat sekolah" 7 dtk. Ia turun dari batu, melompat-lompat mengitari air mancur sambil melambai, kembali ke batu, kamera di sampingnya.

**scene4: Bruno's Puppet Show** (SELESAI, 13 dtk; Pinocchio melompat naik dari depan panggung, bukan lewat tangga; koin masuk kantong di tangannya)
- Beat: Pinocchio melihat pertunjukan, ikut menari, Bruno bersin dan menangis haru, lalu memberi lima koin emas.
- Pembukaan:
  - 0 sampai 2,5: tirai tertutup. Pinocchio datang dari jalan sekolah membawa buku, berhenti dan menatap panggung.
  - 2,5: tirai terbuka "ta-da!", boneka menari. Pinocchio naik tangga panggung dan meletakkan buku (tempat Chirp).
  - 4,5: menari bersama boneka (cancan yang ada).
  - 7: Bruno bersin sampai tirai berkibar, lalu menangis haru dengan sapu tangan.
  - 9: Bruno membungkuk dan memberikan koin (koin melompat dari bantal ke tangan Pinocchio, berkilau "cling").
  - 11,5: tempat bermain (Pinocchio menari di panggung).
- Kamera: dari air mancur mengikuti Pinocchio ke panggung, tirai terbuka, close-up tarian, Bruno bersin, close-up koin di tangan.
- Klik cerita: Bruno = "hadiah koin" 7 dtk. Ia bersin, terharu, memberikan koin; kamera dari bahu Bruno ke Pinocchio.

**scene5: Stella's Tree House** (SELESAI, 14 dtk; buku tidak digeletakkan di rumput, Pinocchio tidak menyembunyikan tangan)
- Beat: Pinocchio bermain di hutan sepanjang sore, Stella bertanya apakah ia sudah ke sekolah, ia berbohong, hidung memanjang, ia minta maaf.
- Pembukaan (keputusan pengguna: pembukaan menceritakan adegannya, termasuk hidung memanjang):
  - 0 sampai 3,5: Pinocchio melompat-lompat di batu pijakan sungai, mengejar tupai ke pohon ek, buku tergeletak di rumput.
  - 3,5 sampai 5,5: Stella melayang turun dari jendela (yang ada).
  - 5,5 sampai 6,5: Pinocchio berjalan ke hadapan Stella, menyembunyikan tangan di belakang punggung. Stella memiringkan kepala bertanya.
  - 7 sampai 10,5: ia mengangguk "yes", hidung memanjang 4 langkah (daun di langkah 3, burung di langkah 4), kamera mundur seperti `NOSE_CINEMATIC`.
  - 11: ia menutup wajah "I'm sorry", hidung kembali pendek "pop", burung terbang, Stella berputar dan jalan cahaya menyala.
  - 13: saat permainan dimulai hidung sudah pendek (keadaan bermain).
- Klik cerita: Pinocchio = `NOSE_CINEMATIC` yang ada (tidak berubah: klik memanjangkan, klik lagi minta maaf).

**scene6: Playtime Island** (SELESAI, 13 dtk; potongan kamera antara dermaga dan plaza, mereka tidak berlari sepanjang jalan; Chirp mengerik di klik cerita)
- Beat: Wick membawa Pinocchio dengan perahu pesta, mereka bermain, telinga keledai muncul, Pinocchio ingin pulang.
- Pembukaan:
  - 0 sampai 3,4: perahu berlayar masuk, Pinocchio dan Wick di geladak melambai.
  - 3,6 sampai 6: keduanya turun ke dermaga dan berlari ke plaza; Pinocchio naik trampolin, Wick ke tempatnya.
  - 6 sampai 8: Pinocchio memantul tinggi, Wick menggigit permen kapas.
  - 8,5: "poing!" telinga dan ekor keledai muncul (yang ada, digeser).
  - 10: Pinocchio "hee-haw", menutup mulut, lalu menoleh ke lampu desa di seberang laut.
- Klik cerita: Pinocchio = "waktunya pulang" 7 dtk. Hee-haw, telinga mengepak, kamera dari belakangnya ke lampu desa di seberang laut, lalu kembali. Bianglala (`FERRIS_CINEMATIC`) tetap ada.

**scene7: The Big Whale** (SELESAI, 13 dtk; klik cerita 8,8 dtk, sudah pada klik pertama setelah pembukaan; berenang keluar 11 unit lalu berbalik)
- Beat: Chirp membawa kabar, paus besar terlihat, Pinocchio melompat dan berenang.
- Pembukaan:
  - 0 sampai 2: Pinocchio di batu, memandang laut dengan tangan di atas mata (mencari Geppetto).
  - 2 sampai 4: Chirp melompat-lompat datang dari jalan desa ke batu, mengerik kabar.
  - 4,5: Big Blue muncul dan menyembur di kejauhan.
  - 7: Pinocchio menunjuk, lalu melompat ke laut.
  - 8 sampai 11: berenang jauh menuju paus (jalur panjang), kamera rendah di atas air mengikutinya.
  - 11 sampai 13: keadaan bermain, Pinocchio kembali di batu (dipotong saat kamera di paus).
- Klik cerita: Pinocchio = "berenang ke paus" 8 dtk. Menyelam, berenang jauh ke arah Big Blue dengan kamera mengikuti, lalu kembali ke batu. Klik menarik topi tetap ada.

**scene8: Inside the Whale** (SELESAI, 13 dtk; Pinocchio berjalan masuk, tidak naik perahu; perahu terlempar tanpa mereka berdua; Geppetto berseru dengan bunyi, tanpa kata)
- Beat: Pinocchio menemukan Geppetto, berpelukan, menggelitik paus, bersin besar meniup mereka pulang.
- Pembukaan:
  - 0 sampai 3: Pinocchio masuk lewat mulut paus, menyeberangi kolam dengan perahu kecil atau berenang ke arah cahaya lilin.
  - 3,5: Geppetto berdiri dari peti, "My boy!".
  - 5 sampai 7: berlari dan berpelukan, Geppetto mengangkatnya (yang ada).
  - 8: Pinocchio menggelitik dengan bulu camar, dinding bergetar.
  - 9,5: bersin besar, perahu berisi mereka berdua meluncur keluar mulut (yang ada).
  - 12: kembali di dalam (keadaan bermain).
- Klik cerita: bulu Pinocchio = "bersin besar" 8 dtk. Gelitik, bersin, kamera mengikuti perahu ke mulut paus lalu kembali. Klik gelitik biasa tetap ada.

**scene9: The Brave Swim** (SELESAI, 13,5 dtk; ditambahkan 2026-12-23, scene "A Real Boy" menjadi scene 10)
- Beat: perahu pecah, Geppetto tidak bisa berenang, Pinocchio menggendongnya, warga menyalakan lentera di pantai.
- Klik cerita: Pinocchio = "mengayuh sekuat tenaga" 8,4 dtk, kamera ke warga yang bersorak lalu kembali.

**scene10: A Real Boy** (SELESAI, 12 dtk; Pinocchio datang dari depan bengkel yang terbuka, bukan pintu; Geppetto tidak memakai mantel, mantel digantung di gantungannya)
- Beat: Pinocchio membelikan Geppetto mantel baru, Stella memujinya, (perubahan lewat klik), pelukan.
- Pembukaan:
  - 0 sampai 2,5: Pinocchio masuk dari pintu membawa mantel baru terlipat.
  - 3: memberikannya; Geppetto memakai mantel (yang ada) dan memeluknya.
  - 5: Stella muncul dengan debu bintang dan melambai (yang ada).
  - 7: teman-teman di pintu bersorak (yang ada).
  - Perubahan menjadi anak manusia tetap hanya lewat klik.
- Klik cerita: kayu = `CHANGE_CINEMATIC` yang ada (tidak berubah).

### Urutan kerja

Tahap 0 dulu (PR sendiri), lalu scene 1 sampai 9 berurutan, bertanya sebelum scene berikutnya (seperti dua cerita sebelumnya). Setiap PR menjalankan `node --test` dan `node scripts/generate-sw.mjs`.

### Pertanyaan terbuka

1. DIPUTUSKAN (pengguna, 2026-12-14): scene 5, hidung memanjang di pembukaan dan kembali pendek saat permainan dimulai.
2. DIPUTUSKAN (pengguna, 2026-12-14): scene 7, Pinocchio kembali ke batu setelah berenang.
3. DIPUTUSKAN (pengguna, 2026-12-14): scene 2 dan 6, klik cerita baru (Stella, Pinocchio pulang) ditambahkan di samping klik lama (tari, bianglala), tidak menggantikan.
