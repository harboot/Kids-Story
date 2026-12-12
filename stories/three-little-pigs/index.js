import { metadata } from './metadata.js';
import { createFarmScene } from './farm-scene.js';

const builders = {
  farm: createFarmScene,
};

export default {
  ...metadata,
  load() {
    return { sceneFactories: metadata.scenes.map(({ id }) => ({ id, build: builders[id] })) };
  },
};
