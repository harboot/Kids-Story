import { createBazaarScene } from './bazaar-scene.js';
import { createHelloGenieScene } from './hello-genie-scene.js';
import { createJewelGardenScene } from './jewel-garden-scene.js';
import { metadata } from './metadata.js';
import { createStoneDoorScene } from './stone-door-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'bazaar', build: createBazaarScene },
      { id: 'stone-door', build: createStoneDoorScene },
      { id: 'jewel-garden', build: createJewelGardenScene },
      { id: 'hello-genie', build: createHelloGenieScene },
    ] };
  },
};
