# The Little Mermaid: cinematic plan (v2)

Salinan rencana dari file rencana proyek (kids-story/stories/little-mermaid.md). SCENES.md tetap mengikuti kode; dokumen ini rencana yang belum dikerjakan.

Tujuan: setiap scene benar-benar *memperlihatkan* kejadian utamanya. Tokoh bergerak dan beraksi, kamera berpindah mengikuti aksi. Tidak cukup hanya kamera yang berkeliling atau maju 30% saat diklik. Teks cerita (bahasa Inggris) tetap seperti di SCENES.md.

### Review kondisi sekarang (kode di `stories/little-mermaid/`)

- Semua 10 scene sudah punya cinematic pembuka 10 detik (`*_INTRO`, kunci kamera di `core/story-intro.js`). Tetapi itu **hanya tur kamera**: tidak ada satu pun scene yang punya timeline aksi (tidak ada `story += dt` / `STEPS`, berbeda dengan Pinocchio scene 2, 6, 7, 8, 9). Selama pembukaan, tokoh hanya idle di pose awal, dan kamera mengunjungi mereka satu per satu.
- Akibatnya kejadian penting di teks tidak pernah terlihat terjadi:
  - Scene 1: tidak ada masalah besar (scene suasana).
  - Scene 2: putri duyung tidak benar-benar menemukan atau mengangkat barang.
  - Scene 3: ia tidak muncul dari air.
  - Scene 4: pangeran tidak jatuh dari kapal. Ia sudah mengapung sejak awal, dan penyelamatan hanya terjadi kalau putri duyung diklik.
  - Scene 5: tidak ada yang membaringkan pangeran, dan gadis tidak datang berlari.
  - Scene 6: ia tidak berenang ke istana.
  - Scene 7: suara tidak berpindah ke botol dan ramuan tidak diminum, kecuali lewat klik.
  - Scene 8: ia tidak bangun di tangga, dan kakinya tidak muncul.
  - Scene 9: pertemuan pangeran dan gadis tidak terlihat.
  - Scene 10: ia tidak melompat ke laut, tidak menjadi buih, dan tidak naik ke awan.
- Klik tokoh = kamera maju 30%, lalu reaksi 1,6 sampai 2,6 detik. Belum ada scene Little Mermaid yang memakai cinematic klik (`cinematic()`, seperti NOSE_CINEMATIC di Pinocchio scene 5).
- Celah di core: tombol replay (kamera di kartu cerita) hanya mengulang kamera. Timeline aksi milik scene tidak ikut diulang. "Hurry" (klik atau seret saat cinematic) mempercepat kamera, tetapi aksi tetap jalan dengan waktunya sendiri. Ini juga sudah terjadi di Pinocchio.

### Pola yang dipakai (sama untuk semua scene)

1. **Pembukaan bercerita** (`*_STEPS` + `*_INTRO`): kejadian utama scene benar-benar dimainkan saat scene dibuka, serempak dengan kamera. Durasinya 10 detik, atau sampai 14 detik untuk scene dengan aksi panjang (4, 7, 10). Aksi digerakkan dari jam cerita, bukan dari reaksi klik.
2. **Klik cerita** (cinematic klik `cinematic()`, `fromPose: true, absolute: true`): satu benda utama per scene memutar ulang beat terpenting dalam bentuk pendek (5 sampai 9 detik), dengan close-up dan kamera berpindah, lalu kembali ke posisi semula. Klik lain tetap reaksi biasa. Selama cinematic berjalan, klik yang sama tidak memulai ulang (pola cooldown seperti Pinocchio scene 2).
3. **Core** (tahap 0): `createStoryScene({ ..., story })` menerima objek timeline `{ update(t), reset() }`. Shell menggerakkannya dengan waktu intro (`intro.time`, termasuk saat dipercepat) dan memanggil `reset()` saat replay. Dengan begitu tombol replay mengulang aksi, dan hurry tetap serempak dengan kamera. Ini dipakai ketiga cerita. Pinocchio bisa dipindah ke pola ini nanti.
4. Aturan yang tetap berlaku:
   - Gerakan tenang tanpa gemetar (jam fase, sendi < 0,13 rad per frame).
   - Tokoh utama tetap yang terbesar.
   - Reduced motion melewati cinematic dan langsung ke pose akhir.
   - Kamera tidak menembus tanah atau air (`tests/story-intro.test.mjs`).
   - Aset tetap per cerita.

### Rencana per scene

**scene1: Life Under the Sea** (SELESAI)
- Beat: hari biasa yang ceria.
- Pembukaan (10 dtk):
  - 0 sampai 2,4: ia berenang turun dari dekat permukaan.
  - 2,4: Coral dan Pearl menyusul dan bersalto.
  - 4: kawanan ikan berbelok mengitarinya.
  - 6: ia menggelitik gurita, dan gurita melambaikan tentakel.
  - 8: semua berputar bersama.
- Kamera: mengikuti dari belakang saat turun, sejajar ketika kakak-kakak datang, close-up wajahnya bersama ikan, lalu mundur memutar.
- Klik cerita: putri duyung = "ayo main" 6 dtk. Ia memimpin kawanan ikan berenang satu putaran besar mengelilingi karang (jalur melingkar r ~4), dan kamera ikut di sampingnya.
- Kode: putri duyung butuh mode "berenang di jalur" (posisi dan arah dari jam, belok halus); `createFishSchool` ikut target. Tes: posisinya kembali ke tempat semula, belokan halus.

**scene2: Treasures from Above** (SELESAI: putri duyung tidak mengangkat benda; benda bereaksi saat ia tiba)
- Beat: menemukan dan mengamati barang manusia.
- Pembukaan (10 dtk):
  - 0 sampai 2: ia berenang ke perahu karam.
  - 2,5: mengangkat sendok, sendok berkilau.
  - 4,5: mengintip cermin dan melihat wajahnya sendiri (kilau).
  - 6,5: membuka kotak musik, penari berputar, melodi.
  - 8,5: memeluk kotak musik, gelembung tanda tanya.
- Kamera: mengikuti dari samping, close-up tangan dan benda masing-masing, lalu wajahnya yang bertanya-tanya.
- Klik cerita: kotak musik = 7 dtk. Ia memegang kotak itu, berputar menari pelan mengikuti melodi, dan kamera mengitarinya.
- Kode: titik pegang di tangan putri duyung (benda dipindah ke tangan lalu dikembalikan), pose "lihat cermin". Tes: benda kembali ke tempatnya setelah reset.

**scene3: The Fifteenth Birthday** (SELESAI)
- Beat: muncul ke permukaan pertama kali dan melihat kapal dan pangeran.
- Pembukaan (10 dtk):
  - 0 sampai 3: ia naik dari bawah air dan menembus permukaan dengan cipratan.
  - 3,5: menengadah ke bintang.
  - 5: kembang api pertama.
  - 6,5: kapal berlayar masuk.
  - 8: pangeran tertawa dan melambai ke langit, ia tersipu.
- Kamera: dari bawah permukaan melihat ke atas (air jernih, bulan), menembus permukaan bersamanya, menoleh ke kapal, close-up pangeran, lalu kembali ke wajahnya.
- Klik cerita: kapal/pangeran = 7 dtk. Kamera dari sudut putri duyung (rendah di air) memandang pangeran di dek yang menyalakan kembang api, lalu close-up wajah putri duyung yang terpesona.
- Kode: pose muncul dari air (posisi y dari jam) dan kapal yang berlayar (lintasan). Tes: tinggi kamera di bawah air diizinkan khusus scene ini, atau kamera tetap di atas air dan putri duyung yang naik (lebih sederhana, disarankan).

**scene4: The Storm** (SELESAI: pangeran jatuh dari pagar kapal; klik cerita = ombak menyeretnya, ia ditangkap dan dibawa kembali)
- Beat: badai, kapal miring, pangeran jatuh, diselamatkan.
- Pembukaan (12 dtk):
  - 0: badai dan petir.
  - 2: ombak besar, kapal miring.
  - 3,5: pangeran tergelincir dari pagar dan jatuh "byur" (lembut, tanpa menakutkan).
  - 5: papan terapung.
  - 6: putri duyung melesat ke arahnya.
  - 8: memeluk dan mengangkat kepalanya ke atas air.
  - 10: berenang membawanya menjauh dari kapal.
- Kamera: tinggi di antara awan, turun ke kapal, mengikuti pangeran jatuh, rendah di ombak saat ia berenang, sejajar di samping keduanya, lalu mundur melihat mereka pergi.
- Klik cerita: putri duyung = penyelamatan 8 dtk. Pangeran tergelincir lagi dari papan, ia menangkap dan membawanya satu lintasan, lalu kamera mengikuti dari samping.
- Kode: pangeran di kapal yang bisa "jatuh" (dari `createShip` ke `createFloatingPrince`, satu rig dipindah parent), mode bawa (carry) berenang di jalur. Tes: pangeran tidak pernah di bawah permukaan > 0,3; transisi tanpa lompatan sendi.

**scene5: Saved on the Shore** (SELESAI: ia tidak merapikan rambut pangeran; ia tetap di air)
- Beat: membaringkan pangeran, gadis datang, putri duyung bersembunyi.
- Pembukaan (10 dtk):
  - 0 sampai 2,5: fajar, ia mendorong pangeran ke pasir.
  - 3: merapikan rambutnya.
  - 4: lonceng kapel berbunyi.
  - 5: ia menoleh lalu menyelam ke balik batu.
  - 6,5: gadis berlari dari kapel dan berlutut.
  - 8,5: pangeran membuka mata menatap gadis; putri duyung mengintip.
- Kamera: rendah di air mengikuti mereka ke pantai, close-up keduanya, menoleh ke kapel, ke gadis berlari, lalu dari balik batu (sudut pandang putri duyung).
- Klik cerita: putri duyung di batu = 6 dtk. Kamera berada di bahunya dan melihat pangeran tersenyum pada gadis, lalu berputar ke wajahnya yang sedih tetapi lega, dan ia menyelam.
- Kode: gadis berjalan di jalur (`createGirl` mode berjalan), pangeran pose bangun bertahap, putri duyung bergerak dari air ke batu. Tes: gadis berhenti di samping pangeran dan menghadapnya.

**scene6: The Palace by the Sea** (SELESAI: kakak-kakak tidak menarik tangannya, mereka berenang berdampingan; matahari tidak ikut turun saat klik)
- Beat: kakak menunjukkan istana, ia memandangi setiap senja.
- Pembukaan (10 dtk):
  - 0 sampai 2: kakak-kakak menarik tangannya, mereka berenang bersama.
  - 3: tiba di batu.
  - 4,5: Pearl menunjuk istana.
  - 6: lampu jendela menyala satu per satu.
  - 8: pangeran keluar ke balkon; ia memeluk lutut di batu dan menghela napas.
- Kamera: mengikuti ketiganya berenang (rendah di air), dari belakang mereka melihat istana, terbang menyeberang ke balkon, lalu kembali ke wajahnya.
- Klik cerita: istana = 8 dtk (memperluas reaksi sekarang). Matahari turun, lampu menyala, pangeran di balkon, dan kamera bergantian antara balkon dan putri duyung.
- Kode: tiga putri duyung berenang di jalur bersama, gerakan tangan menunjuk. Tes: jalur bebas dari batu.

**scene7: The Sea Witch's Cave** (SELESAI: ia tidak memegang botol dan mengangguk; botol tetap di rak)
- Beat: tawar-menawar suara dengan kaki.
- Pembukaan (12 dtk):
  - 0 sampai 2,5: ia berenang ragu melewati pusaran ke dalam gua.
  - 3,5: penyihir menoleh dari kuali.
  - 5: penyihir mengangkat tongkat dan kuali berwarna-warni.
  - 7: ia bernyanyi, nada-nada keluar dari mulutnya dan terbang masuk ke botol.
  - 9: botol bersinar.
  - 10,5: ia memegang botol dan mengangguk.
- Kamera: masuk bersamanya lewat pusaran, sudut penyihir, mengikuti nada dari mulut ke botol (jalur melengkung), lalu close-up botol di tangannya.
- Klik cerita: putri duyung = 7 dtk. Nada-nada suaranya diulang masuk ke botol, dan kamera mengikuti nada terakhir lalu kembali ke wajahnya yang diam.
- Kode: `createVoiceNotes` dengan lintasan terarah ke botol, botol pindah ke tangan, pose bernyanyi. Tes: nada sampai di botol.

**scene8: Dancing at the Palace** (SELESAI: ia terbangun di jalan menuju istana, bukan di tangganya yang jauh; jari kaki tidak digerakkan)
- Beat: bangun dengan kaki, ditemukan pangeran, menari.
- Pembukaan (10 dtk):
  - 0 sampai 2: ia terbaring di tangga dan membuka mata.
  - 2,5: menatap kakinya yang baru dan menggerakkan jari kaki.
  - 3,5: berdiri goyah.
  - 5: pangeran datang dan mengulurkan tangan.
  - 6,5: mereka berjalan ke taman.
  - 8: ia mulai menari dan tamu-tamu bertepuk.
- Kamera: rendah menyusuri tangga ke kakinya, naik ke wajah, sudut pangeran datang, mengikuti dari belakang mereka berjalan, lalu memutari tarian.
- Klik cerita: penari = tarian 7 dtk. Kamera memutar penuh di sekelilingnya saat ia berputar dan ber-arabesque, tamu bersorak di akhir.
- Kode: pose berbaring lalu bangun dan berdiri (`createDancer` mode baru), pangeran berjalan di jalur. Tes: transisi pose halus, keduanya berhenti di titik tari.

**scene9: The Party Ship** (SELESAI)
- Beat: pangeran bersama gadis; ia mendoakan dari pagar.
- Pembukaan (10 dtk):
  - 0: kapal pesta dan kembang api.
  - 2: gadis naik ke dek dan pangeran mengenalinya.
  - 4: mereka mulai berdansa.
  - 6: ia di pagar menatap laut.
  - 8: menoleh, tersenyum kecil, tangan di dada, dan kembang api mekar di atas mereka.
- Kamera: turun ke dek, close-up pangeran mengenali gadis, memutari dansa, lalu ke pagar, dengan kembang api di belakang wajahnya.
- Klik cerita: putri duyung di pagar = 6 dtk. Kamera di belakangnya memandang pasangan yang berdansa, lalu ke wajahnya saat ia mendoakan, lalu kembang api.
- Kode: gadis berjalan masuk (jalur di dek), pose "mengenali". Tes: jalur di dek.

**scene10: Daughter of the Air** (penutup, SELESAI: lompatan dari kapal diganti cipratan di tempat buih)
- Beat: berpamitan, melompat, menjadi buih, naik menjadi peri udara.
- Pembukaan (14 dtk):
  - 0: matahari terbit.
  - 2: kakak-kakak muncul dari air dan melambai.
  - 4: ia (berkaki, di kapal yang berlayar) melompat ke laut.
  - 5,5: cipratan, buih berkilau berkumpul.
  - 7: buih naik membentuk spiral cahaya.
  - 10: ia muncul di awan sebagai peri udara.
  - 12: peri-peri lain menyambut dan pelangi menyala.
- Kamera: matahari terbit, close-up kakak-kakak, mengikuti lompatan, lalu naik mengikuti buih ke langit (vertikal), dan memutar di antara awan.
- Klik cerita: buih = 8 dtk. Ulang naiknya buih ke awan dan peri yang terbentuk, kamera naik bersama.
- Kode: putri duyung berkaki di pagar kapal yang bisa melompat, buih dengan lintasan spiral dari laut ke `createSkyMermaid` (peri muncul membesar), jalur kamera vertikal. Tes: urutan muncul (peri tidak terlihat sebelum buih sampai), kamera tidak menembus awan saat lewat.

### Urutan tahap pengerjaan (satu PR per tahap, merge otomatis saat tes lulus)

0. **Core timeline**: `story` di `createStoryScene`, digerakkan waktu intro di `core/story-shell.js`, reset saat replay, ikut hurry, reduced motion langsung ke akhir. Tambah helper jalur (`createPathMover`: posisi dan arah halus dari jam, untuk tokoh yang berenang atau berjalan). Tes core: timeline mengikuti intro, replay me-reset, hurry selesai bersamaan. Catat di `core/SOURCE.md`.
1. **Scene 4 Storm** (aksi paling penting, menguji pola dan helper).
2. **Scene 10 Daughter of the Air** (penutup).
3. **Scene 7 Cave** dan **Scene 5 Shore**.
4. **Scene 3 Birthday** dan **Scene 8 Garden**.
5. **Scene 2 Treasures**, **Scene 6 Palace**, **Scene 9 Party**.
6. **Scene 1** (paling ringan), lalu poles: SCENES.md, sw.js, cek durasi dan ritme semua cinematic.

Setiap tahap:
- `*_STEPS` + `*_INTRO` baru, `cinematic()` pada satu target, dan tes perilaku per scene (`tests/little-mermaid-<scene>.test.mjs`: aksi terjadi pada detiknya, reset, klik cerita mengembalikan plan dan tidak memulai ulang di tengah).
- Entri jarak aman kamera di `tests/story-intro.test.mjs` (juga untuk plan klik).
- Tes skala dan tempo tetap lulus, SCENES.md diperbarui.

### Keputusan untuk pengguna

- Aksi cerita diputar otomatis di pembukaan dan juga lewat klik cerita (disarankan), atau hanya salah satu?
- Tombol replay ikut mengulang aksi (perlu tahap 0, disarankan)?
- Boleh pembukaan lebih dari 10 detik untuk scene 4, 7, dan 10 (12 sampai 14 detik)?
- Urutan tahap: mulai dari scene 4 (disarankan), atau berurutan 1 sampai 10?
