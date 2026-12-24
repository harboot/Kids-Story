# Prambanan: catatan kode

Sepuluh scene dan halaman bacaan. Judul dan teks kartu ada di `metadata.js`; waktu pembukaan di `*_STEPS` dan klik cerita di `*_REPLAY` atau `*_CINEMATIC` tiap scene.

## Aturan

- Satu momen utama per scene, dan setiap scene memakai latar atau waktu yang berbeda.
- Tanpa perang dan tanpa kekalahan ayah Rara (keputusan pengguna); Bandung cukup "a mighty prince". Rara menjadi arca ditampilkan lembut. Jin dibuat lucu dan disebut "spirits".
- Kisah seribu candi adalah legenda; bentuk candinya terinspirasi kompleks Prambanan, dengan relief buatan sendiri. Busana adalah interpretasi kebaya, batik, sanggul, dan blangkon.
- Wajah Rara dan Bandung memakai `animateFace`.

## Kamera dan set

- Titik tetap dan putar di tempat: scene 1 sampai 4, 6, 7, 10. Kamera scene 5 rendah dan tidak mundur jauh. Keyframe ringan: scene 8 dan 9.
- `createGarden` (`garden.js`): scene 3, dan scene 1 dengan tata letak `MORNING_GARDEN`.
- Scene 2 tanpa lesung; lesung hanya di scene desa. Scene 4 belum punya candi. Scene 6 berlatar beranda desa (keputusan pengguna). Scene 7 tanpa candi dan tanpa jin. Candi di scene 8 belum selesai.
- Scene 10: `today-scene.js` dan `statue.js`.

## Tanah

- `createSetGround` di `ground.js` (CORE `createPatternGround`): satu mesh dengan warna per segitiga, jadi tidak ada z-fighting. Jangan menaruh lempengan datar di atasnya.
- Lantai berada di y -.015; paving scene 9 direndahkan mengikuti itu. Gundukan bukit scene 4 punya bentuk sendiri.

## Halaman bacaan dan AR

- `reading.js`. Latar di teksnya harus cocok dengan scene.
- AR (`ar-adapter.js`): hanya candi utama (1 m) dan arca Rara (45 cm), diam tanpa animasi (pengguna, 2026-12-23).
- Sumber: [UNESCO](https://whc.unesco.org/en/list/642/), [Indonesia Travel](https://www.indonesia.travel/id/id/travel-ideas/heritage/candi-prambanan).
