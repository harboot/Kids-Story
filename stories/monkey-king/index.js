import { metadata } from './metadata.js';
import { createHeroesScene } from './heroes-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'heroes', build: createHeroesScene },
    ] };
  },
};
