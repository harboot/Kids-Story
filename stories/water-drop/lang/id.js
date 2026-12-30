// Indonesian story text (core/story-text.js). Scene ids as in ../metadata.js; the reading
// page has the same sections, paragraphs and facts as ../reading.js, whose sources it keeps.
export default Object.freeze({
  title: 'Siklus Air',
  canvasLabel: 'Cerita interaktif 3D Siklus Air',
  ar: { character: 'awan hujan', place: 'Taruh Awan' },
  scenes: {
    sea: { title: 'Laut Biru yang Luas',
      text: 'Plip adalah setetes air kecil di laut biru yang luas. Selamat pagi, Matahari! Sinarnya yang hangat menggelitik, dan Plip merasa makin lama makin ringan.',
      narration: ['Saat fajar, Plip mengapung di laut biru yang luas.','Matahari terbit dan menyinari air.','Cahaya hangatnya membangunkan Plip kecil.','Plip dan Plop menyambut pagi.','Ombak besar mengangkat kedua sahabat itu.','Sinar matahari menghangatkan laut di sekitar mereka.','Plip merasa lebih ringan, siap memulai perjalanan baru.'] },
    rising: { title: 'Naik, Naik, Melayang',
      text: 'Wuss! Matahari mengubah Plip menjadi uap, seringan udara. Naik, naik, melayang!',
      narration: ['Matahari menghangatkan Plip dan laut.','Sebagian air berubah menjadi uap air: ini disebut penguapan.','Plip dan Plop memulai perjalanan ke udara.','Uap air sebenarnya tidak terlihat; Plip tampak karena ini cerita.','Kedua sahabat naik bersama udara yang bergerak.','Jauh di bawah, laut tampak semakin kecil.','Garam tetap tertinggal di laut ketika air menguap.'] },
    cloud: { title: 'Awan Penuh Teman',
      text: 'Brr, dingin sekali di atas sini! Plip kembali menjadi tetesan dan bergandengan dengan banyak teman. Bersama-sama mereka menjadi awan.' },
    wind: { title: 'Dibawa Angin',
      text: 'Pegangan yang erat! Angin meniup awan melewati pantai dan kota, sampai ke pegunungan.' },
    rain: { title: 'Hujan, Hujan!',
      text: 'Awannya sudah penuh. Gluduk, ceplas, lompat! Turunlah tetes-tetes hujan, dan pelangi menyapa.' },
    roots: { title: 'Di Bawah Hutan',
      text: 'Plung! Plip meresap ke tanah yang gembur. Akar-akar pohon yang haus minum banyak-banyak.' },
    river: { title: 'Meluncur di Sungai',
      text: 'Blubuk, blubuk, ini dia mata air! Plip meluncur menyusuri sungai dan melompati air terjun. Wiii!' },
    village: { title: 'Air untuk Desa',
      text: 'Sungai membawa air ke sawah. Tanaman tumbuh, dan seluruh desa berterima kasih.' },
    waterworks: { title: 'Bersih dan Jernih',
      text: 'Instalasi air membuat air menjadi bersih. Lewat saringan, masuk pipa, dan keluar dari keran!' },
    home: { title: 'Pulang ke Laut',
      text: 'Seorang anak minum segelas air dan mencuci kedua tangannya. Plip mengalir pulang ke laut, siap berangkat lagi!' },
  },
  reading: {
    title: 'Siklus Air',
    sections: [
      { heading: 'Naik ke langit', paragraphs: [
        'Suatu pagi yang cerah, setetes air kecil bernama Plip bangun di laut biru yang luas. Matahari tersenyum, dan Plip merasa hangat dan ringan.',
        'Naik, naik, melayang! Plip terbang melewati burung camar dan layang-layang. Tinggi di udara yang dingin, Plip dan banyak tetesan kecil bergandengan tangan dan menjadi awan.',
      ] },
      { heading: 'Turun bersama hujan', paragraphs: [
        'Angin meniup awan melewati pantai dan kota, sampai ke pegunungan. Awan itu menjadi penuh dan gelap.',
        'Gluduk, ceplas, lompat! Plip dan Plop jatuh bersama hujan. Ketika Matahari kembali, pelangi menyapa.',
      ] },
      { heading: 'Di bawah tanah', paragraphs: [
        'Plip meresap ke lantai hutan yang gembur, tempat akar-akar pohon yang haus minum banyak-banyak. Lalu air menyembur keluar dari mata air.',
        'Mereka menyusuri sungai dan melompati air terjun. Wiii!',
      ] },
      { heading: 'Menolong semua', paragraphs: [
        'Sungai membawa air ke sawah dan desa. Di instalasi air, Plip dicuci bersih lalu meluncur lewat pipa menuju keran.',
        'Seorang anak minum segelas air dan mencuci kedua tangannya. Turunlah Plip ke saluran pembuangan, untuk dibersihkan sekali lagi.',
      ] },
      { heading: 'Pulang, lalu berangkat lagi', paragraphs: [
        'Sungai membawa Plip pulang ke laut senja, dan kerang merah muda kecil menemukan keluarganya. Besok Matahari akan bersinar, dan perjalanan dimulai lagi.',
        'Air bekerja keras untuk kita semua. Matikan keran kalau tidak dipakai, dan jaga sungai serta laut tetap bersih.',
      ] },
    ],
    factsHeading: 'Tahukah Kamu?',
    facts: [
      'Hampir semua air di Bumi, sekitar 96 dari setiap 100 tetes, ada di laut yang asin.',
      'Ketika air laut menguap ke udara, garamnya tertinggal. Karena itu air hujan tidak asin.',
      'Uap air yang sebenarnya tidak terlihat. Dalam cerita ini kamu bisa melihat Plip sebagai uap, tetapi itu karena ini cerita.',
      'Tetes awan terbentuk pada butiran debu yang sangat kecil yang melayang di udara.',
      'Satu awan besar yang empuk bisa menampung sekitar 500 ton air, dan tetap melayang.',
      'Untuk melihat pelangi, berdirilah membelakangi Matahari dan lihat ke arah hujan.',
      'Kamu melihat kilat sebelum mendengar guntur, karena cahaya jauh lebih cepat daripada suara.',
      'Air bekas pakai dibersihkan sebelum mengalir kembali ke sungai atau laut. Bakteri kecil membantu mengurai kotorannya.',
      'Mematikan keran saat menyikat gigi bisa menghemat sekitar 30 liter air sehari.',
    ],
  },
});
