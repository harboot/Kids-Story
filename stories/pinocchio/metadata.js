import { completeStoryMetadata } from '../../core/story-reading.js';

export const metadata = Object.freeze({
  id: 'pinocchio',
  title: 'Pinocchio',
  canvasLabel: '3D woodcarver workshop story scene',
  scenes: Object.freeze([
    Object.freeze({
      id: 'workshop',
      title: "The Woodcarver's Wish",
      text: "In a little village, an old woodcarver named Geppetto made a puppet out of pine wood. He called him Pinocchio. That night he looked at the stars and wished, 'If only he were a real boy.'",
      narration: [
        'In a little village lived a woodcarver named Geppetto.',
        'He carved a puppet from a piece of pine wood.',
        'Then he stood it up on his bench.',
        '“I will call you Pinocchio,” he said.',
        'Outside, the first star began to shine.',
        'Geppetto walked to the round window.',
        '“If only you were a real boy!” he wished.',
        'Then he went back to his little puppet.',
        'Would his wish come true?',
      ],
    }),
    Object.freeze({
      id: 'alive',
      title: 'Pinocchio Comes Alive',
      text: "A star fairy named Stella flew in and touched Pinocchio with her wand. 'Be brave, be kind and tell the truth, and one day you will be a real boy.' Pinocchio jumped up and danced, and Geppetto cried happy tears.",
      narration: [
        'That night, Geppetto was fast asleep.',
        'Down from the sky fell a shining star.',
        'It was Stella, the star fairy!',
        '“Be brave, be kind and tell the truth.”',
        'Pinocchio opened his eyes. He was alive!',
        'Geppetto woke up and rubbed his eyes.',
        '“My boy!” He hurried over to Pinocchio.',
        'Happy tears rolled down his cheeks.',
        '“One day, you will be a real boy,” said Stella.',
      ],
    }),
    Object.freeze({
      id: 'square',
      title: 'Off to School',
      text: "In the morning, Geppetto sold his only coat to buy Pinocchio a school book. 'Off you go, my boy!' Pinocchio waved goodbye and skipped across the busy village square.",
    }),
    Object.freeze({
      id: 'show',
      title: "Bruno's Puppet Show",
      text: "On the way, Pinocchio saw a puppet show and danced with the other puppets. Big Bruno the bear sneezed and cried with joy. 'Take these five gold coins home to your father,' he said.",
    }),
    Object.freeze({
      id: 'treehouse',
      title: "Stella's Tree House",
      text: "Pinocchio played in the woods all afternoon and never went home. When Stella asked if he had been to school, he said yes, and his nose grew longer and longer until leaves sprouted and a bird sat on it. 'I'm sorry, I told a lie,' he said, and his nose became small again.",
    }),
    Object.freeze({
      id: 'playtime',
      title: 'Playtime Island',
      text: "On the way home, Wick the rabbit took Pinocchio on a party boat to Playtime Island, where there was no school, only games and sweets. They played under the bright lights until donkey ears popped out on their heads! Pinocchio laughed 'hee-haw' and said, 'I think it's time to go home.'",
    }),
    Object.freeze({
      id: 'shore',
      title: 'Big Blue Under the Moon',
      text: "Late that night, Chirp brought big news: 'Your father sailed out to find you, and a giant whale swallowed his boat!' Far out in the moonlit sea, Pinocchio saw the huge whale. Without thinking twice, he jumped in and swam as fast as he could.",
    }),
    Object.freeze({
      id: 'belly',
      title: 'Inside the Whale',
      text: "Inside the whale, Pinocchio found Geppetto sitting by a little candle. 'My boy!' they cried, and hugged each other tight. Then Pinocchio tickled the whale with a feather, and with one huge sneeze, Big Blue blew them out into the sea!",
    }),
    Object.freeze({
      id: 'swim',
      title: 'The Brave Swim',
      text: "The waves were big, and Geppetto could not swim. 'Hold on to me, Father!' said Pinocchio. Wooden boys float very well, and he swam all the way to shore.",
    }),
    Object.freeze({
      id: 'home',
      title: 'A Real Boy',
      text: "Safe at home the next morning, Pinocchio used his gold coins to buy Geppetto a warm new coat. Stella smiled and said, 'You have been brave, kind and truthful.' With a sparkle of starlight, Pinocchio became a real boy, and Geppetto hugged him with all his heart.",
    }),
    completeStoryMetadata,
  ]),
});
