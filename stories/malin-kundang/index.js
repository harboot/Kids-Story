import { metadata } from './metadata.js';
import { createFarewellScene } from './farewell-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [{ id: 'farewell', build: createFarewellScene }] };
  },
};
