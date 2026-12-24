import { createReadingScene } from '../../core/story-reading.js';
import { createMilaAR } from './ar-adapter.js';
import { createChrysalisScene } from './chrysalis-scene.js';
import { createCircleScene } from './circle-scene.js';
import { createEggScene } from './egg-scene.js';
import { createEmergeScene } from './emerge-scene.js';
import { createFeastScene } from './feast-scene.js';
import { createFlightScene } from './flight-scene.js';
import { createGrowingScene } from './growing-scene.js';
import { createHangingScene } from './hanging-scene.js';
import { createHatchScene } from './hatch-scene.js';
import { closing, metadata } from './metadata.js';
import { createRainScene } from './rain-scene.js';
import { reading } from './reading.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createMilaAR },
  arText: { character: 'Mila the caterpillar', place: 'Place Mila' },
  load() {
    return { sceneFactories: [
      { id: 'egg', build: createEggScene },
      { id: 'hatch', build: createHatchScene },
      { id: 'feast', build: createFeastScene },
      { id: 'growing', build: createGrowingScene },
      { id: 'rain', build: createRainScene },
      { id: 'hanging', build: createHangingScene },
      { id: 'chrysalis', build: createChrysalisScene },
      { id: 'emerge', build: createEmergeScene },
      { id: 'flight', build: createFlightScene },
      { id: 'circle', build: createCircleScene },
      createReadingScene(reading, closing),
    ] };
  },
};
