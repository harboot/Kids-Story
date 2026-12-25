import id from './lang/id.js';
import { createBicyclesScene } from './bicycles-scene.js';
import { createKitesScene } from './kites-scene.js';
import { metadata } from './metadata.js';
import { createToyScene } from './toy-scene.js';

export default {
  ...metadata,
  translations: { id },
  load() {
    return { sceneFactories: [
      { id: 'toy', build: createToyScene },
      { id: 'kites', build: createKitesScene },
      { id: 'bicycles', build: createBicyclesScene },
    ] };
  },
};
