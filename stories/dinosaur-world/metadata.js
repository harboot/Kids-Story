// Descriptions are deliberately short per page, so children can read them while
// keeping the 3D dinosaur visible. Facts reviewed against NHM and AMNH.
export const TRICERATOPS_FACTS=Object.freeze([
  Object.freeze({title:'Name',text:'Triceratops means three-horned face. It had two long horns above its eyes and one shorter horn on its nose.'}),
  Object.freeze({title:'When & Where',text:'It lived about 68–66 million years ago, near the end of the Cretaceous. Its fossils have been found in the western part of North America.'}),
  Object.freeze({title:'Size',text:'A large adult could reach around 9 metres in length. It walked on four strong legs and weighed several tonnes.'}),
  Object.freeze({title:'Food',text:'Triceratops was a plant eater. Its sturdy beak clipped plants, and rows of closely packed teeth helped it cut through tough leaves.'}),
  Object.freeze({title:'Horns & Frill',text:'A broad bony frill sat behind its head. Scientists think its horns and frill might have helped with defence or display.'}),
  Object.freeze({title:'Habitat',text:'Triceratops lived in warm lowlands with rivers, wetlands and forests. Ferns, conifers and flowering plants grew there.'}),
  Object.freeze({title:'Life & Fossils',text:'Fossil skin shows that Triceratops had large scales. Scientists are still learning whether it regularly lived in herds; its colours are unknown.'}),
]);
export const STEGOSAURUS_FACTS=Object.freeze([
  Object.freeze({title:'Name',text:'Stegosaurus means roof lizard. Its tall, bony plates stand in two staggered rows along its back.'}),
  Object.freeze({title:'When & Where',text:'It lived about 152–145 million years ago, in the Late Jurassic. Fossils are known from western North America.'}),
  Object.freeze({title:'Size',text:'Large Stegosaurus could reach about 9 metres long. Its rear legs were longer than its front legs, giving it a high, rounded back.'}),
  Object.freeze({title:'Food',text:'Its small head and beak helped it eat low-growing plants. Ferns and cycads were common plants in its habitat.'}),
  Object.freeze({title:'Plates & Spikes',text:'Its back plates may have helped with display or other functions. Four long spikes on its tail could help it defend itself.'}),
  Object.freeze({title:'Habitat',text:'Stegosaurus lived on warm floodplains with rivers, seasonal dry spells, conifers, ferns, cycads and ginkgo trees. There were no modern grassy lawns.'}),
  Object.freeze({title:'Life & Fossils',text:'Fossils teach us how its bones, plates and spikes were arranged. Scientists do not know its exact colours or whether it regularly lived in groups.'}),
]);
export const scenes = Object.freeze([Object.freeze({
  id: 'triceratops', title: 'Triceratops',
  text: 'Meet Triceratops in a prehistoric floodplain. Tap any dinosaur to watch it move, or tap the explorer to see through human eyes.',
  descriptionPages: TRICERATOPS_FACTS,
}),Object.freeze({
  id:'stegosaurus',title:'Stegosaurus',
  text:'Explore a Jurassic river valley and meet Stegosaurus. Watch its tall plates, swaying spiked tail and small head as it feeds.',
  descriptionPages:STEGOSAURUS_FACTS,
})]);
export const metadata = Object.freeze({ id: 'dinosaur-world', title: 'Dinosaur World',
  canvasLabel: 'Dinosaur World interactive 3D exploration', scenes });
