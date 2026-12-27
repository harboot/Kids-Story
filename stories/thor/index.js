import { createReadingScene } from '../../core/story-reading.js';
import { createThorAR } from './ar-adapter.js';
import { createThorColoring } from './coloring.js';
import { metadata } from './metadata.js';
import { reading } from './reading.js';
import { createBrideScene } from './bride-scene.js';
import { createChariotScene } from './chariot-scene.js';
import { createFeastScene } from './feast-scene.js';
import { createFreyaScene } from './freya-scene.js';
import { createGiantScene } from './giant-scene.js';
import { createMissingScene } from './missing-scene.js';
import { createRainbowScene } from './rainbow-scene.js';
import { createSearchScene } from './search-scene.js';
import { createThunderScene } from './thunder-scene.js';
import { createTrainingScene } from './training-scene.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createThorAR },
  coloring: { 'full-story': createThorColoring },
  arText: { character: 'Thor', place: 'Place Thor' },
  load() {
    return { sceneFactories: [
      { id: 'training', build: createTrainingScene },
      { id: 'missing', build: createMissingScene },
      { id: 'search', build: createSearchScene },
      { id: 'giant', build: createGiantScene },
      { id: 'freya', build: createFreyaScene },
      { id: 'bride', build: createBrideScene },
      { id: 'chariot', build: createChariotScene },
      { id: 'feast', build: createFeastScene },
      { id: 'thunder', build: createThunderScene },
      { id: 'rainbow', build: createRainbowScene },
      createReadingScene(reading),
    ] };
  },
};
