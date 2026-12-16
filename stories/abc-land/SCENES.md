# ABC Land: scene

Permainan mencari huruf kapital. Kamera diam di satu titik setinggi mata anak dan
berputar 360° di tempat (`rotateInPlace`); geser atas-bawah untuk menengadah (sampai
60°) atau menunduk (sampai 25°, `lookDownLimit`). Bukan game serius: setiap benda
bisa diklik dan bereaksi, benda berbentuk huruf memunculkan indikator "A found!", dan
tidak ada syarat menemukan semua huruf, tidak ada skor, progres, petunjuk, atau
penyimpanan (keputusan pengguna, 16 Des 2026). Rencana lengkap: file proyek
`kids-story/stories/abc-land.md`. Direncanakan 6 scene dengan tema berbeda; baru scene 1.

## Scene 1: Letters in Space (`space-scene.js`)

- Lokasi: pangkalan kecil di bulan. Dek pendaratan berbaut di titik kamera (0, 1.6, 0); tanah
  bergelombang faceted dengan kawah cekung dan warna debu (`terrainHeight`, `CRATERS`),
  ratusan kerikil (instanced), batu, jejak kaki astronot dari roket, jejak roda jip, bukit di cakrawala, langit berbintang dengan pita nebula tipis, Bumi di
  cakrawala depan-kiri (345°), planet bercincin di belakang (170°).
- Sudut diukur searah jarum jam dari arah awal (0°), `layout.js`: `around(sudut, jarak, y)`.
- Huruf (`letter-objects.js`, semua menghadap kamera):
  - A (25°, 13 m): rumah bulan beratap A, di antara dua rumah kubah.
  - B (95°, 10 m): menara tangki oksigen, di antara tabung gas dan pagar.
  - C (145°, elevasi ~31°): bulan sabit kecil milik planet bercincin, perlu menengadah.
  - D (215°, 17 m): piringan teleskop radio dilihat dari samping di atas bukit.
  - E (285°, 11 m): menara panel surya, dekat kebun kaca dan panel surya biasa.
- Klik huruf (`letter-reveal.js`): garis huruf menyala mengikuti bentuk benda, percikan
  bintang, indikator "A found!" (`core/scene-badge.js`), denting, nama huruf diucapkan
  dalam bahasa Inggris lewat `audio.speak` (`speechSynthesis`; tanpa suara Inggris cukup
  denting), reaksi benda (jendela A menyala, uap B, C berkelip, piringan D bergoyang dan
  berbunyi bip, panel E berputar), astronot bersorak, lampu antena robot berwarna huruf.
  Warna: A merah, B oranye, C kuning, D hijau, E biru. Bisa diulang tanpa batas.
- Tokoh tetap ABC Land (`characters.js`, tanpa nama), ada di semua scene dengan kostum
  sesuai tema (`costumes.js`, keputusan pengguna 16 Des 2026; tubuh sama, kostum terpisah):
  scene 1 kostum `space`: anak sebagai astronot cilik (tokoh utama, lompat pelan gravitasi
  bulan dan melambai), robot bulat beroda satu (berputar, bip), alien hijau bermata tiga
  di kawah 120° (muncul dan melambai).
- Benda lain (`base-gags.js`): rumah kubah (pintu terbuka, jendela menyala), jip bulan
  (maju-mundur), kebun kaca (tanaman tumbuh), Bumi (berputar), planet (cincin berkilau),
  bendera (berkibar), antena (berkedip), peti (melompat), roket (asap kecil).
- Teks: "A little astronaut landed on the Moon! Five letters are hiding here: A, B, C, D
  and E. Look all around and tap each one."
- Cinematic (12 dtk): roket turun dari langit berbintang dengan api pendorong, mendarat
  dengan kepulan debu, pintu roket terbuka, astronot berjalan ke sebelah kamera dan
  melambai; kamera mengikuti lalu berhenti di titik putar menghadap 0°.
- Tes: `tests/abc-land.test.mjs` (ukuran dan tempo, merge, kamera pembuka bersih dari dek
  dan roket, arah hadap, indikator dan suara huruf, sebaran huruf, pembuka dan putar ulang).
