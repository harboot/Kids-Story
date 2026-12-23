# Scene 1 — Triceratops
Habitat: dataran banjir subtropis Hell Creek (Kapur Akhir, Amerika Utara barat), sungai berkelok, hutan campuran berkanopi tinggi, konifer, palem, pakis, sikas, lumut dan horsetail. Bukan padang rumput modern. Bukit rendah di kejauhan, matahari dan awan bergerak. Dua cekungan rawa dangkal terukir dalam terrain dengan riak air, tepian berlumpur, pakis tepi air, semak berkelompok, tambahan hutan berdaun lebar dan kayu tumbang. Kabut jarak lebih lembut memberi kesan lembap; jalur kawanan dan titik pengamatan tetap kering. Tata letak rawa merupakan interpretasi lingkungan, bukan peta fosil.
Tujuh Triceratops satu spesies dengan variasi ukuran, bentuk tanduk/frill, warna dan phase idle. Semua individu bernapas, mengayun ekor, menoleh, berkedip dan sesekali menggeser berat badan dengan phase dan tempo berbeda. Beberapa bergantian menunduk untuk makan, mengunyah dan mengangkat kepala secara otomatis. Kamera tetap mengorbit dewasa utama; setiap individu dapat diketuk untuk tiga aksi independen. Dinosaur View memakai tap-focus standar CORE, 30% untuk tap dan 50% untuk double tap, termasuk objek lingkungan; Human View tetap di posisi mata.
Klik explorer: fade-out, pindah ke pandangan setinggi mata saat layar tertutup, fade-in. BACK kanan bawah menggunakan transisi yang sama untuk memulihkan orbit sebelum masuk.
Model tanaman reusable dalam prehistoric-plants.js, pilih kombinasi sesuai periode dan habitat setiap spesies berikutnya. Tidak ada misi atau inventory.

## Acuan lingkungan
- Smithsonian National Museum of Natural History, plants of Hell Creek: https://naturalhistory.si.edu/education/teaching-resources/paleontology/make-dinosaur-ecosystem-mural/plants
- Smithsonian National Museum of Natural History, Hell Creek ecosystem: https://qrius.si.edu/browse/object/11467720
- North Dakota Geological Survey, Hell Creek Delta: https://www.dmr.nd.gov/dmr/sites/www/files/documents/paleontology/pdfs/prehistoric-life-map/Hell_Creek.pdf
- TU Delft, rekonstruksi lingkungan Hell Creek berdasarkan sedimen dan pollen: https://repository.tudelft.nl/file/File_f728f0a7-1bcc-49c4-b4f3-67a61acaeb1d
Komposisi kawanan, warna tubuh dan gerakan makan merupakan interpretasi artistik untuk eksplorasi edukatif, bukan observasi langsung.

## Deskripsi edukasi
Delapan halaman (Explore, Name, When & Where, Size, Food, Horns & Frill, Habitat, Life & Fossils), panah kiri/kanan tanpa berpindah scene.
- Natural History Museum: https://www.nhm.ac.uk/discover/dino-directory/triceratops.html
- American Museum of Natural History: https://www.amnh.org/explore/ology/ology-cards/010-triceratops-horridus

# Scene 2 — Stegosaurus

Morrison Formation, Late Jurassic (western North America): seasonally dry, warm river floodplain with open conifer groves, ginkgo-like foliage, ferns, cycads and horsetails. Exposed rust-red mudstone, ochre soil and sandy banks; a shallow secondary channel carved into the terrain; broad, low, stratified sediment terraces in place of generic hills. Vegetation is concentrated in open woodland and river margins. No modern grass or flowers. The scene is a floodplain, not a desert or a modern canyon. Reuses the prehistoric plant library and elevated clouds, while the main river, herd routes and camera stay unchanged.

Seven original Stegosaurus models in different sizes, builds, plate profiles and colors. High arched hips, short forelegs, longer hind legs, small head, staggered thick back plates, and four tail spikes. Several automatically graze; all have independently timed breathing, head turns, hoof lifts, tail motions and blinking. Three tap reactions cycle: head lift, tail sweep, feeding. Standard 30/50% tap focus applies to dinosaurs and scenery, with fixed-eye Human View when the explorer is tapped. The camera opens on the explorer and reveals the main adult. Seven short educational description pages.

The herd arrangement, exact colors and behavior are artistic interpretations. Plate functions remain uncertain.

- Natural History Museum: https://www.nhm.ac.uk/discover/dino-directory/Stegosaurus.html
- National Park Service, Morrison Formation Geography: https://www.nps.gov/dino/learn/nature/morrisonformationutah.htm
- National Park Service, Morrison Formation: https://www.nps.gov/dino/learn/nature/morrison-formation.htm


## Living Environment — Phase 1 (both scenes)
A shared scene-level environment adds clustered instanced ferns, cycads and horsetails; small flowering plants only in the Cretaceous scene. Distant forest layers, rocks, fallen trunks and low foreground foliage enrich the terrain. Selected tree canopies and the low understory sway in the wind. The river has drifting ripples and a rocky tributary cascade with moving streaks and splash particles. Six fish, nine small insects and four pterosaur-like silhouettes move independently. These ambient animals are generic period-inspired designs, not claims of species co-occurrence. The cascade and individual arrangements are artistic habitat details. All ambient motion has deterministic reset and preserves normal tap-focus and Human View. Ambient audio is implemented in Phase 6.

## Dinosaur Behavior Engine — Phase 2 (both scenes)
The primary adult stays at its original camera anchor, while six companions independently alternate walking between short authored waypoints and activities such as grazing, looking around, drinking at the riverbank and standing rest. Rest is not a lying-down pose. Each route is checked for dry terrain and separation from the explorer and the other dinosaurs; this is local scripted movement, not a global navigation mesh. Gait, head, tail and body motion blend with the existing idle and tap-action animations. Tapping a dinosaur pauses its movement and autonomous task pose for three seconds, then resumes the route. Reset restores deterministic starting states. These behaviors are interpretive, not evidence of exact prehistoric social behavior. The family coordination added in Phase 3 builds on these local routes.

## Family & Herd Movement — Phase 3 (both scenes)
Two family-style pairs travel on nearby parallel paths (larger companion plus younger dinosaur), graze together, rest together and glance toward each other. Younger members start a little later; the one arriving first waits before the next shared activity. A tap pauses only the tapped animal, while its partner waits at the activity boundary until it can continue. The remaining three individuals, including the camera-anchor adult and river visitor, keep independent tasks. The seven original dinosaurs remain; this phase repositions the two younger companions and enlarges one companion to make the family grouping clearer. Route corridors are reserved during scenery placement. Family assignments and social actions are artistic interpretations rather than claims about known parental behavior. Movement uses authored paired routes rather than free-form flocking or pathfinding.

## Random Events & Weather — Phase 4 (both scenes)
A shared seeded event director starts in sunshine, then schedules a short gust, gradually darkening clouds, a rain shower, gradual clearing and an occasional closer pass by the existing pterosaurs. Durations and gaps vary across cycles; the Jurassic scene uses shorter showers as an artistic distinction, not a reconstruction of exact weather patterns. Existing lights, sky gradient, fog, clouds, sun and water color respond continuously. Two reusable line batches render rain streaks and surface ripples without new lights, colliders or per-frame geometry allocation; they do not intercept taps. Wind increases canopy and understory sway, insects fly nearer the ground during rain, and dinosaurs gently raise/turn their heads and slow walking in rain without cancelling touch reactions or family synchronization. Weather and all event clocks reset on replay. No thunder/lightning or flooding; ambient audio is added in Phase 6.

## Explorer Activity — Phase 5 (both scenes)
The explorer now alternates observing animals, raising a compact field camera, writing in a notebook and pointing toward a nearby dinosaur. The gaze follows live herd positions; a tapped dinosaur can become the current point of interest. During gusts and showers the explorer raises a hand near the hat, and during a pterosaur flyover looks up and points. Props are original scene-local meshes, with smooth pose transitions, blinking and deterministic reset. Photographs and notes are visual animations only (nothing is saved). The explorer remains at the original safe observation station, so the Human View eye position, opening, collision clearance, and 30/50% normal tap focus remain unchanged.

## Music
One band score per scene (`music.js`, played by `core/score.js`): each dinosaur has its own tune, and the explorer's tune returns in every scene. The music is softer than in other stories, so the animals, river and rain stay audible.

## Ambient Sound — Phase 6 (both scenes)
A scene-scoped procedural soundscape layers river flow, rustling wind, rain, insect-like calls, occasional water splashes and passing pterosaur-like calls. Footfalls are triggered by actual travelling stride crossings, and eating, drinking and the explorer camera have short cues. Ambient dinosaur calls are original speculative sounds, not claims about known fossil-era voices. Positional cues use camera-relative distance and stereo pan in Dinosaur View and Human View. Sound uses the existing master mute and volume, no external downloads, and scene-scoped audio is stopped on Choose Story, hidden tabs, replay and unload.

## Mobile Optimization — Phase 7 (both scenes)
The existing dinosaur sculpts, colors, animated joints and tap targets are preserved. Rigid indexed vertex-colored surfaces with the same parent/material are batched at scene build (including Stegosaurus plates and tail spikes), reducing visible meshes and shadow casters. Distant tree crown geometry and cloud spheres have fewer triangles; counts and layout stay unchanged. Slow understory instance matrices upload at approximately 30 Hz while all dinosaurs, camera, weather and water retain full-rate updates. Rain ripple vectors are precomputed. The terrain/river geometry and height functions are unchanged.

Headless geometry measurements at initial scene pose (Phase 5 to Phase 7):

| Scene | Visible meshes | Triangles | Shadow-casting meshes |
|---|---:|---:|---:|
| Triceratops | 517 → 496 | 350,288 → 328,808 | 298 → 277 |
| Stegosaurus | 593 → 481 | 382,492 → 350,932 | 375 → 263 |

These are geometry counts, not measured device FPS. Physical-device audio, visual quality and frame-rate checks remain manual.

## Hell Creek habitat enrichment — Scene 1 only
Carved backwaters and baked wet mud/leaf-litter colors avoid stacked terrain overlays. Instanced low-poly shrubs, ferns, broadleaf woodland infill and deadwood add density while preserving the authored dry routes and the camera. Clear-weather distance fog is slightly closer. At that stage the Jurassic scene kept its previous arrangement and measurements; it now has its own Morrison habitat layer. Updated Triceratops geometry: 504 visible meshes and 334,740 triangles (headless); the phone budget remains unchanged.

## Morrison habitat enrichment — Scene 2 only
A separate shallow watercourse on the far side of the existing river evokes the shifting channels of Morrison floodplains. It shares the primary water material so weather affects both. Warm sediment colors are baked into the terrain; low polygonal terraces use continuous geometry with colored strata, not overlapping surfaces. Scattered tree groves and wider gaps reveal the landscape. These are artistic reconstructions of plausible habitat features, not a precise fossil locality. The Hell Creek scene and all shared gameplay are unchanged.

# Scene 3 — Velociraptor
Late Cretaceous, Djadokhta Formation (ancient Mongolia). Windblown golden and reddish sand, rolling dunes, eroded layered sandstone outcrops and sparse low scrub, with high clouds and a warm sky. This dry-land reconstruction deliberately has no perennial river, cascade, fish, dense forest or modern lawn. Dust gusts and a passing pterosaur are deterministic events; ten small insect-like creatures animate the ground. The actual color of the land, exact plant distribution and ambient animal designs are artistic interpretations.

Seven small feathered Velociraptor, with varied colours, proportions and sizes including two younger individuals. Roughly 1.8–2 metres long including the tail, much shorter than the human explorer. Original sculpted bipedal models include a narrow toothed muzzle, independently blinking eyes, long balancing tail, folded forelimb feathers, layered plumage and raised second-toe sickle claws. Taps cycle through a speculative chirp/head lift, feathered-arm display and non-graphic feeding/pecking pose. Independent breathing, steps, tail and head motion; six companions walk along short local routes, forage and rest, two pairs coordinate movement. This does not imply evidence of pack hunting or confirmed parental behaviour. The human observes, photographs, writes and responds to gusts and flyovers. Human View uses the shared fade and fixed-eye camera; default tap focus remains 30/50%. Seven fact pages plus Explore. Audio uses wind and small animal calls rather than river sounds.

Sources:
- Natural History Museum, Velociraptor: https://www.nhm.ac.uk/discover/dino-directory/velociraptor.html
- American Museum of Natural History, fossil forearm feather evidence: https://www.amnh.org/explore/news-blogs/velociraptor-feather-evidence
- Natural History Museum, anatomy and diet: https://www.nhm.ac.uk/discover/velociraptor-facts.html
- Dingus et al., geology of Ukhaa Tolgod, Djadokhta Formation: https://doi.org/10.1206/442.1

# Scene 4 — Ankylosaurus
Late Maastrichtian, Lance Formation (Wyoming, western North America). Ankylosaurus fossils are also known from Hell Creek and Scollard. This reconstruction depicts a different part of a contemporaneous warm coastal floodplain: broad low-gradient river, exposed silt bar on the far bank, seasonal wetland, gray-yellow sediment ridges, separated lowland groves of tall conifers and broadleaf trees, dense fern and horsetail belts at the shore. No modern lawn or implausible waterfall. Land and silt bars are sculpted into one vertex-coloured terrain; water lies below the banks. Shared animated weather, fish, insects, pterosaurs, clouds, plants and ambient sound keep the scene alive. The specific arrangement and vegetation colours are artistic interpretations, not a mapped fossil site.

Seven original squat, wide Ankylosaurus models with short limbs, low horned skull, bony neck half-rings, rows of raised keeled osteoderms, small intervening scutes and a broad bony tail club. Armour colours, proportions and exact arrangement are speculative; younger individuals have smaller armour and clubs. Tap cycles through sideways tail-club sweep, heavy stamping motion and feeding. Breathing, independent head/tail motions, blinking and grazing, dry-land walking routes, two coordinated pairs, drinking at the river bank and rest are shared with prior scenes. Social behaviour is interpretive, not evidence for Ankylosaurus herds. Explorer cinematic, fixed-eye Human View, fade, normal 30/50% tap focus and seven fact pages plus Explore. No extra dinosaurs or combat.

References:
- Natural History Museum: https://www.nhm.ac.uk/discover/dino-directory/ankylosaurus.html
- Carpenter, redescription of Ankylosaurus magniventris: https://doi.org/10.1139/e04-043
- USGS Lance and Hell Creek formations: https://pubs.usgs.gov/bul/1917t/report.pdf
- Weeks, depositional model of the Lance Formation: https://scholarsrepository.llu.edu/etd/405/

# Scene 5 — Parasaurolophus
Late Campanian, Dinosaur Park Formation, Alberta (western North America), a wooded alluvial/coastal plain with winding rivers and wetlands. This reconstruction uses three carved backwater ponds, damp mud/silt, high conifers and broadleaf groves, fern/horsetail shore belts, hazier distant wooded rises, a pale sky and moving ripples. No modern grass or alpine mountains. The ponds' exact locations and colours are artistic rather than a map of a fossil locality. Water meshes are separated from the main channel and lie below the surrounding terrain. Shared wind, weather, insects, river fish and pterosaur-like flyers continue to animate the scene.

Seven original duck-billed hadrosaurs with robust hind legs, slender forelimbs, deep necks, long tapered tails, small pebbled scales and backward-sweeping crests. Two younger individuals have shorter crests and smaller bodies. Modelled in a four-legged walking pose; capable of bipedal locomotion according to palaeontological interpretation. Three tap actions: head lift and a speculative layered resonant call, looking around and feeding. Each individual breathes, blinks, moves its head and tail, walks, rests and grazes; one drinks at the bank. Two pairs coordinate local journeys. Arrangement, social behaviour, exact colours and audio are artistic interpretations, not evidence of confirmed Parasaurolophus groups or reconstructed exact calls. The regular camera remains centred on the main adult; the cinematic starts on the explorer, then reveals the dinosaur. Human View, fade, 30/50% tap focus, ambient audio and seven fact pages plus Explore.

References:
- Natural History Museum: https://www.nhm.ac.uk/discover/dino-directory/parasaurolophus.html
- Philip J. Currie Dinosaur Museum, The Real Parasaurolophus: https://dinomuseum.ca/2021/01/the-real-parasaurolophus
- Averianov, 2014, depositional environment of Dinosaur Park Formation: https://pmc.ncbi.nlm.nih.gov/articles/PMC4141157/

# Scene 6 — Dilophosaurus
Early Jurassic, Kayenta Formation, Arizona (southwestern North America). A seasonal river valley with multicoloured ochre sediment, eroded sandstone ledges, scattered conifers, moist fern/horsetail banks, high clouds and open sky. Water, weather, insects, fish and pterosaur-like flyers use the shared environment. No modern grassy lawn or dense Cretaceous broadleaf forest. The landscape and exact climate events are artistic interpretations.

Seven original bipedal theropods with parallel cranial crests, elongated skull with a notch, small teeth, muscular hind legs, three weight-bearing toes, long balancing tails and varied colours, including two smaller juveniles. Tail, trunk and neck are one skin that follows the neck and tail pivots, and limb parts end in domes round their joints (`dilophosaurus-geometry.js`), so no part ends show up close in AR. Skin texture, colour, calls and social behaviour are speculative. No neck frill or venom. Tap cycles through an imagined call, head/crest display and non-graphic feeding/foraging motion. Autonomous walking, breathing, blinking, looking, drinking and rest keep the scene active. The shared explorer cinematic, Human View fade, 30/50% focus and seven educational pages remain available.

References:
- Natural History Museum: https://www.nhm.ac.uk/discover/dino-directory/dilophosaurus.html
- Marsh & Rowe (2020), redescription of Dilophosaurus wetherilli: https://doi.org/10.1017/jpa.2020.14

# Scene 7 — Brachiosaurus
Late Jurassic, Morrison Formation, western North America. As with Stegosaurus, the period and broad environment overlap, but this scene represents a larger part of the floodplain with tall conifer and ginkgo groves, low fern fields, cycads, a meandering river and layered distant sediment terraces. Single vertex-coloured excavated terrain, water below the banks, high clouds, sun, wind, rain, fish, insects and passing pterosaur-like flyers. The precise site and vegetation layout are interpretive.

Seven original Brachiosaurus models, including two juveniles, with taller forelimbs, high sloping shoulders, deep torso, columnar feet, long continuously deforming neck, small head and relatively short tapering tail. The adult is approximately 21–22 metres long; the explorer remains human-sized and the wider cinematic reveals the full animal. Tap cycles through an imagined deep call, a slow neck/head turn and high browsing; idle, coordinated movement, rest and an illustrative drinking pose continue automatically. Nearby vegetation is positioned for browsing. Exact neck pose, skin, sounds and group behaviour are uncertain. This is Brachiosaurus altithorax from North America, not African Giraffatitan. Shared human-view transition, 30/50% focus and seven educational fact pages.

References:
- Natural History Museum: https://www.nhm.ac.uk/discover/dino-directory/brachiosaurus.html
- National Park Service: https://www.nps.gov/subjects/fossils/the-morrison-formation.htm
- D'Emic & Carrano, 2019, Morrison brachiosaurid material: https://doi.org/10.1002/ar.24198

# Scene 8 — Spinosaurus
Late Cretaceous, northern Africa, inspired by the Cenomanian Kem Kem Group of Morocco. The delta landscape features two separate meandering distributaries cut into one multicoloured sandy terrain, open shorelines, a dry island between the channels, distant sandstone terraces, riparian vegetation, fish schools and currents in both channels, passing pterosaurs, high clouds, sunshine, wind and rain. Exact vegetation and local weather are interpretive.

Seven original Spinosaurus models (including two juveniles), with long narrow jaws, conical teeth, expanded snout, short hindlegs, tall dorsal sail and deep paddle-like tail. Tap cycles through an imagined low call, tail sweep and fish-catching pose. Animals walk, look, rest and seek food or drink on authored dry-bank routes. A fish is briefly lifted in the mouth when a fishing pose reaches water, without graphic predation. No deep-water swimming simulation: the extent of swimming and underwater hunting is debated. Exact colour, calls and social behaviour are speculative. The human-scale explorer, 30/50% shared tap focus, Human View and seven fact pages are retained.

References:
- Natural History Museum: https://www.nhm.ac.uk/discover/dino-directory/spinosaurus.html
- Ibrahim et al. 2020, Kem Kem geology and palaeontology: https://doi.org/10.3897/zookeys.928.47517
- Sereno et al. 2022, debate on aquatic lifestyles: https://doi.org/10.7554/eLife.80092

# Scene 9 — Tyrannosaurus rex
Latest Cretaceous, Hell Creek Formation of western North America. T. rex shares the broad floodplain habitat of Triceratops, but this scene represents a different wooded territory with a separate crescent-shaped oxbow lake, muddy banks, tall conifers and mixed broadleaf groves, scattered logs and stumps, ferns and horsetails. The river and oxbow are sculpted below one multicoloured terrain, with moving water, fish, clouds, sun and weather. The exact local layout is artistic, not a mapped fossil site.

Seven original T. rex individuals, including two smaller slender juveniles. Deep skull, strong brow, thick teeth, muscular hindlimbs, two main fingers per forelimb and long horizontal counterbalancing tail. Three tap actions: speculative deep call, heavy step and feeding. Individuals occupy separated local territories and walk, rest, drink and feed on stylized non-graphic food portions; no visible prey animal, blood, combat or claim of pack hunting. Shared cinematic, Human View, 30/50% focus, seven educational pages, replay and scoped sound.

References:
- Natural History Museum: https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html
- American Museum of Natural History: https://www.amnh.org/explore/ology/ology-cards/003-tyrannosaurus-rex
- Dinosaur habitat associations in Hell Creek: https://pmc.ncbi.nlm.nih.gov/articles/PMC3049066/

# Scene 10 — Argentinosaurus
Early Late Cretaceous, Huincul Formation, northern Patagonia, Argentina. Broad warm river plain with ochre and pale sandstone sediments, meandering excavated river, gravel bars, scattered towering conifers and broadleaf groves, ferns and cycads, layered distant terraces, high clouds and shared living weather. The specific vegetation, climate events and layout are interpretive.

Seven original titanosaurs, including two juveniles, with a very wide torso, stout columnar limbs, long tapering tail and low, continuously deforming long neck. Approximately 35 metres long at the largest model, with a human-sized explorer. Three tap actions: imagined deep call, heavy foreleg step, leaf browsing. Autonomous walking, feeding, drinking, looking, rest and coordinated pairs. Cinematic reveals the whole giant from the human observation point; Human View, shared 30/50% focus, seven fact pages and scoped ambient audio. Fossils are incomplete; exact size, mass, proportions, colour, posture, vocalisation and social behaviour are uncertain. AR is available for all ten Dinosaur World species, including Argentinosaurus.

References:
- Natural History Museum: https://www.nhm.ac.uk/discover/dino-directory/argentinosaurus.html
- Geological survey of Neuquén: https://api.naturalis.fcnym.unlp.edu.ar/server/api/core/bitstreams/bd4aacb4-080c-4c13-b3a7-21556dbd10f7/content
- Cenomanian paleosols, Candeleros and Huincul formations: https://www.sciencedirect.com/science/article/abs/pii/S0031018221003345
