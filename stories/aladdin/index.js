import { createReadingScene } from '../../core/story-reading.js';
import { createGenieAR } from './ar-adapter.js';
import { createAladdinColoring } from './coloring.js';
import { createBazaarScene } from './bazaar-scene.js';
import { createBigFeastScene } from './big-feast-scene.js';
import { createHelloGenieScene } from './hello-genie-scene.js';
import { createJewelGardenScene } from './jewel-garden-scene.js';
import { metadata } from './metadata.js';
import { createLampGoneScene } from './lamp-gone-scene.js';
import { createPalaceScene } from './palace-scene.js';
import { createPartyScene } from './party-scene.js';
import { createPrincessScene } from './princess-scene.js';
import { createAladdinPuzzle } from './puzzle.js';
import { reading } from './reading.js';
import { createSleepyScene } from './sleepy-scene.js';
import { createStoneDoorScene } from './stone-door-scene.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createGenieAR },
  coloring: { 'full-story': createAladdinColoring },
  puzzle: { 'full-story': createAladdinPuzzle },
  arText: { character: 'the Genie', place: 'Place the lamp' },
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
      createReadingScene(reading),
    ] };
  },
};
