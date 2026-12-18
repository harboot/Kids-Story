import { completeStoryMetadata } from '../../core/story-reading.js';

const scenes = Object.freeze([Object.freeze({
  id: 'promise',
  title: 'A Promise',
  text: 'Malin and his mother were poor. One morning he kissed her hand and promised to come back.',
}), Object.freeze({
  id: 'farewell',
  title: 'A Promise by the Sea',
  text: 'Malin kissed his mother’s hand and promised to return. She waved from the shore as his little boat sailed away.',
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
