# The Little Mermaid: catatan kode

Urutan scene, judul, dan teks kartu ada di `metadata.js`; semua 10 scene memakai film mode Tonton di `*-watch.js` (`docs/WATCH.md`), klik cerita di `*_CINEMATIC`.

## Aturan

- Di akhir cerita putri duyung menjadi peri udara. Tanpa pertarungan, tanpa pernikahannya dengan pangeran, tanpa bagian keras dari versi Andersen.

## Kamera

- Kamera bermain: `camera.js`. Benda baru tidak boleh berada di jalur putarannya.

## Tokoh

- Desain sendiri, bukan tampilan film: putri duyung berambut emas dengan ekor aqua, kakak Coral dan Pearl, pangeran, dan penyihir laut yang lembut (putri duyung tua dengan tongkat kerang, bukan wanita gurita).
- Gerak cerita memakai kontrak `{ weight, swim, position, yaw }`, bukan `core/story-travel.js`.
- Semua tokoh dibangun oleh `figure.js` (tubuh dan pakaian) dan `figure-head.js` (wajah, rambut, topi) di atas rig Universal Humanoid. Satu mesh per sendi dengan warna per titik: sekitar 20 mesh per tokoh.
- Tambahan pakaian ditulis di `costume` (daftarnya di `createFigure`), di samping config humanoid biasa. Panggil `character.life(dt)` setelah `character.reset()` supaya tokoh berkedip dan rambutnya berayun; `life(dt, true)` menutup matanya.
- Ekor putri duyung ada di `tail.js`; ikan, lumba-lumba, dan hiu memakai `creature-shapes.js`; alat bentuknya di `sculpt.js`.
- `fine: true` membangun bentuk yang sama jauh lebih halus untuk AR; scene memakai versi bersegi yang ringan.

## Scene

### Scene 1: Life Under the Sea (`under-the-sea`)

Visual pilot (2027-01-01).

- Opt-in only in `createUnderTheSeaScene`: character body/face/hair and tail use
  modestly denser sculpt meshes and smooth normals, unchanged colors, design,
  sizes, joints and tap targets. Tail lateral flex follows the existing swim
  phase; no changes to film action cues, narration, tempo, camera cuts or positions.
- Kelp uses one instanced curved blade geometry with a shaded midrib. The sand
  has one 128×128 repeating sRGB caustic DataTexture (64 KiB base + mipmaps),
  moving UVs only, still in reduced motion and reset to zero on replay. Existing
  light rays fade at both ends through vertex alpha; no added full-screen shader
  or composer. Existing coral and creature layout remains intact.
- Tuned existing hemisphere / key light, one 512² PCF shadow map on sand for
  mermaids only, CORE shadow clock (~30 Hz), shadow intensity .42.
- The quality option was initially active only here; Scenes 2–5 now opt in below.
  Scenes 6–10, AR, coloring and Puzzle keep the legacy default until individually approved.
- Baseline vs pilot (Node, same buildScene/measureScene helper; sample after initial
  update, every 0.5 s of 16 s play, every 1 s of Watch): 266 → 266 visible meshes;
  99,846 → 144,974 visible triangles; 111 → 111 visible materials; 0 → 1 texture;
  1 → 1 directional light; 38 → 38 targets. Counts are conservative scene tree
  measurements, not actual GPU draw calls, and exclude the extra shadow pass.
  The 500k triangle / 700 mesh budget remains satisfied. Warm scene creation
  samples were 114–236 ms before / 154–299 ms after, noisy CPU-only measurements,
  not loading time on Android. No real GPU/frame-time or screenshot comparison:
  local Chromium executable was unavailable. Check visual result, shadow quality,
  FPS and narration sync on a phone before adopting broadly.
- Watch is unchanged: effective 65.217391 s at tempo 1.15, same six shot cuts,
  captions and audio bytes. See `tests/watch-timeline-lock.test.mjs` and
  `tests/little-mermaid-pilot.test.mjs`.


### Scene 2: Treasures from Above (`treasures`)

- Saat bermain putri duyung tidak mengangkat benda (benda bereaksi saat ia tiba); di filmnya ia mengangkat sendok.
- Memakai dasar laut scene 1 (`createSeaFloor` dengan `seed` dan `clear`).

#### Visual improvement (2027-01-01)

- Adopt Scene 1's opt-in smoother mermaid/tail, secondary swim motion, instanced
  kelp blades, animated caustic texture and softened ray ends. Preserve all
  layout positions, taps and the existing music-box dance.
- Scene 2 alone passes the scene-owned `finish` to treasure factories:
  concave lathed spoon bowl and rounded handle, oval brass mirror rim and
  connected cracks (glints only, no live reflection pass), wooden music box with
  latch/corner details and refined little dancer, chest and wreck with shared
  wood-grain texture and selective metal roughness. One 128×128 sRGB map for all
  wood, separate from the existing caustic tile. Other treasure factory callers
  (beach/puzzle) still use legacy defaults.
- Retune existing key/fill and use one fitted 512² PCF shadow map on sand for
  mermaid, wreck and treasure props, via CORE shadow clock. No extra full-screen
  render pass or new light.
- Node baseline → final scene-tree counts (sampled identically to Scene 1):
  195 → 208 visible meshes; 48,880 → 68,940 visible triangles; 106 → 107 visible
  materials; 0 → 2 textures; 32 → 32 tap targets. Counts exclude the shadow pass
  and do not measure GPU draws/FPS. CPU-only warm build samples 54–235 ms before
  and 85–257 ms after. Actual Android FPS and screenshots were not measured.
- Recorded Watch script/cue files, captions, effective 65.454545 s duration at
  tempo 1.1, six shot cut times and MP3 bytes unchanged.


### Scene 3: The Fifteenth Birthday (`birthday`)

- Scene-specific visual opt-in for the three mermaids and prince: smoother
  character/tail meshes, original rig, silhouette, placements, and reactions.
- Opaque water with cool Phong highlights, unchanged wave function and
  60×60 grid, no per-frame normal recomputation. Rounder moon, radial vertex-alpha
  halo and feathered moonlight glints (70 instances, same motion).
- Ship with shared 128×128 wood grain, gold trim and four curved cloth sails.
  One warm deck point light, no shadows or full-screen bloom/extra render pass.
  Storm adopts its own opt-in below; dawn keeps its legacy visual default.
- Node scene-tree baseline → final: 171 → 171 visible meshes, 96,794 → 148,484
  triangles, 70 → 70 materials, 0 → 1 texture, 1 → 2 counted lights, and
  11 → 11 tap targets. Sampled peak triangles 100,702 → 152,392.
  These are scene-tree counts, not measured GPU draw calls or Android FPS.
  Median warm CPU-only build sample 132 → 188 ms; noisy, not device load time.
  No browser/GPU screenshot or FPS validation.
- Firework centers (sky tap, prince, Watch) now use world y=6.25–6.9, near the moon's top, without changing any cue or camera.
- Watch duration 65.454545 s at tempo 1.1; six shot cuts, subtitles, narration,
  sound cues and audio bytes unchanged.

### Scene 4: The Storm (`storm`)

- Scene-specific opt-in for the mermaid and floating prince, same character
  identities, rigs, rescue routes, scale and cue times. Slightly brighter
  existing cool key/fill makes the pair easier to distinguish from the waves.
- Opaque Phong water with dynamic vertex-color foam-like crests on the existing
  60×60 grid. Wave heights, surge reactions, surface sampling and camera remain
  unchanged. No additional water plane, texture or normal recomputation.
- The 45 cloud puffs are represented by one instanced mesh with smoother
  shading and subtle tone variation, preserving the seeded layout. 260 rain
  instances have longer, slanted wind-driven streaks. Existing lightning
  cadence and bolt kept, with less intense sky/cloud flashes (especially in
  reduced motion). No additional lights, shadows or post-processing pass.
- Ship inherits curved cloth sails from Scene 3; one shared 128×128 wood
  texture for ship, large planks and 26 instanced wreckage pieces.
  No birthday deck light. Dawn retains legacy default.
- Node scene-tree baseline → final: 185 → 141 visible meshes, 50,850 → 74,664
  triangles, 52 → 52 materials, 0 → 1 texture, 1 → 1 counted lights,
  9 → 9 tap targets. Sampled peak 191 → 147 meshes and 50,922 → 74,736
  triangles. Warm CPU-only build median 71 → 109 ms (noisy).
  Not a GPU draw-call/FPS measurement; no actual device screenshot or FPS check.
- Watch effective duration 67.826087 s at tempo 1.15; eight cut times,
  narration, caption, sound cues and recorded audio bytes unchanged.

### Scene 5: Saved on the Shore (`beach`)

- Reuse the refined mermaid and prince from previous scenes plus the opt-in
  kind girl model; preserve placement, rescue routes, poses, sizes and taps.
- One 128×128 repeating sRGB sand-grain map, smoother sand normals, turquoise
  coastal shallows fading to blue, moving foam-like color band on the opaque
  72×48 Phong water grid. Same beach height and wave function; no overlapping
  water plane or per-frame normal recomputation.
- Rounder rising sun, 24 cloud puffs in one instanced mesh, curved tapered palm
  fronds in static batches, wood finish on the wreck. Existing morning key
  light with one fitted 512² PCF shadow map on sand for the girl, prince and
  orange tree, managed by CORE. No new lights or full-screen pass.
- Node scene-tree baseline → final: 214 → 191 visible meshes, 68,874 → 104,080
  triangles, 59 → 60 materials, 0 → 2 textures, 1 → 1 counted lights,
  10 → 10 tap targets. Peak counts equal these samples. Warm CPU-only build
  median 77 → 162 ms (noisy), not a device load-time or actual GPU FPS measure.
  Actual screen appearance, shadows and Android FPS still need review.
- Effective Watch duration 67.2 s, tempo 1.25, seven shots, same recorded
  narration, captions, cut times and audio bytes. Scene 6 coast keeps its
  legacy visual defaults.

### Scene 6: The Palace by the Sea (`palace`)

- Memakai pantai scene 5.

### Scene 10: Daughter of the Air (`air`)

- Dua lapis: laut di bawah, awan di atas.

## Penutup dan AR

- `reading.js` dan `ar-adapter.js`; cara kerja AR ada di `docs/AR.md`.
- Mewarnai (user, 2026-12-27; percobaan untuk satu cerita): `coloring.js`, tombol di sebelah AR. Hanya putri duyung yang diwarnai; satu kuas; penghapus menggantikan warna putih; tombol Play tanpa AR, di laut scene 1 dengan makhluk airnya (tanpa kedua kakak). Cara kerjanya di `docs/COLORING.md`. Shadow lembut hanya pada putri duyung di Play, mengikuti mesh pasir asli; opacity mengikuti tinggi renangnya. Di Play tap mendekat 30%, double tap 50% tanpa reaksi kedua.
- Puzzle (user, 2027-01-01; aturan umum di `docs/PUZZLE.md`): `puzzle.js` dan tempatnya `puzzle-sea.js`. Tempatnya dasar laut scene 1 dan 2 dengan objek yang sudah ada di sana (istana, bangkai kapal, kedua kakak, gurita, ikan); jangan tambah hiasan baru. `createSeaFloor` menerima `height` dan `segments` untuk lantainya; scene 1 dan 2 memakai nilai bawaan.
- Puzzle petak umpet (user, 2027-01-01): kepiting di balik batu dan putri duyung di balik batu besar lalu melompat keluar; kotak musik dan peti di balik karang, cermin dan bintang laut di sela rumput laut (`HIDEOUTS` di `puzzle-sea.js`).
- Sendok, cermin, peti, dan putri duyung punya gerak puzzle sendiri di `puzzle.js`; benda lain memakai reaksi scene 2.
- Puzzle keliling (user, 2027-01-02; `docs/PUZZLE.md`): kamera di tengah dan menoleh 180 derajat, benda melengkung di sekelilingnya dekat kamera, lantai datar, isi box acak. Ini menggantikan susunan puzzle lama di atas.
- `partOf` mengenali bagian dari nama mesh dan warna aslinya: bila warna di `MERMAIDS`, `figure.js`, `figure-head.js` atau `tail.js` berubah, sesuaikan `PIECES` di `coloring.js` (dijaga `tests/coloring.test.mjs`).
