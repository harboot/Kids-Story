import { completeStoryMetadata } from '../../core/story-reading.js';

const scenes = Object.freeze([Object.freeze({
  id: 'garden',
  title: 'Rara’s Garden',
  text: 'Long ago in Java, there lived a kind and clever princess named Rara Jonggrang. She loved her garden and her home.',
}), Object.freeze({
  id: 'proposal',
  title: 'The Prince’s Proposal',
  text: 'One day, a mighty prince named Bandung Bondowoso came to the palace. He asked Rara to marry him. But Rara did not want to.',
}), Object.freeze({
  id: 'condition',
  title: 'A Thousand Temples',
  text: 'Rara thought of a clever plan. “Build me a thousand temples in one night, before the sun rises.” Bandung said, “I will!”',
}), Object.freeze({
  id: 'summon',
  title: 'Calling the Spirits',
  text: 'When night came, Bandung sat very still and called the spirits. One by one, they rose up to help him.',
}), Object.freeze({
  id: 'builders',
  title: 'The Midnight Builders',
  text: 'The spirits lifted heavy stones through the air. Temple after temple rose in the moonlight.',
}), Object.freeze({
  id: 'worry',
  title: 'Rara Is Worried',
  text: 'Rara watched from a village porch. So many temples, soon there would be a thousand! Then she had an idea.',
}), Object.freeze({
  id: 'false-dawn',
  title: 'The False Dawn',
  text: 'Rara woke the village. They pounded rice and burned straw until the sky glowed. Then the roosters crowed, “Cock-a-doodle-doo!”',
}), Object.freeze({
  id: 'flee',
  title: 'The Spirits Flee',
  text: 'The spirits thought morning had come. They dropped their stones and flew away. The last temple was not finished.',
}), Object.freeze({
  id: 'statue',
  title: 'The Thousandth Temple',
  text: 'Bandung counted only 999 temples. In the legend, Rara became a stone statue, the thousandth one.',
}), Object.freeze({
  id: 'today',
  title: 'Prambanan Today',
  text: 'Today, people from all over the world visit Prambanan. They look up at the temples and remember the clever princess.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'prambanan',
  title: 'Prambanan Temple: 1,000 Temples in One Night',
  canvasLabel: 'Prambanan Temple: 1,000 Temples in One Night interactive 3D legend',
  scenes,
});
