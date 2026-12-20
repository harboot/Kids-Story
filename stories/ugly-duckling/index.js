import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createHatchScene } from './hatch-scene.js';
import { createYardScene } from './yard-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'hatch', build: createHatchScene },
      { id: 'yard', build: createYardScene },
      createReadingScene(reading),
    ] };
  },
};
