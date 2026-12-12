import { metadata } from './metadata.js';
import { createWorkshopScene } from './workshop-scene.js';

const builders = {
  workshop: createWorkshopScene,
};

export default {
  ...metadata,
  load() {
    return { sceneFactories: metadata.scenes.map(({ id }) => ({ id, build: builders[id] })) };
  },
};
