import { createBazaarScene } from './bazaar-scene.js';
import { metadata } from './metadata.js';
import { createStoneDoorScene } from './stone-door-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'bazaar', build: createBazaarScene },
      { id: 'stone-door', build: createStoneDoorScene },
    ] };
  },
};
