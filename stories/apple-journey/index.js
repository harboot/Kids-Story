import { createBiteScene } from './bite-scene.js';
import id from './lang/id.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  translations: { id },
  load() {
    return { sceneFactories: [
      { id: 'bite', build: createBiteScene },
    ] };
  },
};
