import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createHatchScene } from './hatch-scene.js';
import { createYardScene } from './yard-scene.js';
import { createMarshScene } from './marsh-scene.js';
import { createCottageScene } from './cottage-scene.js';
import { createSwansScene } from './swans-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'hatch', build: createHatchScene },
      { id: 'yard', build: createYardScene },
      { id: 'marsh', build: createMarshScene },
      { id: 'cottage', build: createCottageScene },
      { id: 'swans', build: createSwansScene },
      createReadingScene(reading),
    ] };
  },
};
