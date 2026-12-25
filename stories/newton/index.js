import id from './lang/id.js';
import { metadata } from './metadata.js';
import { createTinyBabyScene } from './tiny-baby-scene.js';

export default {
  ...metadata,
  translations: { id },
  load() {
    return { sceneFactories: [
      { id: 'tiny-baby', build: createTinyBabyScene },
    ] };
  },
};
