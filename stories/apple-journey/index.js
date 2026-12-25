import { createReadingScene } from '../../core/story-reading.js';
import { createBodyAR } from './ar-adapter.js';
import { createBiteScene } from './bite-scene.js';
import { createBloodScene } from './blood-scene.js';
import { createBrainScene } from './brain-scene.js';
import { createColonScene } from './colon-scene.js';
import { createHeartScene } from './heart-scene.js';
import { createIntestineScene } from './intestine-scene.js';
import id from './lang/id.js';
import { closing, metadata } from './metadata.js';
import { createMouthScene } from './mouth-scene.js';
import { createPlayScene } from './play-scene.js';
import { reading } from './reading.js';
import { createSlideScene } from './slide-scene.js';
import { createStomachScene } from './stomach-scene.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createBodyAR },
  arText: { character: 'the see-through body', place: 'Place Body' },
  load() {
    return { sceneFactories: [
      { id: 'bite', build: createBiteScene },
      { id: 'mouth', build: createMouthScene },
      { id: 'slide', build: createSlideScene },
      { id: 'stomach', build: createStomachScene },
      { id: 'small-intestine', build: createIntestineScene },
      { id: 'blood', build: createBloodScene },
      { id: 'heart', build: createHeartScene },
      { id: 'brain', build: createBrainScene },
      { id: 'large-intestine', build: createColonScene },
      { id: 'play', build: createPlayScene },
      createReadingScene(reading, closing),
    ] };
  },
};
