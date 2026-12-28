import { completeStoryMetadata } from '../../core/story-reading.js';

const scenes = Object.freeze([Object.freeze({
  id: 'farm',
  title: 'Off to Market',
  text: 'Jack and his mother had one cow, but her milk pail was empty. Mother asked Jack to take the cow to market. He patted her nose and waved goodbye.',
  narration: [
    'Jack lived with his mother and their cow.',
    'One morning, the milk pail was empty.',
    '“Oh no, we have no milk to sell,” said Mother.',
    '“Jack, please take our cow to market.”',
    'She put the rope in Jack’s hand.',
    'Jack gently patted the cow’s nose.',
    'Then off they went, down the path.',
    'Jack turned round and waved.',
    '“Goodbye, Mother! I will be back soon!”',
  ],
}), Object.freeze({
  id: 'magic-beans',
  title: 'The Magic Beans',
  text: 'A trader offered Jack three magic beans for his cow. Jack put the shining beans in his pocket and hurried home.',
  narration: [
    'Jack walked to the market with his cow.',
    'On the way, he met a friendly trader.',
    '“What a fine cow!” said the trader.',
    '“I will give you these for her.”',
    'Three magic beans, shining in his hand!',
    '“Magic beans? It’s a deal!” said Jack.',
    'The trader took the cow’s rope.',
    'Jack put the beans safely in his pocket.',
    'Then he hurried home to show his mother.',
  ],
}), Object.freeze({
  id: 'beanstalk',
  title: 'The Beanstalk Grows',
  text: 'Mother tossed the beans into the garden. By morning, a beanstalk taller than the cottage reached into the clouds!',
  narration: Object.freeze([
    'Jack came home and showed Mother the three beans.',
    '“Only beans?” said Mother. She was very upset.',
    'She tossed them out into the garden.',
    'Plop, plop, plop! The beans fell on the soft soil.',
    'The sun went down, and the sky grew dark.',
    'Crack! Something green poked out of the ground.',
    'Up, up, up it grew!',
    'Soon it was taller than the cottage, right into the clouds.',
    '“Wow!” said Jack. “I want to see what is up there.”',
  ]),
}), Object.freeze({
  id: 'above-clouds',
  title: 'Above the Clouds',
  text: 'Jack climbed the beanstalk, leaf by leaf. Above the clouds, he found a castle with an enormous door.',
  narration: Object.freeze([
    'Jack looked up at the giant beanstalk.',
    'He grabbed a leaf and began to climb.',
    'Higher and higher, leaf by leaf.',
    '“Do not look down!” he told himself.',
    'Puff! A fluffy cloud tickled his face.',
    'And there, above the clouds, stood a castle.',
    'Jack stepped carefully onto the cloud path.',
    '“Who lives in such a big house?” he wondered.',
    'At last he stood before an enormous door.',
  ]),
}), Object.freeze({
  id: 'giant-kitchen',
  title: 'The Giant’s Kitchen',
  text: 'From behind a teapot, Jack saw a hen lay a golden egg. A golden harp played a tune, and the giant fell asleep.',
}), Object.freeze({
  id: 'singing-harp',
  title: 'The Singing Harp',
  text: 'Jack caught the hen just before she slipped. His elbow brushed the harp, and its song woke the giant!',
}), Object.freeze({
  id: 'cloud-run',
  title: 'Run Across the Clouds',
  text: 'Thump, thump! Jack ran across the bouncy clouds. “Wait for me!” roared the giant, but his big boots sank into every puff.',
}), Object.freeze({
  id: 'down-beanstalk',
  title: 'Down the Beanstalk',
  text: 'Jack tucked the hen into his bag and climbed down as fast as he could. Mother was waiting for him in the yard.',
}), Object.freeze({
  id: 'falling-beanstalk',
  title: 'The Falling Beanstalk',
  text: 'Mother took her axe and chopped down the beanstalk. It fell into the empty field in a shower of leaves.',
}), Object.freeze({
  id: 'happy-home',
  title: 'A Happy Home',
  text: 'With one golden egg, Jack brought their cow back home. Her pail was full again, and Jack and his mother were very happy.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'jack-and-the-beanstalk',
  title: 'Jack and the Beanstalk',
  canvasLabel: 'Jack and the Beanstalk interactive 3D story',
  scenes,
});
