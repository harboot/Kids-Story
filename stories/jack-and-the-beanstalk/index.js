import { metadata } from './metadata.js';
import { createFarmScene } from './farm-scene.js';
import { createMagicBeansScene } from './magic-beans-scene.js';

export default {
  ...metadata,
  load() {
    return {
      sceneFactories: [
        { id: 'farm', build: createFarmScene },
        { id: 'magic-beans', build: createMagicBeansScene },
      ],
    };
  },
};
