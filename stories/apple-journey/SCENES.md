# An Apple's Journey Through the Body: catatan kode

Kategori Learning. Sepuluh scene direncanakan; yang sudah dibuat ada di `metadata.js`.

## Aturan

- Satu bagian tubuh per scene, dilihat dari dunia sepotong apel. Bagian dalam tubuh dibuat ramah dan cerah, tidak seram dan tidak jorok.
- Isi harus benar secara ilmiah: zat gizi diserap terutama di usus halus, dan serat meneruskan jalan ke usus besar.

## Kamera

- Pipo menjadi pusat kamera di setiap scene (`pipoPose` di `camera.js`). Ketukan padanya bergantian memutar tiga aksi (`TRICKS`),
  masing-masing dengan kamera sendiri.
- Benda tinggi tetap di luar jarak putar kamera (7,9 di potret) atau tercatat di fungsi `…Ground`.

## Tokoh

- `pipo.js` — `createPipo`. Scene mengatur pose lewat `pipo.set({...})` setiap frame; saluran yang tidak disebut kembali diam (`REST`).
  Kulitnya licin, tidak bersegi. `appleGeometry` dipakai untuk semua apel; `onFlesh` menaruh benda di permukaan daging buah.
- `people.js` — `createRaka`, saluran pose di `POSES`. Ia memegang benda di tangan kiri (`holding`: nothing, whole, bitten); apelnya selalu
  tegak, jadi jangan memutar `Held apple` dari scene. Raka lebih tinggi dari Pipo (pengecualian ukuran, `scenery` di tes).

## Modul bersama

- `orchard.js` — `createOrchard` (`keep`: tempat tanpa rumput dan pohon), `createSky`, `createApples` (apel instans), `lawnAt` tinggi tanah.
- `orchard-friends.js` — `ORCHARD_PLACES` dan benda ketuk; scene mengatur `state.shake`, `state.wash`, `state.picked`.
- `pipo-magic.js` — bunga apel, butir tenaga, dan jalur lempar-tangkap; semuanya digambar dari waktu saja.
- `music.js` — nada Pipo (`PIPO`) ikut di setiap scene.

## Scene

### Scene 1: The First Bite (`bite`)

- `RIPE` dan `BITE_LAYOUT.mouth` harus cocok dengan letak tangan Raka pada pose `pick` dan `bite` (dicek di tes): ubah bersama-sama.

### Scene 2: Chomp, Chomp! (Mouth) (`mouth`)

- `mouth.js` — `createMouth`: bibir di +z, kerongkongan di -z, gigi di `toothAt(i)`. Scene mengatur `mouth.bite` (0 terbuka, 1 gigi bertemu)
  dan `mouth.swell` (satu bukit atau lekuk lidah). Letak apa pun di lidah harus memakai `mouth.at(x, z)`, karena lidahnya bergerak.
- `mouth.at` dihitung dari ayunan lidah frame sebelumnya; panggil `mouth.update` sebelum menaruh Pipo.
- `mouth-friends.js` — gigi berwajah menempati celah `OWN_TEETH`; gigi instans di tempat itu tidak dibuat.
- Mulai scene ini Pipo lembut (saluran `soft`), sampai ia menjadi Pipo emas di scene 5.

### Scene 3: The Long Slide (Food Pipe) (`slide`)

- `slide.js` — `createSlide`: dunia yang bergerak, Pipo tetap di tengah. Scene menambah `pipe.run` tiap frame dan mengatur `pipe.wave` (gelombang remasan cincin).
  Kedua ujung pipa dinding utuh dengan pintu yang dilukis, supaya tidak ada yang tembus.
- `slide-friends.js` — benda ketuk di luar jarak putar kamera (`slideGround`); `set.hold(flap, gate)` mengatur katup dan gerbang perut.

### Scene 4: The Tummy Pool (Stomach) (`stomach`)

- `stomach.js` — `createStomach`: air perut hidup (`at(x, z)` tinggi permukaan, `churn` kuatnya adukan). Benda yang mengapung memakai `at`.
- `stomach-friends.js` — benda ketuk di luar jarak putar kamera (`stomachGround`); `set.hold(gate)` membuka jalan ke usus halus.

### Scene 5: The Vitamin Maze (Small Intestine) (`small-intestine`)

- `intestine.js` — `createIntestine` (jonjot; `maze.reach` mencondongkannya ke tengah) dan `createBeads` (`show`, `ring`).
- `intestine-friends.js` — `set.part(k)` memisahkan kulit apel dari Pipo; `intestineGround` menjaga kamera di dalam lapangan.
- Mulai scene ini Pipo emas (saluran `gold`); kulit apel menyusul di scene 9.

### Scene 6: The Red River (Blood Vessels) (`blood`)

- `blood.js` — `createVessel` (sungai hidup: `at(x, z)`, `run` mengalirkan dunia, `rough` ombak) dan `createBoat` (sel darah merah).
- Perahu dan Pipo digerakkan bersama lewat `sail({...})` di `blood-scene.js`.
- `blood-friends.js` — benda ketuk di luar jarak putar kamera (`bloodGround`).
- Pembuluhnya panjang (`VESSEL.front`) dengan cincin otot yang lewat, supaya terasa terowongan.

### Scene 7: Boom, Boom, Boom (Heart) (`heart`)

- Ruang dan sungainya dibuat `createStomach` dengan warna sendiri; perahunya `createBoat` dari scene 6.
- `heart-friends.js` — `beatAt` (detak "dug-dug"), empat pintu berkatup, dan `set.hold(valves, run)`.
- Di balik katup ada lorong merah (`Passage`), bukan cakram terang.

### Scene 8: So Clever (Brain) (`brain`)

- `brain.js` — `createBrain` (jalur saraf ke tiap teman, `brain.busy` kuatnya kilatan) dan `createIdea`.
- `brain-friends.js` — sel saraf di luar jarak putar kamera (`brainGround`).
- Banyak sel saraf, serat, dan benda pikiran di sekeliling dan di atas.

### Scene 9: Bye-Bye, Leftovers (Large Intestine) (`large-intestine`)

- Tokoh utamanya Pipo (`createPipo`): datang emas seperti scene 8, lalu menjadi gepeng dan cokelat (kanal `brown`), sesuai permintaan pengguna.
- `createColon` juga berisi hiasan (pita kantong, kuman baik, genangan, tanaman, jamur); tengah lantai dibiarkan kosong untuk Pipo.
- Kotoran tidak digambar sebagai benda tersendiri: hanya pintu keluar dan bunyi siraman.

### Scene 10: Energy to Play (`play`)

- Kebun dan teman-teman scene 1 (`createOrchard`, `createOrchardFriends`), langit sore `createSky(..., { evening: true })`.
- Raka melompat dengan menggeser `raka.object.position.y` setelah `raka.update`.

### Halaman penutup dan AR (`full-story`)

- `reading.js` (terjemahan di `lang/id.js`); fakta dicek ke sumber yang ditautkan.
- `ar-adapter.js` (`createBodyAR`): anak setinggi 80 cm dengan badan padat yang terbuka di depan, organ lengkap (`AR_ORGANS`), jantung berdetak dan paru-paru bernapas. Tanpa apel, ketukan, dan suara (permintaan pengguna).

## Belum dikerjakan

- Thumbnail (sampul bersama dipakai sementara).
