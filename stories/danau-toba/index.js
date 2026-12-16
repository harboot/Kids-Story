import { metadata } from './metadata.js';
import { createPromiseScene } from './promise-scene.js';
import { createLunchScene } from './lunch-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'promise', build: createPromiseScene },
      { id: 'lunch', build: createLunchScene },
    ] };
  },
};
