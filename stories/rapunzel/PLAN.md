# Rapunzel — Rencana cerita (8 scene pendek + halaman bacaan)

> Catatan (2026-12-23, disetujui pengguna): cerita kini 10 scene. "Far, Far Away" (`away`) disisipkan sebagai scene 7 dan "Home at Last" (`home`) menjadi scene 10; scene 7 dan 8 di rencana ini sekarang scene 8 dan 9. Rinciannya di repo, stories/rapunzel/SCENES.md.

Status: DISETUJUI pengguna (2026-12-19, "Lanjut": semua usulan dipakai). Dikerjakan satu scene per PR; rincian kode per scene ada di SCENES.md.
Sumber: dongeng Grimm "Rapunzel" (domain publik). Desain tokoh asli, **bukan tampilan film** (tanpa wajan, bunglon, lentera terbang, gaun ungu, atau kepang berhias bunga).
Pola mengikuti `stories/prambanan.md`, `stories/danau-toba.md`, `stories/malin-kundang.md`, dan `docs/NEW-STORY.md` di repo.

## 1. Prinsip

- Satu momen utama per scene (paling banyak dua yang berurutan). Opening ±10–11 detik, momen penting minimal ±2,5–3,5 detik.
- Setiap scene punya latar atau waktu yang berbeda. Kalau satu set dipakai lagi, sudut kamera dan waktunya berbeda.
- Wajah tokoh utama terlihat (tiga perempat) pada momen penting. Tokoh menoleh ke lawan bicara. Tidak ada shot udara jauh saat tokoh beraksi, dan pose akhir tidak terlalu jauh.
- Kamera: **titik berdiri tetap + putar di tempat** untuk scene dekat (1, 3, 5, 6, 8); **keyframe ringan** untuk scene lebar yang butuh melihat tinggi menara (2, 4, 7).
- Ramah anak: tanpa adegan menakutkan. Penyihir tegas (alis berkerut, tangan bersilang, menunjuk), tetapi tidak menyeramkan: tidak tertawa jahat, tanpa petir atau asap hitam, wajahnya tidak jelek.
- Aturan tetap: teks cerita bahasa Inggris sederhana (1–3 kalimat), tanpa narasi suara, tanpa petunjuk tangan, benda yang bisa diketuk ≥ 1,4 unit, tokoh utama (Rapunzel) paling besar di antara tokoh, reaksi tenang 1,6–2,6 detik tanpa getar. Aset khusus di `stories/rapunzel/`, hanya `core/` yang dipakai bersama, jenis pohon berbeda dari cerita lain.

## 2. Tokoh

- **Rapunzel**: gadis ramah, kepang emas sangat panjang (cukup untuk menjulur dari jendela menara ke tanah, ±12 m). Gaun hijau daun dengan celemek krem, kaki telanjang di dalam menara. Suka bernyanyi dan memberi makan burung.
- **Dame Gothel, si penyihir**: tinggi, jubah ungu tua dengan tudung, rambut abu-abu disanggul, tongkat kayu dengan setangkai daun rapunzel. Gerak tegas dan lambat. Nama dari versi Grimm ("Frau Gothel").
- **Pangeran**: baju biru tua dan jubah pendek merah bata, topi berbulu, menunggang kuda putih belang cokelat.
- **Ayah dan Ibu Rapunzel**: hanya di scene 1, pasangan desa sederhana.
- Satwa pendukung: burung pipit (teman Rapunzel di jendela), tupai, kelinci, burung hantu, kuda pangeran, domba (scene 8).

## 3. Scene

scene1: The Witch's Garden (`garden`)
- Lokasi: pondok kecil Ayah dan Ibu yang bersebelahan dengan tembok batu kebun penyihir. Senja jingga. Dari jendela pondok terlihat kebun penuh sayur rapunzel berdaun hijau terang.
- Opening: Ibu di jendela menunjuk kebun sambil memegang perut lapar → Ayah memanjat tembok dan memetik seikat rapunzel → **Dame Gothel muncul dari balik semak tinggi membawa lentera, tangan bersilang** (±3 detik, wajah tegas terlihat) → Ayah membungkuk minta maaf.
- Kamera: titik tetap di sudut kebun, putar dari jendela pondok ke tembok, lalu ke penyihir.
- Klik: Ayah, Ibu, Dame Gothel, sayur rapunzel, tembok kebun, kucing di tembok, orang-orangan sawah, sumur.
- Teks: "A man climbed into a witch's garden to pick rapunzel leaves for his wife. The witch caught him! She let him go, but one day she took their baby girl to raise."

scene2: The Tall Tower (`tower`)
- Lokasi: lapangan kecil di tengah hutan pinus, pagi berkabut tipis. Menara batu tinggi tanpa pintu dan tanpa tangga, satu jendela di puncak.
- Opening: kamera mulai di pangkal menara dan mendongak pelan ke jendela → Dame Gothel memanggil ke atas → **kepang emas menjulur jatuh dari jendela sampai ke tanah** (±3 detik, momen utama) → Dame Gothel memegang kepang dan mulai memanjat.
- Kamera: keyframe ringan (dongak lalu turun ke penyihir); tidak terbang jauh.
- Klik: menara, kepang (bergoyang), Dame Gothel, Rapunzel di jendela, tupai, sarang burung, jamur.
- Teks: "Rapunzel grew up with long golden hair. The witch kept her in a tall tower with no door and no stairs. “Rapunzel, Rapunzel, let down your hair!”"

scene3: A Song in the Woods (`song`)
- Lokasi: jalan hutan di tepi sungai kecil dengan jembatan batu, siang cerah, cahaya menembus daun. Menara belum terlihat (hanya puncaknya samar di kejauhan).
- Opening: pangeran menunggang kuda menyeberangi jembatan → **ia menghentikan kuda, menoleh, dan menyimak** (±3 detik, wajah terlihat, not-not musik melayang) → tersenyum dan membelokkan kuda ke arah suara.
- Kamera: titik tetap di tepi sungai, putar mengikuti pangeran.
- Klik: pangeran, kuda (meringkik), jembatan, ikan sungai, kelinci, kupu-kupu.
- Teks: "One day a prince rode through the forest. He heard a beautiful song and followed it."

scene4: The Prince Climbs (`climb`)
- Lokasi: menara yang sama dari **sisi belakang**, senja ungu dengan bulan terbit. Pangeran bersembunyi di balik semak bunga; sungai dari scene 3 lewat di depan kamera.
- Opening: pangeran mengintip dari semak, Dame Gothel berjalan pergi di kejauhan → pangeran memanggil seperti penyihir → kepang jatuh → **pangeran memanjat kepang** (±3 detik), kamera naik sedikit mengikutinya.
- Kamera: keyframe ringan; pose akhir masih memperlihatkan pangeran dan jendela.
- Klik: pangeran, semak bunga, kepang, bulan, burung hantu, kunang-kunang, kuda tertambat.
- Teks: "When the witch had gone, the prince called, “Rapunzel, Rapunzel, let down your hair!” And up he climbed."

scene5: A Friend in the Tower (`friend`)
- Lokasi: **di dalam kamar menara**, malam, cahaya lilin hangat. Kamar bundar: tempat tidur kecil, kursi pintal, rak buku, tirai, jendela bulan.
- Opening: pangeran naik melewati jendela → **Rapunzel terkejut, mundur, lalu perlahan tersenyum** (±3 detik, wajah terlihat) → pangeran memberi gulungan benang sutra → Rapunzel mulai menganyam tangga kecil.
- Kamera: titik tetap di tengah kamar, putar di tempat dari jendela ke Rapunzel.
- Klik: Rapunzel, pangeran, gulungan sutra, lilin, kursi pintal, burung pipit, rak buku.
- Teks: "Rapunzel was surprised, but the prince was kind. Each evening he brought silk thread, and she wove a ladder to climb down."

scene6: The Witch Finds Out (`snip`)
- Lokasi: kamar menara yang sama, **siang terang** (sinar matahari masuk dari jendela), tangga sutra setengah jadi tersembunyi di bawah tempat tidur.
- Opening: Dame Gothel masuk dari jendela → Rapunzel tidak sengaja berkata pangeran lebih cepat naik → **Dame Gothel berkerut, melihat tangga sutra, lalu menggunting kepang: "snip!"** (±3 detik; kepang jatuh lembut seperti pita, tanpa rambut berantakan) → Rapunzel menunduk sedih.
- Kamera: titik tetap di sisi lain kamar (berlawanan dengan scene 5), putar dari penyihir ke Rapunzel.
- Klik: Dame Gothel, Rapunzel, gunting besar, kepang terpotong, tangga sutra, burung pipit.
- Teks: "“The prince climbs faster than you,” Rapunzel said by mistake. The witch frowned and cut off her long hair. Then she sent Rapunzel far away."

scene7: The Prince Falls (`fall`)
- Lokasi: pangkal menara, malam berangin (daun beterbangan, tanpa petir). Semak berduri berbunga di bawah jendela.
- Opening: pangeran memanggil, kepang yang diikat penyihir jatuh → pangeran memanjat → **Dame Gothel muncul di jendela, menunjuk: "She is gone!"** (±2,5 detik, wajah tegas, bukan menakutkan) → pangeran terkejut, melepas pegangan, jatuh pelan ke semak; topinya terbang. Kamera tidak menyorot luka.
- Kamera: keyframe ringan dari pangkal ke jendela lalu kembali ke semak.
- Klik: pangeran, Dame Gothel, semak berduri, topi pangeran, kuda, burung hantu.
- Teks: "The prince climbed up, but the witch was waiting. “Rapunzel is gone!” He fell into the thorny bushes and could not see. Sadly, he wandered away."

scene8: Found by a Song (`found`)
- Lokasi: lembah padang rumput jauh dengan pondok kecil Rapunzel, danau, dan domba, matahari terbit keemasan. Tanpa menara.
- Opening: pangeran berjalan pelan dengan tongkat, mata terpejam → mendengar lagu dan berhenti → Rapunzel (rambut sebahu) berlari dan memeluknya → **air mata bahagia jatuh ke mata pangeran, berkilau, dan ia membuka mata** (±3,5 detik, wajah keduanya terlihat) → keduanya tersenyum, kuda datang.
- Kamera: titik tetap di padang, putar mengikuti pangeran lalu berhenti pada keduanya.
- Klik: Rapunzel, pangeran, domba, pondok, danau (bebek), bunga liar, kuda.
- Teks: "At last he heard the song again. Rapunzel's happy tears fell on his eyes, and he could see! Together they rode home and lived happily."

scene9: The Complete Story (halaman bacaan, pola sama dengan cerita lain).

## 4. Set dan pemakaian ulang (di dalam cerita ini)

- Pondok dan kebun bertembok (scene 1): baru.
- Menara (scene 2, 4, 7): satu set, tiga waktu dan arah berbeda (pagi kabut dari depan, senja dari belakang dengan sungai, malam berangin dari bawah jendela).
- Hutan sungai dan jembatan batu (scene 3), dipakai lagi tipis di scene 4.
- Kamar menara (scene 5 dan 6): satu set, malam lilin dan siang terang, kamera di sisi berlawanan.
- Lembah dan pondok Rapunzel (scene 8): baru.
- Teknis yang perlu dibuat: kepang panjang yang bisa menjulur dan bergoyang (rantai segmen), tangga sutra, efek not musik, kilau air mata.

## 5. Cara kerja (setelah disetujui)

- Satu scene per PR, urut 1 → 8, merge otomatis setelah `node --test` lulus. Tanpa tes browser. Tidak deploy.
- `stories/rapunzel/` mengikuti `docs/NEW-STORY.md` (metadata, index, audio, characters, set, `*-scene.js`, PLAN.md, SCENES.md, thumbnail) dan didaftarkan di `stories/catalog.js`.

## 6. Keputusan (dijawab pengguna 2026-12-19: semua usulan dipakai)

1. Scene 1 kebun penyihir tetap ada, ditampilkan lembut.
2. Pangeran tidak bisa melihat lalu sembuh oleh air mata, ditampilkan lembut (mata terpejam, tanpa luka).
3. Nama penyihir: Dame Gothel.
4. Menara dipakai di tiga scene (2, 4, 7) dengan waktu dan arah berbeda.
