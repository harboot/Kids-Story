import { createReadingScene } from '../../core/story-reading.js';
import { createLetterParadeAR } from './ar-adapter.js';
import { closing, metadata } from './metadata.js';
import { reading } from './reading.js';
import { createFarmScene } from './farm-scene.js';
import { createForestScene } from './forest-scene.js';
import { createPlanetScene } from './planet-scene.js';
import { createCandyScene } from './candy-scene.js';
import { createPirateScene } from './pirate-scene.js';
import { createBakeryScene } from './bakery-scene.js';
import { createSnowScene } from './snow-scene.js';
import { createSpaceScene } from './space-scene.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createLetterParadeAR },
  arText: { character: 'the letter parade', place: 'Place Parade' },
  load() {
    return { sceneFactories: [{ id: 'space', build: createSpaceScene }, { id: 'forest', build: createForestScene }, { id: 'farm', build: createFarmScene }, { id: 'snow', build: createSnowScene }, { id: 'planet', build: createPlanetScene }, { id: 'candy', build: createCandyScene }, { id: 'pirate', build: createPirateScene }, { id: 'bakery', build: createBakeryScene }, createReadingScene(reading, closing)] };
  },
};
