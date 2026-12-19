import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createGardenScene } from './garden-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'garden', build: createGardenScene },
      createReadingScene(reading),
    ] };
  },
};
