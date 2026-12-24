// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js; the reading
// page has the same sections, paragraphs and facts as ../reading.js, whose sources it keeps.
export default Object.freeze({
  title: 'Tiga Babi Kecil',
  canvasLabel: 'Cerita interaktif 3D Tiga Babi Kecil',
  ar: { character: 'tiga babi kecil', place: 'Taruh Babi' },
  scenes: {
    farm: { title: 'Pergi Merantau',
      text: 'Dahulu kala, tiga babi kecil tinggal bersama ibunya di peternakan yang cerah. Suatu pagi Ibu berkata, “Kalian sudah besar. Pergilah dan bangun rumah sendiri!”' },
    straw: { title: 'Rumah Jerami',
      text: 'Babi pertama menemukan gerobak penuh jerami keemasan di dekat padang rumput. Ia membangun rumah jerami dalam sekejap sambil ditonton bebek dan kelinci, lalu duduk meniup serulingnya.' },
    sticks: { title: 'Rumah Ranting',
      text: 'Babi kedua mengumpulkan ranting di tepi hutan. Ia membangun rumah ranting berpintu bundar, lalu menari sambil memainkan biolanya.' },
    bricks: { title: 'Rumah Bata',
      text: 'Babi ketiga membeli setumpuk bata dan bekerja sampai larut malam membangun rumah bata yang kokoh. Saudara-saudaranya tertawa, “Kamu terlalu rajin!” Tetapi Penny hanya tersenyum.' },
    huff: { title: 'Huf dan Puf',
      text: 'Datanglah Wolfie si serigala. “Babi kecil, babi kecil, izinkan aku masuk!” “Tidak mau, demi bulu daguku!” Wolfie pun meniup sekuat tenaga, rumah jerami roboh, dan Pip menjerit di tumpukan jerami!' },
    puff: { title: 'Ranting Berjatuhan',
      text: 'Pip berlari ke rumah ranting Pod, tetapi Wolfie datang mengetuk. “Babi-babi kecil, izinkan aku masuk!” Ia meniup sekuat tenaga, rumah ranting ambruk, dan dua babi kecil menjerit di antara ranting.' },
    chase: { title: 'Lari ke Rumah Penny',
      text: 'Pip dan Pod berlari terus sampai ke atas bukit. “Cepat, masuk!” seru Penny. BRAK, pintu tertutup tepat di depan hidung Wolfie!' },
    strong: { title: 'Rumah Bata yang Kokoh',
      text: 'Aman di dalam rumah bata, tiga babi kecil mengintip dari jendela. Wolfie meniup dan meniup lagi, tetapi rumah bata itu tidak bergerak sedikit pun. Kasihan Wolfie, napasnya sampai habis!' },
    chimney: { title: 'Lewat Cerobong',
      text: 'Wolfie memanjat ke atap dan meluncur lewat cerobong asap, wuss! Byur, ia jatuh tepat ke dalam bak besar penuh busa sabun! Tiga babi kecil tertawa terpingkal-pingkal.' },
    dinner: { title: 'Teman Makan Malam',
      text: 'Lalu perut Wolfie berbunyi keras sekali. “Maaf,” katanya, “aku hanya lapar, dan aku tidak punya teman.” Tiga babi kecil dan Ibu Babi pun berbagi sup hangat dengannya, dan sejak malam itu mereka bersahabat.' },
  },
  reading: {
    title: 'Tiga Babi Kecil',
    sections: [
      { heading: 'Tiga rumah kecil', paragraphs: [
        'Suatu pagi yang cerah, Ibu Babi berkata kepada Pip, Pod, dan Penny bahwa mereka sudah cukup besar untuk membangun rumah sendiri. Pip menemukan gerobak jerami di padang rumput. Ia cepat-cepat membangun rumah, lalu duduk meniup serulingnya sambil ditonton bebek dan kelinci.',
        'Di tepi hutan, Pod mengumpulkan ranting dan membangun rumah berpintu bundar. Ia merayakannya dengan menari dan bermain biola. Penny membeli bata dan bekerja sampai larut malam. Saudara-saudaranya menggodanya karena lama sekali, tetapi ia tersenyum dan terus membangun.',
      ] },
      { heading: 'Huf dan puf', paragraphs: [
        'Wolfie datang ke pintu Pip dan minta diizinkan masuk. Pip menolak. Wolfie menarik napas dalam-dalam dan meniup rumah jerami sampai roboh. Pip merangkak keluar dari tumpukan dan berlari ke rumah Pod.',
        'Wolfie mengikutinya ke hutan. Ia meniup lagi sekuat tenaga, dan ranting-ranting berjatuhan. Kedua babi itu berlari sampai ke atas bukit, ke rumah bata Penny. Penny membiarkan mereka masuk dan membanting pintu tepat di depan hidung Wolfie!',
      ] },
      { heading: 'Kejutan di cerobong', paragraphs: [
        'Wolfie meniup sekeras-kerasnya, tetapi rumah bata itu tetap berdiri kokoh. Dengan napas tersengal, ia memanjat ke atap dan meluncur lewat cerobong asap. Ia tercebur ke dalam bak penuh busa sabun!',
        'Babi-babi itu tertawa melihat Wolfie berselimut busa. Lalu perutnya berbunyi. Ia meminta maaf dan bercerita bahwa ia lapar dan tidak punya teman.',
      ] },
      { heading: 'Teman makan malam', paragraphs: [
        'Pip, Pod, Penny, dan Ibu Babi mengajak Wolfie berbagi sup hangat. Mereka berlima makan malam bersama, dan sejak sore itu mereka bersahabat.',
      ] },
    ],
    factsHeading: 'Fakta seru tentang versi lama dongeng ini',
    facts: [
      'Pengumpul cerita rakyat Joseph Jacobs memasukkan satu versi cerita ini ke dalam bukunya, English Fairy Tales.',
      'Dalam versi itu, babi kedua membangun rumah dari semak furze, yang juga disebut gorse.',
      'Versi lama itu punya petualangan tambahan dengan lobak dan apel setelah serigala gagal merobohkan rumah bata.',
    ],
  },
});
