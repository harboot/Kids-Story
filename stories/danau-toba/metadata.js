const scenes = Object.freeze([Object.freeze({
  id: 'promise',
  title: 'The Golden Fish and the Promise',
  text: 'Toba caught a golden fish that turned into a woman. She agreed to marry him if he promised never to tell anyone she had been a fish. Toba gave her his word.',
}), Object.freeze({
  id: 'lunch',
  title: 'A Lunch for Father',
  text: 'Toba and his wife had a son named Samosir. One day, his mother packed some rice and asked him to take it to his father in the fields.',
}), Object.freeze({
  id: 'broken-promise',
  title: 'The Broken Promise',
  text: 'Samosir ate almost all his father’s lunch beside the rice field. Toba lost his temper and shouted, “You child of a fish!” Samosir ran home to tell his mother.',
}), Object.freeze({
  id: 'lake',
  title: 'A Lake and an Island',
  text: 'Mother told Samosir to run to the highest hill. Heavy rain filled the valley and made Lake Toba. The hill where Samosir sheltered became Samosir Island.',
}), Object.freeze({
  id: 'full-story',
  title: 'The Complete Story',
  text: 'Read the legend of Lake Toba and discover facts about the real lake.',
  kind: 'reading',
})]);

export const metadata = Object.freeze({
  id: 'danau-toba',
  title: 'Danau Toba',
  canvasLabel: 'Danau Toba interactive 3D story',
  scenes,
});
