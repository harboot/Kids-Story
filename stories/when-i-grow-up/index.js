import { metadata } from './metadata.js';
import { createFirefighterScene } from './firefighter-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'firefighter', build: createFirefighterScene },
    ] };
  },
};
