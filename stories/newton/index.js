import id from './lang/id.js';
import { createLanternScene } from './lantern-scene.js';
import { createSheepScene } from './sheep-scene.js';
import { createCambridgeScene } from './cambridge-scene.js';
import { createAppleScene } from './apple-scene.js';
import { createRainbowScene } from './rainbow-scene.js';
import { createTelescopeScene } from './telescope-scene.js';
import { createQuestionScene } from './question-scene.js';
import { createMemoriesScene } from './memories-scene.js';
import { createReadingScene } from '../../core/story-reading.js';
import { createNewtonAR } from './ar-adapter.js';
import { closing, metadata } from './metadata.js';
import { reading } from './reading.js';
import { createTinyBabyScene } from './tiny-baby-scene.js';
import { createWindmillScene } from './windmill-scene.js';

export default {
  ...metadata,
  translations: { id },
  // AR opens from the closing page only.
  arModels: { 'full-story': createNewtonAR },
  arText: { character: 'the little Earth', place: 'Place Earth' },
  load() {
    return { sceneFactories: [
      { id: 'tiny-baby', build: createTinyBabyScene },
      { id: 'windmill', build: createWindmillScene },
      { id: 'lanterns', build: createLanternScene },
      { id: 'sheep', build: createSheepScene },
      { id: 'cambridge', build: createCambridgeScene },
      { id: 'apple', build: createAppleScene },
      { id: 'rainbow', build: createRainbowScene },
      { id: 'telescope', build: createTelescopeScene },
      { id: 'question', build: createQuestionScene },
      { id: 'memories', build: createMemoriesScene },
      createReadingScene(reading, closing),
    ] };
  },
};
