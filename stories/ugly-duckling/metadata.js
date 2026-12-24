import { completeStoryMetadata } from '../../core/story-reading.js';

// Scenes are added one by one as they are built (notes: stories/ugly-duckling/SCENES.md).
const scenes = Object.freeze([Object.freeze({
  id: 'hatch',
  title: 'The Big Egg',
  text: 'Mother Duck’s eggs hatched one by one. The last egg was big. Out came a duckling who was grey and different.',
}), Object.freeze({
  id: 'swim',
  title: 'The Best Swimmer',
  text: 'Mother Duck took her ducklings to the water. Splash! The grey one swam better than them all.',
}), Object.freeze({
  id: 'yard',
  title: 'The Farmyard',
  text: 'In the farmyard, everyone laughed at the grey duckling. “He is so big and ugly!” they said. The duckling felt very sad.',
}), Object.freeze({
  id: 'marsh',
  title: 'Running Away',
  text: 'The duckling ran away to a big marsh. The wild ducks flew off without him. He was all alone.',
}), Object.freeze({
  id: 'cottage',
  title: 'The Old Cottage',
  text: 'He found a little cottage. The hen asked, “Can you lay eggs?” The cat asked, “Can you purr?” He could not, so he went back to the water.',
}), Object.freeze({
  id: 'swans',
  title: 'The Swans Fly South',
  text: 'One evening he saw beautiful white birds flying south. They were swans! The duckling wished he could be like them.',
}), Object.freeze({
  id: 'winter',
  title: 'Winter',
  text: 'Winter came and the pond froze. The duckling was cold and tired. A kind farmer wrapped him up and carried him home to the warm fire.',
}), Object.freeze({
  id: 'spring',
  title: 'Spring Wings',
  text: 'At last spring came. The duckling spread his wings, and they were big and strong. He flew over the apple trees to a lovely lake.',
}), Object.freeze({
  id: 'reflection',
  title: 'A Beautiful Swan',
  text: 'He saw himself in the water. He was not an ugly duckling at all. He was a beautiful swan, and he was happy at last!',
}), Object.freeze({
  id: 'home',
  title: 'Home with the Swans',
  text: 'The swans swam around him. “Come with us,” they said. At last, he had found his family.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'ugly-duckling',
  title: 'The Ugly Duckling',
  canvasLabel: 'The Ugly Duckling interactive 3D fairy tale',
  scenes,
});
