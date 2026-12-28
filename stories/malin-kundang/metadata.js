import { completeStoryMetadata } from '../../core/story-reading.js';

const scenes = Object.freeze([Object.freeze({
  id: 'promise',
  title: 'A Promise',
  text: 'Malin and his mother were poor. One morning he kissed her hand and promised to come back.',
  narration: Object.freeze([
    'In a little house lived Malin and his mother.',
    'One morning, Malin came down the stairs.',
    'Mother was waiting at the foot of the steps.',
    'Malin kissed his mother’s hand.',
    'She gave him a bundle of food for the road.',
    '“I will come home, Mother,” he promised.',
    'Then Malin set off down the path.',
    'He waved, and Mother waved back.',
  ]),
}), Object.freeze({
  id: 'farewell',
  title: 'Sailing Away',
  text: 'Malin climbed into a little boat and sailed away to find work. Mother waved until he was gone.',
  narration: Object.freeze([
    'On the beach a little boat was waiting.',
    'Malin walked down to the water.',
    'Hop! He jumped into the boat.',
    'The sail went up, and the boat began to move.',
    'Mother waved from the shore.',
    'Farther and farther the little boat went.',
    'Mother waved until he was out of sight.',
  ]),
}), Object.freeze({
  id: 'work',
  title: 'A Hard Worker',
  text: 'Malin worked hard on a trading ship. He washed the deck and pulled the sails. Little by little, he saved his coins.',
  narration: Object.freeze([
    'Malin found work on a big trading ship.',
    'Every day, he washed the deck.',
    'He lifted the heavy crates of spices.',
    'Then he stacked them neatly.',
    'He pulled the rope, and the sail fell open.',
    'The captain came with a bag of coins.',
    '“Thank you, sir!” Malin saved every coin.',
  ]),
}), Object.freeze({
  id: 'rantau',
  title: 'A Rich Trader',
  text: 'Years passed. Malin became a rich trader with his own ship, and he married a lady from a faraway town.',
  narration: Object.freeze([
    'Years went by. A great ship came into the harbour.',
    'Down the plank came Malin, now a rich trader.',
    'A young woman came to meet him.',
    'She was to be Malin’s wife.',
    'Malin bowed, and she bowed too.',
    'Together they looked up at the ship.',
    'Malin waved to his crew.',
  ]),
}), Object.freeze({
  id: 'waiting',
  title: 'Mother Waits',
  text: 'Back home, Mother waited by the sea every evening, hoping to see her son again.',
  narration: Object.freeze([
    'Back in the village, Ibu missed her son.',
    'Every evening, she walked to the headland.',
    'She stood at the edge, above the sea.',
    'She shaded her eyes and searched the water.',
    'A sail! She raised her hand.',
    'But it was only a fisher’s boat.',
    '“Malin, when will you come home?”',
  ]),
}), Object.freeze({
  id: 'return',
  title: 'The Great Ship Returns',
  text: 'One day a great ship sailed into the bay. Malin stepped ashore with his wife. A fisherman recognized him and ran to tell his mother.',
  narration: Object.freeze([
    'One day, a great ship sailed into the bay.',
    'It came slowly to the jetty.',
    'Down came the plank.',
    'Malin and his wife stepped ashore.',
    'A fisherman looked closely. “That is Malin!”',
    'He could hardly believe his eyes.',
    'Off he hurried to tell Ibu.',
  ]),
}), Object.freeze({
  id: 'gift',
  title: 'Mother’s Gift',
  text: 'Mother was so happy! She cooked Malin’s favorite food, wrapped it in a banana leaf, and hurried to the shore.',
  narration: Object.freeze([
    'A fisherman came running with big news.',
    '“Malin has come home!” Ibu jumped for joy.',
    'She cooked Malin’s favourite food.',
    'Then she carried it to the table.',
    'She wrapped it warmly in a banana leaf.',
    'Holding it close, she hurried to the shore.',
    '“Wait for me, Malin!”',
  ]),
}), Object.freeze({
  id: 'denial',
  title: 'The Mother He Denied',
  text: 'Mother reached out to him. But Malin said he did not know her, and walked back to his ship.',
  narration: Object.freeze([
    'On the jetty, Ibu saw her son.',
    '“Malin, my child!” She reached out to him.',
    'But Malin shook his head. “I don’t know you.”',
    'His wife looked down sadly.',
    'Malin turned away from his mother.',
    'He walked back up to his great ship.',
    'Ibu stood alone, still holding the food.',
  ]),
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
