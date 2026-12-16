import { metadata } from './metadata.js';
import { createPromiseScene } from './promise-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [{ id: 'promise', build: createPromiseScene }] };
  },
};
