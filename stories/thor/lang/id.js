// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js; the reading
// page has the same sections, paragraphs and facts as ../reading.js, whose sources it keeps.
export default Object.freeze({
  title: 'Thor dan Palu yang Hilang',
  canvasLabel: 'Legenda interaktif 3D Thor dan Palu yang Hilang',
  ar: { character: 'Thor', place: 'Taruh Thor' },
  scenes: {
    training: { title: 'Thor dan Palunya',
      text: 'Di Asgard yang keemasan tinggallah Thor, dewa petir. Setiap pagi ia melempar palu ajaibnya, Mjolnir, dan palu itu selalu terbang kembali ke tangannya!',
      narration: ["Di Asgard yang keemasan tinggallah Thor, dewa petir.","Setiap pagi Thor berjalan keluar untuk berlatih dengan palu ajaibnya.","Anak-anaknya menonton saat ia bersiap melempar Mjolnir.","Palu itu terbang mengelilingi tempat latihan.","Palu menjatuhkan batu sasaran lalu kembali ke tangan Thor!","Thor mengangkat Mjolnir tinggi-tinggi, dan kilat menyambar.","Anak-anaknya bersorak saat batu-batu berdiri kembali."] },
    missing: { title: 'Palu yang Hilang',
      text: 'Suatu pagi Thor bangun dan hendak mengambil palunya. Palu itu hilang! Ia mencarinya di bawah ranjang, bahkan di dalam janggut merahnya yang lebat.',
      narration: ["Suatu pagi Thor tertidur lelap di ranjang besarnya.","Ia bangun dan duduk di tepi ranjang.","Thor meregangkan badan dan meraih palunya.","Tangannya hanya menemukan penyangga kosong. Mjolnir hilang!","Thor berdiri dan mencari di sekitar kamar.","Ia mengintip ke bawah ranjang, tetapi hanya melihat sepasang mata berkedip.","Ia bahkan mencari di dalam janggut merahnya. Di mana palu itu?"] },
    search: { title: 'Mencari Bersama Loki',
      text: 'Thor dan temannya yang cerdik, Loki, mencari ke mana-mana: di tong, di jerami, dan di balik perisai. Palunya tidak ada! Maka Loki memakai jubah bulunya dan terbang untuk mencari dari langit.',
      narration: ["Thor dan temannya yang cerdik, Loki, mencari palu yang hilang.","Thor mengintip ke dalam tong. Seekor ayam menyembul keluar!","Loki mencari di balik perisai, tetapi palunya tidak ada.","Thor mencari di jerami. Seekor kambing justru mengintip keluar.","Mereka mencari ke mana-mana, tetapi Mjolnir tetap hilang.","Loki membentangkan jubah bulunya.","Ia terbang di atas Thor untuk mencari dari langit."] },
    giant: { title: 'Permintaan Si Raksasa',
      text: 'Di negeri raksasa yang bersalju, Raja Thrym tertawa begitu keras sampai tanah berguncang. “Palumu kusembunyikan jauh di dalam tanah! Kau boleh mengambilnya kalau Freya yang cantik mau menikah denganku.”',
      narration: ["Thor dan Loki berjalan melewati salju menuju negeri raksasa.","Mereka menemukan Thrym, raja para raksasa.","Thrym tertawa begitu keras sampai tanah berguncang.","Ia menunjuk ke tanah. Palu Thor tersembunyi jauh di bawah sana!","Thrym membayangkan Freya yang cantik.","Ia akan mengembalikan palu jika Freya mau menikah dengannya.","Thor memegangi janggutnya dengan terkejut. Apa yang harus mereka lakukan?"] },
    freya: { title: 'Bertanya kepada Freya',
      text: 'Thor membawakan Freya bunga-bunganya yang paling indah. “Maukah kau menikah dengan raksasa itu?” pintanya. “TIDAK!” Freya mendengus begitu keras sampai kalung emasnya berayun dan semua kelopak bunga beterbangan.',
      narration: ["Thor membawa bunga-bunga tercantiknya ke taman Freya.","Ia berjalan mendekati Freya dengan rangkaian bunga.","Thor memohon agar Freya menikahi raksasa supaya palunya kembali.","Freya mendengarkan permintaan yang mengejutkan itu.","“Tidak!” dengusnya, hingga kalung emasnya berayun.","Hembusan itu menerbangkan kelopak dan mendorong Thor mundur.","Thor menatap batang bunga yang tersisa dengan terkejut."] },
    bride: { title: 'Pengantin yang Lucu',
      text: 'Loki punya rencana cerdik: Thor akan menyamar menjadi pengantin perempuan! Freya meminjaminya gaun putih panjang dan kalung emasnya. Tetapi kerudungnya terlalu pendek untuk menutupi janggut merahnya.',
      narration: ["Loki punya rencana cerdik. Thor akan menyamar sebagai pengantin!","Thor masuk ke balik sekat lipat milik Freya.","Pakaian beterbangan melewati sekat saat Thor berganti baju.","Freya meminjamkan gaun putih panjang dan kalung emasnya.","Thor keluar dengan pakaian pengantin.","Dua burung merpati menurunkan kerudung ke wajahnya.","Tetapi kerudung itu terlalu pendek untuk menutupi janggut merahnya!"] },
    chariot: { title: 'Kereta Kambing',
      text: 'Thor melompat ke keretanya bersama Loki, dan dua kambingnya yang kuat berlari melintasi langit. Guntur menggelegar, kilat menyambar, dan kerudung pengantin berkibar ditiup angin. “Lebih cepat!” raung Thor.',
      narration: ["Thor naik ke keretanya bersama Loki, masih berpakaian pengantin.","Dua kambingnya yang kuat menarik kereta ke langit.","Kambing-kambing berlari melintasi awan menuju negeri raksasa.","“Lebih cepat!” seru Thor saat angin menerbangkan kerudungnya.","Guntur menggelegar dan kilat menyambar di langit.","Kedua kambing melompati awan besar.","Thor dan Loki terus melaju menembus badai."] },
    feast: { title: 'Pesta Raksasa',
      text: 'Di pesta pernikahan, sang pengantin melahap semua ikan, roti, dan kue, lalu minum setong sari buah! “Pengantin ini lapar sekali!” seru Thrym. “Ia terlalu gembira sampai tidak makan delapan hari,” jawab Loki cepat-cepat.',
      narration: ["Di pesta pernikahan Thrym, para tamu menyambut pengantin.","Thor mengangkat kerudung dan melihat hidangan.","Pengantin yang lapar melahap ikan dan roti.","Kue-kue juga habis satu demi satu.","Thor meminum setong sari buah!","“Pengantin ini lapar sekali!” seru Thrym.","Loki cepat-cepat berkata bahwa ia terlalu gembira untuk makan selama delapan hari."] },
    thunder: { title: 'Petir Kembali',
      text: 'Thrym dengan bangga mengeluarkan palu ajaib sebagai hadiah untuk pengantinnya. Mjolnir langsung terbang ke tangan Thor! Kerudung terlempar, petir menyambar, dan semua raksasa jatuh berguling-guling.',
      narration: ["Raja Thrym yang bangga membawa hadiah untuk pengantinnya.","Di atas bantal beludru terletak Mjolnir, palu Thor yang hilang!","Palu itu bergetar saat Thor meraihnya.","Mjolnir langsung terbang kembali ke tangan Thor!","Thor mengangkat palu. Kerudung terbang dan kilat menyambar.","Para raksasa terkejut dan berguling menjauh di salju.","Thor dan Loki tertawa, gembira karena palunya kembali."] },
    rainbow: { title: 'Hujan dan Pelangi',
      text: 'Akhirnya pulang! Thor mengangkat palunya, dan hujan hangat turun membasahi ladang yang kehausan. Bunga bermekaran, pelangi cerah menghiasi langit, dan semua bersorak, “Hidup Thor!”',
      narration: ["Akhirnya Thor pulang ke Asgard.","Keluarga dan teman-temannya menyambut di dekat ladang yang kehausan.","Thor mengangkat Mjolnir tinggi-tinggi.","Kilat lembut menyambar ke arah palu yang terangkat.","Hujan hangat turun dan ladang yang kering menjadi hijau.","Bunga bermekaran dan pelangi cerah memenuhi langit.","Semua bersorak, “Hidup Thor!”"] },
  },
  reading: {
    title: 'Thor dan Palu yang Hilang',
    sections: [
      {
        heading: 'Dewa petir',
        paragraphs: [
          'Dahulu kala, di Asgard yang keemasan, tinggi di atas awan, tinggallah Thor, dewa petir. Ia berjanggut merah lebat, memakai sabuk yang membuat kekuatannya berlipat dua, dan memiliki palu ajaib bernama Mjolnir.',
          'Setiap pagi Thor melempar palunya sejauh mungkin, dan palu itu selalu terbang kembali ke tangannya. Anak-anaknya, Thrud dan Magni, senang menontonnya. Kalau ia mengangkat palu itu tinggi-tinggi, guntur menggelegar di langit.',
        ],
      },
      {
        heading: 'Palu yang hilang',
        paragraphs: [
          'Suatu pagi Thor bangun dan hendak mengambil palunya. Palu itu hilang! Ia mencari di bawah ranjang, bahkan mengibaskan janggutnya. Satu dua sendok jatuh, tetapi palunya tidak ada.',
          'Thor memanggil temannya yang cerdik, Loki. Mereka mencari di tong, di jerami, dan di balik perisai. Lalu Loki memakai jubah bulu dan terbang untuk mencari dari langit.',
        ],
      },
      {
        heading: 'Permintaan si raksasa',
        paragraphs: [
          'Jejaknya menuju negeri raksasa yang bersalju. Di sana duduk Raja Thrym, tertawa begitu keras sampai tanah berguncang. “Palumu kusembunyikan jauh di dalam tanah,” katanya. “Kau boleh mengambilnya kalau Freya yang cantik mau menikah denganku!”',
          'Thor membawa bunga-bunganya yang paling indah kepada Freya dan memohon bantuannya. “TIDAK!” dengus Freya, begitu keras sampai kalung emasnya berayun dan kelopak bunga beterbangan. Tak seorang pun bisa memaksanya menikah dengan raksasa, titik.',
        ],
      },
      {
        heading: 'Pengantin yang lucu',
        paragraphs: [
          'Maka Loki menyusun rencana. Thor akan menyamar menjadi pengantin perempuan! Freya meminjaminya gaun putih panjang dan kalungnya. Kerudungnya terlalu pendek untuk menutupi janggut merahnya yang lebat, tetapi apa boleh buat.',
          'Thor dan Loki melompat ke kereta, dan dua kambingnya yang kuat berlari menembus badai. “Lebih cepat!” raung si pengantin.',
          'Di pesta pernikahan, si pengantin memakan semua ikan, semua roti, dan semua kue, lalu minum setong sari buah. Thrym belum pernah melihat pengantin selapar itu! “Ia terlalu gembira sampai tidak makan delapan hari,” jawab Loki cepat-cepat.',
        ],
      },
      {
        heading: 'Petir, hujan, dan pelangi',
        paragraphs: [
          'Thrym dengan bangga mengeluarkan palu ajaib itu sebagai hadiah. Mjolnir langsung terbang ke tangan Thor! Kerudung terlempar, petir menyambar, dan semua raksasa jatuh berguling ke salju.',
          'Lalu Thor pulang. Ladang-ladang kering dan kehausan, maka ia mengangkat palunya, dan hujan hangat pun turun. Bunga bermekaran, pelangi cerah menghiasi langit, dan semua bersorak, “Hidup Thor!”',
        ],
      },
    ],
    factsHeading: 'Fakta seru tentang legenda ini',
    facts: [
      'Cerita ini berasal dari syair Norse kuno berjudul “Thrymskvida”, nyanyian tentang Thrym. Syair itu ditulis di Islandia pada Abad Pertengahan. Cerita kami adalah versi lembutnya.',
      'Dalam syairnya, sang pengantin memakan seekor lembu utuh dan delapan ikan salmon!',
      'Kata “Thursday”, hari Kamis dalam bahasa Inggris, berarti “hari Thor”.',
      'Kedua kambing Thor punya nama yang panjang sekali: Tanngrisnir dan Tanngnjostr.',
      'Pada Zaman Viking, orang memakai liontin kecil berbentuk palu Thor. Banyak yang sudah ditemukan, dan sebagian bisa dilihat di museum.',
    ],
  },
});
