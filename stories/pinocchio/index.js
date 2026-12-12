import { metadata } from './metadata.js';
import { createWorkshopScene } from './workshop-scene.js';
import { createAliveScene } from './alive-scene.js';
import { createSquareScene } from './square-scene.js';

const builders = {
  workshop: createWorkshopScene,
  alive: createAliveScene,
  square: createSquareScene,
};

export default {
  ...metadata,
  load() {
    return { sceneFactories: metadata.scenes.map(({ id }) => ({ id, build: builders[id] })) };
  },
};
