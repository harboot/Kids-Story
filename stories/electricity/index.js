import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createHydroScene } from './hydro-scene.js';
import { createHydroAR } from './ar-hydro.js';
import { createHomeScene } from './home-scene.js';

export default {
  ...metadata, translations: { id },
  arModels: { hydropower: createHydroAR },
  arText: { hydropower: { character: 'the hydropower station', place: 'Place Station' } },
  load() { return { sceneFactories: [{ id: 'power-outage', build: createHomeScene }, { id: 'hydropower', build: createHydroScene }] }; },
};
