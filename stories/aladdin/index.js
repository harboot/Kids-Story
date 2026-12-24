import { createBazaarScene } from './bazaar-scene.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'bazaar', build: createBazaarScene },
    ] };
  },
};
