import { completeStoryMetadata } from '../../core/story-reading.js';

export const metadata = Object.freeze({
  id: 'little-mermaid',
  title: 'The Little Mermaid',
  canvasLabel: '3D undersea story scene',
  scenes: Object.freeze([
    Object.freeze({
      id: 'under-the-sea',
      title: 'Life Under the Sea',
      text: 'Deep in the blue sea lives the Little Mermaid. Every day she plays with the fish, the crabs, the starfish, the octopus and her two big sisters.',
    }),
    Object.freeze({
      id: 'treasures',
      title: 'Treasures from Above',
      text: "One day, the Little Mermaid found strange treasures from the world above: a rusty silver spoon, a cracked mirror and an old music box. 'Who made these?' she wondered.",
    }),
    Object.freeze({
      id: 'birthday',
      title: 'The Fifteenth Birthday',
      text: 'On her fifteenth birthday, the Little Mermaid swam up to the surface for the very first time. She saw a big ship full of lanterns, and a young prince laughing on the deck.',
    }),
    Object.freeze({
      id: 'storm',
      title: 'The Storm',
      text: 'Suddenly a storm came. The waves grew tall and the prince fell into the sea. The Little Mermaid held him tight and swam with him through the night.',
    }),
    Object.freeze({
      id: 'beach',
      title: 'Saved on the Shore',
      text: 'In the morning, she laid the prince on a sandy beach. A kind girl found him and helped him wake up. The Little Mermaid watched from behind a rock, but the prince never saw her.',
    }),
    Object.freeze({
      id: 'palace',
      title: 'The Palace by the Sea',
      text: 'Back home, she could not stop thinking about the prince. Her sisters showed her where his palace stood, and every evening she swam there to watch the lights.',
    }),
    Object.freeze({
      id: 'cave',
      title: "The Sea Witch's Cave",
      text: "The Little Mermaid visited the old sea witch in her glowing cave. 'I will give you legs,' said the witch, 'but you must give me your lovely voice.' The Little Mermaid said yes.",
    }),
    Object.freeze({
      id: 'garden',
      title: 'Dancing at the Palace',
      text: 'She woke on the palace steps with two legs. The prince found her and took her inside. She could not speak, but when she danced, everyone smiled.',
    }),
    Object.freeze({
      id: 'party',
      title: 'The Party Ship',
      text: 'One day, the prince met the girl from the beach again. He thought she had saved him, and they were very happy together. The Little Mermaid felt sad, but she wished them joy with all her heart.',
    }),
    Object.freeze({
      id: 'air',
      title: 'Daughter of the Air',
      text: 'At sunrise, her sisters rose from the waves to say goodbye. The little mermaid jumped into the sea and turned into sparkling foam that floated up to the sky. There she became a daughter of the air, bringing cool breezes and kind wishes to children everywhere.',
    }),
    completeStoryMetadata,
  ]),
});
