# The Monkey King (Kera Sakti) — Rencana pengembangan (10 scene + halaman bacaan)

Status: **Semua phase selesai (scene 1–8 + The Complete Story, thumbnail final)** (2026-12-20). Cerita sudah tampil di Choose Story.
Scene 8 menunggu instruksi pengguna.
Sumber: legenda Tiongkok *Journey to the West* (Wu Cheng'en, abad ke-16, domain publik), bab 1–22
yang diringkas dan dibuat ramah anak. Desain tokoh **asli**, bukan tampilan film, serial TV,
anime atau gim tertentu.
Pola mengikuti `docs/NEW-STORY.md`, `stories/rapunzel/PLAN.md` dan `stories/ugly-duckling/PLAN.md`.
Id cerita: `monkey-king`. Judul tampil: **The Monkey King**.

## 1. Prinsip

- Satu momen utama per scene. Opening ±12 detik (maks. 14), momen penting ±2,5–3,5 detik dengan
  wajah tokoh terlihat tiga perempat. Pose akhir dekat, kamera rendah-sedang (y ±1,5–3), tidak
  terlalu tinggi atau jauh (permintaan pengguna).
- Nada: **ajaib, lucu, penuh rasa ingin tahu**. Wukong nakal tapi tidak jahat. Tidak ada perkelahian
  yang menyakiti: pasukan langit dikejar-kejar dan terjatuh lucu, senjata hanya diputar, dipamerkan,
  atau dipakai untuk gerak akrobat. Tidak ada darah, monster menakutkan, atau setan.
- Akhir cerita: keempat tokoh **sampai di Barat, menerima gulungan kitab dan terbang pulang** (scene 10; sejak
  2026-12-23. Sebelumnya cerita berhenti saat perjalanan dimulai).
- Aturan tetap Kids Story: teks bahasa Inggris sederhana (1–3 kalimat), tanpa narasi suara, tanpa
  petunjuk tangan, benda yang bisa diketuk ≥ 1,4 unit, reaksi tenang 1,6–2,6 detik tanpa getar,
  putar 360° dengan jari, satu story tap per scene. Aset khusus di `stories/monkey-king/`; hanya
  `core/` yang dipakai bersama.
- Arsitektur dan pakaian: Tiongkok kuno (atap melengkung ber-genteng hijau-giok/merah, tiang merah,
  lentera, gapura *paifang*, jembatan batu melengkung, jubah berlengan lebar). Jenis pohon yang **belum
  dipakai cerita lain**: **bambu, pohon persik berbunga/berbuah, pinus Tiongkok yang meliuk berpuncak
  datar**, ditambah teratai, bunga krisan, dan rumput tinggi.
- Banyak NPC dengan kegiatan sehari-hari (kera bermain, petani menanam padi, pedagang di pasar),
  bergerak dari jam fase, tidak semua bisa diketuk (agar tetap ringan di ponsel).

## 2. Tokoh (konsisten di semua scene)

Semua tokoh dibuat **sekali** di `stories/monkey-king/characters.js` dan dipakai ulang di setiap scene,
jadi desainnya pasti sama. Tubuh memakai Universal Humanoid (`core/humanoid/`), seperti cerita lain.

- **Sun Wukong** (`wukong`): tokoh utama. Kera berbulu **cokelat keemasan**, wajah krem berbentuk hati,
  mata besar ramah berwarna emas, telinga bulat, **ikat kepala emas** (lingkaran tipis dengan permata
  merah di dahi), **baju kuning** berkerah dan ikat pinggang **merah**, celana merah, syal/selendang
  merah pendek, ekor panjang melengkung, kaki telanjang. Membawa **tongkat ajaib** (merah dengan ujung
  emas) dan bisa menaiki **awan ajaib** keemasan. Kepala kera di atas tubuh humanoid adalah
  pengecualian terdokumentasi (sama seperti babi dan serigala di The Three Little Pigs).
  Di scene 1–2 ia belum punya ikat kepala, tongkat dan baju (bulu saja + rok daun), lihat `look`.
- **Tang Sanzang** (`tang`): biksu muda yang lembut. Kepala plontos, **jubah merah dengan selempang emas**
  (kasaya bergaris kotak emas), jubah dalam krem, **topi biksu bermahkota lima kelopak**, membawa
  **tongkat biksu bercincin emas** (berdenting pelan). Menunggangi **kuda putih** berpelana merah-emas.
- **Zhu Bajie** (`bajie`): manusia babi yang lucu. Kepala babi merah muda dengan moncong besar dan telinga
  lebar terkulai (beda dari babi Three Little Pigs: telinga lebar menggantung, bukan runcing), **perut
  besar**, baju hitam kebiruan terbuka, ikat pinggang oranye, membawa **garu bergigi sembilan**.
  Suka makan bakpao dan tidur (menguap, mengantuk).
- **Sha Wujing** (`sha`): tinggi dan kuat, kulit kebiruan-zaitun, **janggut merah kecokelatan**, kepala
  hampir plontos, **kalung manik-manik besar**, jubah abu-biru, membawa **tongkat sekop** di satu bahu dan
  **pikulan barang** (dua buntelan dan keranjang) rombongan.
- Pendukung (dibuat di phase scene-nya, dengan pola yang sama):
  - **Kera Gunung Bunga Buah** (`monkeys.js`, Phase 2): kera kecil berbulu cokelat dengan wajah krem,
    beberapa variasi warna; diketuk per kelompok (2–3 kera) agar memenuhi aturan 1,4.
  - **Guru Subodhi** (Phase 3): kakek bijak berjanggut putih panjang, jubah biru-putih, kipas bulu.
  - **Raja Naga** (Phase 3): humanoid berkepala naga hijau-giok bersahabat, jubah biru laut, mahkota;
    pengawal **udang dan kepiting** yang lucu.
  - **Kaisar Langit** dan **pasukan langit** (Phase 4): kaisar berjubah kuning dengan mahkota
    bertirai manik; prajurit berbaju zirah emas-biru yang kikuk, membawa tombak bendera.
  - **Penduduk desa** (Phase 5): petani bertopi caping, pedagang bakpao, anak-anak, kerbau.
  - Hewan: bangau, rusa, burung, kupu-kupu, ikan koi, kura-kura, kerbau, bebek.

Catatan ukuran (pertanyaan 1): Wukong adalah kera, jadi lebih pendek dari Tang Sanzang dan Sha Wujing.
Usulan: di scene 1–6 Wukong tetap tokoh terbesar yang bisa diketuk (kera lain dan hewan lebih kecil;
Guru, Raja Naga dan Kaisar tidak lebih tinggi 10% dari ukurannya karena tongkat dan ekornya ikut
diukur). Di scene 7–8 Tang Sanzang (di atas kuda) dan Sha Wujing lebih besar: **pengecualian
terdokumentasi di tes**, seperti The Ugly Duckling. Wukong tetap menonjol lewat kamera dan awan.

## 3. Scene

scene1: Born from a Stone (`stone`)
- Lokasi: puncak **Gunung Bunga Buah** (Flower Fruit Mountain) pagi cerah: tebing hijau, **air terjun besar**,
  sungai berbatu, **hutan bambu**, **pohon persik** berbunga dan berbuah, bunga liar, kabut tipis di lembah.
  Batu ajaib bundar besar di atas tebing.
- Opening: matahari terbit menyinari batu → batu berpendar emas dan bergetar pelan → **batu retak dan
  keluarlah kera batu kecil** (±3,5 dtk), ia mengedip, menggeliat, lalu matanya bersinar emas sekejap →
  ia melompat turun dan disambut kera-kera yang mengintip dari balik bambu.
- Kamera: keyframe ringan dari air terjun ke batu, dekat pada saat batu retak, berakhir di samping Wukong
  dengan air terjun di belakang.
- Klik: Wukong (salto), batu pecahan (berpendar), pohon persik (buah jatuh dan menggelinding), kelompok kera
  (berayun, bermain), air terjun (percikan dan pelangi), bangau, rusa, kupu-kupu.
- Teks: "High on Flower Fruit Mountain sat a magic stone. One sunny morning it cracked open, and out jumped a little stone monkey!"

scene2: King of the Monkeys (`cave`)
- Lokasi: **air terjun yang sama** dari scene 1 (set dipakai ulang dengan opsi), lalu **gua Tirai Air** di
  baliknya: singgasana batu, meja dan kursi batu alami, tumpukan buah, lentera, kera-kera beraktivitas
  (makan, menyapu, menabuh gendang, bergelantungan).
- Opening: kera-kera berkumpul di tepi air terjun, ragu → Wukong melompat **menembus tirai air** (±3 dtk) →
  ia muncul kembali dan memanggil → semua kera masuk, menemukan gua → **mereka menobatkannya di singgasana
  batu dengan mahkota bunga** sambil bersorak.
- Kamera: mulai di luar menghadap air terjun, mengikuti lompatan masuk, berakhir dalam gua (cutaway
  rumah boneka, kamera hanya berputar di sisi terbuka dengan `turnLimit`).
- Klik: Wukong (melambaikan tangan raja), tirai air (Wukong melompat menembusnya, story tap), tumpukan buah,
  gendang, kelompok kera (menari, bergelantungan, menyapu), lentera, kera tua.
- Teks: "The monkey leaped through the big waterfall and found a cave behind it. All the happy monkeys made him their king!"

scene3: Learning Magic (`temple`)
- Lokasi: **kuil Tiongkok tradisional di pegunungan berkabut**: gapura, tangga batu, atap melengkung hijau giok,
  lonceng besar, pinus meliuk, halaman latihan dengan boneka kayu latihan, bangau.
- Opening: Wukong menaiki tangga batu dan membungkuk pada Guru Subodhi → latihan cepat: kuda-kuda dan pukulan
  kung fu → **berubah menjadi burung** dalam kepulan asap emas, terbang berputar, kembali → **melompat sangat
  tinggi** → **memanggil awan ajaib dan terbang pertama kali** (±3 dtk), Guru tersenyum dan mengangguk.
- Kamera: titik tetap di halaman, putar mengikuti latihan, mendongak saat ia terbang.
- Klik: Wukong (setiap ketukan berubah wujud bergantian: burung, kelinci, pohon pinus kecil — lucu),
  Guru Subodhi (mengelus janggut, kipas), awan ajaib (story tap: salto awan keliling kuil), lonceng besar,
  boneka latihan (berputar), bangau, dupa, murid-murid kecil berlatih.
- Teks: "The Monkey King climbed to a mountain temple to learn from wise Master Subodhi. He learned to change shape, jump very high and fly on a magic cloud."

scene4: The Golden Staff (`palace`)
- Lokasi: **istana bawah laut Raja Naga**: aula giok dengan tiang karang, harta karun (peti, mutiara, koin emas),
  rumput laut, karang warna-warni, kawanan ikan, kura-kura, pengawal udang dan kepiting.
- Opening: Wukong menyelam (gelembung) dan disambut Raja Naga → pengawal membawa senjata satu per satu, Wukong
  menggeleng (terlalu ringan) → **tiang besi raksasa di tengah aula berpendar**; Wukong memegangnya dan tiang
  **mengecil** menjadi tongkat → ia memutarnya dan **mengecilkannya seukuran jarum** lalu menyelipkan di
  telinga (±3,5 dtk) → Raja Naga ternganga.
- Kamera: keyframe ringan turun ke istana, dekat pada tiang yang mengecil, berakhir pada Wukong dan Raja Naga.
- Klik: Wukong (memutar tongkat), tongkat ajaib (story tap: membesar setinggi aula lalu mengecil), Raja Naga
  (kumis bergoyang, tertawa), pengawal udang (memberi hormat, terjungkal lucu), kepiting, peti harta (terbuka,
  kilau), kura-kura, kawanan ikan, mutiara raksasa.
- Teks: "Wukong dived down to the Dragon King's palace under the sea. There he found a magic golden staff that could grow as tall as a tower or as tiny as a needle."

scene5: Trouble in Heaven (`heaven`)
- Lokasi: **istana langit di atas awan**: aula emas-merah, jembatan pelangi/batu giok di atas awan, **taman persik
  keabadian**, naga langit yang melayang, bangau, pasukan langit.
- Opening: Wukong tiba dengan awan di taman persik → memetik dan menggigit persik dengan gembira, sisa persik
  berhamburan → pasukan langit berlari datang → **Wukong mencabut sehelai bulu, meniupnya, dan menjadi lima
  Wukong** (±3,5 dtk) → para Wukong melompat dan berputar, pasukan bingung dan saling bertabrakan lucu →
  Kaisar Langit menepuk dahi.
- Kamera: keyframe ringan di jembatan dan taman, dekat pada momen menggandakan diri.
- Klik: Wukong (story tap: menggandakan diri), pohon persik (persik jatuh, Wukong menangkap), prajurit langit
  (terpeleset, helm berputar), Kaisar Langit (terkejut), naga langit (melingkar), bangau, gong langit.
- Teks: "In the palace above the clouds, Wukong ate the magic peaches and made a big mess. He turned into many monkeys, and nobody could catch him!"

scene6: Under the Mountain (`mountain`)
- Lokasi: **Gunung Lima Elemen**: lima puncak berbentuk **lima jari raksasa** dari batu (dengan pohon pinus di
  lereng), lembah hutan, sungai, hewan.
- Opening: sebuah tangan cahaya keemasan raksasa turun dari awan dan menjadi lima puncak gunung → Wukong
  tertindih dengan hanya kepala dan satu tangan keluar dari kaki gunung, segel emas di puncak → **cinematic
  perubahan musim**: semi (bunga persik), panas (hijau, kupu-kupu), gugur (daun merah), dingin (salju)
  berganti saat kamera berputar pelan (±6 dtk) → burung membawakan buah, Wukong tersenyum sabar.
- Kamera: keyframe lambat memutari gunung, musim berganti per seperempat putaran, berakhir dekat wajah Wukong.
- Klik: Wukong (menggoyangkan jari, bersin karena salju/kelopak), gunung (story tap: musim berganti satu putaran),
  burung pembawa buah, rusa, kelinci, sungai (ikan melompat), pohon pinus.
- Teks: "Wukong was too naughty, so he was trapped under the Five Elements Mountain. He waited there for five hundred years, through many springs and winters."

scene7: A New Friend (`freed`)
- Lokasi: **gunung dan lembah yang sama** dengan scene 6 (set dipakai ulang), musim semi pagi.
- Opening: Tang Sanzang datang menunggang kuda putih di jalan setapak → Wukong memanggil "Master!" → Tang
  menaiki batu dan **melepas segel emas** di puncak → gunung bergemuruh lembut, batu-batu bergeser, **Wukong
  melompat keluar** (±3 dtk), salto, lalu membungkuk berterima kasih → mereka berangkat bersama.
- Kamera: titik tetap di jalan setapak, putar dari Tang ke puncak, berakhir pada Tang di kuda dan Wukong.
- Klik: Wukong (salto, memamerkan tongkat), Tang Sanzang (story tap: membunyikan tongkat bercincin, Wukong
  membungkuk), kuda putih (meringkik), segel emas, batu berguling, burung, rusa.
- Teks: "One day a kind monk named Tang Sanzang came by. He set Wukong free, and Wukong promised to protect him on his long journey."

scene8: Journey to the West (`west`)
- Lokasi: **desa Tiongkok tradisional**: pasar dengan kios bakpao dan lentera, **sawah berjenjang**, sungai jernih,
  **jembatan batu melengkung**, hutan bambu, pegunungan di kejauhan.
- Opening: di pasar, Zhu Bajie menghabiskan setumpuk bakpao lalu menguap → ia melihat Tang dan Wukong dan
  ikut bergabung (perut bergoyang) → di jembatan, Sha Wujing muncul dari tepi sungai dan mengangkat pikulan
  barang → **ending cinematic**: keempatnya berjalan menuju pegunungan: Tang di kuda putih, Wukong di awan
  ajaib, Bajie dan Sha berjalan mengikuti (±4 dtk), matahari sore keemasan.
- Kamera: keyframe ringan dari pasar ke jembatan, berakhir dari belakang-samping rombongan menuju gunung.
- Klik: Wukong (awan berputar), Tang (tongkat berdenting), Bajie (makan bakpao, menguap, tertidur sebentar),
  Sha (mengangkat barang tinggi), kuda putih, pedagang bakpao, petani di sawah, kerbau, bebek di sungai,
  lentera, anak-anak bermain layang-layang.
- Teks: "On the way they met hungry Zhu Bajie and strong Sha Wujing. Together the four friends set off on their great journey to the West!"

scene9: The White Bone Trickster (`trickster`) — disetujui pengguna 2026-12-23
- Lokasi: jalan gunung musim gugur: maple merah, batu pucat, kebun labu, kuil kecil, kabut ungu.
- Opening: nenek menawarkan persik → Wukong melompat ke depan teman-temannya, mata emasnya bersinar → nenek ternyata
  siluman putih kecil, persiknya katak → Wukong memutar tongkat, siluman kabur ke balik batu → semua bersorak.
- Klik: Wukong (story tap: samaran terbongkar lagi), siluman (berubah wujud), Tang, Bajie, Sha, kuda, keranjang, maple, rusa.
- Teks: "A sly trickster came in disguise. But Wukong's golden eyes saw the truth, and he chased it away to keep his friends safe."

scene10: The Sacred Scrolls (`scrolls`) — disetujui pengguna 2026-12-23
- Lokasi: kuil emas di Barat: pelataran marmer berteratai emas, menara putih, lonceng emas, kolam teratai, awan.
- Opening: rombongan datang dan membungkuk pada biksu penjaga → peti terbuka, tiga gulungan bercahaya melayang → awan emas
  mengangkat semuanya, terbang satu putaran, melayang menghadap pulang.
- Klik: Wukong (story tap: terbang lagi), gulungan (terbuka), biksu, Tang, Bajie, Sha, kuda, lonceng, kolam teratai, bangau.
- Teks: "After a long, long journey, the four friends reached the West. Wukong had learned to be brave and kind."

halaman bacaan (`full-story`, `reading.js`): ringkasan cerita lengkap 4 bagian + fakta (Journey to the West, Gunung
Bunga Buah, tongkat Ruyi Jingu Bang) + sumber. Memakai `core/story-reading.js` (Phase 6).

## 4. Pendekatan teknis

Arsitektur repo: setiap cerita adalah folder sendiri di `stories/<id>/`, scene dibangun dengan helper CORE
(`createStoryScene`, `createStoryClock`, `createActionClock`, `createStoryTap`, `createTravel`, `mergeRigidParts`,
`toTapTarget`, `createCueSound`, `createSparkles`, `createSceneKit`, `setupSceneLighting`, Universal Humanoid).
Aset tidak boleh diimpor lintas cerita; kode pindah ke `core/` hanya jika dipakai lebih dari satu cerita.

Karena itu:
- **Tokoh bersama** = modul cerita `characters.js` (satu pabrik per tokoh, dipakai 8 scene). Kepala hewan
  (kera, babi) di atas rig humanoid, seperti The Three Little Pigs. Setiap tokoh punya kanal pose yang sama
  (`walk`, `wave`, `bow`, `point`, `cheer`, `kungfu`, `kick`, `crouch`, `ride`, `sit`, `hold`, `spin`,
  `lookUp`, `look`, `expression`, …), `travel` dari `core/story-travel.js`, `busy`, `onTap`, `reset`.
- **Kemampuan sakti bersama** = `magic.js`: awan ajaib (`createMagicCloud`), tongkat ajaib (`createGoldenStaff`:
  membesar, mengecil sampai jarum, berputar), kepulan asap/emas (`createMagicPuff`), perubahan wujud
  (`createShapeShift`: burung, kelinci, pinus kecil), menggandakan diri (`createMirrorClones`: salinan yang
  berbagi geometri dan material dengan Wukong dan meniru posenya, jadi murah), dan lompatan tinggi (`leapArc`).
  Semuanya digerakkan jam fase/jam aksi, tanpa alokasi per frame, sesuai aturan tempo.
- **Kuda putih** = `horse.js` (milik cerita ini; tidak meminjam kuda Rapunzel).
- **Suara** = `audio.js` (SOUNDS, `createCueSound`) dan `music.js` (satu musik pentatonik bergaya Tiongkok per adegan).
- **Set** per scene ditambahkan di phase-nya dan dipakai ulang lewat opsi: `mountain.js` (scene 1–2),
  `temple.js` (3), `sea-palace.js` (4), `heaven.js` (5), `five-elements.js` (6–7, dengan `createSeasons`
  untuk musim), `village.js` (8), `sky.js` (langit kubah).
- **Tidak ada perubahan engine** kecuali satu tambahan kecil di `core/story-picker.js`: cerita yang ditandai
  `hidden` tidak tampil di Choose Story, tetapi tetap bisa dibuka lewat tautan `?story=monkey-king`.
  Dengan begitu fondasi bisa dicoba di browser sebelum cerita siap, tanpa terlihat oleh anak-anak.
  Bendera `hidden` dilepas saat cerita siap (usulan: akhir Phase 5 atau Phase 6, pertanyaan 4).
- Tes: `tests/monkey-king.test.mjs` (tokoh, kemampuan, scene) memakai `checkScaleAndTempo`,
  `checkMergeSafety` dan `assertCameraClear`; tes umum (`stories`, `story-replay`, `story-helpers`,
  `performance-budget`) otomatis ikut memeriksa cerita ini karena terdaftar di katalog.

## 5. Roadmap

- **Phase 1 — Fondasi** (selesai): rencana ini, struktur folder dan registrasi tersembunyi, tokoh utama
  (Wukong, Tang, Bajie, Sha) + kuda putih, kemampuan sakti, audio, scene pratinjau sementara
  **"Meet the Heroes"** (`heroes`) untuk mencoba tokoh dan kemampuan di browser, tes.
- **Phase 2 — Scene 1–2** (selesai): `mountain.js` (Gunung Bunga Buah, air terjun, bambu, persik), `monkeys.js`,
  batu ajaib, gua Tirai Air. Scene pratinjau `heroes` diganti oleh scene 1.
- **Phase 3 — Scene 3–4** (selesai): kuil gunung + Guru Subodhi; istana bawah laut + Raja Naga, pengawal.
- **Phase 4 — Scene 5–6** (selesai): istana langit + Kaisar Langit, pasukan, naga langit; Gunung Lima Elemen + musim.
- **Phase 5 — Scene 7–8** (selesai): pembebasan, desa/pasar/sawah, ending rombongan.
- **Phase 6** (selesai) — thumbnail 480×270, halaman bacaan *The Complete Story*, penyempurnaan visual, optimasi
  (anggaran 700 mesh / 500k segitiga), tes akhir. (Bendera `hidden` sudah dilepas di Phase 2.)

## 6. Keputusan pengguna (2026-12-20)

1. Ukuran: Wukong **setinggi tokoh lain** (tinggi 1,76; tidak ada aturan "tokoh utama terbesar" di cerita ini).
2. Scene 6: **tangan cahaya keemasan dari awan**, tanpa sosok Buddha, dan teks tidak menyebut Buddha.
3. Ikat kepala emas dipakai sejak scene 3; scene 1–2 Wukong tanpa baju dan ikat kepala (`look: 'wild'`).
4. Cerita tampil di Choose Story **sejak sekarang** (bendera `hidden` dilepas; thumbnail sementara dari scene 1,
   diperbarui di Phase 6).
5. Judul tampil: "The Monkey King".
