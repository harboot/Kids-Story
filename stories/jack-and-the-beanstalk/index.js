import { metadata } from './metadata.js';
import { createFarmScene } from './farm-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [{ id: 'farm', build: createFarmScene }] };
  },
};
