# Review CORE sebelum cerita ke-4

Tanggal: 2026-12-14. Dasar: `main` di commit 4a83889 (Pinocchio scene 9), tiga cerita
selesai (Little Mermaid 10 scene, Three Little Pigs 9, Pinocchio 9), 330 tes lulus.
Dokumen ini hanya review dan rencana; belum ada kode yang diubah.

Ukuran pekerjaan: **S** = satu PR kecil (kurang dari setengah hari), **M** = satu PR
sedang, **L** = beberapa PR.

## Ringkasan

CORE yang ada (shell, orbit, intro/cinematic, tap focus, loader, audio, PWA) stabil dan
tidak perlu dibongkar. Masalahnya ada di **lapisan di atas CORE**: setiap scene v2 menulis
ulang alat yang sama untuk pembukaan bercerita (jam cerita, `smooth`/`hold`/`span`,
`passed`, `turnToward`, "settle", klik cerita setiap dua kali tap) dan setiap tokoh menulis
ulang `travel` (geser dari tempatnya, jalan, bawa, lambai). Tes juga bertumpu pada satu
file pusat yang harus diedit tiap scene. Kalau ini tidak dibenahi, cerita ke-4 sampai
ke-10 akan menyalin pola itu lagi, dengan perbedaan kecil yang menjadi sumber bug.

Prinsip rencana: **tambah helper baru ke `core/` dan pakai di cerita baru; scene lama
tidak wajib dipindah**, jadi risiko untuk tiga cerita yang sudah jadi hampir nol.

## Temuan

### 1. Duplikasi pembukaan bercerita (jam cerita) — WAJIB, M

- `const smooth = …` disalin di 44 file, `hold` di 39, `span` di 16, `passed` di 26,
  `turnToward` di 7 (dengan kecepatan 3.2, 3.4 atau 2.4 yang berbeda-beda).
- Setiap scene v2 membuat objek `opening` sendiri: jam `story`, lompat ke `settle` saat
  reduced motion, kondisi `settled` (heading sama persis, tidak `busy`), lalu `reset()`
  tokoh. Kondisi `settled` yang memakai kesamaan heading bisa tidak pernah terpenuhi dan
  tidak ada tes umum yang menangkapnya.
- Pola "klik cerita setiap dua kali tap" (`skipNext`, `ready()`, `cinematic()` yang
  mengembalikan plan atau null) ditulis ulang di 12 scene.

Usulan: `core/story-timeline.js` berisi
- fungsi easing bersama (`smooth`, `hold`, `span`, `turnToward(from, to, dt, speed)`);
- `createStoryClock(steps, { reducedMotion, settle })` dengan `t`, `passed(step)`,
  `settled`, `onSettle`, `reset()`, dan batas aman (settle paling lambat beberapa detik
  setelah `steps.settle`);
- `createStoryTap({ ready, play, cinematic, fallback })` untuk pola tap bergantian.

Tes: unit test helper, plus tes umum "setiap scene settle sebelum durasi pembukaan + 3 s"
(mungkin karena clock memberi status `settled` yang bisa dibaca tes).

### 2. Duplikasi `travel` tokoh — WAJIB, M

- Babi, Wolfie, Pinocchio, Geppetto, Bruno, Wick masing-masing menulis blok yang sama:
  campur posisi rumah ke `travel.x/z/yaw` dengan `weight`, ingat `travelled`, kembalikan
  saat reset, lalu pose jalan, `carry` (dua tangan ke depan) dan `wave`.
- Kontraknya tidak seragam: Little Mermaid memakai `{ weight, swim, position, yaw }`,
  TLP/Pinocchio memakai `{ weight, x, z, yaw, walk, … }`.

Usulan: `core/story-travel.js`
- `createTravel(home, extras)` dengan kontrak tetap `{ weight, x, z, yaw, y? }` plus kanal
  pose bebas;
- `applyTravel(root, travel, home)` (campuran posisi dan yaw jalan terpendek, kembali ke
  rumah saat `weight` 0) dan `resetTravel`;
- pose cerita untuk rig Universal Humanoid: `walkSwing`, `carry`, `wave` (dengan tepi
  ≥ 0,7 s yang sudah jadi aturan), memakai `createRigRotator` yang sudah ada.

Kontrak Little Mermaid (`position`) dibiarkan; dokumentasikan sebagai pengecualian.

### 3. Tes bersama untuk cerita — WAJIB, M

- `tests/story-intro.test.mjs` memuat 49 entri kamera dari tiga cerita, masing-masing
  dengan fungsi "tanah/penghalang" tulisan tangan yang menyalin layout scene. Setiap scene
  baru mengedit file ini (titik konflik, mudah tidak sinkron dengan layout aslinya).
- Tiga file `*-scale-tempo.test.mjs` hampir identik (ukuran minimal 1,4, tokoh utama
  terbesar, sendi tidak melompat).

Usulan:
- `tests/helpers/story-checks.mjs`: `checkStory(id, { main, scenery })` menjalankan
  ukuran, tempo, replay, settle dan kamera untuk semua scene satu cerita.
- Setiap scene mengekspor `CAMERA_CLEARANCE` (fungsi `ground(x, z)` dan `reach`) di
  samping `*_INTRO`/`*_CINEMATIC`; tes kamera membaca dari sana, tidak lagi menyalin layout.
- Cerita baru cukup menambah satu file tes kecil. Tes lama boleh dipindah bertahap.

### 4. Anggaran performa (HP) — WAJIB (tes), SEBAIKNYA (perbaikan)

Hitungan headless semua scene (mesh terlihat ≈ draw call sebelum frustum culling,
segitiga, lampu):

| Scene | Mesh | Segitiga | Lampu |
| --- | --- | --- | --- |
| Pinocchio playtime | 1265 | 136k | 4 |
| LM garden | 1138 | 113k | 2 |
| LM party | 1082 | 111k | 2 |
| Pinocchio home | 1062 | 105k | 4 |
| Pinocchio show | 883 | 108k | 2 |
| TLP strong / chimney / dinner | 577–611 | 139k–158k | 2–6 |
| TLP bricks | 458 | 133k | 8 |
| Scene lain | 200–665 | 29k–108k | 2–5 |

- `stories/pinocchio/merge-parts.js` sudah generik (gabung bagian diam per parent dan
  material) tetapi hanya dipakai Pinocchio. Little Mermaid dan TLP tidak memakainya.
- Lampu titik menambah biaya setiap shader Lambert; TLP bricks punya 8 lampu.
- Belum ada angka anggaran, jadi scene bisa tumbuh tanpa ketahuan.

Usulan:
- (WAJIB, S) Pindahkan `merge-parts.js` ke `core/` (Pinocchio tinggal re-export), jadikan
  langkah standar scene baru.
- (WAJIB, S) Tes anggaran: per scene paling banyak ±700 mesh terlihat, 500k segitiga (semula 160k, lalu 400k; dinaikkan user 2026-12-23).
  Lampu tidak dibatasi (batas awal 5 dihapus user 2026-12-23). Scene lama yang melewati batas dicatat sebagai
  pengecualian sampai diperbaiki.
- (NANTI, M) Terapkan merge ke LM garden/party dan TLP, rapikan Pinocchio
  playtime/home/show, hanya bila scene itu terasa tersendat di HP (cek `?fps`).
  Keputusan pengguna (2026-12-14): kualitas diutamakan, batas segitiga tidak perlu
  ketat. Batas segitiga di tes kini 500k (hanya penjaga lonjakan ekstrem); scene tidak
  dirampingkan hanya demi angka.
- (SEBAIKNYA, S) Pemanasan shader saat ganti scene (`renderer.compile`) supaya frame
  pertama tidak tersendat, terutama scene dengan banyak lampu.

### 5. Template dan daftar periksa cerita baru — WAJIB, S

Sekarang pengetahuan "cara membuat scene v2" tersebar di AGENTS.md, memori, dan tiga
cerita. Usulan `docs/NEW-STORY.md`:
- struktur `stories/<id>/` (metadata, index, audio, characters, `<scene>-scene.js`,
  SCENES.md, PLAN.md, thumbnail) dan pendaftaran di `stories/catalog.js`;
- kerangka satu scene memakai helper baru (clock, story tap, travel, merge, hit box);
- daftar periksa: ukuran ≥ 1,4 dan tokoh utama terbesar, kamera bersih di portrait 1,45×,
  kecepatan kamera < 0,45/frame (≥ 2,4 s untuk lompatan jauh), tepi lambai ≥ 0,7 s,
  `busy` dijaga, `reset()` lengkap, pembukaan ≤ 14 s, anggaran performa,
  `node scripts/generate-sw.mjs`.
- Opsional: `scripts/new-story.mjs <id>` membuat kerangka file (S).

### 6. Offline / PWA dan `sw.js` — SEBAIKNYA, M

- Precache sekarang 156 file, ±2,4 MB (vendor 0,7 MB, tiap cerita 0,37–0,54 MB). Dengan
  10 cerita menjadi ±5–6 MB.
- Versi dihitung dari semua file; setiap PR yang menyentuh file runtime membuat cache baru
  dan mengunduh ulang **semua** file (`cache: 'reload'`). Di HP dengan data seluler ini
  makin berat seiring cerita bertambah.

Usulan: saat install, salin file yang tidak berubah dari cache lama (manifest hash per
file di `sw.js`) dan hanya unduh yang berubah. Semua cerita tetap tersedia offline.

### 7. Audio — SEBAIKNYA, S

- `createStorySound` identik di tiga `audio.js`; pindahkan ke `core/` dengan peringatan
  (di tes) bila kunci suara tidak ada. Saat ini tidak ada kunci yang hilang.
- Satu musik per cerita untuk semua scene sudah cukup; variasi per scene bisa nanti.

### 8. Hal kecil yang bisa dirapikan — SEBAIKNYA, S

- `targets.map(({ id, object, hit, onTap, cinematic }) => …)` disalin di 10 scene →
  helper `toTapTargets` di `core/story-scene.js`.
- `createStoryIntro().apply()` membuat array baru setiap frame (dipanggil 3× per frame);
  cache titik kunci per plan untuk mengurangi sampah memori di HP.
- Teks cerita: 10 scene lebih dari 200 karakter (terpanjang 284, Pinocchio playtime),
  padahal aturan "satu sampai tiga kalimat pendek". Di portrait kartu menutupi lebih
  banyak layar. Usulan: cek di HP, lalu tes batas panjang (misal 260).

### 9. Nanti

- Modul CORE yang tidak dipakai (±42 KB, ikut di-precache): `animal-motion`,
  `animal-navigation`, `animation-distance`, `interaction-sequence`, `scene-lifecycle`,
  `objects/instance-batcher`, `humanoid/costume`, `humanoid/animation-controller`,
  `humanoid/pose`, `humanoid/pose-smoother`. Tandai di `core/SOURCE.md` atau keluarkan
  dari precache (S).
- Durasi tes: 35 s sekarang (terlama: pinocchio-merge 17 s, scale-tempo 13–17 s). Dengan
  10 cerita bisa 1,5–2 menit. Tambah `npm run test:story -- <id>` dan kurangi frame tes
  tempo bila perlu (S).
- Muat modul scene per scene (dynamic import) bila satu cerita melewati ±0,8 MB (M).
- Choose Story dengan banyak cerita: thumbnail `loading="lazy"`, mungkin pengelompokan (S).
- Sinkronisasi dengan Kids-World: `core/SOURCE.md` masih "Ported later: none". Cek
  perbaikan upstream sekali sebelum cerita ke-4 (S).

## Yang sudah baik (tidak perlu diubah)

- Shell: intro, tap cinematic (`moment`), tap focus dan orbit tersusun rapi, reset scene
  saat replay sudah dijamin tes.
- Loader membersihkan geometry/material/texture saat ganti scene; hanya scene aktif yang
  dibangun. Waktu bangun scene 10–160 ms, update per frame < 0,5 ms (CPU headless).
- Framing portrait (1,45×) dan `turnLimit` untuk interior bekerja dan sudah diuji.
- Kamera pembukaan diuji di landscape dan portrait untuk semua scene.
- PWA: versi otomatis, reload saat tidak ada cerita yang ditonton.

## Urutan pengerjaan yang disarankan

Status: rencana disetujui pengguna (2026-12-14). Langkah 1 selesai: `tests/helpers/story-checks.mjs`,
tes kamera per cerita, `tests/performance-budget.test.mjs`.
Langkah 2 selesai: `core/story-timeline.js` (`createStoryClock`, `createActionClock`,
`createStoryTap`, `smooth`/`span`/`hold`/`turnToward`) dengan `tests/story-timeline.test.mjs`;
scene lama belum dipindah.
Langkah 3 selesai: `core/story-travel.js` (`createTravel`, `resetTravel`, `createTravelMover`,
`createWalkCycle`, `walkPose`, `carryPose`, `wavePose`) dengan `tests/story-travel.test.mjs`
(termasuk perjalanan penuh di rig humanoid sungguhan); tokoh lama belum dipindah.
Langkah 4 selesai: `core/merge-parts.js` (dipindah dari Pinocchio, yang tetap memakainya
lewat re-export), `toTapTarget` di `core/story-scene.js`, `createCueSound` di
`core/story-sound.js` (dipakai `audio.js` ketiga cerita) dan tes nama suara.
Langkah 5 selesai: `docs/NEW-STORY.md` (struktur, pendaftaran, kerangka scene dengan helper
baru, tes cerita termasuk `checkMergeSafety`, daftar periksa per scene). Siap untuk cerita ke-4.

1. **Tes bersama + anggaran performa** (temuan 3 dan 4 tes): jaring pengaman dulu. M + S.
2. **`core/story-timeline.js`** (jam cerita, settle, story tap) + tes settle umum. M.
3. **`core/story-travel.js`** + pose cerita humanoid. M.
4. **`merge-parts` ke core**, `toTapTargets`, `createStorySound` ke core. S.
5. **`docs/NEW-STORY.md`** (+ skrip kerangka opsional). S.
6. Mulai cerita ke-4 dengan semua helper baru.
7. Paralel / sesudahnya: kurangi draw call scene berat (M), `sw.js` hemat unduhan (M),
   pemanasan shader, alokasi per frame, panjang teks (S).

Langkah 1–5 kira-kira 5–6 PR. Scene lama tidak diubah perilakunya; hanya impor helper
yang dipindah (merge-parts) dan tes yang dipindah ke harness bersama.

## Keputusan untuk pengguna

- Setuju urutan di atas, atau langsung mulai cerita ke-4 dan kerjakan helper sambil jalan?
- Scene lama dipindah ke helper baru (lebih seragam, tapi menyentuh 28 scene) atau
  dibiarkan seperti sekarang (disarankan: dibiarkan, pindah hanya saat scene itu disentuh)?
- Anggaran performa: diputuskan 2026-12-14, batas segitiga longgar (400k, sejak 2026-12-23 500k), kualitas
  diutamakan; batas 700 mesh tetap sebagai penjaga, batas 5 lampu dihapus 2026-12-23.
