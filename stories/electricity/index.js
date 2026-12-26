import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createHydroScene } from './hydro-scene.js';
import { createHydroAR } from './ar-hydro.js';
import { createWindScene } from './wind-scene.js';
import { createWindAR } from './ar-wind.js';
import { createSolarScene } from './solar-scene.js';
import { createSolarAR } from './ar-solar.js';
import { createSteamScene } from './steam-scene.js';
import { createSteamAR } from './ar-steam.js';
import { createGeneratorScene } from './generator-scene.js';
import { createGeneratorAR } from './ar-generator.js';
import { createGridScene } from './grid-scene.js';
import { createGridAR } from './ar-grid.js';
import { createHomeScene } from './home-scene.js';

export default {
  ...metadata, translations: { id },
  arModels: { hydropower: createHydroAR, windpower: createWindAR, solarpower: createSolarAR, steampower: createSteamAR, generator: createGeneratorAR, powerlines: createGridAR },
  arText: { hydropower: { character: 'the hydropower station', place: 'Place Station' }, windpower: { character: 'the wind turbine', place: 'Place Turbine' }, solarpower: { character: 'the solar panel exhibit', place: 'Place Solar Panels' }, steampower: { character: 'the steam power exhibit', place: 'Place Steam Station' }, generator: { character: 'the generator exhibit', place: 'Place Generator' }, powerlines: { character: 'the electricity grid exhibit', place: 'Place Power Grid' } },
  load() { return { sceneFactories: [{ id: 'power-outage', build: createHomeScene }, { id: 'hydropower', build: createHydroScene }, { id: 'windpower', build: createWindScene }, { id: 'solarpower', build: createSolarScene }, { id: 'steampower', build: createSteamScene }, { id: 'generator', build: createGeneratorScene }, { id: 'powerlines', build: createGridScene }] }; },
};
