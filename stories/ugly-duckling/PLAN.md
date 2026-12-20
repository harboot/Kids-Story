# The Ugly Duckling — Rencana cerita (8 scene pendek + halaman bacaan)

Status: DISETUJUI pengguna (2026-12-20, semua usulan "ya"). Dikerjakan satu scene per PR (PR pertama: rig burung + scene 1), merge otomatis setelah tes lulus, tanpa tes browser, tanpa deploy. Rincian kode per scene ada di SCENES.md.
Sumber: dongeng Hans Christian Andersen "Den grimme ælling" (1843, domain publik). Desain tokoh asli, **bukan tampilan film atau kartun tertentu**.
Pola mengikuti `stories/rapunzel.md`, `stories/prambanan.md`, `stories/danau-toba.md`, dan `docs/NEW-STORY.md` di repo. Id cerita: `ugly-duckling`.

## 1. Prinsip

- Satu momen utama per scene (paling banyak dua yang berurutan). Opening ±11–12 detik (maks. 13), momen penting minimal ±2,5–3,5 detik.
- Cerita ini mengikuti **satu tahun**: musim panas → gugur → dingin → semi. Setiap scene punya latar dan waktu berbeda; warna dan cahaya menandai musim.
- Wajah tokoh utama (anak itik) terlihat tiga perempat pada momen penting. Tokoh menoleh ke lawan bicara. Tanpa shot udara jauh saat tokoh beraksi; pose akhir dekat (anak itik ≥ ±120 px di layar 960).
- Kamera: **titik berdiri tetap + putar di tempat** untuk scene dekat (1, 2, 4, 6, 8); **keyframe ringan** untuk scene yang butuh langit atau gerak jauh (3, 5, 7). Kamera rendah, setinggi mata bebek (y ±0,6–1,2), agar dunia terasa besar dari sudut pandang anak itik.
- Ramah anak: ejekan ditampilkan lembut (bebek lain tertawa "kwek-kwek", menoleh, berenang menjauh), **tanpa mematuk, tanpa pemburu, senapan, atau anjing pemburu** dari versi asli. Kesedihan ditunjukkan dengan kepala menunduk, bukan menangis keras.
- Pesan: berbeda itu tidak apa-apa, dan kebaikan kecil (petani di musim dingin) menolong.
- Aturan tetap: teks cerita bahasa Inggris sederhana (1–3 kalimat), tanpa narasi suara, tanpa petunjuk tangan, benda yang bisa diketuk ≥ 1,4 unit, reaksi tenang 1,6–2,6 detik tanpa getar. Aset khusus di `stories/ugly-duckling/`, hanya `core/` yang dipakai bersama. Jenis pohon berbeda dari cerita lain: **dedalu (willow) menjuntai, alder, dan pohon apel berbunga**, ditambah alang-alang dan teratai (belum dipakai cerita lain).

## 2. Tokoh

- **Anak itik (Duckling)**: tokoh utama. Bulu abu-abu kusam berbulu halus, leher sedikit lebih panjang dan kaki lebih besar dari saudara-saudaranya, paruh abu-gelap (bukan oranye), mata besar ramah. Kelak (scene 8) menjadi **angsa putih** dengan paruh oranye bergaris hitam halus. Gerak: berjalan terhuyung, berenang, mengepak, menunduk, menjulurkan leher.
- **Induk Bebek (Mother Duck)**: bebek putih dengan selendang/pita biru di leher (penanda tokoh), sabar dan sayang. Membela anak itik di scene 2.
- **Saudara itik**: 4 anak itik kuning cerah, kecil dan bulat. Bermain, lalu menertawakan si abu-abu.
- **Bebek-bebek halaman, ayam jago, kalkun**: penghuni halaman peternakan di scene 2 (kalkun menggembungkan bulu, lucu, bukan galak).
- **Nenek, Kucing, dan Ayam betina**: di pondok tua (scene 4). Nenek berkacamata, selendang rajut. Kucing gemuk oranye dan ayam betina cokelat yang sok tahu ("Can you lay eggs? Can you purr?").
- **Petani dan anaknya**: di scene 6, baju musim dingin tebal, syal merah. Ramah.
- **Kawanan angsa putih**: 3 angsa dewasa, besar, anggun. Terbang di scene 5, menyambut di scene 8.
- **Anak-anak di taman** (scene 8): 2 anak melempar remah roti dan menunjuk "The new one is the most beautiful!".
- Satwa pendukung: katak, capung, ikan kecil, siput, kelinci, burung gereja, rubah kecil di salju (hanya mengintip), kupu-kupu.

Catatan ukuran: anak itik tidak akan menjadi tokoh terbesar (angsa dan manusia lebih besar). Usulan: anak itik tetap terbesar di antara bebek-bebek kecil, dan kamera rendah + close-up membuatnya selalu menonjol. Lihat pertanyaan 2.

## 3. Scene

scene1: The Big Egg (`hatch`)
- Lokasi: sarang di bawah daun burdock besar di tepi parit sebuah rumah pertanian tua, **awal musim panas, pagi cerah**. Pohon dedalu menjuntai, teratai di air, capung.
- Opening: Induk Bebek duduk di sarang → telur kuning kecil retak satu per satu, anak itik kuning menyembul "peep!" → Induk menoleh ke **telur besar abu-abu** yang belum menetas, mengetuknya pelan dengan paruh → **telur besar retak dan keluarlah anak itik abu-abu yang besar dan canggung** (±3,5 dtk, wajah terlihat, ia berkedip dan tersenyum) → saudara-saudaranya memiringkan kepala, heran.
- Kamera: titik tetap rendah di depan sarang, putar dari Induk ke telur besar, berakhir pada two-shot Induk + anak itik abu-abu.
- Klik: Induk Bebek, anak itik abu-abu, anak itik kuning (tiap satu), cangkang telur, daun burdock, capung, katak di batu.
- Teks: "Mother Duck's eggs hatched one by one. The last egg was big. Out came a duckling who was grey and different."

scene2: The Farmyard (`yard`)
- Lokasi: **halaman peternakan, siang terik**: pagar kayu, gerobak jerami, lumbung merah, kolam kecil, ember air, sumur.
- Opening: Induk memimpin barisan anak itik ke halaman; anak itik abu-abu paling belakang, terhuyung → bebek halaman, ayam jago, dan kalkun menoleh dan tertawa "Look at that big ugly one!" → **anak itik kuning ikut tertawa dan berjalan menjauh; anak itik abu-abu berhenti dan menunduk sendirian** (±3 dtk, wajah sedih terlihat) → Induk kembali dan merentangkan sayap melindunginya.
- Kamera: titik tetap rendah di tengah halaman, putar mengikuti barisan lalu berhenti pada anak itik abu-abu.
- Klik: anak itik abu-abu, Induk Bebek, ayam jago (berkokok), kalkun (menggembung), bebek halaman, gerobak jerami, ember, babi kecil di kandang.
- Teks: "In the farmyard, everyone laughed at the grey duckling. “He is so big and ugly!” they said. The duckling felt very sad."

scene3: Running Away (`marsh`)
- Lokasi: **rawa alang-alang luas, sore keemasan** menjelang senja: genangan air, batang kayu, teratai, katak, kawanan bebek liar.
- Opening: anak itik menyelinap di bawah pagar dan berlari ke rawa → menyusuri alang-alang tinggi → bebek-bebek liar berenang lewat, melirik, lalu terbang pergi tanpa mengajaknya → **anak itik duduk sendiri di batang kayu, menatap matahari terbenam** (±3 dtk, wajah terlihat, kepala menunduk lalu memandang langit).
- Kamera: keyframe ringan mengikuti anak itik melewati alang-alang (kamera rendah, alang-alang menyapu depan lensa sesekali), berakhir dekat di batang kayu dengan langit jingga.
- Klik: anak itik, bebek liar, alang-alang (bergoyang), katak (melompat), capung, batang kayu, siput.
- Teks: "The duckling ran away to a big marsh. The wild ducks flew off without him. He was all alone."

scene4: The Old Cottage (`cottage`)
- Lokasi: **di dalam pondok tua nenek, malam awal gugur, hujan di luar jendela**, cahaya perapian hangat: kursi goyang, keranjang benang, rak piring, keranjang telur ayam.
- Opening: anak itik basah masuk lewat celah pintu → Nenek tersenyum (penglihatannya kurang, ia mengira itu bebek betina) → Ayam betina membusungkan dada: "Can you lay eggs?", Kucing melengkungkan punggung: "Can you purr?" → **anak itik menggeleng dan memandang ke jendela berhujan, membayangkan berenang di air** (±3 dtk, wajah terlihat; bayangan kolam berkilau samar di kaca) → ia berjalan keluar pintu.
- Kamera: titik tetap di tengah pondok, putar dari pintu ke perapian, ke Ayam dan Kucing, lalu ke jendela.
- Klik: anak itik, Nenek, Kucing (mendengkur), Ayam betina (berkotek, bertelur), perapian, kursi goyang, keranjang benang (bola benang menggelinding).
- Teks: "He found a little cottage. The hen asked, “Can you lay eggs?” The cat asked, “Can you purr?” He could not, so he went back to the water."

scene5: The Swans Fly South (`swans`)
- Lokasi: **danau sepi di tepi hutan, akhir musim gugur, senja merah muda-ungu**. Daun dedalu dan alder kuning-merah berguguran di air, kabut tipis.
- Opening: anak itik berenang sendiri, daun jatuh di sekitarnya → suara kepak dan panggilan dari langit → **kawanan angsa putih terbang rendah melintas di depan matahari terbenam, sayap lebar berkilau** (±3,5 dtk, momen utama; kamera dari belakang anak itik mendongak) → close-up wajah anak itik memandang kagum, ia menjulurkan leher dan sedikit mengepak.
- Kamera: keyframe ringan: mulai rendah di air, mendongak mengikuti angsa, kembali ke close-up anak itik.
- Klik: anak itik, angsa (terbang lagi melintas), daun gugur, ikan (melompat), kayu apung, berang-berang kecil, rusa di tepi hutan.
- Teks: "One evening he saw beautiful white birds flying south. They were swans! The duckling wished he could be like them."

scene6: Winter (`winter`)
- Lokasi: **tepi danau beku, musim dingin**, salju turun pelan, siang kelabu kebiruan. Lalu sudut pondok petani hangat di kejauhan (asap cerobong, jendela kuning).
- Opening: anak itik meringkuk di tepi es, gemetar pelan (tanpa getar kamera) → Petani dan anaknya berjalan di salju membawa kayu bakar → anak Petani melihatnya dan menunjuk → **Petani berjongkok dan menyelimuti anak itik dengan syal merah, lalu menggendongnya** (±3,5 dtk, wajah ramah Petani dan anak itik terlihat) → mereka berjalan ke pondok berjendela kuning.
- Kamera: titik tetap rendah di tepi danau, putar dari anak itik ke Petani, berakhir pada Petani menggendong dengan pondok di belakang.
- Klik: anak itik, Petani, anak Petani, syal merah, manusia salju, kayu bakar, rubah kecil mengintip, burung gereja di ranting.
- Teks: "Winter came and the pond froze. The duckling was cold and tired. A kind farmer wrapped him up and carried him home to the warm fire."
- Catatan: adegan kacau di rumah petani (tumpah susu, tepung) dari versi asli dilewati agar scene tetap satu momen; musim dingin berlalu di teks scene 7.

scene7: Spring Wings (`spring`)
- Lokasi: **padang dan kebun di musim semi, pagi segar**: pohon apel berbunga putih-merah muda, bunga liar, lembah hijau, sungai kecil mengalir ke sebuah danau taman.
- Opening: anak itik (sudah lebih besar, bulu mulai putih di sana-sini, wajah belum terlihat jelas) berjalan keluar dari lumbung petani ke sinar matahari → merentangkan sayap → **mengepak kuat dan terbang untuk pertama kali di atas pohon apel berbunga** (±3 dtk; kamera mengikuti dari samping, kelopak beterbangan) → melihat dari atas danau taman dengan tiga angsa, lalu menukik turun ke arahnya.
- Kamera: keyframe ringan: di tanah, naik mengikuti terbang (tetap dekat, bukan shot udara jauh), berakhir melihat danau dari atas bahunya.
- Klik: anak itik, pohon apel (kelopak berjatuhan), kupu-kupu, kelinci, sarang burung, domba kecil, bunga liar.
- Teks: "At last spring came. The duckling spread his wings, and they were big and strong. He flew over the apple trees to a lovely lake."

scene8: A Beautiful Swan (`reflection`)
- Lokasi: **danau taman di musim semi, siang cerah keemasan**: dedalu menjuntai, jembatan kayu kecil, teratai, bangku taman, anak-anak di tepi.
- Opening: ia mendarat di air dan berenang pelan ke arah angsa, kepala menunduk malu → **ia melihat bayangannya di air: seekor angsa putih yang cantik** (±3,5 dtk, momen utama; close-up bayangan bergoyang lalu wajahnya terkejut-gembira) → tiga angsa menghampiri dan menundukkan leher menyambutnya, anak-anak bertepuk "The new one is the most beautiful!" → ia mengangkat leher dan tersenyum, sayap sedikit terbuka.
- Kamera: titik tetap rendah di tepi danau, putar dari jembatan ke angsa, menunduk ke bayangan, berakhir pada dia dan tiga angsa dalam satu bingkai (bentuk hati dari leher dua angsa, lembut).
- Klik: angsa baru (tokoh utama), tiga angsa, anak-anak (melempar remah roti), bayangan di air (riak), teratai, katak, jembatan kayu.
- Teks: "He saw himself in the water. He was not an ugly duckling at all. He was a beautiful swan, and he was happy at last!"

scene9: The Complete Story (halaman bacaan, pola sama dengan cerita lain).

## 4. Set dan pemakaian ulang (di dalam cerita ini)

- Tepi parit dan sarang (scene 1): baru. Dedalu dan teratai dipakai lagi di scene 8.
- Halaman peternakan (scene 2): baru. Lumbungnya muncul lagi di awal scene 7 (musim semi, dari sudut lain).
- Rawa alang-alang (scene 3): baru.
- Interior pondok nenek (scene 4): baru, satu ruangan (pola `room.js` Rapunzel, tetapi berkas sendiri).
- Danau hutan (scene 5 dan 6): **satu set, dua musim**: gugur senja (daun, kabut) dan dingin (es, salju, pondok petani di kejauhan). Kamera di sisi berlawanan.
- Padang kebun apel (scene 7) dan danau taman (scene 8): set baru; danau taman terlihat dari atas di akhir scene 7.
- Langit per musim memakai pola `addSkyDome` (gradasi, matahari, awan) tetapi berkas sendiri.
- Teknis yang perlu dibuat:
  - **Rig burung baru** (bukan humanoid): badan, leher 2–3 ruas, kepala, paruh, sayap lipat/rentang, kaki berselaput. Pose: jalan terhuyung, berenang (badan rendah, kaki mengayuh), menunduk, menjulurkan leher, mengepak, terbang, membusung. Satu rig untuk induk, anak itik kuning, anak itik abu-abu, angsa (skala dan warna berbeda).
  - Transisi anak itik → angsa: tubuh rig sama dengan proporsi dan warna diatur per scene (abu-abu kusam 1–6, campuran 7, putih 8).
  - Efek: telur retak (cangkang terbelah), riak air dan bayangan di air (scene 8, bayangan cermin sederhana), hujan di jendela, daun gugur, salju turun, kelopak apel.
  - Manusia (Nenek, Petani, anaknya, anak-anak taman) memakai rig Universal Humanoid dari `core/humanoid/`.

## 5. Cara kerja (setelah disetujui)

- Satu scene per PR, urut 1 → 8, merge otomatis setelah `node --test` lulus. Tanpa tes browser. Tidak deploy.
- `stories/ugly-duckling/` mengikuti `docs/NEW-STORY.md` (metadata, index, audio, characters, birds, set, `*-scene.js`, PLAN.md, SCENES.md, thumbnail) dan didaftarkan di `stories/catalog.js` dan `story.js`.
- PR pertama: rig burung + scene 1, karena semua scene bergantung pada rig itu.
- Belajar dari review v2 Rapunzel: buka dengan tokoh dekat, hindari shot dinding/kosong, pose akhir dekat, langit gradasi dan cahaya per scene, set ramai sejak awal (anggaran 700 mesh).

## 6. Keputusan (dijawab pengguna 2026-12-20: semua usulan dipakai)

Jawaban: 1 ya (lembut), 2 ya, 3 ya, 4 ya, 5 ya, 6 ok.


1. Ejekan di scene 2 dibuat lembut (tertawa dan menjauh, tanpa mematuk/mengusir) dan pemburu di rawa dihapus? Usulan: ya.
2. Anak itik tidak bisa jadi tokoh terbesar karena angsa dan manusia lebih besar. Boleh pengecualian aturan "tokoh utama paling besar", diganti dengan kamera rendah dan close-up? Usulan: ya.
3. Scene 4 pondok nenek (kucing dan ayam) tetap ada, atau diganti scene lain agar lebih ringkas? Usulan: tetap, karena lucu dan anak suka hewan yang bicara.
4. Scene 6: lewati adegan kacau di rumah petani (susu dan tepung tumpah), cukup petani menolong dengan syal? Usulan: ya, satu momen hangat.
5. Teks memakai "he" untuk anak itik (seperti Andersen) dan judul "The Ugly Duckling"? Usulan: ya.
6. Durasi opening ±12 dtk (maks. 13) seperti hasil perbaikan Rapunzel? Usulan: ya.
