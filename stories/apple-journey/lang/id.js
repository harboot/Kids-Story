// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js.
export default Object.freeze({
  title: 'Perjalanan Sebutir Apel di Tubuh',
  canvasLabel: 'Cerita interaktif 3D Perjalanan Sebutir Apel di Tubuh',
  ar: { character: 'organ tubuh', place: 'Taruh Tubuh' },
  reading: {
    title: 'Perjalanan Sebutir Apel di Tubuh',
    sections: [
      { heading: 'Gigitan pertama', paragraphs: [
        'Suatu hari yang cerah, Raka memetik apel merah mengilap dan mencucinya. Kriuk! Keluarlah Pipo, sepotong apel kecil yang ceria.',
        'Di dalam mulut, gigi mengunyah dan lidah menggulung Pipo sampai lembut dan mudah ditelan.',
      ] },
      { heading: 'Turun ke perut', paragraphs: [
        'Glek! Cincin-cincin lembut di kerongkongan meremas dan mendorong Pipo sampai ke bawah.',
        'Cebur! Di perut yang hangat dan bergoyang, Pipo diaduk sampai semuanya selembut sup.',
      ] },
      { heading: 'Labirin vitamin', paragraphs: [
        'Di usus halus yang panjang dan berkelok, jari-jari kecil yang lembut menangkap vitamin dan tenaga manis. Pipo berubah jadi emas!',
      ] },
      { heading: 'Keliling tubuh', paragraphs: [
        'Pipo emas naik perahu merah menyusuri sungai darah, melewati jantung yang berdetak, lalu naik ke otak yang pintar, tempat lampu-lampu kecil berkelip.',
      ] },
      { heading: 'Dadah, lalu bermain', paragraphs: [
        'Sisa apel terus ke usus besar, yang menyerap air terakhir. Sisanya menjadi gepeng dan cokelat, lalu melambai pamit. Siram!',
        'Bagaimana dengan Pipo emas? Lari, lompat, hore! Pipo menjadi tenaga untuk Raka bermain. Terima kasih, apel kecil!',
      ] },
    ],
    factsHeading: 'Tahukah Kamu?',
    facts: [
      'Pencernaan dimulai di mulut: air liur mulai memecah makanan saat kamu mengunyah.',
      'Makanan tidak sekadar jatuh ke perut. Otot mendorongnya, remas demi remas.',
      'Usus halus disebut halus karena sempit, bukan karena pendek. Pada orang dewasa panjangnya beberapa meter.',
      'Sebagian besar gizi dari makanan masuk ke darah lewat usus halus.',
      'Usus besar mengambil kembali air, dan bakteri baik di sana membantu mengurus sisanya.',
      'Serat di kulit buah tidak dicerna. Serat membantumu buang air besar dengan nyaman.',
      'Jantungmu kira-kira sebesar kepalan tanganmu, dan memompa darah siang dan malam.',
      'Otak anak kecil sangat lapar: pada usia sekitar 4 tahun, otak memakai kira-kira 4 dari setiap 10 bagian tenaga tubuh.',
      'Cuci buah di bawah air mengalir sebelum dimakan.',
    ],
  },
  scenes: {
    bite: { title: 'Gigitan Pertama',
      text: 'Raka memetik apel merah yang mengilap, lalu mencucinya. Kriuk! Keluarlah Pipo, sepotong apel kecil yang ceria, siap berpetualang jauh.' },
    mouth: { title: 'Kunyah, Kunyah! (Mulut)',
      text: 'Kres, kres! Gigi mengunyah, dan lidah menggulung Pipo berputar-putar. Sekarang ia lembut dan mudah ditelan.' },
    slide: { title: 'Seluncuran Panjang (Kerongkongan)',
      text: 'Glek! Pipo meluncur di seluncuran yang panjang. Cincin-cincin lembut meremas dan mendorongnya sampai ke perut.' },
    stomach: { title: 'Kolam Perut (Lambung)',
      text: 'Byur! Perut itu kolam hangat yang bergoyang. Ia mengaduk dan mengaduk sampai semuanya selembut bubur.' },
    'small-intestine': { title: 'Labirin Vitamin (Usus Halus)',
      text: 'Wah, labirin yang panjang dan berkelok! Jari-jari kecil yang lembut menangkap vitamin dan tenaga manis dari apel.' },
    blood: { title: 'Sungai Merah (Pembuluh Darah)',
      text: 'Ayo naik! Pipo menumpang perahu bulat merah menyusuri sungai yang mengalir ke seluruh tubuh.' },
    heart: { title: 'Dug, Dug, Dug (Jantung)',
      text: 'Dug-dug, dug-dug! Jantung yang kuat memompa sungai itu siang dan malam, bahkan saat kamu tidur.' },
    brain: { title: 'Si Pintar (Otak)',
      text: 'Di otak yang pintar, lampu-lampu kecil berkelip. Pipo membawa tenaga untuk berpikir, bermimpi, dan mengingat.' },
    'large-intestine': { title: 'Dadah, Sisa Makanan (Usus Besar)',
      text: 'Tubuh menyerap air terakhir. Yang tidak diperlukan menjadi gepeng dan cokelat, lalu melambai pamit. Siram!' },
    play: { title: 'Tenaga Bermain',
      text: 'Lari, lompat, hore! Sekarang Pipo menjadi tenaga di dalam tubuh Raka. Terima kasih, apel kecil!' },
  },
});
