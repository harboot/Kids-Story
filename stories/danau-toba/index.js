import { metadata } from './metadata.js';
import { createFishingScene } from './fishing-scene.js';
import { createPromiseScene } from './promise-scene.js';
import { createLunchScene } from './lunch-scene.js';
import { createNibbleScene } from './nibble-scene.js';
import { createBrokenPromiseScene } from './broken-promise-scene.js';
import { createWarningScene } from './warning-scene.js';
import { createFloodScene } from './flood-scene.js';
import { createLakeScene } from './lake-scene.js';
import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'fishing', build: createFishingScene },
      { id: 'promise', build: createPromiseScene },
      { id: 'lunch', build: createLunchScene },
      { id: 'nibble', build: createNibbleScene },
      { id: 'broken-promise', build: createBrokenPromiseScene },
      { id: 'warning', build: createWarningScene },
      { id: 'flood', build: createFloodScene },
      { id: 'lake', build: createLakeScene },
      createReadingScene(reading),
    ] };
  },
};
