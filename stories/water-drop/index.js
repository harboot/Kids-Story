import { createCloudScene } from './cloud-scene.js';
import { metadata } from './metadata.js';
import { createHomeScene } from './home-scene.js';
import { createRainScene } from './rain-scene.js';
import { createRisingScene } from './rising-scene.js';
import { createRiverScene } from './river-scene.js';
import { createRootsScene } from './roots-scene.js';
import { createSeaScene } from './sea-scene.js';
import { createVillageScene } from './village-scene.js';
import { createWaterworksScene } from './waterworks-scene.js';
import { createWindScene } from './wind-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'sea', build: createSeaScene },
      { id: 'rising', build: createRisingScene },
      { id: 'cloud', build: createCloudScene },
      { id: 'wind', build: createWindScene },
      { id: 'rain', build: createRainScene },
      { id: 'roots', build: createRootsScene },
      { id: 'river', build: createRiverScene },
      { id: 'village', build: createVillageScene },
      { id: 'waterworks', build: createWaterworksScene },
      { id: 'home', build: createHomeScene },
    ] };
  },
};
