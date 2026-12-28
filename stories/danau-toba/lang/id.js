// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js; the reading
// page has the same sections, paragraphs and facts as ../reading.js, whose sources it keeps.
export default Object.freeze({
  title: 'Legenda Danau Toba',
  canvasLabel: 'Legenda interaktif 3D Legenda Danau Toba',
  ar: { character: 'ikan emas', place: 'Taruh Ikan' },
  scenes: {
    fishing: { title: 'Ikan Emas',
      text: 'Dahulu kala, seorang petani miskin bernama Toba hidup sebatang kara. Suatu pagi yang berkabut, ia pergi memancing dan mendapat seekor ikan emas yang berkilau.',
      narration: [
        'Dahulu kala, petani bernama Toba hidup sendirian.',
        'Suatu pagi berkabut, ia melempar kailnya.',
        'Ia menunggu dengan sabar di tepi sungai.',
        'Byur! Ada yang menarik kuat sekali!',
        'Seekor ikan emas jatuh ke keranjangnya.',
        'Toba berjongkok untuk melihatnya.',
        'Belum pernah ia melihat yang seindah itu.',
      ] },
    promise: { title: 'Sebuah Janji',
      text: 'Ikan emas itu berubah menjadi perempuan yang baik hati. Ia mau menikah dengan Toba asalkan Toba berjanji tak akan pernah menyebutnya ikan. Toba pun berjanji.',
      narration: [
        'Sore itu, Toba membawa ikan itu pulang.',
        'Ia memasukkannya ke dalam tempayan air.',
        'Air itu mulai berkilau seperti emas.',
        'Ikan itu naik ke udara...',
        '...lalu menjadi perempuan yang baik hati!',
        '“Aku mau tinggal, asal jangan sebut aku ikan.”',
        '“Aku berjanji,” kata Toba.',
      ] },
    home: { title: 'Rumah yang Bahagia',
      text: 'Tak lama kemudian lahirlah anak mereka, Samosir. Ia suka tertawa, suka bermain, dan selalu saja lapar.',
      narration: [
        'Lalu lahirlah anak mereka, Samosir.',
        'Ia berlari kecil ke pelukan ibunya.',
        'Hari demi hari, Samosir tumbuh besar.',
        'Ia suka mengejar ayam.',
        'Berputar-putar keliling kebun!',
        'Dan ia selalu, selalu lapar.',
        'Nyam, nyam! Rumah yang bahagia.',
      ] },
    lunch: { title: 'Bekal untuk Ayah',
      text: 'Suatu pagi, Ibu membungkus nasi dengan daun pisang. Ia meminta Samosir mengantarkannya kepada ayahnya di ladang.',
      narration: [
        'Suatu pagi, Ibu menyiapkan bekal untuk Ayah.',
        'Nasi itu ia bungkus dengan daun pisang.',
        'Lalu ia memanggil Samosir.',
        'Hmm! Harum sekali nasinya.',
        '“Antarkan ini kepada Ayahmu,” kata Ibu.',
        '“Ayah sedang bekerja di ladang.”',
        'Maka berangkatlah Samosir.',
      ] },
    nibble: { title: 'Satu Suap Saja',
      text: 'Di jalan, nasi itu harum sekali. Samosir duduk di bawah pohon beringin besar dan makan sesuap, lalu sesuap lagi, sampai tinggal sebutir.' },
    'broken-promise': { title: 'Janji yang Dilanggar',
      text: 'Toba membuka daun itu dan hanya melihat sebutir nasi. Ia marah dan berteriak, “Dasar anak ikan!”' },
    warning: { title: 'Kesedihan Ibu',
      text: 'Samosir berlari pulang sambil menangis dan bercerita kepada ibunya. Ibu menjadi sangat sedih, lalu menunjuk bukit yang paling tinggi. “Cepat, naiklah ke sana!”' },
    flood: { title: 'Hujan Lebat',
      text: 'Hujan deras turun. Ibu dan Samosir bergegas menyeberangi jembatan bambu saat sungai meluap dan mulai memenuhi lembah.' },
    lake: { title: 'Danau dan Pulau',
      text: 'Ibu melambaikan tangan, lalu melompat ke air dan menjadi ikan emas lagi. Lembah itu menjadi Danau Toba, dan bukit itu menjadi Pulau Samosir.' },
    island: { title: 'Pulau Samosir',
      text: 'Setiap pagi, seekor ikan emas melompat untuk menyapa. Dan Samosir belajar bahwa janji itu sangat berharga.' },
  },
  reading: {
    title: 'Legenda Danau Toba',
    sections: [
      {
        heading: 'Ikan emas',
        paragraphs: [
          'Dahulu kala, di sebuah lembah di Sumatra Utara, seorang petani miskin bernama Toba hidup sendirian. Ia menggarap ladangnya dan kadang memancing di sungai yang tenang di tengah hutan. Suatu pagi yang berkabut, tali pancingnya menegang. Di ujungnya ada seekor ikan emas yang berkilauan di bawah matahari.',
          'Toba membawa ikan itu pulang ke pondoknya dan menaruhnya di tempayan tanah liat. Malam itu, diterangi lampu minyak, ikan itu berubah menjadi seorang perempuan di depan matanya. Lama-kelamaan mereka ingin menikah. Perempuan itu meminta satu janji: Toba tidak akan pernah mengatakan kepada siapa pun bahwa ia dulu seekor ikan. Toba berjanji, dan mereka pun menikah.',
        ],
      },
      {
        heading: 'Rumah yang bahagia',
        paragraphs: [
          'Tak lama kemudian mereka dikaruniai seorang anak laki-laki bernama Samosir. Begitu bisa berlari, ia berlari ke mana-mana, dan selalu kembali ke pelukan ibunya. Samosir tumbuh menjadi anak periang yang suka tertawa, mengejar ayam, dan bermain di kebun seharian. Ia juga selalu saja lapar.',
        ],
      },
      {
        heading: 'Bekal untuk Ayah',
        paragraphs: [
          'Samosir suka sekali makan dan sering menunda tugasnya. Suatu hari, ketika Toba bekerja di sawah, ibunya membungkus nasi dan lauk dengan daun pisang. Ia meminta Samosir mengantarkan bekal itu kepada ayahnya.',
          'Makanannya harum sekali sehingga Samosir berhenti di bawah pohon beringin besar di tengah jalan. Ia bilang pada dirinya hanya akan makan sesuap. Sesuap menjadi dua, lalu hampir semuanya ia habiskan. Ketika sampai di tempat ayahnya, hanya tersisa sebutir nasi.',
        ],
      },
      {
        heading: 'Janji yang dilanggar',
        paragraphs: [
          'Toba lelah dan lapar. Ketika membuka daun pisang dan melihat sisanya, ia marah besar. “Dasar anak ikan!” teriaknya. Begitu mengucapkan kata-kata itu, ia melanggar janjinya kepada ibu Samosir.',
          'Samosir berlari pulang sambil menangis dan menceritakan apa yang didengarnya. Ibunya memeluknya dengan sangat sedih, sementara awan gelap berkumpul. Ia menunjuk bukit tertinggi di lembah dan menyuruh Samosir segera mendakinya.',
        ],
      },
      {
        heading: 'Danau dan pulau',
        paragraphs: [
          'Samosir dan ibunya menyeberangi jembatan bambu dan mendaki bukit bersama. Hujan lebat mulai turun. Sungai meluap, dan air menyebar ke sawah-sawah dan memenuhi lembah.',
          'Ketika air sudah mengelilingi bukit, ibunya melambaikan tangan kepada Samosir. Lalu ia melompat ke danau dan menjadi ikan emas lagi. Samosir memandangnya berenang menjauh. Dalam legenda, air itu menjadi Danau Toba, dan bukit tempat Samosir berlindung menjadi Pulau Samosir.',
        ],
      },
      {
        heading: 'Pulau Samosir',
        paragraphs: [
          'Dalam cerita kami, Samosir tidak ditinggal sendirian. Para tetangga datang menyeberangi air dengan perahu, dan setiap pagi seekor ikan emas melompat di dekat pantai untuk menyapa. Samosir selalu membalas dengan lambaian. Ia tak pernah lupa pelajaran yang didapatnya: janji itu sangat berharga.',
        ],
      },
    ],
    factsHeading: 'Fakta seru tentang Danau Toba',
    facts: [
      'Danau Toba berada di Sumatra Utara, Indonesia. UNESCO menyebutnya danau kawah vulkanik terbesar di dunia, dengan luas sekitar 1.100 kilometer persegi.',
      'Danau ini mengisi cekungan gunung api raksasa yang disebut kaldera. Letusan dahsyat sekitar 74.000 tahun lalu ikut membentuk cekungan itu.',
      'Samosir adalah pulau sungguhan di danau ini. Setelah letusan, sebagian dasar kaldera terangkat dan membentuk pulau itu.',
      'Kedalaman danau ini sekitar 505 meter di titik terdalamnya.',
      'Kawasan ini adalah rumah masyarakat Batak. Rumah kayu adat Batak Toba yang mengilhami desa dalam cerita berdiri di atas tiang dan beratap melengkung.',
    ],
  },
});
