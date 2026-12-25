import { completeStoryMetadata } from '../../core/story-reading.js';

const scenes = Object.freeze([Object.freeze({
  id: 'promise',
  title: 'A Promise',
  text: 'Malin and his mother were poor. One morning he kissed her hand and promised to come back.',
}), Object.freeze({
  id: 'farewell',
  title: 'Sailing Away',
  text: 'Malin climbed into a little boat and sailed away to find work. Mother waved until he was gone.',
}), Object.freeze({
  id: 'work',
  title: 'A Hard Worker',
  text: 'Malin worked hard on a trading ship. He washed the deck and pulled the sails. Little by little, he saved his coins.',
}), Object.freeze({
  id: 'rantau',
  title: 'A Rich Trader',
  text: 'Years passed. Malin became a rich trader with his own ship, and he married a lady from a faraway town.',
}), Object.freeze({
  id: 'waiting',
  title: 'Mother Waits',
  text: 'Back home, Mother waited by the sea every evening, hoping to see her son again.',
}), Object.freeze({
  id: 'return',
  title: 'The Great Ship Returns',
  text: 'One day a great ship sailed into the bay. Malin stepped ashore with his wife. A fisherman recognized him and ran to tell his mother.',
}), Object.freeze({
  id: 'gift',
  title: 'Mother’s Gift',
  text: 'Mother was so happy! She cooked Malin’s favorite food, wrapped it in a banana leaf, and hurried to the shore.',
}), Object.freeze({
  id: 'denial',
  title: 'The Mother He Denied',
  text: 'Mother reached out to him. But Malin said he did not know her, and walked back to his ship.',
}), Object.freeze({
  id: 'tears',
  title: 'Mother’s Tears',
  text: 'Mother cried and prayed by the sea. Dark clouds rolled in, and a storm caught Malin’s ship.',
}), Object.freeze({
  id: 'stone',
  title: 'Stone by the Sea',
  text: 'The storm threw the ship onto a rocky beach. Malin knelt and begged his mother to forgive him. As the storm calmed, he slowly turned to stone.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'malin-kundang',
  title: 'Malin Kundang: The Disobedient Son',
  canvasLabel: 'Malin Kundang: The Disobedient Son interactive 3D legend',
  scenes,
});
