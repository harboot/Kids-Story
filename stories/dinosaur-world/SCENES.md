# Discovering Dinosaurs: catatan kode

Sepuluh scene, satu spesies per scene. Teks halaman edukasi ada di kode; setiap spesies punya beberapa halaman pendek dengan panah kiri dan kanan di story card (`core/story-description.js`).

## Aturan

- Tidak ada misi, inventory, atau penyimpanan (foto dan catatan penjelajah hanya animasi).
- Riset periode, geografi, dan habitat tiap spesies sebelum mengubah scene. Susunan kawanan, warna, suara, dan perilaku sosial adalah interpretasi; jangan menulisnya sebagai fakta.

## Kamera

- Cinematic mulai dari penjelajah lalu mundur sampai dinosaurus terlihat. Kamera bermain mengorbit individu dewasa utama.
- Ketuk penjelajah: Human View setinggi mata, 360°, dengan BACK di kanan bawah; kedua perpindahan memakai fade. Posisi penjelajah tetap, supaya titik mata dan jarak amannya tidak berubah.

## Tokoh

- Tujuh individu per scene dengan variasi ukuran, warna, dan anatomi, serta satu penjelajah manusia dengan skala yang tetap.
- Ketuk dinosaurus di bagian mana pun: tiga aksi bergantian. Tap-focus standar CORE.

## Modul bersama

- `prehistoric-plants.js`: tanaman yang dipilih sesuai periode dan habitat. `environment.js` dan `living-environment.js`: angin, arus, ikan, serangga, pterosaurus.
- `dinosaur-behavior.js` dan `behavior-plans.js`: berjalan di antara titik buatan tangan, makan, minum, istirahat. Dewasa utama tetap di tempatnya. Rute harus kering dan terpisah dari penjelajah dan dinosaurus lain; koridornya dikosongkan saat menempatkan pemandangan. Ketukan menghentikan individu itu tiga detik.
- Dua pasang keluarga per scene berjalan sejajar; yang tiba lebih dulu menunggu pasangannya, juga saat pasangannya diketuk.
- `prehistoric-weather.js`: angin, awan, hujan pendek, cerah, dan pterosaurus lewat, dari satu jam ber-seed yang direset saat replay. Tanpa petir atau banjir.
- `explorer.js`: mengamati, memotret, mencatat, menunjuk, memegang topi saat hujan.
- `ambient.js` dan `audio.js`: suara prosedural per scene; langkah kaki mengikuti jarak yang benar-benar ditempuh. Berhenti di Choose Story, tab tersembunyi, replay, dan unload.
- `music.js`: satu lagu per scene, dan lagu penjelajah kembali di setiap scene. Lebih pelan daripada cerita lain supaya hewan, sungai, dan hujan terdengar.

### Performa dan geometri

- Permukaan kaku berwarna per titik dengan parent dan material yang sama digabung saat build. Matriks semak diunggah sekitar 30 Hz; dinosaurus, kamera, cuaca, dan air tetap penuh.
- Sungai dan kolam diukir ke dalam satu terrain berwarna per titik, dengan air di bawah tepinya. Jangan menumpuk permukaan datar.

## Scene

### Scene 1: Triceratops (`triceratops`)

- Hell Creek, Kapur Akhir. Dataran banjir subtropis berhutan campuran, bukan padang rumput. Rawa dangkal terukir di terrain; jalur kawanan tetap kering.
- Sumber: [Smithsonian National Museum of Natural History, plants of Hell Creek](https://naturalhistory.si.edu/education/teaching-resources/paleontology/make-dinosaur-ecosystem-mural/plants), [Smithsonian National Museum of Natural History, Hell Creek ecosystem](https://qrius.si.edu/browse/object/11467720), [North Dakota Geological Survey, Hell Creek Delta](https://www.dmr.nd.gov/dmr/sites/www/files/documents/paleontology/pdfs/prehistoric-life-map/Hell_Creek.pdf), [TU Delft, rekonstruksi lingkungan Hell Creek berdasarkan sedimen dan pollen](https://repository.tudelft.nl/file/File_f728f0a7-1bcc-49c4-b4f3-67a61acaeb1d), [Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory/triceratops.html), [American Museum of Natural History](https://www.amnh.org/explore/ology/ology-cards/010-triceratops-horridus).

### Scene 2: Stegosaurus (`stegosaurus`)

- Morrison, Jura Akhir. Dataran sungai yang kering musiman dengan konifer terbuka, pakis, dan sikas. Tanpa rumput modern, bunga, atau ngarai. Fungsi pelat punggung belum pasti.
- Sumber: [Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory/Stegosaurus.html), [National Park Service, Morrison Formation Geography](https://www.nps.gov/dino/learn/nature/morrisonformationutah.htm), [National Park Service, Morrison Formation](https://www.nps.gov/dino/learn/nature/morrison-formation.htm).

### Scene 3: Velociraptor (`velociraptor`)

- Djadokhta, Kapur Akhir, Mongolia. Gurun pasir berangin: sengaja tanpa sungai, ikan, atau hutan lebat, dan audio tanpa suara sungai. Berbulu, 1,8–2 m, jauh lebih kecil daripada penjelajah. Jangan mengesankan berburu berkelompok.
- Sumber: [Natural History Museum, Velociraptor](https://www.nhm.ac.uk/discover/dino-directory/velociraptor.html), [American Museum of Natural History, fossil forearm feather evidence](https://www.amnh.org/explore/news-blogs/velociraptor-feather-evidence), [Natural History Museum, anatomy and diet](https://www.nhm.ac.uk/discover/velociraptor-facts.html), [Dingus et al., geology of Ukhaa Tolgod, Djadokhta Formation](https://doi.org/10.1206/442.1).

### Scene 4: Ankylosaurus (`ankylosaurus`)

- Lance, Kapur Akhir. Dataran pantai hangat dengan sungai lebar dan rawa musiman. Tanpa air terjun, rumput modern, atau pertarungan.
- Sumber: [Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory/ankylosaurus.html), [Carpenter, redescription of Ankylosaurus magniventris](https://doi.org/10.1139/e04-043), [USGS Lance and Hell Creek formations](https://pubs.usgs.gov/bul/1917t/report.pdf), [Weeks, depositional model of the Lance Formation](https://scholarsrepository.llu.edu/etd/405/).

### Scene 5: Parasaurolophus (`parasaurolophus`)

- Dinosaur Park, Kapur Akhir, Alberta. Dataran berhutan dengan kolam bekas sungai. Tanpa rumput modern atau pegunungan tinggi. Pose berjalan dengan empat kaki.
- Sumber: [Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory/parasaurolophus.html), [Philip J. Currie Dinosaur Museum, The Real Parasaurolophus](https://dinomuseum.ca/2021/01/the-real-parasaurolophus), [Averianov, 2014, depositional environment of Dinosaur Park Formation](https://pmc.ncbi.nlm.nih.gov/articles/PMC4141157/).

### Scene 6: Dilophosaurus (`dilophosaurus`)

- Kayenta, Jura Awal. Lembah sungai musiman dengan tebing batu pasir. Tanpa rumput atau hutan lebat. Tanpa jumbai leher dan bisa. Kulit badan, leher, dan ekor satu permukaan (`dilophosaurus-geometry.js`), jadi sambungannya tidak terlihat di AR.
- Sumber: [Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory/dilophosaurus.html), [Marsh & Rowe (2020), redescription of Dilophosaurus wetherilli](https://doi.org/10.1017/jpa.2020.14).

### Scene 7: Brachiosaurus (`brachiosaurus`)

- Morrison, Jura Akhir, bagian dataran yang lebih luas dengan konifer dan ginkgo tinggi. *B. altithorax* dari Amerika Utara, bukan *Giraffatitan*. Sekitar 21–22 m; leher melengkung sebagai satu permukaan.
- Sumber: [Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory/brachiosaurus.html), [National Park Service](https://www.nps.gov/subjects/fossils/the-morrison-formation.htm), [D'Emic & Carrano, 2019, Morrison brachiosaurid material](https://doi.org/10.1002/ar.24198).

### Scene 8: Spinosaurus (`spinosaurus`)

- Kem Kem, Kapur Akhir, Afrika Utara. Delta dengan dua cabang sungai dan pulau kering di antaranya. Tanpa simulasi berenang dalam: hal itu masih diperdebatkan.
- Sumber: [Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory/spinosaurus.html), [Ibrahim et al. 2020, Kem Kem geology and palaeontology](https://doi.org/10.3897/zookeys.928.47517), [Sereno et al. 2022, debate on aquatic lifestyles](https://doi.org/10.7554/eLife.80092).

### Scene 9: Tyrannosaurus rex (`tyrannosaurus`)

- Hell Creek, bagian berhutan yang berbeda dari scene 1, dengan danau tapal kuda. Makanan tidak mengerikan: tanpa mangsa, darah, atau berburu berkelompok.
- Sumber: [Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html), [American Museum of Natural History](https://www.amnh.org/explore/ology/ology-cards/003-tyrannosaurus-rex), [Dinosaur habitat associations in Hell Creek](https://pmc.ncbi.nlm.nih.gov/articles/PMC3049066/).

### Scene 10: Argentinosaurus (`argentinosaurus`)

- Huincul, Kapur Akhir, Patagonia. Dataran sungai hangat yang luas. Sekitar 35 m; fosilnya tidak lengkap, jadi ukuran dan bentuknya perkiraan.
- Sumber: [Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory/argentinosaurus.html), [Geological survey of Neuquén](https://api.naturalis.fcnym.unlp.edu.ar/server/api/core/bitstreams/bd4aacb4-080c-4c13-b3a7-21556dbd10f7/content), [Cenomanian paleosols, Candeleros and Huincul formations](https://www.sciencedirect.com/science/article/abs/pii/S0031018221003345).

## Penutup dan AR

- AR: `ar-adapter.js` untuk kesepuluh scene.
- Tidak ada halaman penutup.
