import { createReadingScene } from '../../core/story-reading.js';
import { createMomoAR } from './ar-adapter.js';
import { createBreakfastScene } from './breakfast-scene.js';
import { createBrushScene } from './brush-scene.js';
import { createGoodnightScene } from './goodnight-scene.js';
import { createMagicScene } from './magic-scene.js';
import { createMorningScene } from './morning-scene.js';
import { createRiverScene } from './river-scene.js';
import { createShareScene } from './share-scene.js';
import { createTidyScene } from './tidy-scene.js';
import { createTurnScene } from './turn-scene.js';
import { createWashScene } from './wash-scene.js';
import id from './lang/id.js';
import { closing, metadata } from './metadata.js';
import { reading } from './reading.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createMomoAR },
  arText: { character: 'Momo', place: 'Place Momo' },
  load() {
    return { sceneFactories: [
      { id: 'good-morning', build: createMorningScene },
      { id: 'breakfast', build: createBreakfastScene },
      { id: 'brush', build: createBrushScene },
      { id: 'magic-words', build: createMagicScene },
      { id: 'my-turn', build: createTurnScene },
      { id: 'river', build: createRiverScene },
      { id: 'wash', build: createWashScene },
      { id: 'share', build: createShareScene },
      { id: 'tidy', build: createTidyScene },
      { id: 'good-night', build: createGoodnightScene },
      createReadingScene(reading, closing),
    ] };
  },
};
