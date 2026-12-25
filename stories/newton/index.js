import id from './lang/id.js';
import { createLanternScene } from './lantern-scene.js';
import { metadata } from './metadata.js';
import { createTinyBabyScene } from './tiny-baby-scene.js';
import { createWindmillScene } from './windmill-scene.js';

export default {
  ...metadata,
  translations: { id },
  load() {
    return { sceneFactories: [
      { id: 'tiny-baby', build: createTinyBabyScene },
      { id: 'windmill', build: createWindmillScene },
      { id: 'lanterns', build: createLanternScene },
    ] };
  },
};
