import { metadata,closing } from './metadata.js';
import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { createElectricityJourneyAR } from './ar-journey.js';
import id from './lang/id.js';
import { createHydroScene } from './hydro-scene.js';
import { createWindScene } from './wind-scene.js';
import { createSolarScene } from './solar-scene.js';
import { createSteamScene } from './steam-scene.js';
import { createGeneratorScene } from './generator-scene.js';
import { createGridScene } from './grid-scene.js';
import { createTownScene } from './town-scene.js';
import { createHouseScene } from './house-scene.js';
import { createSavingScene } from './saving-scene.js';
import { createCityNightScene } from './city-night-scene.js';

export default {
  ...metadata, translations: { id },
  arModels: { 'full-story': createElectricityJourneyAR },
  arText: { character: 'the electricity journey', place: 'Place Electricity Journey' },
  load() { return { sceneFactories: [{ id: 'power-outage', build: createCityNightScene }, { id: 'hydropower', build: createHydroScene }, { id: 'windpower', build: createWindScene }, { id: 'solarpower', build: createSolarScene }, { id: 'steampower', build: createSteamScene }, { id: 'generator', build: createGeneratorScene }, { id: 'powerlines', build: createGridScene }, { id: 'townpower', build: createTownScene }, { id: 'homepower', build: createHouseScene }, { id: 'saving-energy', build: createSavingScene }, createReadingScene(reading,closing)] }; },
};
