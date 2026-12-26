import { createAngelScene } from './angel-scene.js';
import { createBallScene } from './ball-scene.js';
import { createGreatBirdScene } from './great-bird-scene.js';
import { createHillsScene } from './hills-scene.js';
import { createHorseScene } from './horse-scene.js';
import id from './lang/id.js';
import { createReadingScene } from '../../core/story-reading.js';
import { createLeonardoAR } from './ar-adapter.js';
import { closing, metadata } from './metadata.js';
import { reading } from './reading.js';
import { createLionScene } from './lion-scene.js';
import { createNotebooksScene } from './notebooks-scene.js';
import { createShieldScene } from './shield-scene.js';
import { createSmileScene } from './smile-scene.js';
import { createSupperScene } from './supper-scene.js';

export default {
  ...metadata,
  translations: { id },
  // AR opens from the closing page only.
  arModels: { 'full-story': createLeonardoAR },
  arText: { character: 'Leonardo', place: 'Place Leonardo' },
  load() {
    return { sceneFactories: [{ id: 'hills', build: createHillsScene }, { id: 'shield', build: createShieldScene }, { id: 'angel', build: createAngelScene }, { id: 'ball', build: createBallScene }, { id: 'horse', build: createHorseScene }, { id: 'supper', build: createSupperScene }, { id: 'notebooks', build: createNotebooksScene }, { id: 'smile', build: createSmileScene }, { id: 'great-bird', build: createGreatBirdScene }, { id: 'lion', build: createLionScene }, createReadingScene(reading, closing)] };
  },
};
