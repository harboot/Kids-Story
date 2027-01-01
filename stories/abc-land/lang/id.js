// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js.
export default Object.freeze({
  title: 'Mengenal Huruf dan Angka',
  canvasLabel: 'Cerita interaktif 3D Mengenal Huruf dan Angka',
  ar: { character: 'parade huruf', place: 'Taruh Parade' },
  scenes: {
    space: { title: 'Huruf di Luar Angkasa',
      text: 'Astronaut kecil mendarat di Bulan! Ada lima huruf bersembunyi di sini: A, B, C, D, dan E. Lihat sekeliling dan ketuk satu per satu.' },
    forest: { title: 'Huruf di Hutan Ajaib',
      text: 'Penjelajah kecil masuk ke hutan ajaib saat matahari terbenam. Ada lima huruf bersembunyi di sini: F, G, H, I, dan J. Lihat sekeliling dan ketuk satu per satu.' },
    farm: { title: 'Huruf di Peternakan',
      text: 'Petani kecil bangun pagi-pagi untuk membantu di peternakan. Ada empat huruf bersembunyi di sini: K, L, M, dan N. Lihat sekeliling dan ketuk satu per satu.' },
    snow: { title: 'Huruf di Salju',
      text: 'Pemain ski kecil asyik bermain di salju. Ada empat huruf bersembunyi di sini: O, P, Q, dan R. Lihat sekeliling dan ketuk satu per satu.' },
    planet: { title: 'Huruf di Planet Alien',
      text: 'Alien kecil mengundang teman-temannya ke planet rumahnya! Ada empat huruf bersembunyi di sini: S, T, U, dan V. Lihat sekeliling dan ketuk satu per satu.' },
    candy: { title: 'Huruf di Negeri Permen',
      text: 'Para sahabat menemukan negeri serba manis dengan sungai cokelat! Ada empat huruf bersembunyi di sini: W, X, Y, dan Z. Lihat sekeliling dan ketuk satu per satu.' },
    pirate: { title: 'Angka di Laut Bajak Laut',
      text: 'Ahoi, para sahabat masuk ke perang bajak laut yang seru dan lucu! Ada lima angka bersembunyi di sini: 1, 2, 3, 4, dan 5. Lihat sekeliling dan ketuk satu per satu.' },
    bakery: { title: 'Angka di Meja Kue Raksasa',
      text: 'Wah, para sahabat mengecil sekecil gelas di meja tukang kue raksasa! Ada lima angka bersembunyi di sini: 6, 7, 8, 9, dan 10. Lihat sekeliling dan ketuk satu per satu.' },
  },
  reading: {
    cardText: 'Cari tahu dari mana huruf dan angka kita berasal.',
    title: 'Dari Mana Huruf dan Angka Berasal?',
    sections: [
      {
        heading: 'Huruf berawal dari gambar',
        paragraphs: [
          'Sekitar 4.000 tahun yang lalu, orang-orang di sebuah tambang di gurun Sinai, Mesir, menggoreskan tanda-tanda kecil di batu. Mereka pernah melihat tulisan gambar Mesir kuno dan meminjam beberapa gambarnya. Tetapi setiap gambar mereka pakai untuk satu bunyi saja!',
          'Kepala sapi perlahan-lahan berubah menjadi huruf A. Rumah kecil berubah menjadi B. Air yang bergelombang berubah menjadi M.',
        ],
      },
      {
        heading: 'Perjalanan jauh naik kapal',
        paragraphs: [
          'Orang Fenisia adalah pedagang yang berlayar dari pelabuhan ke pelabuhan. Mereka menulis hanya dengan 22 tanda sederhana, jadi menulis mudah dipelajari. Ke mana pun kapal mereka pergi, huruf mereka ikut pergi.',
          'Orang Yunani mempelajari huruf itu dan menambahkan huruf vokal, seperti A, E, dan O. Lalu orang Romawi memakainya dengan cara mereka sendiri dan membawanya ke seluruh Eropa. Sampai sekarang namanya huruf Latin, dan kamu sedang membacanya!',
        ],
      },
      {
        heading: 'Angka berasal dari India',
        paragraphs: [
          'Angka yang kita tulis sekarang lahir di India, dahulu kala. Hanya dengan sepuluh tanda, dari 0 sampai 9, kamu bisa menulis bilangan apa pun, sebesar apa pun.',
          'Para cendekiawan di dunia Arab mempelajari angka yang cerdik ini dan menulis buku tentangnya. Dari sana angka itu sampai ke Spanyol dan seluruh Eropa. Itulah sebabnya banyak orang menyebutnya angka Arab.',
        ],
      },
    ],
    factsHeading: 'Tahukah Kamu?',
    facts: [
      'Kata “alfabet” berasal dari nama dua huruf Yunani yang pertama: alfa dan beta.',
      'J adalah huruf terakhir yang masuk ke alfabet kita. Awalnya J hanyalah cara indah untuk menulis huruf I.',
      'Angka nol berawal dari sebuah titik kecil. Buku kuno dari India yang penuh dengan titik itu disimpan di Oxford, Inggris.',
      'Pada tahun 1202, orang Italia bernama Fibonacci menulis buku terkenal yang mengajari orang Eropa memakai angka dari India.',
      'Orang Fenisia menulis dari kanan ke kiri. Kita menulis dari kiri ke kanan.',
    ],
  },
});
