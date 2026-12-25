import { createDanceScene } from './dance-scene.js';
import { createFlightScene } from './flight-scene.js';
import { closing, metadata } from './metadata.js';
import { createMorningScene } from './morning-scene.js';
import { createNectarScene } from './nectar-scene.js';
import { createPollenScene } from './pollen-scene.js';
import { createRainScene } from './rain-scene.js';
import { createSharingScene } from './sharing-scene.js';
import { createFanningScene } from './fanning-scene.js';
import { createWaxScene } from './wax-scene.js';
import { createBreakfastScene } from './breakfast-scene.js';
import { createReadingScene } from '../../core/story-reading.js';
import { createHiveAR } from './ar-adapter.js';
import { reading } from './reading.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createHiveAR },
  arText: { character: 'the hive', place: 'Place Hive' },
  load() {
    return { sceneFactories: [
      { id: 'morning', build: createMorningScene },
      { id: 'flight', build: createFlightScene },
      { id: 'nectar', build: createNectarScene },
      { id: 'pollen', build: createPollenScene },
      { id: 'dance', build: createDanceScene },
      { id: 'rain', build: createRainScene },
      { id: 'sharing', build: createSharingScene },
      { id: 'fanning', build: createFanningScene },
      { id: 'wax', build: createWaxScene },
      { id: 'breakfast', build: createBreakfastScene },
      createReadingScene(reading, closing),
    ] };
  },
};
