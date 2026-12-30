// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js.
export default Object.freeze({
  title: 'Kebiasaan Baik Sehari-hari',
  canvasLabel: 'Cerita interaktif 3D Kebiasaan Baik Sehari-hari',
  ar: { character: 'Momo', place: 'Taruh Momo' },
  reading: {
    cardText: 'Baca cerita sehari Kirana dan Momo, lalu lihat Momo dalam AR.',
    title: 'Kebiasaan Baik Sehari-hari',
    sections: [
      { heading: 'Pagi yang serba pertama', paragraphs: [
        'Momo bangun tergulung selimut seperti lemper. Bersama Kirana ia mencoba lagi, dan sekuntum bunga mekar di kepalanya.',
        'Ia bersembunyi dari brokoli, lalu mencicipinya. Ia menyikat bulunya dengan sikat gigi, sampai Kirana menunjukkan giginya.',
      ] },
      { heading: 'Di lingkungan sekitar', paragraphs: [
        'Di toko roti Momo belajar berkata tolong, maaf, dan terima kasih. Di seluncuran ia menunggu gilirannya.',
        'Di sungai kecil ia mengejar bungkus permen dan membuangnya ke tempat sampah, lalu airnya berkilau lagi.',
      ] },
      { heading: 'Tangan, kue, dan mainan', paragraphs: [
        'Tangan penuh lumpur! Ia mencucinya dengan sabun, sampai ke sela-sela jari, sebelum makan.',
        'Saat piknik ia memotong kuenya agar semua teman kebagian. Saat hujan, semua mainan pulang ke rumahnya.',
      ] },
      { heading: 'Selamat tidur', paragraphs: [
        'Menjelang tidur Kirana membuka buku, dan kejadian sehari itu melayang lewat. Bunga kesepuluh mekar, dan Momo bersinar seperti lampu tidur kecil.',
      ] },
      { heading: 'Sepuluh bunga Momo', paragraphs: [
        'Rapikan tempat tidur. Makan buah dan sayur. Sikat gigi. Ucapkan tolong, maaf, dan terima kasih. Antre.',
        'Buang sampah di tempatnya. Cuci tangan. Berbagi. Rapikan mainan. Tidur tepat waktu.',
      ] },
    ],
    factsHeading: 'Tahukah Kamu?',
    facts: [
      'Menggosok tangan dengan sabun selama minimal 20 detik membantu membuang kuman. Kira-kira selama menyanyikan lagu \u201cSelamat Ulang Tahun\u201d dua kali.',
      'Dokter gigi menganjurkan menyikat gigi dua kali sehari, masing-masing dua menit, dengan pasta gigi berfluorida.',
      'Anak usia 3 sampai 5 tahun perlu tidur sekitar 10 sampai 13 jam sehari, termasuk tidur siang.',
      'Buah dan sayur memberi tubuhmu vitamin dan serat, jadi makanlah setiap hari.',
    ],
  },
  scenes: {
    'good-morning': { title: 'Selamat Pagi, Momo!',
      text: 'Pagi-pagi, Kirana melipat selimutnya. Momo malah tergulung di dalamnya! Ups, ayo coba lagi.',
      narration: ["Sinar pagi memenuhi kamar Kirana.","Apa yang bergerak di dalam selimut?","Momo muncul, tergulung di dalamnya!","Ups! Momo berputar hingga bebas dari selimut.","Kirana dan Momo mencoba melipatnya bersama.","Satu lipatan, lalu satu lagi. Selimutnya rapi!","Sekuntum bunga mekar. Selamat pagi, Momo!"] },
    breakfast: { title: 'Sarapan Pelangi',
      text: 'Momo bersembunyi dari brokoli. Kirana membuat pelangi dari buah dan sayur! Satu gigitan kecil, kriuk, ternyata enak!',
      narration: ["Kirana menawarkan brokoli kepada Momo.","Oh! Momo bersembunyi di balik keranjang.","Ia mengintip untuk melihat apa yang Kirana lakukan.","Kirana menyusun buah dan sayuran.","Merah, jingga, kuning, hijau: pelangi!","Momo mendekat untuk mencoba sedikit.","Kriuk! Ternyata enak. Sekuntum bunga mekar!"] },
    brush: { title: 'Sikat, Sikat, Sikat',
      text: 'Bukan rambutmu, Momo! Sikat berputar pelan-pelan, sampai semua gigi berkilau.',
      narration: ["Momo memegang sikat gigi. Untuk rambutnya?","Kirana masuk ke kamar mandi.","Ia tersenyum: sikat itu untuk gigi!","Momo melompat mendekat untuk menyikat bersama.","Mereka menyiapkan pasta gigi.","Sikat mereka bergerak berputar-putar.","Setelah berkumur, gigi mereka bersinar!"] },
    'magic-words': { title: 'Kata-Kata Ajaib',
      text: 'Ups, rotinya menggelinding! "Maaf," kata Momo. "Tolong" dan "terima kasih" juga kata ajaib.',
      narration: ["Momo dan Kirana berjalan melewati toko roti.","Ups! Roti-rotinya menggelinding.","Maaf, kata Momo.","Kirana dan pembuat roti mengumpulkan roti yang jatuh.","Bersama-sama mereka menaruhnya di peti burung.","Tolong, kata Momo saat meminta roti baru.","Terima kasih! Kata-kata baik membuat semua tersenyum."] },
    'my-turn': { title: 'Giliranku, Giliranmu',
      text: 'Semua ingin meluncur! Satu per satu mereka antre. Sekarang giliran Momo, wiii!' },
    river: { title: 'Sungai Kecil yang Bersih',
      text: 'Wusss, bungkusnya terbang! Momo menangkapnya dan memasukkannya ke tempat sampah. Ikan-ikan kecil bersorak.' },
    wash: { title: 'Tangan Berbusa',
      text: 'Tangan penuh lumpur! Gosok sabun ke sela-sela jari, lalu bilas. Sekarang kita siap makan.' },
    share: { title: 'Sepotong untuk Semua',
      text: 'Satu kue besar, banyak teman. Momo memotongnya agar semua kebagian, dan rasanya malah lebih enak.' },
    tidy: { title: 'Mainan Pulang',
      text: 'Balok ke kotak, beruang ke rak. Tut-tut! Semua mainan punya rumah.' },
    'good-night': { title: 'Selamat Tidur, Momo',
      text: 'Satu halaman lagi, satu kuap besar. Berselimut hangat, Momo yang mengantuk bersinar lembut. Selamat tidur, sampai besok!' },
  },
});
