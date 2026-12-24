// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js; the reading
// page has the same sections, paragraphs and facts as ../reading.js, whose sources it keeps.
export default Object.freeze({
  title: 'Cinderella',
  canvasLabel: 'Dongeng interaktif 3D Cinderella',
  ar: { character: 'Cinderella', place: 'Taruh Cinderella' },
  scenes: {
    hearth: { title: 'Gadis di Dekat Perapian',
      text: 'Cinderella menyapu dan menyikat dari pagi sampai malam. “Lebih cepat, Cinderella!” seru dua kakak tirinya. Tetapi ia selalu tersenyum, dan selalu punya sedikit roti untuk dibagi dengan tikus-tikus.' },
    invitation: { title: 'Undangan Kerajaan',
      text: 'Seorang utusan kerajaan datang berkuda membawa undangan pesta dansa pangeran. “Bolehkah aku ikut?” tanya Cinderella, tetapi ibu tirinya menggeleng.' },
    goodbye: { title: 'Ditinggal Sendiri',
      text: 'Dari kamar kecilnya, Cinderella melihat kereta di depan rumah, siap berangkat ke pesta. Ia melambaikan tangan dengan ramah, walaupun hatinya sedih. Tikus-tikus membawakannya pita, dan bintang pertama mulai bersinar.' },
    godmother: { title: 'Ibu Peri',
      text: 'Di kebun labu, seorang nenek baik hati muncul dalam hujan bintang. “Kau akan pergi ke pesta dansa, sayang!” kata ibu perinya. Ia mengayunkan tongkatnya, lalu sebuah labu menjadi kereta emas, dan dua tikus menjadi kuda yang gagah!' },
    gown: { title: 'Sepatu Kaca',
      text: 'Di tepi kolam yang diterangi bulan, tongkat itu berayun sekali lagi. Cinderella berputar dan berputar, dan gaun lamanya menjadi gaun perak dan emas, lengkap dengan sepatu kaca! “Tetapi pulanglah sebelum tengah malam,” kata ibu perinya, “karena saat itu keajaibannya berakhir.”' },
    ball: { title: 'Pesta Dansa Kerajaan',
      text: 'Semua orang di istana terdiam ketika Cinderella menuruni tangga. “Maukah berdansa denganku?” tanya pangeran, dan sepanjang malam ia tidak berdansa dengan yang lain. Bahkan kakak-kakak tirinya tidak tahu siapa dia!' },
    midnight: { title: 'Tengah Malam!',
      text: '“Sudah tengah malam, keajaibannya berakhir!” seru Cinderella, lalu ia berlari keluar istana. Satu sepatu kacanya terlepas di tangga, tetapi tak ada waktu untuk kembali. Pangeran hanya menemukan sepatu kecil itu, berkilau di anak tangga.' },
    pumpkin: { title: 'Hanya Sebuah Labu',
      text: 'Di jalan hutan, kereta emas kembali menjadi labu, kuda menjadi tikus, dan gaun menjadi baju lamanya. Hanya sepatu kaca kecil yang masih berkilau. Cinderella mendekapnya dan berjalan pulang sambil tersenyum, karena itu malam terindah dalam hidupnya.' },
    slipper: { title: 'Sepatunya Pas',
      text: 'Pangeran pergi dari rumah ke rumah membawa sepatu kaca itu. Sepatu itu terlalu pendek untuk Prunella dan terlalu sempit untuk Marigold, tetapi pas sekali di kaki Cinderella! Lalu ia tersenyum dan mengeluarkan sepatu pasangannya dari saku.' },
    wedding: { title: 'Bahagia Selamanya',
      text: 'Ada lonceng, kue, dan mawar di pernikahan kerajaan. Ibu tiri dan anak-anaknya meminta maaf, dan Cinderella memaafkan mereka dengan senyum hangat. Ibu peri memenuhi taman dengan bintang, dan mereka semua hidup bahagia selamanya!' },
  },
  reading: {
    title: 'Cinderella',
    sections: [
      { heading: 'Gadis di dekat perapian', paragraphs: [
        'Pada zaman dahulu ada seorang gadis baik hati yang tinggal bersama ibu tiri dan dua kakak tirinya, Prunella dan Marigold. Ia menyapu, menyikat, dan memasak dari pagi sampai malam. Sore hari ia duduk di dekat abu perapian yang hangat, maka mereka memanggilnya Cinderella, si gadis abu.',
        'Pekerjaannya berat, tetapi Cinderella tetap ceria. Ia bernyanyi untuk sapunya, dan selalu menyimpan sedikit roti untuk teman-temannya, para tikus.',
      ] },
      { heading: 'Undangan ke pesta dansa', paragraphs: [
        'Suatu hari utusan kerajaan meniup terompetnya di gerbang. Pangeran akan mengadakan pesta dansa! “Bolehkah aku ikut?” tanya Cinderella. Tetapi ibu tirinya menggeleng.',
        'Sore itu Cinderella memandang dari jendela kecilnya. Kereta sudah siap di depan rumah, dan kakak-kakak tirinya sudah di dalamnya dengan gaun terbaik mereka. Ia melambaikan tangan, walaupun hatinya sedih.',
      ] },
      { heading: 'Ibu peri', paragraphs: [
        'Cinderella pergi ke kebun labu dan duduk di bawah bintang-bintang. Lalu bintang berjatuhan seperti hujan, dan di tengahnya berdiri seorang nenek baik hati dengan sebatang tongkat. “Aku ibu perimu,” katanya, “dan kau akan pergi ke pesta dansa!”',
        'Sriing! Sebuah labu membesar menjadi kereta emas, dan dua tikus menjadi kuda yang gagah. Sriing! Gaun lama Cinderella menjadi gaun perak dan emas, dan di kakinya berkilau sepasang sepatu kaca.',
        '“Pulanglah sebelum tengah malam,” kata ibu perinya, “karena saat itu keajaibannya berakhir.”',
      ] },
      { heading: 'Tengah malam di istana', paragraphs: [
        'Ketika Cinderella menuruni tangga istana, semua orang terdiam. Pangeran membungkuk dan mengajaknya berdansa, dan mereka berdansa sepanjang malam. Ia begitu bahagia sampai lupa waktu.',
        'Dong! Jam besar mulai berdentang dua belas kali. Cinderella berlari menuruni tangga secepat mungkin, dan satu sepatu kacanya terlepas. Pangeran menemukannya berkilau di tangga, tetapi gadis itu sudah pergi.',
        'Di jalan hutan, keretanya kembali menjadi labu, dan gaunnya menjadi baju lama. Hanya sepatu kecil yang satu lagi yang masih bersamanya.',
      ] },
      { heading: 'Sepatunya pas', paragraphs: [
        'Pangeran pergi dari rumah ke rumah membawa sepatu kaca itu. Sepatu itu terlalu pendek untuk Prunella dan terlalu sempit untuk Marigold. Lalu Cinderella mencobanya, dan pas sekali! Sambil tersenyum, ia mengeluarkan sepatu pasangannya dari saku.',
        'Tak lama kemudian lonceng berbunyi untuk pernikahan di taman istana. Ibu tiri dan kakak-kakak tirinya meminta maaf, dan Cinderella memaafkan mereka sepenuh hati. Dan mereka semua hidup bahagia selamanya.',
      ] },
    ],
    factsHeading: 'Fakta seru tentang dongeng ini',
    facts: [
      'Cerita kami mengikuti penulis Prancis Charles Perrault, yang menerbitkan “Cendrillon” pada tahun 1697. Labu, ibu peri, dan sepatu kaca adalah gagasannya!',
      'Orang di seluruh dunia menceritakan kisah seperti ini. Pada tahun 1893 Marian Roalfe Cox membuat buku tentang 345 cerita semacam itu.',
      'Di Tiongkok, kisah Ye Xian sudah ditulis lebih dari 1.100 tahun lalu. Ia ditolong ikan ajaib, dan ia kehilangan sepatu emas.',
      'Kisah yang lebih tua lagi diceritakan penulis Yunani Strabo sekitar 2.000 tahun lalu. Dalam kisah itu, seekor elang mencuri sandal seorang gadis dan menjatuhkannya ke pangkuan seorang raja.',
      'Cinderella juga menari di panggung. Balet karya Sergei Prokofiev pertama kali dipentaskan di Moskwa pada tahun 1945.',
    ],
  },
});
