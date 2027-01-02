# Jack and the Beanstalk: catatan kode

Sepuluh scene dan halaman penutup dengan AR. Judul dan teks kartu ada di `metadata.js`; waktu pembukaan dan cinematic di file tiap scene.

## Aturan

- Tidak ada yang terluka: batang kacang jatuh di padang kosong, raksasa tidak ikut jatuh.
- Klik cerita bergantian dengan reaksi biasa. Dengan reduced motion scene langsung mulai pada keadaan setelah pembukaan.

## Kamera

- Semua 10 scene diputar sebagai film mode Tonton (`farm-watch.js`, `magic-beans-watch.js`, `beanstalk-watch.js`, `above-clouds-watch.js`, `giant-kitchen-watch.js`, `singing-harp-watch.js`, `cloud-run-watch.js`, `down-beanstalk-watch.js`, `falling-beanstalk-watch.js`, `happy-home-watch.js`), tanpa cinematic pembuka. Lihat `docs/WATCH.md`.
- Dapur raksasa (scene 5 dan 6): kamera rendah dan berputar sekitar 61° ke tiap sisi; kedua dinding samping tetap utuh.

## Tokoh

- Desain tokoh asli. Jack lebih pendek daripada Ibu supaya proporsi anak dan dewasa terbaca.
- Jack dan Ibu memakai Universal Humanoid dengan pakaian kain di `wardrobe.js`; ekspresi muka lewat channel `joy`, `sad`, `gasp`, `angry`, `talk`; pose lewat `look`, `lookUp`, `cheer`, `akimbo`, `think`, `crouch`, `reach`, `hug`, `nod` (`actOut` di `characters.js`).
- Sapi: `cow.js` (channel `walk`, `pat`, `graze`, `look`, `sad`, `glad`). Langkah semua tokoh mengikuti laju di tanah, jadi kaki tidak meluncur.

## Modul bersama

- Halaman pondok: scene 1, 3, 8, 9, 10: `farm.js` (halaman), `farm-cottage.js` (rumah), `farm-land.js` (tanah, jalan, ladang, pohon, gunung, awan sampai cakrawala), `farm-life.js` (domba, kupu-kupu, burung), `farm-props.js` dan `farm-activities.js` (`reactiveProp` dengan `idle`). Tanah datar sampai radius 19; batang yang tumbang di scene 9 rebah ke +x sampai 16, jangan menaruh apa pun di x 2 sampai 16, z -5 sampai 0.
- Dapur raksasa: scene 5 dan 6.
- Kastel di atas awan (`cloud-castle.js`): scene 4 dan 7.
- Awan tebal harus menutup ujung atas batang kacang.

## Scene

### Scene 1: Off to Market (`farm`)

- Film 78 detik memakai detiknya sendiri (`FARM_FILM`, `FARM_STEPS`, tanpa timeMap). Orang berpindah tempat saat layar gelap. Sapi mula-mula terikat di tiang (`Hitching post`); tali berpindah dari tiang ke Ibu lalu ke Jack (`held`, `transfer`).
- Close-up benda kecil: `FARM_CLOSE_UPS`; satu shadow map matahari (`createSunShadows`) dipasang setelah `mergeColoredParts`.

### Scene 2: The Magic Beans (`magic-beans`)

- `market-road.js` (tanah pasar, kota kecil di radius 14 sampai 18, papan, gerobak), `market-fair.js` (kios, umbul-umbul, posisi orang), `market-people.js` (orang pasar), `market-clutter.js`. Alamnya `createCountryside` dari `farm-land.js`.
- Film 75 detik, detiknya sendiri (`MARKET_FILM`, `MARKET_STEPS`). Kamera selalu di depan: sapi di kiri, Jack di tengah, pedagang di kanan. Kacang masuk ke tas Jack (handle `pocket`).

### Scene 3: The Beanstalk Grows (`beanstalk`)

- Film 77 detik, detiknya sendiri (`GROWTH_FILM`, `GROWTH_STEPS`). `growth-sky.js` mengubah langit, cahaya, kabut, bulan, dan bintang: `pose(dim, light)` dari sore ke malam ke pagi. Lampu jendela: `farm.lamp`.
- Pohon kacang di `beanstalk.js`: batang melilit satu mesh (`growingTube`), daun `beanLeaf` dipakai bersama; tunas pertama `First sprout` tampil pada growth 0 sampai .16. AR memakai model yang sama, jadi jaga budget AR.
- `magic-yard.js`: enam benda ajaib, hanya tampil di luar film. Jamur dan awan bersin di (2.95, 1.45) supaya tidak masuk tajuk pohon ek.
- `span` tidak menjepit nilai; gunakan `part` untuk gerak rata 0 sampai 1.

### Scene 4: Above the Clouds (`above-clouds`)

- `cloud-castle.js` (juga scene 7 dan Play di Coloring): lautan awan, pulau jauh, pulau istana, jembatan, dinding, gerbang. `gate(open, shake, time)` membuka dan menggetarkan pintu di film. Kamera Coloring mengitari jembatan, jadi jangan menaruh benda lebih tinggi dari 4,2 di dekatnya.
- Film 78 detik, detiknya sendiri (`CLOUD_FILM`, `CLOUD_STEPS`); tarikan memanjat di `pulls`. Tangan Jack bergerak hanya selama tingginya berubah (`hauling` di `characters.js`).

### Scene 5: The Giant’s Kitchen (`giant-kitchen`)

- `giant-kitchen-set.js` (juga scene 6): lantai, dinding, lorong raksasa di dinding kanan (`GIANT_ARCH`), meja, kursi (`chair` bisa digeser), perapian. `kitchenCaster` memilih benda yang memberi bayangan. Panggil `update(time)` untuk api dan panci.
- Film 78 detik, detiknya sendiri (`KITCHEN_FILM`, `KITCHEN_STEPS`). Jalur Jack (`jackHides`) lewat di antara cangkir dan teko; test memeriksa ia tidak menyentuh teko.
- Nama pakaian raksasa dipakai halaman Coloring. Scene memanggil `unnameClothes(giant)` sebelum `mergeColoredParts` supaya pakaiannya tergabung (136 mesh menjadi sekitar 70).

### Scene 6: The Singing Harp (`singing-harp`)

- Ruangan dan harta sama dengan scene 5; harpa berdiri lebih dekat ke tepi meja (`harpRest`). Harpa membuka mata dan mulut saat bernyanyi (`musicPose`), ayam mengepak lewat `treasures.flap`.
- Film 77 detik, detiknya sendiri (`SINGING_FILM`, `SINGING_STEPS`). Jalan lari Jack lewat di antara meja laci dan cangkir; peti dekat pintu harus tetap di luar jalan itu.
- `createEscapeDoor` dipakai juga di scene 7 (`beyond: 'hall'`); daun pintunya berputar (`open`).

### Scene 7: Run Across the Clouds (`cloud-run`)

- `cloud-run-scene.js` melihat kastel dari sisi lain jembatan; awannya di `bouncy-clouds.js` (satu mesh cat per awan, naik turun dengan pegas), batangnya di `sky-vine.js`.
- Film 76 detik, detiknya sendiri (`RUN_FILM`, `RUN_STEPS`: lima lompatan Jack, tiga langkah raksasa, tarikan, bersin). Test film memakai `RUN_STEPS` untuk saat mendarat. Sebelum `F.follow` raksasa disembunyikan di dalam kastel.
- Gumpalan `Nose wisp` hanya tampil di film; di Play bersin dimulai dari ketukan raksasa (`SNEEZE_STEPS`).

### Scene 8: Down the Beanstalk (`down-beanstalk`)

- Kebun, langit, dan close-up kebun sama dengan scene 3 (`GROWTH_CLOSE_UPS`); tiga benda lucunya di `escape-gags.js`. Jack memanjat di sisi batang (`SIDE`, `perch(height)`) supaya wajahnya terlihat.
- Film 76 detik, detiknya sendiri (`DESCENT_FILM`, `DESCENT_STEPS`; `pulls` = bagian memanjat). Bank awan naik 2 unit selama film. Tangan raksasa `createGiantGrip` memegang di tinggi 10,94, jadi Jack harus sudah di bawah 8,6 saat itu.
- Ayam anak dari saku Jack; `holdHen` memindahkannya antara tas dan pelukan.

### Scene 9: The Falling Beanstalk (`falling-beanstalk`)

- Tebangan punya dua jadwal: `REPLAY` (ketukan, 13,6 detik) dan `FALL_STEPS` (detik film); `poseFall(T, t)` dan `axe.pose` menerima keduanya. Pohon roboh ke arah +x: jaga x 2 sampai 16, z -5 sampai 0 tetap kosong.
- Daun dan debu masing-masing satu `InstancedMesh` (`cloudOf`). Film 76 detik (`FALL_FILM`).

### Scene 10: A Happy Home (`happy-home`)

- Kebun scene 9 (`FIELD_LAYOUT`) pada pagi cerah; meja pesta, sarang, umbul-umbul, dan tunas ada di `happy-home-scene.js`. Kaki kamera pulang-datang sapi berada di sisi halaman (sudut sekitar 3) supaya wajahnya terlihat; tiang pagar di x 0, z 4,3 jangan sampai menutupi sarang.
- Film 77 detik, detiknya sendiri (`HOME_FILM`, `HOME_STEPS`). Tarian film dan tarian ketukan sama-sama `poseDance` (`DANCE_STEPS`). Telur pertama hilang setelah `F.plan` karena dipakai menebus sapi.

## Penutup dan AR

- `reading.js` dan `ar-adapter.js`; cara kerja AR ada di `docs/AR.md`.

- Coloring mode pada penutup mengikuti `docs/COLORING.md`: hanya Raksasa (kulit, rambut dan janggut, baju, rompi, celana, sepatu dan sabuk), dengan muka tetap (permintaan pengguna, 2026-12-28). Play di jembatan depan istana raksasa di atas awan, bersama ayam emas; putaran bebas. Shadow hanya di bawah Raksasa, meredup saat ia melompat.

- Puzzle pada penutup (`puzzle.js`, `puzzle-farm.js`) mengikuti `docs/PUZZLE.md`, susunan petak umpet: bukit kecil di padang depan pondok Jack. Urutan sesuai cerita: sapi, pedagang, pohon kacang, ayam emas, harpa, Ibu, Jack. Yang bersembunyi (pedagang, ayam, Ibu, Jack) melompat ke `out`. Tempat sembunyi adalah semak, tong, dan jerami dari `farm.js`. Raksasa sengaja tidak ada karena dalam cerita ia tidak pernah turun ke kebun.
- Puzzle keliling (user, 2027-01-02; `docs/PUZZLE.md`): kamera di tengah dan menoleh 180 derajat, benda melengkung di sekelilingnya dekat kamera, lantai datar, isi box acak. Ini menggantikan susunan puzzle lama di atas.
