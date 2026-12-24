import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createPromiseScene } from './promise-scene.js';
import { createFarewellScene } from './farewell-scene.js';

import { createWorkScene } from './work-scene.js';
import { createRantauScene } from './rantau-scene.js';
import { createWaitingScene } from './waiting-scene.js';
import { createReturnScene } from './return-scene.js';

import { createGiftScene } from './gift-scene.js';
import { createDenialScene } from './denial-scene.js';

import { createTearsScene } from './tears-scene.js';
import { createStoneScene } from './stone-scene.js';
import { createStoneMalinAR } from './ar-adapter.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createStoneMalinAR },
  arText: { character: 'Malin Kundang', place: 'Place Malin' },
  load() {
    return { sceneFactories: [
      { id: 'promise', build: createPromiseScene },
      { id: 'farewell', build: createFarewellScene },
      { id: 'work', build: createWorkScene },
      { id: 'rantau', build: createRantauScene },
      { id: 'waiting', build: createWaitingScene },
      { id: 'return', build: createReturnScene },
      { id: 'gift', build: createGiftScene },
      { id: 'denial', build: createDenialScene },
      { id: 'tears', build: createTearsScene },
      { id: 'stone', build: createStoneScene },
      createReadingScene(reading),
    ] };
  },
};
