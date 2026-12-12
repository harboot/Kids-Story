import { metadata } from './metadata.js';
import { createWorkshopScene } from './workshop-scene.js';
import { createAliveScene } from './alive-scene.js';

const builders = {
  workshop: createWorkshopScene,
  alive: createAliveScene,
};

export default {
  ...metadata,
  load() {
    return { sceneFactories: metadata.scenes.map(({ id }) => ({ id, build: builders[id] })) };
  },
};
