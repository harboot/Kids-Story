import { completeStoryMetadata } from '../../core/story-reading.js';

export const metadata = Object.freeze({
  id: 'three-little-pigs',
  title: 'The Three Little Pigs',
  canvasLabel: '3D farm story scene',
  scenes: Object.freeze([
    Object.freeze({
      id: 'farm',
      title: 'Off Into the World',
      text: "Once upon a time, three little pigs lived with their mother on a sunny farm. One morning she said, 'You are big now. Go and build houses of your own!'",
      narration: [
        'Once upon a time, there was a sunny farm.',
        'Three little pigs lived there with their mother.',
        'One morning she said, “You are big now.”',
        '“Go and build houses of your own!”',
        'She gave them a big, warm hug.',
        'Off they went, down the little path.',
        '“Goodbye, Mother!” they waved.',
        'Mother Pig waved and waved. “Take care!”',
      ], // Watch mode's lines, one per moment (docs/WATCH.md)
    }),
    Object.freeze({
      id: 'straw',
      title: 'The Straw House',
      text: 'The first little pig found a cart full of golden straw by the meadow. He built a straw house in no time at all, while the ducks and rabbits watched, then sat down to play his flute.',
      narration: [
        'One day, the first little pig, Pip, went for a walk.',
        'He found a cart full of golden straw!',
        '“Just what I need!” said Pip.',
        'Swish, swish! Up went the walls.',
        'On went a big, round straw roof.',
        'The ducks and the rabbits watched.',
        '“All done! That was quick!”',
        'Then he played his flute and danced.',
      ], // Watch mode's lines, one per moment (docs/WATCH.md)
    }),
    Object.freeze({
      id: 'sticks',
      title: 'The Stick House',
      text: 'The second little pig gathered sticks at the edge of the woods. He built a stick house with a round little door, then danced and played his fiddle.',
      narration: [
        'At the edge of the woods lived the second little pig, Pod.',
        'He gathered a big pile of sticks.',
        '“Sticks will make a fine house!” said Pod.',
        'Tap, tap! Up went the walls.',
        'Then came the roof and a round little door.',
        'The squirrels and rabbits came to look.',
        '“Hooray, my house is ready!”',
        'Then he played his fiddle and danced around.',
      ],
    }),
    Object.freeze({
      id: 'bricks',
      title: 'The Brick House',
      text: "The third little pig bought a pile of bricks and worked late into the night on a strong brick house. Her brothers laughed, 'You work too hard!' But Penny just smiled.",
      narration: [
        'It was night, but the third little pig was still working.',
        'Penny had bought a big pile of bricks.',
        'Click, clack! One brick, then another.',
        'Up the hill came her brothers, Pip and Pod.',
        '“Ha ha! You work too hard!” they laughed.',
        'But Penny just smiled.',
        'A strong house takes a long time.',
        'So she worked on, under the moon and stars.',
      ],
    }),
    Object.freeze({
      id: 'huff',
      title: 'Huff and Puff',
      text: "Along came Wolfie the wolf. 'Little pig, little pig, let me come in!' 'Not by the hair on my chinny chin chin!' So Wolfie huffed and puffed, the straw house blew down, and there was Pip, squealing in the heap of straw!",
    }),
    Object.freeze({
      id: 'puff',
      title: 'The Sticks Tumble Down',
      text: "Pip ran to Pod's stick house, but Wolfie came knocking. 'Little pigs, little pigs, let me come in!' He huffed and he puffed, the stick house tumbled down, and two little pigs squealed in the sticks.",
    }),
    Object.freeze({
      id: 'chase',
      title: "Run to Penny's House",
      text: "Pip and Pod ran and ran, all the way up the hill. 'Quick, come in!' called Penny. SLAM went the door, right before Wolfie's nose!",
    }),
    Object.freeze({
      id: 'strong',
      title: 'The Strong Brick House',
      text: "Safe inside the brick house, the three little pigs peeked out of the windows. Wolfie huffed and he puffed, and he puffed and he huffed, but the brick house did not move at all. Poor Wolfie was all out of breath!",
    }),
    Object.freeze({
      id: 'chimney',
      title: 'Down the Chimney',
      text: 'Wolfie climbed onto the roof and slid down the chimney, whoosh! Plop, he landed right in a big tub full of soap bubbles! The three little pigs laughed and laughed.',
    }),
    Object.freeze({
      id: 'dinner',
      title: 'Friends for Dinner',
      text: "Then Wolfie's tummy rumbled very loudly. 'I'm sorry,' he said. 'I was only hungry, and I had no friends.' So the three little pigs and Mother Pig shared their warm soup with him, and from that night on, they were the best of friends.",
    }),
    completeStoryMetadata,
  ]),
});
