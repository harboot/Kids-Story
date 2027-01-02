# Learning Letters and Numbers: catatan kode

Delapan scene mencari huruf kapital (scene 1 sampai 6, A–Z) dan angka (scene 7: 1–5, scene 8: 6–10). Judul dan teks kartu ada di `metadata.js`.

## Aturan

- Halaman penutup (`full-story`) berisi fakta saja: asal huruf dan angka, tanpa ringkasan cerita. AR-nya parade huruf A–Z tanpa angka dan tanpa tokoh, `ar-adapter.js` (pengguna, 2027-01-01).
- Semua benda bisa diklik. Tidak ada syarat menemukan semua huruf, skor, progres, petunjuk, atau penyimpanan (keputusan pengguna, 2026-12-16).

## Kamera

- Kamera diam di satu titik setinggi mata anak (0, 1.6, 0) dan berputar 360° di tempat (`rotateInPlace`). Menengadah sampai 45° (`LOOK_UP_LIMIT` di `layout.js`, supaya langit tidak berputar ke atas kepala), menunduk sampai 25° (`lookDownLimit`).
- Sudut diukur searah jarum jam dari arah awal (0°): `around(sudut, jarak, y)` di `layout.js`. Huruf menghadap kamera; angka berada di bawah elevasi 30°.

## Tokoh

- Tokoh yang sama di semua scene (`characters.js`, tanpa nama): anak, robot beroda satu, dan alien bermata tiga. Tubuhnya sama; kostum per tema terpisah di `costumes.js` (keputusan pengguna).

## Modul bersama

- Setiap scene: `<tema>-scene.js` (layout, pembuka, urutan), `*-set.js` (tempat dan fungsi ground untuk kamera), `*-letters.js` atau `*-numbers.js` (benda berbentuk huruf atau angka, warna, reaksi), `*-life.js` (hewan dan benda lain).
- Musik per scene di `music.js`; tes di `tests/abc-land.test.mjs`.

### Klik huruf (`letter-reveal.js`)

- Garis huruf menyala mengikuti bentuk benda, lalu percikan, indikator "A found!" (`core/scene-badge.js`), denting, nama huruf lewat `audio.speak` (tanpa suara Inggris cukup denting), reaksi benda, dan astronot atau anak bersorak. Angka memakai cara yang sama (`LETTER_NAMES`, id ketuk `number-3` dari `markId`). Bisa diulang tanpa batas.

## Scene

### Scene 1: Letters in Space (`space`)

- Bulan: A rumah beratap A, B tangki oksigen, C bulan sabit, D teleskop radio, E menara panel surya.
- File tambahan: `moon-base.js`, `base-buildings.js`, `base-gags.js`, `letter-objects.js`.
- Film Tonton: `space-watch.js`, gaya tebak-tebakan (pengguna, 2027-01-02): benda dan pertanyaan, jeda berpikir, baru hurufnya menyala. Jangan menutup dengan pertanyaan "bisa temukan lagi?" (pengguna, 2027-01-02). Scene lain masih memakai pembuka dan menunggu film ini dilihat pengguna; cerita ini masuk `activities.js` `watch` setelah semua scene punya film.
- Di film, huruf ditampilkan lewat `reveal.show` dan `reveal.trace`, tanpa nama huruf dari suara perangkat.

### Scene 2: Letters in the Magic Forest (`forest`)

- Hutan ajaib: F papan jalan, G gerbang akar, H pohon kembar, I jamur, J kail emas.

### Scene 3: Letters on the Farm (`farm`)

- Peternakan: K orang-orangan sawah, L sepatu bot, M bukit kembar, N gerbang pagar.

### Scene 4: Letters in the Snow (`snow`)

- Salju: O ayunan ban, P rumah burung, Q balok es (keputusan pengguna), R perosotan.
- Banyak penguin (keputusan pengguna).

### Scene 5: Letters on the Alien Planet (`planet`)

- Planet alien: S cacing manik, T landasan, U magnet, V kristal.

### Scene 6: Letters in Candy Land (`candy`)

- Negeri permen: W pagar licorice, X peppermint, Y pohon cokelat, Z perosotan jelly.

### Scene 7: Numbers on the Pirate Sea (`pirate`)

- Laut bajak laut: 1 pel, 2 tenggeran beo, 3 tali tambang, 4 tiang bendera, 5 tempat tidur gantung.
- Perang ramah anak. Kapal menembak bola busa atau cat yang selalu jatuh ke laut, tidak pernah mengenai kapal atau orang; bendera gurita, bukan tengkorak. Dek kapal kita diam supaya anak tidak pusing; kapal lain dan laut (`waveHeight`) bergoyang.

### Scene 8: Numbers on the Giant Cake Table (`bakery`)

- Meja kue raksasa: 6 roti gulung, 7 stik wafer, 8 pretzel, 9 sendok teh, 10 lilin dan donat.
- Tokoh setinggi gelas (keputusan pengguna), tetapi ukuran tokohnya tetap biasa; dunianya yang dibesarkan sekitar 12 kali (`SCALE` di `bakery-set.js`), jadi aturan ukuran tetap berlaku.
