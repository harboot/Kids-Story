import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createHydroScene } from './hydro-scene.js';
import { createHydroAR } from './ar-hydro.js';
import { createWindScene } from './wind-scene.js';
import { createWindAR } from './ar-wind.js';
import { createHomeScene } from './home-scene.js';

export default {
  ...metadata, translations: { id },
  arModels: { hydropower: createHydroAR, windpower: createWindAR },
  arText: { hydropower: { character: 'the hydropower station', place: 'Place Station' }, windpower: { character: 'the wind turbine', place: 'Place Turbine' } },
  load() { return { sceneFactories: [{ id: 'power-outage', build: createHomeScene }, { id: 'hydropower', build: createHydroScene }, { id: 'windpower', build: createWindScene }] }; },
};
