export default Object.freeze({
  title: 'Mengenal Perjalanan Listrik',
  canvasLabel: 'Cerita interaktif 3D Mengenal Perjalanan Listrik',
  ar: {
    hydropower: { character: 'turbin air', place: 'Taruh Turbin Air' },
    windpower: { character: 'turbin angin', place: 'Taruh Turbin Angin' },
    solarpower: { character: 'panel surya', place: 'Taruh Panel Surya' },
    steampower: { character: 'turbin uap', place: 'Taruh Turbin Uap' },
    generator: { character: 'generator', place: 'Taruh Generator' },
    'full-story': { character: 'Lumi', place: 'Taruh Lumi', placed: 'Sentuh Lumi untuk mematikan atau menyalakan robot.' },
  },
  scenes: { 'power-outage': {
    title: 'Saat Listrik Padam',
    text: 'Niko dan Lumi berjalan-jalan di kota yang terang pada malam hari. Tiba-tiba listrik padam, dan orang-orang memakai senter untuk melihat dalam gelap! Niko dan Lumi memutuskan untuk mencari tahu dari mana listrik berasal.',
    narration:["Kota bersinar oleh lampu pada malam hari.","Niko dan Lumi berjalan di alun-alun yang terang.","Lampu jalan dan jendela bersinar di sekeliling mereka.","Tiba-tiba listrik padam!","Orang-orang menyalakan senter agar bisa melihat.","Lumi tetap menyala karena robot itu memakai baterai.","Niko dan Lumi ingin tahu dari mana listrik berasal."],
  }, hydropower: {
    title: 'Listrik dari Air',
    text: 'Niko dan Lumi mengunjungi bendungan besar. Air yang mengalir memutar turbin, lalu turbin memutar generator untuk menghasilkan listrik. Lihat, lampu-lampu di desa menyala!',
    narration:["Niko dan Lumi mengunjungi bendungan besar.","Air tertahan di belakang bendungan.","Pintu air terbuka untuk mengalirkan air.","Air yang mengalir menuju turbin.","Gerakan air memutar turbin.","Turbin memutar generator untuk menghasilkan listrik.","Lihat! Listrik membuat lampu desa menyala."],
  }, windpower: {
    title: 'Listrik dari Angin',
    text: 'Wusss! Niko dan Lumi melihat angin memutar baling-baling raksasa. Baling-baling memutar generator untuk menghasilkan listrik.',
    narration:["Niko dan Lumi mengunjungi ladang angin.","Turbin menunggu angin bertiup.","Angin mulai bertiup melintasi ladang.","Udara yang bergerak memutar bilah turbin.","Bilah memutar poros yang terhubung ke generator.","Generator menghasilkan listrik saat berputar.","Indikator di gardu mulai menyala."],
  }, solarpower: {
    title: 'Listrik dari Matahari',
    text: 'Panel surya mengubah sinar matahari langsung menjadi listrik tanpa turbin berputar. Saat awan lewat, listrik yang dihasilkan berkurang. Niko dan Lumi melihat lampu kecil semakin terang ketika matahari muncul!',
    narration:["Niko dan Lumi mengunjungi ladang surya.","Awan menaungi panel sehingga listrik yang dihasilkan berkurang.","Awan mulai berlalu.","Lebih banyak sinar matahari mencapai panel surya.","Sel surya mengubah sinar matahari langsung menjadi listrik.","Listrik yang dihasilkan bertambah saat sinar kembali.","Lihat! Lampu peraga menyala lebih terang."],
  }, steampower: {
    title: 'Listrik dari Uap',
    text: 'Niko dan Lumi melihat bagaimana panas mengubah air menjadi uap. Uap memutar turbin yang terhubung ke generator untuk menghasilkan listrik. Setelah uap mendingin kembali menjadi air, air dapat digunakan lagi!',
    narration:["Niko dan Lumi menjelajahi model pembangkit uap.","Panas mulai menghangatkan air.","Air menjadi cukup panas untuk menghasilkan uap.","Uap mengalir menuju turbin.","Uap yang bergerak memutar turbin.","Turbin memutar generator untuk menghasilkan listrik.","Uap mendingin kembali menjadi air dan dapat digunakan lagi."],
  }, generator: {
    title: 'Generator Listrik',
    text: 'Yuk, lihat bagian dalam generator bersama Niko dan Lumi! Magnet yang berputar mengubah medan magnet pada kumparan tembaga yang diam, sehingga menghasilkan listrik. Ketika magnet berputar lebih cepat, lampu kecil bersinar lebih terang.',
    narration:["Niko dan Lumi melihat bagian dalam model generator.","Penggerak akan mulai memutar generator.","Penggerak mulai memutar magnet.","Magnet berputar di dalam kumparan tembaga yang diam.","Medan magnet yang bergerak berubah melalui kumparan.","Perubahan ini menghasilkan listrik; putaran lebih cepat menambah keluarannya.","Lampu semakin terang saat generator berputar lebih cepat."],
  }, powerlines: {
    title: 'Jaringan Saluran Listrik',
    text: 'Niko dan Lumi mengikuti perjalanan listrik dari pembangkit melalui saluran listrik yang tinggi. Transformator menaikkan tegangan agar listrik dapat dikirim secara efisien ke tempat yang jauh, lalu menurunkannya untuk kota. Lihat, saluran listrik yang lebih kecil membawa energi ke gedung-gedung!',
    narration:["Listrik memulai perjalanan dari pembangkit.","Transformator menaikkan tegangan untuk perjalanan jauh.","Energi mengalir melalui saluran bertegangan tinggi.","Menara tinggi menyangga saluran melintasi wilayah.","Transformator lain menurunkan tegangan dekat kota.","Saluran setempat menyalurkan listrik ke bangunan.","Kini jendela-jendela kota bisa menyala."],
  }, townpower: {
    title: 'Listrik di Kota Kita',
    text: 'Saat malam tiba, listrik menerangi jalan, toko, rumah dan klinik. Listrik juga menyalakan lampu lalu lintas dan pompa yang membuat air mancur menari. Niko dan Lumi melihat bagaimana listrik membantu seluruh kota!',
    narration:["Malam tiba di kota.","Listrik mulai menyalakan lampu jalan.","Lampu jalan bersinar di sekitar Niko dan Lumi.","Toko, rumah, dan klinik ikut menyala.","Listrik juga menyalakan lampu lalu lintas.","Pompa mulai menggerakkan air di air mancur.","Air mancur menari saat listrik membantu kota."],
  }, homepower: {
    title: 'Listrik di Rumah',
    text: 'Listrik sampai ke rumah melalui meteran. Listrik menyalakan lampu, komputer, kipas, televisi, kulkas, microwave dan mesin cuci. Niko dan Lumi menemukan manfaat listrik di setiap ruangan!',
    narration:["Listrik sampai ke rumah melalui meteran.","Meteran mencatat listrik yang digunakan rumah.","Di kamar tidur, listrik menyalakan lampu dan komputer.","Di ruang keluarga, listrik menyalakan kipas dan televisi.","Di dapur ada kulkas dan microwave.","Saat pintu kulkas dibuka, lampu di dalamnya menyala.","Di ruang cuci, listrik menjalankan mesin cuci."],
  }, 'saving-energy': {
    title: 'Menghemat Energi',
    text: 'Niko dan Lumi membuka tirai agar sinar matahari masuk. Mereka mematikan lampu, TV dan kipas saat tidak digunakan. Menggunakan listrik dengan bijak membantu menghemat energi dan menjaga bumi!',
    narration:["Niko dan Lumi memikirkan cara menghemat energi.","Mereka membuka tirai.","Cahaya matahari menerangi ruangan.","Mereka mematikan lampu saat tidak diperlukan.","Mereka mematikan televisi saat tidak ada yang menonton.","Mereka mematikan kipas saat tidak diperlukan.","Menggunakan listrik dengan bijak membantu menghemat energi."],
  } },
  reading: {
    cardText: 'Baca seluruh perjalanan listrik dan cari tahu bagaimana listrik sampai ke rumah kita.',
    title: 'Mengenal Perjalanan Listrik',
    sections: [
      { heading: 'Ke mana cahaya pergi?', paragraphs: [
        'Suatu malam, Niko berjalan-jalan di tengah kota bersama Lumi, robot kecil bertenaga baterai. Toko, papan neon, layar iklan besar dan lampu jalan bersinar, tetapi tiba-tiba semuanya padam. Beberapa orang menyalakan senter bertenaga baterai agar dapat melihat dalam gelap.',
        '“Dari mana listrik berasal?” pikir Niko. Kedua sahabat itu pun berangkat mencari tahu.',
      ] },
      { heading: 'Air, angin dan sinar matahari', paragraphs: [
        'Pertama mereka mengunjungi bendungan. Air mengalir deras melalui turbin dan membuatnya berputar. Turbin memutar generator sehingga menghasilkan listrik. Lalu mereka melihat turbin angin raksasa yang baling-balingnya berputar tertiup angin.',
        'Di ladang yang cerah, mereka menemukan deretan panel surya biru. Berbeda dengan turbin air dan angin, panel mengubah sinar matahari menjadi listrik tanpa mesin berputar. Ketika awan lewat, panel menghasilkan lebih sedikit listrik.',
      ] },
      { heading: 'Uap dan generator berputar', paragraphs: [
        'Di pembangkit lain, panas mengubah air menjadi uap. Uap mendorong bilah turbin dan memutar generator. Uap yang telah digunakan mendingin menjadi air, siap digunakan kembali.',
        'Niko dan Lumi mengamati model generator. Magnet berputar di dalam kumparan tembaga. Perubahan medan magnet menghasilkan listrik. Lampu kecil semakin terang saat magnet berputar lebih cepat.',
      ] },
      { heading: 'Perjalanan melalui jaringan listrik', paragraphs: [
        'Listrik dari berbagai pembangkit masuk ke jaringan listrik. Transformator menaikkan tegangan agar listrik dapat dikirim secara efisien melalui saluran transmisi yang tinggi. Transformator lain menurunkan tegangan sebelum saluran distribusi yang lebih kecil membawa listrik ke gedung-gedung.',
        'Kedua sahabat tiba di kota. Lampu jalan bersinar, lampu lalu lintas mengatur mobil, dan pompa membuat air mancur terus mengalir. Rumah, toko dan klinik semuanya menggunakan listrik.',
      ] },
      { heading: 'Kembali ke rumah', paragraphs: [
        'Di rumah, meteran mengukur listrik yang digunakan keluarga. Listrik membantu lampu bersinar, kipas menggerakkan udara, kulkas menjaga makanan tetap dingin, dan mesin cuci memutar tabungnya.',
        'Kini Niko memahami bahwa setiap peralatan menggunakan energi dengan cara yang berbeda. Ia dan Lumi mengingat orang-orang serta mesin yang membantu membawa listrik ke rumah.',
      ] },
      { heading: 'Gunakan energi dengan bijak', paragraphs: [
        'Keesokan paginya, Niko membuka tirai agar sinar matahari masuk. Ia mematikan lampu, televisi dan kipas saat tidak diperlukan. Lumi bergerak kecil dengan gembira.',
        'Listrik sangat berharga! Gunakan sesuai kebutuhan, matikan peralatan yang tidak digunakan, dan selalu minta bantuan orang dewasa saat berada di dekat peralatan listrik.',
      ] },
    ],
    factsHeading: 'Tahukah Kamu?',
    facts: [
      'Air yang mengalir, angin dan uap dapat memutar turbin yang terhubung ke generator.',
      'Sel fotovoltaik surya dapat menghasilkan listrik langsung dari sinar matahari.',
      'Generator mengubah gerakan menjadi energi listrik.',
      'Jaringan listrik menghubungkan berbagai sumber listrik dengan tempat yang membutuhkannya. Transformator mengubah tegangan sepanjang perjalanan.',
      'Cahaya matahari dapat mengurangi kebutuhan penerangan listrik.',
    ],
  },
});
