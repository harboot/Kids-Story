import { metadata } from './metadata.js';
import { createStoneScene } from './stone-scene.js';
import { createCaveScene } from './cave-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'stone', build: createStoneScene },
      { id: 'cave', build: createCaveScene },
    ] };
  },
};
