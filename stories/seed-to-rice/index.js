import { metadata } from './metadata.js';
import { createHarvestScene } from './harvest-scene.js';
import { createPlantingScene } from './planting-scene.js';
import { createShopScene } from './shop-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'seed-shop', build: createShopScene },
      { id: 'planting', build: createPlantingScene },
      { id: 'harvest', build: createHarvestScene },
    ] };
  },
};
