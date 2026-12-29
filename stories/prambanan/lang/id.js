// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js; the reading
// page has the same sections, paragraphs and facts as ../reading.js, whose sources it keeps.
export default Object.freeze({
  title: 'Candi Prambanan: 1000 Candi dalam 1 Malam',
  canvasLabel: 'Legenda interaktif 3D Candi Prambanan: 1000 Candi dalam 1 Malam',
  ar: { character: 'Prambanan', place: 'Taruh Prambanan' },
  scenes: {
    garden: { title: 'Taman Rara',
      text: 'Dahulu kala di Jawa, hiduplah putri yang baik hati dan cerdik bernama Rara Jonggrang. Ia sangat menyayangi taman dan rumahnya.',
      narration: [
        "Dahulu kala di Jawa, Putri Rara Jonggrang sangat menyayangi tamannya.",
        "Ia menyodorkan daun segar kepada rusa yang lapar.",
        "Rusa menghabiskan daunnya. Rara pun menghampiri teman-temannya.",
        "Gamelan mulai berbunyi, dan teman-teman Rara bersiap menari.",
        "Mereka menari bersama di bawah sinar matahari pagi.",
        "Di luar gerbang, rombongan kerajaan mendekat.",
        "Rara menoleh untuk melihat siapa yang datang ke istananya.",
      ] },
    proposal: { title: 'Lamaran Sang Pangeran',
      text: 'Suatu hari, pangeran sakti bernama Bandung Bondowoso datang ke istana. Ia meminta Rara menikah dengannya. Tetapi Rara tidak mau.',
      narration: [
        "Pangeran Bandung Bondowoso tiba di istana.",
        "Ia membungkuk memberi hormat kepada Putri Rara Jonggrang.",
        "Sang pangeran ingin menanyakan sesuatu kepada Rara.",
        "“Rara, maukah kau menikah denganku?” tanya Bandung.",
        "Rara mendengarkan, lalu senyumnya memudar.",
        "Ia menunduk dan perlahan berpaling.",
        "Rara melangkah pergi. Ia tidak mau menikah dengan Bandung.",
      ] },
    condition: { title: 'Seribu Candi',
      text: 'Rara mendapat akal yang cerdik. “Bangunkan aku seribu candi dalam satu malam, sebelum matahari terbit.” Bandung berkata, “Aku sanggup!”',
      narration: [
        "Rara berjalan di tepi kolam teratai sambil berpikir.",
        "Langkahnya melambat. Bagaimana ia akan menjawab Bandung?",
        "Rara berhenti. Ia mendapat ide!",
        "“Bangunkan aku seribu candi,” kata Rara kepada Bandung.",
        "“Candi-candi itu harus selesai dalam satu malam, sebelum matahari terbit.”",
        "Bandung mengangguk. “Aku sanggup!”",
        "Rara memandang Bandung yang menyanggupi tantangannya.",
      ] },
    summon: { title: 'Memanggil Makhluk Halus',
      text: 'Ketika malam tiba, Bandung duduk diam dan memanggil para makhluk halus. Satu per satu, mereka bangkit untuk membantunya.',
      narration: [
        "Malam tiba, dan bulan terbit di atas bukit.",
        "Bandung duduk diam dengan mata terpejam.",
        "Dari tempat duduknya di atas batu, ia memanggil para makhluk halus.",
        "Cahaya biru mulai berpendar di tanah.",
        "Makhluk halus pertama muncul dari cahaya itu.",
        "Satu per satu, yang lain muncul di sekeliling Bandung.",
        "Mereka membungkuk kepada Bandung, siap membantunya.",
      ] },
    builders: { title: 'Pembangun Tengah Malam',
      text: 'Para makhluk halus mengangkat batu-batu berat di udara. Candi demi candi berdiri di bawah sinar bulan.' },
    worry: { title: 'Rara Cemas',
      text: 'Rara mengintip dari serambi sebuah rumah di desa. Candinya banyak sekali, sebentar lagi genap seribu! Lalu ia mendapat akal.' },
    'false-dawn': { title: 'Fajar Palsu',
      text: 'Rara membangunkan seisi desa. Mereka menumbuk padi dan membakar jerami sampai langit memerah. Ayam jantan pun berkokok, “Kukuruyuk!”' },
    flee: { title: 'Makhluk Halus Kabur',
      text: 'Para makhluk halus mengira pagi sudah tiba. Mereka menjatuhkan batu-batu dan terbang pergi. Candi yang terakhir belum selesai.' },
    statue: { title: 'Candi Keseribu',
      text: 'Bandung hanya menghitung 999 candi. Dalam legenda, Rara berubah menjadi arca batu, yang keseribu.' },
    today: { title: 'Prambanan Kini',
      text: 'Kini, orang dari seluruh dunia datang ke Prambanan. Mereka memandang candi-candi itu dan mengenang sang putri yang cerdik.' },
  },
  reading: {
    title: 'Candi Prambanan: 1000 Candi dalam 1 Malam',
    sections: [
      {
        heading: 'Taman Rara',
        paragraphs: [
          'Dahulu kala di Jawa, hiduplah putri yang baik hati dan cerdik bernama Rara Jonggrang. Ia menyayangi rumahnya, sebuah istana dengan pendopo dan taman teratai. Setiap pagi ia memberi makan rusa dan menari bersama teman-temannya diiringi gamelan.',
        ],
      },
      {
        heading: 'Syarat dari sang putri',
        paragraphs: [
          'Suatu hari, pangeran sakti bernama Bandung Bondowoso datang ke istana, memberi hormat, dan meminta Rara menikah dengannya.',
          'Rara tidak mau menikah dengan Bandung. Sambil berjalan di tepi kolam teratai, ia mendapat akal cerdik: sebuah syarat yang menurutnya tak mungkin dipenuhi. Bandung harus membangun seribu candi dalam satu malam dan menyelesaikannya sebelum matahari terbit. Bandung berkata, “Aku sanggup!”',
        ],
      },
      {
        heading: 'Pembangun tengah malam',
        paragraphs: [
          'Ketika bulan purnama terbit, Bandung duduk diam di bukit berbatu dan memanggil para makhluk halus. Satu per satu mereka bangkit dari tanah untuk membantunya. Mereka mengangkut batu-batu berat di udara, memasang fondasi, dan menyusun balok batu berukir. Menara demi menara berdiri di bawah sinar bulan.',
          'Rara mengintip dari serambi sebuah rumah di desa. Para makhluk halus membangun jauh lebih cepat dari yang ia bayangkan. Sebentar lagi akan ada seribu candi. Lalu ia mendapat akal.',
        ],
      },
      {
        heading: 'Fajar palsu',
        paragraphs: [
          'Rara membangunkan seisi desa. Para perempuan menumbuk padi di lesung, pekerjaan yang biasanya dilakukan pada pagi hari, dan membakar tumpukan jerami di tepi sawah sehingga langit timur memerah jingga. Suara lesung menggema di seluruh sawah, dan ayam jantan mulai berkokok.',
          'Di candi terakhir dekat sungai, para makhluk halus melihat cahaya dan mendengar suara itu. Mereka mengira matahari akan terbit. Mereka menjatuhkan batu-batu dan terbang pergi, meninggalkan candi terakhir yang belum selesai.',
        ],
      },
      {
        heading: 'Candi keseribu',
        paragraphs: [
          'Saat fajar, Bandung menghitung candi-candi itu. Jumlahnya hanya 999. Ketika ia tahu Rara telah mengelabui para makhluk halus, ia sangat marah. Dalam legenda, Rara berubah menjadi arca batu, dan ia dihitung sebagai candi yang keseribu.',
          'Orang menceritakan kisah ini tentang arca seorang perempuan di Prambanan. Di candi yang sebenarnya, arca itu menggambarkan Durga, seorang dewi Hindu. Sang putri dan para pembangun tengah malam berasal dari cerita rakyat.',
        ],
      },
      {
        heading: 'Prambanan kini',
        paragraphs: [
          'Kini, orang dari seluruh dunia datang ke Prambanan. Para pemandu menceritakan kisah lama itu, dan anak-anak memandang candi-candi yang tinggi sambil mengenang sang putri yang cerdik.',
        ],
      },
    ],
    factsHeading: 'Fakta seru tentang Prambanan',
    facts: [
      'Kompleks Candi Prambanan berdiri dekat perbatasan Yogyakarta dan Jawa Tengah, di Pulau Jawa.',
      'Kompleks utama Prambanan dirancang dengan 240 candi. Sebagian sudah dipugar, sebagian lagi masih berupa reruntuhan.',
      'Tiga candi Hindu utamanya dipersembahkan untuk Siwa, Wisnu, dan Brahma. Relief batunya menggambarkan adegan dari Ramayana.',
      'Kawasan Warisan Dunia ini juga mencakup Candi Sewu, kompleks candi Buddha di dekatnya.',
      'UNESCO memasukkan Kompleks Candi Prambanan ke dalam Daftar Warisan Dunia pada tahun 1991.',
    ],
  },
});
