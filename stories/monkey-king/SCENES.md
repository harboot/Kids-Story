# The Monkey King — catatan kode

Rencana cerita: [PLAN.md](PLAN.md) (salinan proyek: `kids-story/stories/monkey-king.md`).
Status: **Phase 1 (fondasi)**. Cerita disembunyikan dari Choose Story (`hidden: true` di `story.js`) dan
dibuka lewat `?story=monkey-king`.

## Modul bersama cerita ini (dipakai semua scene)

- `characters.js` — `createHero(THREE, scene, kit, id, options)` untuk `wukong`, `tang`, `bajie`, `sha`
  (daftar `CAST`: tinggi, warna). Kontrak: `object` (root, dipindah `travel`), `body` (lompat/salto),
  `rig`, `head`, `grip` (tangan kanan), `props` (staff, rake, luggage), `travel` (kanal pose `POSE_CHANNELS`:
  walk, wave, bow, point, cheer, kungfu, kick, crouch, ride, surf, hold, lookUp, look, carry, palms, yawn, leap),
  `expression` ('smile' | 'surprised' | 'sad' | 'angry' | 'sleepy'), `busy`, `onTap()`, `update(dt)`, `reset()`.
  - Wukong: kepala kera sendiri (wajah hati krem, mata emas, telinga bulat), ekor 7 ruas. Baju pahlawan di
    `dressWukong` (2026-12-23): kerah awan merah bertepi emas, baju bersilang, mantel pendek kuning, rok kulit
    harimau, selempang merah bergesper emas, pelindung lengan dan kaki emas, sepatu bot, syal panjang yang
    berkibar (`sway`), ikat kepala emas dua lingkar dengan dua ikal dan batu merah. Tongkat emas di `props.staff`
    digenggam (`Staff fist`) di depan telapak: tegak dan menapak di tanah saat lengan santai, mengikuti lengan saat
    kung fu, menunjuk, bersorak, atau salto. Kanal `scout`: tangan kiri menaungi mata. `look: 'wild'` (scene 1–2):
    tanpa baju, ikat kepala dan tongkat, rok daun.
  - Tang: wajah humanoid (`createNpcFace`), jubah merah, selempang kasaya emas, mahkota lima kelopak,
    tongkat bercincin.
  - Bajie: kepala babi bertelinga lebar terkulai, perut besar (`Belly`, bergoyang), garu sembilan gigi.
  - Sha: tinggi, berjanggut merah kecokelatan, kalung manik, tongkat sabit-sekop, pikulan barang (`Luggage`).
  - Reaksi ketuk (2 variasi, 2,3 dtk): Wukong salto mengitari pinggangnya lalu menggaruk kepala;
    Tang membungkuk lalu membunyikan tongkat; Bajie mengelus perut lalu menguap; Sha mengangkat barang
    lalu mengelus janggut. Ketukan saat reaksi berjalan disimpan dan variasi berikutnya menyusul
    (tidak pernah memotong salto di tengah jalan).
- `magic.js` — `createGoldenStaff` (`grow(size)`: 3,2 = setinggi tiang, .08 = jarum; `twirl(0..1)`, berhenti di
  setengah putaran; `carry(tinggiTangan, tegak)` menjaga ujung bawah tidak menembus tanah), `createMagicCloud` (`rider`, `spin()`, `pose({ fly })`), `createMagicPuff` (asap emas,
  satu InstancedMesh), `createShapeShift` (`shift('bird' | 'rabbit' | 'pine' | null)`; setiap wujud memakai
  ikat kepala emas kecil), `createMirrorClones` (salinan Wukong, bagian tiap sendi dicat jadi satu mesh, dan meniru
  posenya tiap frame; buat sebelum `mergeRigidParts`), `leapArc(t, h)`.
- `horse.js` — `createWhiteHorse` (kuda putih, pelana merah-emas, `saddle`, `pose(dt, { walk, graze })`) dan
  `seatRider(THREE, horse, hero)` (pinggul di pelana, kanal `ride` = 1).
- `audio.js` — `SOUNDS` (hello, flip, giggle, puff, whoosh, grow, shrink, twirl, clones, gong, ring, bow, oink,
  yawn, munch, heave, hum, neigh, hooves, sparkle, cheer); musik per adegan di `music.js`.

## Set dan figuran bersama (Phase 2)

- `sky.js` — `addMonkeySky` (kubah gradasi, pita awan, matahari).
- `flora.js` — `createBambooGrove`, `createPeachTree` (ketuk: tajuk bergoyang, persik jatuh memantul lalu
  kembali), `createPine`, `createFlowers` (instanced).
- `monkeys.js` — `createMonkey` (rig murah, aktivitas eat/groom/hop/clap/wave/drum/sweep/juggle/scratch/sit)
  dan `createMonkeyGroup` (satu target ketuk per kelompok, ukuran ≥ 1,4, sorakan bersama `cheer`).
- `critters.js` — `createCrane`, `createDeer`.
- `mountain.js` — Gunung Bunga Buah: `createFlowerFruitMountain`, `createWaterfall`, `createRainbow`,
  `MOUNTAIN_LAYOUT`, `mountainGround` (tebing mulai r 17, cincin tebing r 20+ supaya kamera portrait r ≈ 15,2 aman).
- `stone.js` — `createMagicStone` (pose glow/crack/open; dua belahan kiri-kanan).
- `ground.js` — lantai bermotif `createPatternGround` (di atas CORE `createGroundMesh`; segitiga tak beraturan, warna per
  segitiga, satu permukaan jadi tanpa z-fighting), `mountainGrassTint`, `caveFloorTint`.
- `decor.js` — dekor tanpa ketukan: `addMountainDecor` (scene 1: teratai, jembatan merah, batu pijakan, semak, jamur,
  batang kayu, keranjang buah, kelinci, kura-kura, kupu-kupu, burung, kabut, sulur, air terjun kecil) dan
  `addCaveDecor` (scene 2: stalagmit, panji + bendera kecil, karpet, tungku api, bangku batu, pot, keranjang,
  jamur bercahaya, dua kera beristirahat, debu cahaya). Benda tinggi di luar r 16,5 atau di `caveSceneGround`.
- `cave.js` — gua Tirai Air: `createWaterCurtainCave`, `CAVE_LAYOUT`, `caveGround` (dinding r 18+).

## Scene

- `stone-scene.js` — scene 1 **Born from a Stone**: batu ajaib bersinar, retak, terbuka; Wukong (wild) lahir,
  melompat, matanya memancarkan cahaya emas. Story tap Wukong `SHINE` + `SHINE_CINEMATIC`. Ketuk lain: batu,
  4 kelompok kera, bangau, rusa, air terjun (pelangi + percikan), 4 pohon persik.
- `cave-scene.js` — scene 2 **King of the Monkeys**: Wukong melompat menembus air terjun ke gua, para kera
  mengikuti, ia duduk di singgasana batu dan diberi mahkota bunga. Story tap `CROWN` + `CROWN_CINEMATIC`
  (sorakan). Ketuk lain: 4 kelompok kera, tumpukan buah, gendang, prasasti batu, kristal, kera berayun di
  sulur, tirai air.

- `temple.js` — kuil gunung scene 3: `createMountainTemple`, `TEMPLE_LAYOUT`, `templeTerrain` (teras, tangga turun ke
  selatan), `templeGround` (kamera); lantai ubin batu (grid tetap persegi di halaman), aula besar, gerbang, paviliun
  lonceng, tungku dupa, boneka latihan, kolam teratai + koi, lentera batu, panji, rak senjata, pinus, bambu, kabut.
- `people.js` — `createSubodhi` (Guru: janggut putih, jubah biru, kipas bulu; kanal `act`) dan `createStudents`
  (murid kecil berlatih kung fu, satu target per kelompok).
- `temple-scene.js` — scene 3 **Learning Magic**: Wukong (baju kuning, ikat kepala, tanpa tongkat) naik tangga,
  membungkuk, kung fu, jadi burung, lompat tinggi, terbang pertama dengan awan. Ketuk Wukong: berubah wujud
  bergantian (burung, kelinci, pinus). Story tap awan: terbang keliling kuil (`RIDE`, `RIDE_CINEMATIC`).
  Ketuk lain: Guru, lonceng, tungku dupa, 2 boneka latihan, 2 kelompok murid, bangau.
- `sea-people.js` — `createDragonKing` (kepala naga, jubah, ekor; channel welcome/gape/point/laugh), `createShrimpGuard`
  (pedang/tombak, salut atau jungkir balik), `createCrab` (capit naik dan berbunyi). Ketukan ulang diantre (`pending`).
- `seapalace.js` — istana bawah laut scene 4: `PALACE_LAYOUT`, `palaceGround`, `palaceTint` (cincin ubin giok-mutiara di
  pasir beriak), pilar karang di r 17.4, singgasana karang, peti harta, kerang raksasa + mutiara, guci, karang, rumput laut,
  berkas cahaya, ubur-ubur, kawanan ikan (instanced), penyu, gelembung.
- `palace-scene.js` — scene 4 **The Golden Staff**: Wukong menyelam, disambut Raja Naga, menolak dua senjata, pilar besi
  bersinar lalu mengecil ke tangannya, berputar, jadi jarum, kembali. Ketuk tongkat = membesar setinggi menara lalu kembali;
  ketuk Wukong = memutar tongkat.
- `heaven-people.js` — `createJadeEmperor` (act shock/facepalm/point), `createSoldier` (act run/sit/look/alarm; helm
  berputar saat duduk dan kembali pelan ke depan), `createFairies` (dua peri taman persik, act gasp).
- `heaven.js` — istana langit scene 5: `HEAVEN_LAYOUT`, `heavenTerrain`, `heavenGround`, lantai marmer berpetak dengan
  cincin giok, medali awan dan jalan kekaisaran emas; aula Kaisar di teras marmer, dua menara, pilar awan, langkan,
  lautan awan (instanced), aliran awan dengan jembatan giok berpelangi, taman persik, gong, tungku dupa, naga langit
  (segmen diarahkan dengan heading yang di-unwrap), pulau melayang dan pelangi. `addRoof` kini diekspor dari temple.js.
- `heaven-scene.js` — scene 5 **Trouble in Heaven**: Wukong datang dengan awan, memetik dan makan persik (channel
  `munch` baru di characters.js), prajurit berlari datang, Wukong meniup bulu jadi lima (createMirrorClones), dua
  prajurit bertabrakan, Kaisar menepuk dahi. Ketuk Wukong = menggandakan diri; pohon persik = Wukong menangkap persik.
- `fivepeaks.js` — lembah Gunung Lima Elemen (scene 6, dipakai lagi di scene 7): `FIVE_LAYOUT`, `fiveTerrain`,
  `fiveGround`, `riverZ`, `createFiveElementsMountain` (telapak batu + lima puncak jari, segel emas, batu penindih,
  sungai + jembatan kayu, pohon musiman, pinus, tangan cahaya keemasan `handAt`, `rise(k)`), `createPineShake`.
  `setSeason(s)` (0–4: semi, panas, gugur, dingin, semi) memadukan empat palet warna tanah per segitiga di satu
  permukaan, warna daun, topi salju, kelopak/daun/salju jatuh, kupu-kupu musim panas, es sungai, kabut.
- `valley-animals.js` — `createPheasant` (burung emas pembawa persik: `bring()`), `createRabbits` (keluarga kelinci).
- `mountain-scene.js` — scene 6 **Under the Mountain**: tangan cahaya keemasan turun dari awan (tanpa sosok), jadi lima
  puncak; Wukong tertindih (`PINNED_DEPTH`), musim berganti sambil kamera berputar, burung membawa persik. Ketuk
  gunung = musim berganti sekali lagi; Wukong (tertindih) menggoyangkan jari atau bersin.
- `freed-scene.js` — scene 7 **A New Friend**: lembah scene 6 (`createFiveElementsMountain`, musim semi pagi).
  Tang berkuda di jalan setapak (`pathAt`), Wukong melambai, segel emas melayang turun lalu jadi kilau, gunung
  bergemuruh, batu penindih bergeser, Wukong melompat keluar + salto, membungkuk, lalu keduanya berbalik berangkat.
  Ketuk Tang = membunyikan tongkat dan Wukong membungkuk; segel berputar; batu berguling.
- `village.js` — desa scene 8: sungai (`riverX`), jembatan batu melengkung (`bridgeDeck`), pasar (bakpao,
  lentera, buah), sawah berjenjang, rumah, bambu, willow, bebek; tanah bermotif `villageGround`.
- `village-people.js` — pedagang bakpao, petani bercaping, anak-anak bermain layang-layang, kerbau.
- `west-scene.js` — scene 8 **Journey to the West**: Bajie makan bakpao lalu menguap, ikut rombongan; Sha muncul
  dari sungai mengangkat barang; ending keempatnya berjalan ke pegunungan (Tang berkuda, Wukong di awan).
  Ketuk Bajie = makan, menguap, tidur sebentar (sinematik `NAP_CINEMATIC`); Wukong berputar di awan.
- `trickster-scene.js` — scene 9 **The White Bone Trickster** (2026-12-23): jalan gunung musim gugur. Nenek penjual
  persik menawari rombongan, Bajie bersorak, Wukong melompat ke tengah dan mata emasnya bersinar (`createEyeBeams` di
  `magic.js`, dipakai juga scene 1): nenek itu siluman putih kecil dan persiknya katak. Wukong memutar tongkat (tidak ada
  yang dipukul), siluman melayang ke balik batu dan mengintip di sana. Story tap Wukong `SEE` + `SEE_CINEMATIC`: siluman
  menyamar lagi dan ketahuan lagi. Ketuk siluman = jadi labu / nenek bergantian; keranjang = katak melompat; maple = daun gugur.
- `trickster.js` — `createTrickster` (tiga wujud `LOOKS`: spirit, granny, pumpkin; `show(look)`, kanal `act`).
- `autumn-pass.js` — `createAutumnPass`, `PASS_LAYOUT`, `passGround`, `createTrickBasket` (persik atau katak).
- `scrolls-scene.js` — scene 10 **The Sacred Scrolls** (2026-12-23), penutup: rombongan berjalan ke kuil emas, membungkuk,
  peti terbuka, tiga gulungan melayang ke mereka, awan emas mengembang di bawah kaki mereka dan semua terbang satu putaran
  lalu melayang menghadap kamera. Semua yang terbang ada di grup `Ferry` (tengahnya tempat Wukong); `ferryLoop` memberi
  lintasannya. Story tap Wukong `FLIGHT` + `FLIGHT_CINEMATIC` = terbang lagi; gulungan terbuka lebar saat diketuk.
- `golden-temple.js` — `createGoldenTemple`, `GOLDEN_LAYOUT`, `goldenGround`, `createKeeper` (biksu tua penjaga kitab, bukan
  sosok suci), `createScrolls`, `createScrollChest`, `createFerryCloud`.
- `reading.js` — halaman *The Complete Story* (`createReadingScene` dari CORE): 5 bagian, 4 fakta, 3 sumber.
- `ar-adapter.js` — AR di halaman terakhir (`arModels['full-story']`): Wukong sendirian setinggi 1 m dengan tongkat,
  program 27 dtk (melambai, menaungi mata, memutar tongkat, kung fu, membungkuk). Tanpa terbang, lompat, atau salto;
  `stand()` menapakkan kaki di lantai tiap frame. Tes: `tests/ar-monkey-king.test.mjs`.
- `thumbnail.webp` — 480×270, keempat tokoh di jembatan desa scene 8.

## Tes

`tests/monkey-king.test.mjs`: ukuran dan tempo (`checkScaleAndTempo`, dengan ketuk ulang), keamanan merge,
kamera (landscape dan portrait), konsistensi tokoh, kemampuan (tongkat, awan, ubah wujud, klon), kuda,
opening, story tap, naik awan, scene 1–2, dan cerita tampil di Choose Story (tanpa `hidden`).

## Wukong di pusat kamera (2026-12-21)

Permintaan pengguna: "jadikan monkey king sebagai pusat kamera permainan (kamera mengitari monkey king)".
Setelah opening, kamera tidak lagi mengorbit di tengah set (0, 1, 0) tetapi di sekeliling Wukong, di titik
tempat ia berada saat opening selesai. `wukongPose` di `camera.js` membuat pose ini dari sisi kamera biasa
(selatan), jarak 7,5 dan tinggi 3 di atas Wukong (gua: 5 dan 2,2, agar lentera gantung tidak menghalangi).
Opening dan close-up ketuk tidak berubah; keduanya hanya berawal/berakhir di pose baru.
- Semua scene: orbit bebas 360° tanpa batas yaw, mendongak hingga 55° di atas cakrawala. Sudut ke bawah tetap sama; radius atau tinggi kamera menyesuaikan jika terhalang properti atau tanah.
Tes `<scene>: the camera orbits round Wukong …` memeriksa bahwa target pose ada di Wukong setelah opening
dan bahwa orbit (biasa dan direndahkan, landscape dan portrait) tetap di atas tanah sepanjang putarannya.
