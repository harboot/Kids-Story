# Exploring Indonesian Cultures: catatan kode

Kategori Learning. Satu provinsi Indonesia per scene; sepuluh scene direncanakan, yang sudah dibuat ada di `metadata.js`.

## Aturan

- Nara dan Bimo berpindah tempat lewat Pintu Ajaib (pengguna, 2026-12-26), berangkat dari rumah mereka di Jawa Barat. Scene berikutnya
  dibuka dengan pintu muncul dan mereka melangkah keluar.
- Desain pintu milik sendiri: gerbang pink berukir tanpa daun pintu, tengahnya portal putih yang hanya sedikit tembus pandang (gambar dari pengguna,
  2026-12-26). Jangan dikembalikan menjadi pintu yang membuka dan menutup.
- Kebiasaan baik adalah cerita lain, jangan dicampur ke sini.
- Budaya daerah (alat musik, rumah, pakaian, motif) harus sesuai sumber; warga juga memakai pakaian sehari-hari.
- Dekor kaya dan banyak orang di sekitar (kebiasaan yang disukai pengguna).

## Kamera

- `journeyPose` di `camera.js`. Pintu tidak boleh menutup panggung atau pertunjukan (pengguna, 2026-12-26): taruh di samping atau di
  belakang sisi panggung, dan mundurkan kamera (`back`). Saat berpindah lewat pintu, kamera menjauh. Di Aceh kamera berpusat pada penari.
- Benda tinggi berada di dalam radius 6 atau di luar radius 12, karena kamera berputar di antaranya; sisanya diangkat oleh `orbitGround`.

## Tokoh

- `people.js` — `createPerson`, saluran pose di `POSES`. Jenis pakaian: `child`, `pangsi` (dengan iket), `kebaya`, `farmer`, `saman`.
  `angklung: warna` memberi angklung di depan dada, digoyang oleh pose `shake`.
- `cat.js` — `createCat`: Mochi. `long` memendekkannya saat satu ujungnya sudah ada di dalam pintu.
- Bimo dan teman-teman lebih kecil daripada orang dewasa; tokoh utama bukan yang terbesar.

## Modul bersama

- `peek.js` — `createPeeks`: yang keluar dari portal saat gerbang diketuk, bergiliran (dinosaurus, orang bingung, pinguin, jerapah).
  Jangan menampilkan lagi gambar tempat (pengguna, 2026-12-26). Gambar rumah di akhir cinematic scene 10 bukan reaksi ketuk.
- `door.js` — `createDoor`: gerbang terbuka. Siapa pun yang melewati bidangnya disembunyikan (`inGate`; `arrival.js`, perjalanan
  di `west-java-scene.js`, bola, dan kucing yang dipotong sebagian). `lit` adalah jumlah medali yang menyala:
  satu per provinsi yang sudah dikunjungi.
- `trip.js` — `createTrip`: jalur masuk dari satu pintu dan keluar dari pintu lain, serta kapan tiap pintu terbuka (`opens`).
  Tokoh harus tak terlihat saat berpindah, supaya arah hadapnya boleh melompat.
- `arrival.js` — cara setiap scene setelah yang pertama dimulai: `planArrival`, `arrive`, `spring`.
- `angklung.js` — model angklung dari ukuran tangan sampai raksasa.
- `props.js` — `createKit`: pakai ini, bukan `createSceneKit`. `mesh` dari CORE tanpa skala menghasilkan NaN (benda tak terlihat).
- `music.js` — nada pintu (`DOOR`) ikut di setiap scene, dengan alat musik daerahnya.

## Scene

### Scene 1: West Java: The Magic Door (`west-java`)

- Cinematic hanya memperkenalkan pintu (pengguna, 2026-12-26); angklung ada di bagian bermain.
- Ketukan pada Nara bergantian: masuk di pintu matahari, masuk di pintu bulan, lalu konser angklung. Bimo: berlari berputar tiga kali,
  lalu reaksi biasa.
- Kucing yang berhenti di tengah adalah dua kucing (`twin`), masing-masing setengah tersembunyi di dalam pintunya.
- Atap rumah meniru julang ngapak, dan ukiran awan pada pintu meniru mega mendung dari Cirebon.

### Scene 2: Aceh: The Saman Dance (`aceh`)

- Sumber: UNESCO (ich.unesco.org, saman-dance-00509). Penari semuanya laki-laki, duduk di atas tumit dalam satu barisan rapat,
  pemimpin di tengah, baju hitam bersulam motif Gayo. Tidak ada alat musik, hanya suara dan tepukan; canang di tepi tidak ikut dimainkan.
- `saman.js` — langkah tari sebagai daftar `[dari, sampai, langkah]`. `createFollower` membatasi kecepatan tiap saluran, jadi pergantian
  langkah tidak pernah melompat. Bimo memakai langkah yang sama dengan jeda `LATE`.
- Pose `kneel` memutar lutut dan pergelangan kaki langsung pada sendinya, karena batas rig terlalu kecil untuk duduk di atas tumit.
- `highland.js` — dataran tinggi Gayo. Rumah besar meniru Umah Pitu Ruang: 36 tiang, tangga luar, ukiran di dinding dan ujung atap.
- Medali kedua pada pintu muncul di akhir cinematic (`door.fresh`).

### Scene 3: Bengkulu: The Giant Flower (`bengkulu`)

- `rafflesia.js` — `bloom`, `smell`, `swarm`. Lima helai tebal, tanpa batang dan daun, tumbuh dari tanaman rambat (sumber: Kew, POWO).
  Dibuat sedikit lebih besar daripada aslinya (sampai 1 m).
- Matahari dan bulan kecil yang berputar berarti hari-hari berlalu; kuncup aslinya mekar jauh lebih lama.
- `rainforest.js` — hutan Bukit Barisan. Dol dari kayu kelapa dan kulit sapi (indonesia.travel); rumah Bubungan Lima beratap limas dengan
  jumlah anak tangga ganjil (detik.com).
- Mengetuk dol juga menggerakkan penabuhnya.

### Scene 4: East Java: Sunrise at Mount Bromo (`bromo`)

- Mulai gelap; `bromo.light` 0..1 membuat matahari terbit (langit, lampu, kabut, bintang). Setelah cinematic selalu terang.
- Nara dan Bimo memakai sarung melawan dingin (`person.sarong`), seperti warga Tengger.
- `horse.js` — kuda dengan pelana setinggi `SEAT`. Kedua kuda berkeliling di satu lingkaran (`LOOP`) dengan jarak tetap, jadi tidak bertabrakan.
- `smoke.js` — asap kawah berubah menjadi hati, cincin, atau bintang.
- `volcano.js` — geometri gunung beralur dengan kawah, dan potongan daratan untuk AR (melayang).
- `dragons.js` — komodo lain di scene 8 (berjemur, di batu, berjalan, bergulat, minum). `savanna.js` BAYS/HILLS: teluk dan punggung bukit ala Padar. Kapal scene 7 berukuran `SHIP_SIZE`.
- `bromo.js` — lautan pasir, Bromo, Batok, Semeru jauh, dinding kaldera, Pura Poten, jip, edelweiss.

### Scene 5: Central Kalimantan: Orangutans (`kalimantan`)

- Orang utan berteduh dari hujan di bawah daun (orangutans.com.au). Rumah di seberang meniru huma betang: panjang, di atas tiang tinggi.
- `klotok.js` — perahu; `boat.sail` memberi asap dan buih. Selama berlayar, awak perahu digerakkan lewat `travel`, setinggi dek (`RIVER.deck`).
- `orangutan.js` — `lift` (payung daun), `reach` (bergelantung), `wave`, `peek` (bayi muncul).
- `river.js` — air gambut cokelat, dermaga, pohon besar, bekantan, rumah, `rain`, dan `flight` (burung enggang lewat).

### Scene 6: Bali: The Kecak Dance (`bali`)

- Kecak: paduan suara laki-laki duduk melingkar, kain poleng, tanpa alat musik; Hanoman dari Ramayana.
- `kecak.js` — penari lingkaran dibuat instanced (`sing`, `up`, `wave`), jadi tidak punya sendi; lingkaran terbuka ke arah pembaca.
- `hanuman.js` — `leap`, `spin` (salto). `temple.js` — teras pura, candi bentar, penjor, `sink` (matahari turun) dan `night`.
- `lake.js` — danau dengan meru di pulau kecil, gunung, awan, dan pantulan, mengikuti gambar Pura Ulun Danu Beratan dari
  pengguna (2026-12-26).

### Scene 7: South Sulawesi: The Pinisi Ship (`sulawesi`)

- Pinisi: dua tiang, tujuh layar; layar besar ditarik keluar sepanjang gaff dari tiang; diluncurkan warga dengan tali di atas gelondongan.
- `pinisi.js` — `open(i)`, `lay` (papan terakhir), `float`. `shore.js` — pantai, rangka kapal, `leap` (lumba-lumba). Tali dan gelondongan ada di `sulawesi-scene.js`.
- Pengguna 2026-12-27: kamera scene 7 setinggi mata orang di `SULAWESI_EYE` (memutar di tempat, tidak mundur di HP tegak); semua orang menghadap kamera; `createGrove` di belakang kamera; rumah jauh dari kapal.

### Scene 8: East Nusa Tenggara: The Komodo Dragon (`komodo`)

- Komodo: kadal terbesar, lidah bercabang untuk mencium; anaknya memanjat pohon. Anak-anak selalu di dekat penjaga (tongkat bercabang), tidak menyentuh atau memberi makan.
- `komodo.js` — `walk`, `look`; dipakai juga untuk dua anak komodo. `savanna.js` — bukit, pohon, rusa (`trot`), teluk dan pantai merah muda. Jejak kaki dan teropong ada di `komodo-scene.js`.

### Scene 9: Riau: The Pacu Jalur Race (`riau`)

- Pengguna, 2026-12-26: ganti Maluku dengan Pacu Jalur; sungai panjang, banyak pendayung, kamera mengikuti satu jalur dengan anak menari di depan, hutan dan penonton di kiri kanan.
- Fakta (indonesia.travel): Kuantan Singingi, Sungai Kuantan; 50 sampai 60 anak pacu; anak coki (penari, biasanya anak karena ringan) di haluan, tukang concang (aba-aba), tukang onjai (irama); penari sujud syukur setelah finis.
- `jalur.js` — perahu (`row`) dan penari (`MOVES`, `bow`); 40 pendayung instanced. `kuantan.js` — sungai dan tepian bergeser (`speed`) sehingga kamera serasa mengikuti, plus rakit Nara dan Bimo. AR: `ar-jalur.js`.

### Scene 10: Southwest Papua: The Magic Sea (`papua`)

- Raja Ampat: pulau karst, terumbu karang, pari manta (memakan plankton, tidak menyengat), cenderawasih, tas noken. Penutup: sepuluh ukiran pintu menyala, pintu terbuka ke rumah di Jawa Barat.
- Pengguna 2026-12-27: kamera scene 3 berpusat ke Rafflesia, scene 5 ke induk dan anak orang utan; tidak ada pohon di panggung Saman; AR induk duduk di lantai (`grounded`).
- Pengguna 2026-12-27: scene 6 senja berkabut (matahari di balik kabut, kejauhan tertutup kabut); Hanoman tetap di tempat (tidak loncat ke samping, salto di tempat boleh), cerita dan AR.
- `manta.js` — pari manta. `lagoon.js` — dunia bawah laut (`bedHeight`: dasar laut naik landai ke pantai berbatu, `LAGOON.surface` 10, `night`). Pengguna 2026-12-26: seluruh scene di bawah laut, Nara dan Bimo snorkeling jadi pusat kamera; pantai landai, bukan patahan.

## Belum dikerjakan

- AR per scene, saat pengguna meminta (scene 1: `ar-angklung.js`; scene 2: `ar-saman.js`, tarian berulang dengan bunyi tepukan; scene 3: `ar-rafflesia.js`, mekar berulang, bisa diketuk; scene 4: `ar-bromo.js`, ketukan mengganti bentuk asap; scene 5: `ar-orangutan.js`, induk saja, tingkah lucu bergiliran; scene 6: `ar-hanuman.js`, Hanoman saja; scene 7 sampai 10: `ar-pinisi.js`, `ar-komodo.js`, `ar-jalur.js`, `ar-manta.js`, hal bersama di `ar-tap.js`). Tidak ada Cerita Lengkap.


Scene 8 `komodo` is seen as a person standing at (-2.85, -1.29) (`KOMODO_EYE`, turns in place); everybody faces that spot. A forest is instanced round the clearing (`open` in savanna.js keeps the view and the dragon rounds free). All dragons walk; only the near ones carry full detail (`far` in komodo.js) to stay under 500k triangles.

Scene 9 `riau`: four jalur; the camera circles the child in red at the red bow (`RIAU_DANCER`), everybody on the raft faces that child. In AR the jalur sits in the floor: an invisible depth sheet hides the hull below it.

Scene 10 `papua`: the play camera is 5.4 from the children. `reef.js` adds coral mounds, an arch, a wreck, kelp, sharks, seahorses, an octopus and caustics; tall things stay 12 or more from the middle. `manta.js` is a lofted wing in three hinged parts (story and AR).
