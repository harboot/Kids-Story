import { completeStoryMetadata } from '../../core/story-reading.js';

const scenes = Object.freeze([Object.freeze({
  id: 'fishing',
  title: 'The Golden Fish',
  text: 'Long ago, a poor farmer named Toba lived all alone. One misty morning he went fishing and caught a shining golden fish.',
  narration: Object.freeze([
    'Long ago, a farmer named Toba lived all alone.',
    'One misty morning, he cast his line.',
    'He waited quietly by the river.',
    'Splash! Something pulled hard!',
    'Into his basket fell a golden fish.',
    'Toba knelt to take a closer look.',
    'He had never seen anything so beautiful.',
  ]),
}), Object.freeze({
  id: 'promise',
  title: 'The Promise',
  text: 'The golden fish turned into a kind woman. She agreed to marry Toba if he promised never to say she had been a fish. Toba gave his word.',
  narration: Object.freeze([
    'That evening, Toba carried the fish home.',
    'He tipped it gently into a jar of water.',
    'The water began to glow like gold.',
    'The fish rose up into the air...',
    '...and turned into a kind woman!',
    '“I will stay, but never call me a fish.”',
    '“I promise,” said Toba.',
  ]),
}), Object.freeze({
  id: 'home',
  title: 'A Happy Home',
  text: 'Soon they had a son named Samosir. He laughed, he played, and he was always, always hungry.',
  narration: Object.freeze([
    'Soon they had a little son named Samosir.',
    'He toddled straight into his mother’s arms.',
    'Day by day, Samosir grew bigger.',
    'He loved to chase the hen.',
    'Round and round the garden they ran!',
    'And he was always, always hungry.',
    'Munch, munch! What a happy home.',
  ]),
}), Object.freeze({
  id: 'lunch',
  title: 'A Lunch for Father',
  text: 'One morning Mother wrapped some rice in a banana leaf. She asked Samosir to take it to his father in the fields.',
  narration: Object.freeze([
    'One morning, Ibu packed rice for Toba.',
    'She wrapped it in a banana leaf.',
    'Then she called Samosir over.',
    'Mmm! The rice smelled so good.',
    '“Take this to your father,” she said.',
    '“He is working in the field.”',
    'So off Samosir went.',
  ]),
}), Object.freeze({
  id: 'nibble',
  title: 'Just One Bite',
  text: 'On the way, the rice smelled so good. Samosir sat under a big banyan tree and took one bite, then another, until only one grain was left.',
  narration: Object.freeze([
    'Off Samosir went with the parcel.',
    'He sat down under a big banyan tree.',
    'Mmm! The rice smelled so good.',
    'He looked left, and he looked right.',
    'One bite, then another, then another!',
    'Uh oh. Only one grain was left.',
    'Samosir felt very sorry.',
  ]),
}), Object.freeze({
  id: 'broken-promise',
  title: 'The Broken Promise',
  text: 'Toba opened the leaf and saw just one grain of rice. He lost his temper and shouted, “You child of a fish!”',
  narration: Object.freeze([
    'Samosir came to his father in the field.',
    'He handed over the parcel.',
    'Toba opened it: only one grain of rice!',
    '“You child of a fish!” Toba shouted.',
    'Oh no! He had broken his promise.',
    'Samosir’s eyes filled with tears.',
    'He hung his head, feeling very sad.',
  ]),
}), Object.freeze({
  id: 'warning',
  title: 'Mother’s Sadness',
  text: 'Samosir ran home crying and told his mother. She grew very sad, and pointed to the tallest hill. “Climb it, quickly!”',
  narration: Object.freeze([
    'Samosir ran home, crying.',
    'He told his mother everything.',
    'She held him close.',
    'Then she pointed to the highest hill.',
    '“Hurry, climb up there!”',
    'Dark clouds were gathering.',
    'Something big was about to happen.',
  ]),
}), Object.freeze({
  id: 'flood',
  title: 'The Great Rain',
  text: 'Heavy rain poured down. Mother and Samosir hurried across the bamboo bridge as the river spilled over and began to fill the valley.',
  narration: Object.freeze([
    'Then the rain poured down.',
    'Together they crossed the bamboo bridge.',
    'Samosir followed close behind his mother.',
    'Up the hill they climbed.',
    'At the top, they turned around.',
    'The river spilled over the fields.',
    'Water began to fill the whole valley.',
  ]),
}), Object.freeze({
  id: 'lake',
  title: 'A Lake and an Island',
  text: 'Mother waved goodbye and leaped into the water, a golden fish once more. The valley became Lake Toba, and the hill became Samosir Island.',
}), Object.freeze({
  id: 'island',
  title: 'Samosir’s Island',
  text: 'Every morning, a golden fish leaped to say hello. And Samosir learned that a promise is precious.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'danau-toba',
  title: 'The Legend of Lake Toba',
  canvasLabel: 'The Legend of Lake Toba interactive 3D legend',
  scenes,
});
