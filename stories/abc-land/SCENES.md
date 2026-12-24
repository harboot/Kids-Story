# ABC Land: catatan kode

Delapan scene mencari huruf kapital (scene 1 sampai 6, A–Z) dan angka (scene 7: 1–5, scene 8: 6–10). Judul dan teks kartu ada di `metadata.js`.

## Aturan

- Kamera diam di satu titik setinggi mata anak (0, 1.6, 0) dan berputar 360° di tempat (`rotateInPlace`). Menengadah sampai 45° (`LOOK_UP_LIMIT` di `layout.js`, supaya langit tidak berputar ke atas kepala), menunduk sampai 25° (`lookDownLimit`).
- Semua benda bisa diklik. Tidak ada syarat menemukan semua huruf, skor, progres, petunjuk, atau penyimpanan (keputusan pengguna, 2026-12-16).
- Sudut diukur searah jarum jam dari arah awal (0°): `around(sudut, jarak, y)` di `layout.js`. Huruf menghadap kamera; angka berada di bawah elevasi 30°.
- Tokoh yang sama di semua scene (`characters.js`, tanpa nama): anak, robot beroda satu, dan alien bermata tiga. Tubuhnya sama; kostum per tema terpisah di `costumes.js` (keputusan pengguna).

## Klik huruf (`letter-reveal.js`)

Garis huruf menyala mengikuti bentuk benda, lalu percikan, indikator "A found!" (`core/scene-badge.js`), denting, nama huruf lewat `audio.speak` (tanpa suara Inggris cukup denting), reaksi benda, dan astronot atau anak bersorak. Angka memakai cara yang sama (`LETTER_NAMES`, id ketuk `number-3` dari `markId`). Bisa diulang tanpa batas.

## File per scene

Setiap scene: `<tema>-scene.js` (layout, pembuka, urutan), `*-set.js` (tempat dan fungsi ground untuk kamera), `*-letters.js` atau `*-numbers.js` (benda berbentuk huruf atau angka, warna, reaksi), `*-life.js` (hewan dan benda lain).

| Scene | Tema | Huruf dan bendanya |
| --- | --- | --- |
| 1 | Bulan (`space`; `moon-base.js`, `base-buildings.js`, `base-gags.js`, `letter-objects.js`) | A rumah beratap A, B tangki oksigen, C bulan sabit, D teleskop radio, E menara panel surya |
| 2 | Hutan ajaib (`forest`) | F papan jalan, G gerbang akar, H pohon kembar, I jamur, J kail emas |
| 3 | Peternakan (`farm`) | K orang-orangan sawah, L sepatu bot, M bukit kembar, N gerbang pagar |
| 4 | Salju (`snow`) | O ayunan ban, P rumah burung, Q balok es (keputusan pengguna), R perosotan |
| 5 | Planet alien (`planet`) | S cacing manik, T landasan, U magnet, V kristal |
| 6 | Negeri permen (`candy`) | W pagar licorice, X peppermint, Y pohon cokelat, Z perosotan jelly |
| 7 | Laut bajak laut (`pirate`) | 1 pel, 2 tenggeran beo, 3 tali tambang, 4 tiang bendera, 5 tempat tidur gantung |
| 8 | Meja kue raksasa (`bakery`) | 6 roti gulung, 7 stik wafer, 8 pretzel, 9 sendok teh, 10 lilin dan donat |

## Aturan khusus scene

- Scene 4: banyak penguin (keputusan pengguna).
- Scene 7: perang ramah anak. Kapal menembak bola busa atau cat yang selalu jatuh ke laut, tidak pernah mengenai kapal atau orang; bendera gurita, bukan tengkorak. Dek kapal kita diam supaya anak tidak pusing; kapal lain dan laut (`waveHeight`) bergoyang.
- Scene 8: tokoh setinggi gelas (keputusan pengguna), tetapi ukuran tokohnya tetap biasa; dunianya yang dibesarkan sekitar 12 kali (`SCALE` di `bakery-set.js`), jadi aturan ukuran tetap berlaku.

Musik per scene di `music.js`; tes di `tests/abc-land.test.mjs`.
