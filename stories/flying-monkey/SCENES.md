# The Little Monkey Who Wanted to Fly: catatan kode

## Aturan
- Dongeng original Harboot (2027-01-02), kategori Fairy Tales. Sepuluh babak, dikembangkan satu scene per tahap; tidak mengikuti visual film adaptasi.
- Perubahan sayap, tangan, kaki dan paruh nantinya adalah sihir, bukan perubahan anatomi nyata. Pesan utama: tetap aktif dan menghargai kemampuan diri.
- Watch memakai subtitle EN/ID; narasi rekaman baru dibuat setelah visual disetujui. Tidak mengubah CORE audio.

## Kamera
- Orbit 360 derajat di sekitar clearing. Cabang yang dipakai Miko mengarah ke depan dan tidak tertutup kanopi; shot mendaki dan melompat membingkai dua pohon.
- Fungsi ground untuk tes ada di grove.js.

## Tokoh
- characters.js membangun Miko berwarna tembaga, Lulu cokelat gelap, Koko keemasan; palet tetap. Rig spesifik monyet: jari, telapak kaki, mata berkedip, sembilan segmen ekor, pivot bahu/siku/pinggul/lutut. Miko tanpa pakaian dan tanpa sayap di awal.
- Wing mount dan pivot limb terpisah agar nanti perubahan magis dapat dilakukan pada model yang sama. Jangan membuat model baru yang tidak konsisten.

## Modul bersama
- grove.js menyediakan pohon mangga dengan dahan yang benar-benar dapat diinjak, tanaman, buah, hutan berlapis dan bukit; gunakan kembali pada scene yang berlangsung di lokasi sama.
- audio.js memakai cue CORE; music.js menyimpan MUSIC per scene; tidak memakai aset musik eksternal.

## Scene
### Scene 1: The Little Climber (`tree-play`)
- tree-play-scene.js mengatur route memanjat, berpindah dahan, melompat, turun, dan reset. Semua shot mengarah dari clearing, tidak dari belakang pohon.
- tree-play-watch.js membedakan aktivitas film dari reaksi Play. Cabang A dan B memakai koordinat TREES yang sama.

## Belum dikerjakan
- Scene 2–10, Complete Story, AR, Coloring dan Puzzle belum dibuat. Hanya scene yang benar-benar siap didaftarkan ke katalog.
