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
  text: 'Years later, a great wooden ship sailed into the bay. Malin stepped ashore with his wife. A fisherman recognized him and hurried to tell his mother.',
}), Object.freeze({
  id: 'denial',
  title: 'The Mother He Denied',
  text: 'Mother reached out to Malin, but he said he did not know her. He turned away and sailed off while she stood by the shore.',
}), Object.freeze({
  id: 'stone',
  title: 'Stone by the Sea',
  text: 'A storm drove the ship back toward shore. Malin knelt on the beach and asked his mother to forgive him. As the waves calmed, he turned to stone.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'malin-kundang',
  title: 'Malin Kundang',
  canvasLabel: 'Malin Kundang interactive 3D story',
  scenes,
});
