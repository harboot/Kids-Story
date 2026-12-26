import id from './lang/id.js';
import { createReadingScene } from '../../core/story-reading.js';
import { createInventionAR } from './ar-adapter.js';
import { createBulbScene } from './bulb-scene.js';
import { createCellarScene } from './cellar-scene.js';
import { createCityScene } from './city-scene.js';
import { createEggsScene } from './eggs-scene.js';
import { createJubileeScene } from './jubilee-scene.js';
import { createMenloScene } from './menlo-scene.js';
import { createMoviesScene } from './movies-scene.js';
import { createPhonographScene } from './phonograph-scene.js';
import { closing, metadata } from './metadata.js';
import { reading } from './reading.js';
import { createRescueScene } from './rescue-scene.js';
import { createTrainScene } from './train-scene.js';

export default {
  ...metadata,
  translations: { id },
  // AR opens from the closing page only.
  arModels: { 'full-story': createInventionAR },
  arText: { character: 'Thomas’s invention table', place: 'Place Table' },
  load() {
    return { sceneFactories: [{ id: 'eggs', build: createEggsScene }, { id: 'cellar', build: createCellarScene }, { id: 'train', build: createTrainScene }, { id: 'rescue', build: createRescueScene }, { id: 'menlo', build: createMenloScene }, { id: 'phonograph', build: createPhonographScene }, { id: 'bulb', build: createBulbScene }, { id: 'city', build: createCityScene }, { id: 'movies', build: createMoviesScene }, { id: 'jubilee', build: createJubileeScene }, createReadingScene(reading, closing)] };
  },
};
