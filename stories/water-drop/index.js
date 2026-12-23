import { metadata } from './metadata.js';
import { createRisingScene } from './rising-scene.js';
import { createSeaScene } from './sea-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'sea', build: createSeaScene },
      { id: 'rising', build: createRisingScene },
    ] };
  },
};
