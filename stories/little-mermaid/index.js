import { metadata } from './metadata.js';
import { createUnderTheSeaScene } from './under-the-sea-scene.js';

const builders = {
  'under-the-sea': createUnderTheSeaScene,
};

export default {
  ...metadata,
  load() {
    return { sceneFactories: metadata.scenes.map(({ id }) => ({ id, build: builders[id] })) };
  },
};
