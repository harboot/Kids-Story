import { completeStoryMetadata } from '../../core/story-reading.js';

const scenes = Object.freeze([Object.freeze({
  id: 'fishing',
  title: 'The Golden Fish',
  text: 'Long ago, a poor farmer named Toba lived all alone. One misty morning he went fishing and caught a shining golden fish.',
}), Object.freeze({
  id: 'promise',
  title: 'The Promise',
  text: 'The golden fish turned into a kind woman. She agreed to marry Toba if he promised never to say she had been a fish. Toba gave his word.',
}), Object.freeze({
  id: 'lunch',
  title: 'A Lunch for Father',
  text: 'Toba and his wife had a son named Samosir. One morning his mother wrapped some rice for him to take to his father in the fields.',
}), Object.freeze({
  id: 'nibble',
  title: 'Just One Bite',
  text: 'On the way, the rice smelled so good. Samosir sat under a big banyan tree and took one bite, then another, until only one grain was left.',
}), Object.freeze({
  id: 'broken-promise',
  title: 'The Broken Promise',
  text: 'Samosir ate almost all his father’s lunch beside the rice field. Toba lost his temper and shouted, “You child of a fish!” Samosir ran home to tell his mother.',
}), Object.freeze({
  id: 'lake',
  title: 'A Lake and an Island',
  text: 'Mother and Samosir climbed a hill as rain filled the valley. Once the water rose, Mother leaped into Lake Toba and became a golden fish again. The hill where Samosir stood became Samosir Island.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'danau-toba',
  title: 'Danau Toba',
  canvasLabel: 'Danau Toba interactive 3D story',
  scenes,
});
