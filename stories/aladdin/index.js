import { createBazaarScene } from './bazaar-scene.js';
import { createBigFeastScene } from './big-feast-scene.js';
import { createHelloGenieScene } from './hello-genie-scene.js';
import { createJewelGardenScene } from './jewel-garden-scene.js';
import { metadata } from './metadata.js';
import { createLampGoneScene } from './lamp-gone-scene.js';
import { createPalaceScene } from './palace-scene.js';
import { createPartyScene } from './party-scene.js';
import { createPrincessScene } from './princess-scene.js';
import { createSleepyScene } from './sleepy-scene.js';
import { createStoneDoorScene } from './stone-door-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'bazaar', build: createBazaarScene },
      { id: 'stone-door', build: createStoneDoorScene },
      { id: 'jewel-garden', build: createJewelGardenScene },
      { id: 'hello-genie', build: createHelloGenieScene },
      { id: 'big-feast', build: createBigFeastScene },
      { id: 'princess', build: createPrincessScene },
      { id: 'new-palace', build: createPalaceScene },
      { id: 'lamp-gone', build: createLampGoneScene },
      { id: 'sleepy-magician', build: createSleepyScene },
      { id: 'lantern-party', build: createPartyScene },
    ] };
  },
};
