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
import { createHomeScene } from './home-scene.js';

export default {
  ...metadata, translations: { id },
  arModels: { hydropower: createHydroAR, windpower: createWindAR, solarpower: createSolarAR, steampower: createSteamAR },
  arText: { hydropower: { character: 'the hydropower station', place: 'Place Station' }, windpower: { character: 'the wind turbine', place: 'Place Turbine' }, solarpower: { character: 'the solar panel exhibit', place: 'Place Solar Panels' }, steampower: { character: 'the steam power exhibit', place: 'Place Steam Station' } },
  load() { return { sceneFactories: [{ id: 'power-outage', build: createHomeScene }, { id: 'hydropower', build: createHydroScene }, { id: 'windpower', build: createWindScene }, { id: 'solarpower', build: createSolarScene }, { id: 'steampower', build: createSteamScene }] }; },
};
