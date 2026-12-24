// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js; the reading
// page has the same sections, paragraphs and facts as ../reading.js, whose sources it keeps.
export default Object.freeze({
  title: 'Jack dan Pohon Kacang Ajaib',
  canvasLabel: 'Cerita interaktif 3D Jack dan Pohon Kacang Ajaib',
  ar: { character: 'pohon kacang ajaib', place: 'Taruh Pohon Kacang' },
  scenes: {
    farm: { title: 'Pergi ke Pasar',
      text: 'Jack dan ibunya punya seekor sapi, tetapi ember susunya kosong. Ibu meminta Jack membawa sapi itu ke pasar. Jack menepuk hidungnya dan melambaikan tangan.' },
    'magic-beans': { title: 'Kacang Ajaib',
      text: 'Seorang pedagang menawari Jack tiga butir kacang ajaib sebagai ganti sapinya. Jack memasukkan kacang yang berkilau itu ke sakunya dan bergegas pulang.' },
    beanstalk: { title: 'Pohon Kacang Tumbuh',
      text: 'Ibu melempar kacang itu ke kebun. Paginya, pohon kacang yang lebih tinggi dari pondok menjulang sampai ke awan!' },
    'above-clouds': { title: 'Di Atas Awan',
      text: 'Jack memanjat pohon kacang, daun demi daun. Di atas awan, ia menemukan istana dengan pintu yang sangat besar.' },
    'giant-kitchen': { title: 'Dapur Raksasa',
      text: 'Dari balik teko, Jack melihat seekor ayam bertelur emas. Harpa emas memainkan lagu, dan si raksasa tertidur.' },
    'singing-harp': { title: 'Harpa yang Bernyanyi',
      text: 'Jack menangkap ayam itu tepat sebelum ia terpeleset. Sikunya menyenggol harpa, dan nyanyiannya membangunkan si raksasa!' },
    'cloud-run': { title: 'Lari di Atas Awan',
      text: 'Dum, dum! Jack berlari di atas awan yang empuk. “Tunggu aku!” raung si raksasa, tetapi sepatu botnya yang besar terperosok di setiap gumpalan.' },
    'down-beanstalk': { title: 'Turun dari Pohon',
      text: 'Jack memasukkan ayam itu ke tasnya dan turun secepat mungkin. Ibu sudah menunggunya di halaman.' },
    'falling-beanstalk': { title: 'Pohon Kacang Tumbang',
      text: 'Ibu mengambil kapaknya dan menebang pohon kacang itu. Pohon itu roboh ke ladang kosong, dan daun-daunnya berhamburan.' },
    'happy-home': { title: 'Rumah yang Bahagia',
      text: 'Dengan sebutir telur emas, Jack membawa sapi mereka pulang. Embernya penuh lagi, dan Jack serta ibunya sangat bahagia.' },
  },
  reading: {
    title: 'Jack dan Pohon Kacang Ajaib',
    sections: [
      { heading: 'Tiga kacang ajaib', paragraphs: [
        'Jack tinggal bersama ibunya di sebuah pondok kecil. Suatu pagi sapi mereka tidak mengeluarkan susu, maka Ibu meminta Jack membawanya ke pasar. Ia menepuk hidung sapi itu dan menuntunnya menyusuri jalan.',
        'Seorang pedagang menawari Jack tiga butir kacang berkilau sebagai ganti sapi itu. Kata si pedagang, kacang itu ajaib, dan Jack pun menukarnya. Ketika ia pulang membawa kacang, bukan uang, Ibu melemparnya ke kebun.',
      ] },
      { heading: 'Istana di awan', paragraphs: [
        'Paginya, pohon kacang sudah tumbuh melewati atap pondok sampai ke awan. Jack memanjat dari daun ke daun. Di puncaknya ia menemukan istana dengan pintu yang cukup besar untuk raksasa.',
        'Jack mengendap-endap ke dapur dan bersembunyi di balik teko raksasa. Dari sana ia melihat seekor ayam bertelur emas. Harpa emas mulai bermain, dan si raksasa pun terlelap.',
      ] },
      { heading: 'Harpa membangunkan raksasa', paragraphs: [
        'Ayam itu terpeleset, dan Jack mengulurkan tangan untuk menangkapnya. Saat itu sikunya menyenggol harpa. Nyanyiannya menggema di seluruh dapur, dan si raksasa terbangun.',
        'Jack berlari ke luar di atas awan yang empuk sambil memeluk ayam itu. Si raksasa mengejarnya dengan langkah berdebum, tetapi sepatu botnya yang besar terperosok di setiap gumpalan.',
        'Sampai di pohon kacang, Jack memasukkan ayam itu ke tasnya. Ia turun secepat mungkin. Di bawah, Ibu menunggunya di halaman.',
      ] },
      { heading: 'Kembali ke tanah', paragraphs: [
        'Begitu Jack sampai di tanah, Ibu mengambil kapaknya dan menebang pangkal pohon kacang. Batangnya berayun, lalu roboh ke ladang kosong, dan daun-daunnya berhamburan.',
        'Jack dan ayam itu selamat. Jalan ajaib menuju istana di atas awan pun lenyap.',
      ] },
      { heading: 'Rumah yang bahagia', paragraphs: [
        'Ayam itu bertelur emas, dan dengan telur itu Jack membeli kembali sapi mereka. Ia menuntunnya pulang lewat jalan tanah yang sama. Tak lama, ember susu penuh sampai ke bibirnya.',
        'Ibu memeluk Jack, dan mereka mengadakan pesta kecil di halaman. Di dekat tunggul tua, sebuah tunas hijau mungil mengintip dari tanah.',
      ] },
    ],
    factsHeading: 'Fakta seru tentang dongeng ini dan kacang sungguhan',
    facts: [
      'Dalam satu versi cetak yang lebih tua, Jack memanjat pohon kacang lebih dari sekali. Sekantong emas adalah salah satu harta yang ia bawa pulang.',
      'Kacang rambat sungguhan tumbuh sebagai tanaman merambat. Tukang kebun memberinya tiang atau para-para untuk dipanjat.',
      'Kacang semak tumbuh jauh lebih pendek dan rimbun. Biasanya ia tidak perlu para-para.',
    ],
  },
});
