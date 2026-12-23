import { createEggScene } from './egg-scene.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'egg', build: createEggScene },
    ] };
  },
};
