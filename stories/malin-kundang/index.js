import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createPromiseScene } from './promise-scene.js';
import { createFarewellScene } from './farewell-scene.js';

import { createRantauScene } from './rantau-scene.js';
import { createWaitingScene } from './waiting-scene.js';
import { createReturnScene } from './return-scene.js';

import { createDenialScene } from './denial-scene.js';

import { createTearsScene } from './tears-scene.js';
import { createStoneScene } from './stone-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'promise', build: createPromiseScene },
      { id: 'farewell', build: createFarewellScene },
      { id: 'rantau', build: createRantauScene },
      { id: 'waiting', build: createWaitingScene },
      { id: 'return', build: createReturnScene },
      { id: 'denial', build: createDenialScene },
      { id: 'tears', build: createTearsScene },
      { id: 'stone', build: createStoneScene },
      createReadingScene(reading),
    ] };
  },
};
