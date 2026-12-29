import { completeStoryMetadata } from '../../core/story-reading.js';

const scenes = Object.freeze([Object.freeze({
  id: 'garden',
  title: 'Rara’s Garden',
  text: 'Long ago in Java, there lived a kind and clever princess named Rara Jonggrang. She loved her garden and her home.',
  narration: Object.freeze([
    "Long ago in Java, Princess Rara Jonggrang loved her garden.",
    "She holds out fresh leaves for a hungry deer.",
    "The deer finishes its leaves. Rara joins her friends.",
    "The gamelan begins, and Rara’s friends get ready to dance.",
    "They dance together in the morning sun.",
    "Outside the gate, a royal procession draws near.",
    "Rara turns to see who has come to her home.",
  ]),
}), Object.freeze({
  id: 'proposal',
  title: 'The Prince’s Proposal',
  text: 'One day, a mighty prince named Bandung Bondowoso came to the palace. He asked Rara to marry him. But Rara did not want to.',
  narration: Object.freeze([
    "Prince Bandung Bondowoso arrives at the palace.",
    "He bows to Princess Rara Jonggrang.",
    "The prince has something he wants to ask her.",
    "“Rara, will you marry me?” asks Bandung.",
    "Rara listens, and her smile fades.",
    "She looks down and gently turns away.",
    "Rara walks away. She doesn’t want to marry him.",
  ]),
}), Object.freeze({
  id: 'condition',
  title: 'A Thousand Temples',
  text: 'Rara thought of a clever plan. “Build me a thousand temples in one night, before the sun rises.” Bandung said, “I will!”',
  narration: Object.freeze([
    "Rara walks beside the lotus pool, thinking hard.",
    "She slows down. How can she answer Bandung?",
    "Rara stops. She has an idea!",
    "“Build me a thousand temples,” Rara tells Bandung.",
    "“You must finish them in one night, before the sun rises.”",
    "Bandung nods. “I can do it!”",
    "Rara watches as Bandung accepts her challenge.",
  ]),
}), Object.freeze({
  id: 'summon',
  title: 'Calling the Spirits',
  text: 'When night came, Bandung sat very still and called the spirits. One by one, they rose up to help him.',
  narration: Object.freeze([
    "Night falls, and the moon rises over the hill.",
    "Bandung sits very still with his eyes closed.",
    "From his seat on the rock, he calls to the spirits.",
    "A blue light begins to glow on the ground.",
    "The first spirits rise out of the light.",
    "One by one, the others rise around Bandung.",
    "They bow to Bandung, ready to help him.",
  ]),
}), Object.freeze({
  id: 'builders',
  title: 'The Midnight Builders',
  text: 'The spirits lifted heavy stones through the air. Temple after temple rose in the moonlight.',
  narration: Object.freeze([
    "Under the full moon, the spirits gather at the building site.",
    "They lift heavy stones right off the ground.",
    "The stones fly through the air toward the temple.",
    "Stone by stone, the first temple begins to rise.",
    "Higher and higher it rises in the moonlight.",
    "More temples appear across the field.",
    "The spirits have built row after row, and it’s still night.",
  ]),
}), Object.freeze({
  id: 'worry',
  title: 'Rara Is Worried',
  text: 'Rara watched from a village porch. So many temples, soon there would be a thousand! Then she had an idea.',
  narration: Object.freeze([
    "Rara steps out onto the porch of a village house.",
    "She looks across the dark fields toward the temples.",
    "One temple after another comes into view.",
    "Rara watches in surprise. There are so many already!",
    "Soon there will be a thousand. What can she do?",
    "She thinks hard. Then her face lights up with an idea.",
    "Rara has a plan, and there’s still time before dawn.",
  ]),
}), Object.freeze({
  id: 'false-dawn',
  title: 'The False Dawn',
  text: 'Rara woke the village. They pounded rice and burned straw until the sky glowed. Then the roosters crowed, “Cock-a-doodle-doo!”',
  narration: Object.freeze([
    "Rara hurries to the village to wake her neighbors.",
    "The women pound rice in the wooden trough.",
    "Thump, thump! The sound carries through the village.",
    "Straw is set alight at the edge of the fields.",
    "The fires grow brighter, and smoke rises.",
    "The sky glows orange, like the first light of day.",
    "The rooster hops onto its basket. “Cock-a-doodle-doo!”",
  ]),
}), Object.freeze({
  id: 'flee',
  title: 'The Spirits Flee',
  text: 'The spirits thought morning had come. They dropped their stones and flew away. The last temple was not finished.',
  narration: Object.freeze([
    "An orange glow spreads across the sky above the work site.",
    "The spirits look up. They think morning has come!",
    "The stones slip from their hands and tumble to the ground.",
    "One by one, the startled spirits take off.",
    "They fly away, leaving their work behind.",
    "The work site is quiet now. The torches still flicker.",
    "The last temple is still unfinished.",
  ]),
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
