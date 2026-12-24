import { createReadingScene } from '../../core/story-reading.js';
import { createRiceTruckAR } from './ar-adapter.js';
import { closing, metadata } from './metadata.js';
import { reading } from './reading.js';
import { createDinnerScene } from './dinner-scene.js';
import { createHarbourScene } from './harbour-scene.js';
import { createHarvestScene } from './harvest-scene.js';
import { createKitchenScene } from './kitchen-scene.js';
import { createMarketScene } from './market-scene.js';
import { createMillScene } from './mill-scene.js';
import { createPlantingScene } from './planting-scene.js';
import { createRoadScene } from './road-scene.js';
import { createShopScene } from './shop-scene.js';
import { createWarehouseScene } from './warehouse-scene.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createRiceTruckAR },
  arText: { character: 'the rice truck', place: 'Place Truck' },
  load() {
    return { sceneFactories: [
      { id: 'seed-shop', build: createShopScene },
      { id: 'planting', build: createPlantingScene },
      { id: 'harvest', build: createHarvestScene },
      { id: 'mill', build: createMillScene },
      { id: 'warehouse', build: createWarehouseScene },
      { id: 'road', build: createRoadScene },
      { id: 'harbour', build: createHarbourScene },
      { id: 'market', build: createMarketScene },
      { id: 'kitchen', build: createKitchenScene },
      { id: 'dinner', build: createDinnerScene },
      createReadingScene(reading, closing),
    ] };
  },
};
