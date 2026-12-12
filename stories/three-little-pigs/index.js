import { metadata } from './metadata.js';
import { createFarmScene } from './farm-scene.js';
import { createStrawScene } from './straw-scene.js';

const builders = {
  farm: createFarmScene,
  straw: createStrawScene,
};

export default {
  ...metadata,
  load() {
    return { sceneFactories: metadata.scenes.map(({ id }) => ({ id, build: builders[id] })) };
  },
};
