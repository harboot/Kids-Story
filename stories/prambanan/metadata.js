import { completeStoryMetadata } from '../../core/story-reading.js';

const scenes = Object.freeze([Object.freeze({
  id: 'proposal',
  title: 'The Prince’s Proposal',
  text: 'Long ago in Java, a mighty prince named Bandung Bondowoso asked Princess Rara Jonggrang to marry him. But Rara did not want to.',
}), Object.freeze({
  id: 'condition',
  title: 'A Thousand Temples',
  text: 'Rara thought of a clever plan. “Build me a thousand temples in one night, before the sun rises.” Bandung said, “I will!”',
}), Object.freeze({
  id: 'summon',
  title: 'Calling the Spirits',
  text: 'When night came, Bandung sat very still and called the spirits. One by one, they rose up to help him.',
}), Object.freeze({
  id: 'midnight-builders',
  title: 'The Midnight Builders',
  text: 'At midnight, Bandung called for help. The spirits lifted stones into the air and worked quickly. Before dawn, they had built 999 temples.',
}), Object.freeze({
  id: 'false-dawn',
  title: 'The False Dawn',
  text: 'Rara asked the villagers to pound rice and make the sky look bright. The roosters crowed. Thinking morning had come, the spirits fled and left the last temple unfinished.',
}), Object.freeze({
  id: 'thousandth-temple',
  title: 'The Thousandth Temple',
  text: 'Bandung counted 999 temples. In the legend, he turned Rara Jonggrang into a statue to finish the count. This is a Javanese folktale about Prambanan.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'prambanan',
  title: 'Prambanan: The Legend of Rara Jonggrang',
  canvasLabel: 'Prambanan interactive 3D legend',
  scenes,
});
