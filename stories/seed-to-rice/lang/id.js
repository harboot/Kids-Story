// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js; the reading
// page has the same sections, paragraphs and facts as ../reading.js, whose sources it keeps.
export default Object.freeze({
  title: 'Proses Padi Menjadi Nasi',
  canvasLabel: 'Cerita interaktif 3D Proses Padi Menjadi Nasi',
  ar: { character: 'truk beras', place: 'Taruh Truk' },
  scenes: {
    'seed-shop': { title: 'Toko Benih',
      text: 'Selamat pagi! Pak Tani dan Shania ada di toko benih. Pak Tani memeriksa benih keemasan dan membeli senampan bibit padi yang hijau.',
      narration: ["Selamat pagi! Pak Tani dan Shania pergi ke toko benih.","Mereka menyapa penjaga toko.","Pak Tani mengambil segenggam benih padi keemasan.","Ia memeriksanya, lalu menjatuhkan benih kembali.","Penjaga toko memberikan senampan bibit padi hijau.","Pak Tani membayar bibit itu.","Ia membawa nampan ke gerobak, siap menuju sawah."] },
    planting: { title: 'Menanam Padi',
      text: 'Cipak! Pak Tani menanam bibit hijau berbaris-baris. Padi senang berdiri di air berlumpur yang hangat.',
      narration: ["Shania membawa nampan bibit ke sawah.","Ia meletakkannya di atas pematang.","Pak Tani mengambil beberapa bibit padi.","Cipak! Ia melangkah ke air berlumpur yang hangat.","Ia menanam bibit itu dengan hati-hati dalam satu baris.","Baris-baris bibit hijau memenuhi sawah.","Mereka melihat padi yang baru ditanam bersama."] },
    harvest: { title: 'Waktu Panen',
      text: 'Minggu demi minggu berlalu, dan sawah hijau menjadi keemasan. Saatnya memotong padi dan mengisi karung!',
      narration: ["Minggu demi minggu, padi tumbuh di sawah.","Padi hijau menjadi matang dan keemasan.","Pak Tani memotong padi yang matang.","Shania membantu mengumpulkan batang padi.","Pak Tani membawa seikat padi ke mesin perontok.","Mesin memisahkan butir padi untuk dimasukkan ke karung.","Padi siap melanjutkan perjalanannya."] },
    mill: { title: 'Penggilingan Padi',
      text: 'Gruduk, gruduk! Mesin giling mengupas sekam yang cokelat. Keluarlah beras putih yang berkilau.',
      narration: ["Pak Tani membawa sekarung gabah ke penggilingan.","Shania mengikutinya saat ia membawa karung ke dalam.","Pak Tani menuang gabah ke corong mesin.","Penggiling menyalakan mesin.","Butir padi berjalan melalui penggilingan.","Mesin mengupas sekam yang keras.","Setelah digiling dan disosoh, beras putih terkumpul di bak."] },
    warehouse: { title: 'Masuk Karung',
      text: 'Isi, timbang, jahit rapat! Karung-karung beras siap berangkat.',
      narration: ["Di gudang, Pak Tani memegang karung yang terbuka.","Beras putih dituangkan ke dalam karung.","Jarum timbangan menunjukkan saat karung penuh.","Karung berjalan di ban untuk dijahit rapat.","Forklift datang mengambil karung itu.","Forklift mengangkat dan membawa karung yang penuh.","Karung diletakkan bersama tumpukan, siap berangkat."] },
    road: { title: 'Di Jalan',
      text: 'Tin, tin! Truk membawa beras melewati desa, naik turun bukit, dan menyeberangi jembatan besar.',
      narration: ["Karung-karung terakhir melompat ke atas truk.","Pak Tani dan Shania berangkat bersama beras.","Truk melewati desa-desa.","Naik dan turun melewati bukit.","Berikutnya, ada jembatan besar!","Truk berhenti saat keluarga bebek menyeberang.","Lalu perjalanan berlanjut."] },
    harbour: { title: 'Pelabuhan',
      text: 'Naiklah karung-karung itu tinggi ke udara! Kapal besar membawa beras menyeberangi lautan.',
      narration: ["Beras tiba di pelabuhan.","Derek mengangkat jaring berisi karung beras.","Naiklah karung-karung tinggi di atas dermaga!","Derek menurunkannya ke dalam kapal.","Karung-karung sudah aman di kapal.","Kapal membunyikan klakson dan berlayar.","Beras menyeberangi lautan."] },
    market: { title: 'Pasar Kota',
      text: 'Beras sudah sampai di kota. Orang-orang memilih yang mereka suka, dan Ibu membawa pulang sekarung.',
      narration: ["Truk membawa beras ke pasar kota.","Sebuah karung turun dari truk.","Pak Tani membawa karung ke kios.","Ia menuangkan beras putih ke dalam kotak.","Ibu datang ke kios beras.","Ia memilih beras yang diinginkan.","Sekantong beras masuk ke troli, siap dibawa pulang."] },
    kitchen: { title: 'Memasak Nasi',
      text: 'Cuci berasnya, tambah air, lalu tunggu. Blubuk, blubuk, puff! Harumnya enak sekali.' },
    dinner: { title: 'Nasi untuk Semua',
      text: 'Terima kasih, Pak Tani! Dari satu benih kecil jadilah makan malam untuk semua.' },
  },
  reading: {
    title: 'Proses Padi Menjadi Nasi',
    sections: [
      { heading: 'Benih kecil', paragraphs: [
        'Suatu pagi yang cerah, Pak Tani dan Shania pergi ke toko benih. Mereka melihat-lihat benih keemasan dan membeli senampan bibit padi yang hijau.',
        'Cipak! Mereka turun ke air berlumpur yang hangat dan menanam bibit-bibit kecil itu berbaris-baris. Matahari dan hujan membantunya tumbuh.',
      ] },
      { heading: 'Sawah keemasan', paragraphs: [
        'Minggu demi minggu berlalu, dan sawah hijau menjadi keemasan. Pak Tani memotong padi, dan Shania ikut membantu membawanya.',
        'Di penggilingan, roda-roda besar bergemuruh dan berputar. Sekam cokelat beterbangan, dan keluarlah beras putih yang berkilau.',
      ] },
      { heading: 'Perjalanan jauh', paragraphs: [
        'Beras dituang ke dalam karung. Sebuah truk membawanya melewati desa, naik turun bukit, dan menyeberangi jembatan besar.',
        'Di pelabuhan, derek mengangkat karung-karung itu tinggi ke udara, dan kapal besar membawanya menyeberangi lautan. Di pasar kota, Ibu memilih sekarung untuk dibawa pulang.',
      ] },
      { heading: 'Nasi untuk semua', paragraphs: [
        'Ibu dan Shania mencuci beras, dan Pak Tani menambahkan air. Blubuk, blubuk, puff! Dapur jadi harum sekali.',
        'Malam itu lampion bersinar di atas meja panjang. Semua yang membantu perjalanan beras itu duduk dan makan bersama.',
      ] },
      { heading: 'Terima kasih, petani!', paragraphs: [
        'Banyak tangan yang membawa nasi ke piringmu. Ambil secukupnya, habiskan, dan berterima kasihlah kepada petani.',
      ] },
    ],
    factsHeading: 'Tahukah Kamu?',
    facts: [
      'Satu benih kecil bisa tumbuh menjadi tanaman dengan ratusan butir padi.',
      'Padi perlu sekitar 3 sampai 6 bulan untuk tumbuh, dari benih sampai panen.',
      'Nasi adalah makanan pokok bagi lebih dari separuh penduduk dunia.',
      'Beras cokelat dan beras putih bisa berasal dari tanaman yang sama. Beras cokelat masih memakai kulit tipisnya yang cokelat, namanya bekatul.',
      'Sisanya juga berguna. Sekam bisa dijadikan energi, dan jerami bisa untuk pakan sapi atau tempat tumbuh jamur.',
    ],
  },
});
