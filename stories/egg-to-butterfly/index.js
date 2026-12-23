import { createEggScene } from './egg-scene.js';
import { createHatchScene } from './hatch-scene.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'egg', build: createEggScene },
      { id: 'hatch', build: createHatchScene },
    ] };
  },
};
