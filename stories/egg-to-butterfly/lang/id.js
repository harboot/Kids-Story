// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js; the reading
// page has the same sections, paragraphs and facts as ../reading.js, whose sources it keeps.
export default Object.freeze({
  title: 'Metamorfosis Kupu-Kupu',
  canvasLabel: 'Cerita interaktif 3D Metamorfosis Kupu-Kupu',
  ar: { character: 'Mila si ulat', place: 'Taruh Mila' },
  scenes: {
    egg: { title: 'Telur Mungil',
      text: 'Di bawah daun hijau, seekor kupu-kupu meninggalkan sebutir telur mungil. Ssst! Ada makhluk kecil sekali yang sedang tumbuh di dalamnya.',
      narration: ['Seekor kupu-kupu raja terbang di taman pada pagi hari.','Ia mendekati daun milkweed.','Kupu-kupu itu berpegangan di bawah daun.','Ia meninggalkan sebutir telur mungil di sana.','Lalu ia terbang ke sebuah bunga.','Cahaya matahari menyinari telur kecil itu.','Di dalamnya, seekor ulat mungil sedang tumbuh.'] },
    hatch: { title: 'Halo, Dunia!',
      text: 'Krek, krek, pop! Seekor ulat mungil merayap keluar. Namanya Mila, dan ia lapar.',
      narration: ['Beberapa hari kemudian, telur kecil itu mulai bergoyang.','Ada yang menggigiti lubang dari dalam.','Pop! Seekor ulat mungil mengintip keluar.','Namanya Mila, dan ia melihat ke sekeliling.','Mila lapar dan memakan sebagian cangkang telurnya.','Ia merayap keluar dan menyusuri daun.','Halo, Mila! Hidupmu sebagai ulat telah dimulai.'] },
    feast: { title: 'Nyam, Nyam, Nyam',
      text: 'Nyam, nyam, nyam! Mila makan daun milkweed sepanjang hari. Itu satu-satunya makanan yang ia suka.',
      narration: ['Mila merayap di atas daun milkweed.','Ia mengambil gigitan pertamanya.','Nyam! Daunnya terasa enak.','Mila terus makan menyusuri daun.','Ia membuat lubang-lubang kecil saat mengunyah.','Tubuhnya menjadi lebih bulat setelah makan.','Sekarang Mila beristirahat dengan perut kenyang.'] },
    growing: { title: 'Baju yang Lebih Besar',
      text: 'Aduh, kulitnya kekecilan! Mila menggeliat keluar dari kulit lamanya, dan sekarang ia besar dan belang-belang.',
      narration: ['Mila merayap di sepanjang batang bambu.','Kulit lamanya sudah terlalu kecil.','Ia diam beristirahat sebelum kulitnya terbuka.','Kulit lama itu mulai terbelah.','Mila mulai menggeliat keluar.','Ia meninggalkan kulit kosongnya.','Sekarang Mila lebih besar dan belang-belang!'] },
    rain: { title: 'Sembunyi dari Burung',
      text: 'Tik, tik! Seekor burung lapar sedang mencari makan siang. Cepat, Mila, sembunyi di bawah daun!',
      narration: ['Hujan turun saat Mila berjalan di sepanjang dahan.','Setetes air hujan jatuh di kepalanya.','Bayangan lewat: seekor burung lapar ada di dekatnya.','Cepat! Mila bersembunyi di bawah daun.','Burung mencari makanan, tetapi Mila diam tak bergerak.','Tetes air bergulir dari daun dan memercik burung.','Burung terbang pergi, lalu pelangi muncul.'] },
    hanging: { title: 'Bergantung Terbalik',
      text: 'Mila sudah kenyang. Ia memanjat tinggi, memintal sedikit sutra, lalu bergantung terbalik seperti huruf J.',
      narration: ['Mila memanjat tinggi di sepanjang dahan pohon.','Ia berhenti sejenak dalam cahaya senja.','Ia bergerak ke sisi bawah ranting.','Mila memintal bantalan sutra kecil.','Ia berpegangan padanya dengan kaki belakang.','Perlahan ia melepas pegangan lain dan bergantung terbalik.','Tubuhnya melengkung menyerupai huruf J.'] },
    chrysalis: { title: 'Kantong Tidur Hijau',
      text: 'Mila membuat kepompong hijau berbintik emas. Siang dan malam berlalu, dan di dalamnya ia sedang berubah.' },
    emerge: { title: 'Sayap yang Kusut',
      text: 'Pop! Keluarlah seekor kupu-kupu. Sayapnya basah dan kusut, jadi ia menunggu matahari mengeringkannya.' },
    flight: { title: 'Terbang Pertama',
      text: 'Satu, dua, tiga, terbang! Mila menari di atas padang rumput dan mengisap nektar manis dari bunga.' },
    circle: { title: 'Telur Mungil yang Baru',
      text: 'Di tepi danau yang tenang, saat bulan terbit, Mila meninggalkan sebutir telur mungil di bawah daun hijau. Dan cerita pun dimulai lagi.' },
  },
  reading: {
    title: 'Metamorfosis Kupu-Kupu',
    sections: [
      { heading: 'Sebutir telur mungil', paragraphs: [
        'Pagi-pagi sekali, seekor kupu-kupu meninggalkan sebutir telur mungil di bawah daun hijau. Ada makhluk kecil sekali yang sedang tumbuh di dalamnya.',
        'Krek, krek, pop! Keluarlah seekor ulat kecil bernama Mila. Otto si siput datang menyapa.',
      ] },
      { heading: 'Nyam, nyam, nyam', paragraphs: [
        'Mila makan daun milkweed sepanjang hari. Ia tumbuh begitu cepat sampai kulitnya kekecilan, lalu ia menggeliat keluar dan menjadi besar dan belang-belang.',
        'Pada suatu hari hujan, seekor burung lapar datang mencari makan siang. Mila bersembunyi di bawah daun bundar dan diam tak bergerak sampai burung itu pergi.',
      ] },
      { heading: 'Kantong tidur hijau', paragraphs: [
        'Setelah kenyang, Mila memanjat tinggi, memintal sedikit sutra, dan bergantung terbalik seperti huruf J.',
        'Lalu ia menjadi kepompong hijau berbintik emas. Siang dan malam berlalu, dan di dalamnya ia sedang berubah.',
      ] },
      { heading: 'Waktunya terbang', paragraphs: [
        'Pop! Keluarlah seekor kupu-kupu dengan sayap yang basah dan kusut. Ia menunggu matahari mengeringkannya. Satu, dua, tiga, terbang!',
        'Mila menari di atas padang rumput dan mengisap nektar manis. Lalu ia terbang ke danau yang tenang dan, saat bulan terbit, meninggalkan sebutir telur mungil di bawah daun hijau. Dan cerita pun dimulai lagi.',
      ] },
      { heading: 'Pelan tapi pasti', paragraphs: [
        'Tumbuh itu butuh waktu, bagi kupu-kupu dan juga bagi anak-anak. Bersabarlah, dan bersikaplah lembut kepada hewan kecil.',
      ] },
    ],
    factsHeading: 'Tahukah Kamu?',
    facts: [
      'Mila adalah kupu-kupu raja (monarch). Ulat kupu-kupu raja hanya makan satu jenis tumbuhan: milkweed.',
      'Telur kupu-kupu raja menetas setelah sekitar empat hari. Ulatnya sering memakan cangkang telurnya sendiri lebih dulu.',
      'Berat ulat bisa tumbuh sampai hampir 2.000 kali berat telurnya. Ia berganti kulit lima kali.',
      'Kupu-kupu mengecap rasa dengan kakinya, dan minum lewat lidah panjang yang menggulung saat tidak dipakai.',
      'Sebagian kupu-kupu raja terbang sampai 4.800 kilometer untuk melewati musim dingin di tempat yang lebih hangat.',
      'Sayap jingga terangnya memberi tahu burung: jangan makan aku, rasaku tidak enak!',
    ],
  },
});
