import id from './lang/id.js';
import { createBicyclesScene } from './bicycles-scene.js';
import { createBoxScene } from './box-scene.js';
import { createCampScene } from './camp-scene.js';
import { createCircleScene } from './circle-scene.js';
import { createFlightScene } from './flight-scene.js';
import { createFranceScene } from './france-scene.js';
import { createHigherScene } from './higher-scene.js';
import { createKitesScene } from './kites-scene.js';
import { metadata } from './metadata.js';
import { createToyScene } from './toy-scene.js';
import { createWindScene } from './wind-scene.js';

export default {
  ...metadata,
  translations: { id },
  load() {
    return { sceneFactories: [
      { id: 'toy', build: createToyScene },
      { id: 'kites', build: createKitesScene },
      { id: 'bicycles', build: createBicyclesScene },
      { id: 'box', build: createBoxScene },
      { id: 'camp', build: createCampScene },
      { id: 'wind', build: createWindScene },
      { id: 'first-flight', build: createFlightScene },
      { id: 'circle', build: createCircleScene },
      { id: 'france', build: createFranceScene },
      { id: 'higher', build: createHigherScene },
    ] };
  },
};
