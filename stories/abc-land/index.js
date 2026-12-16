import { metadata } from './metadata.js';
import { createSpaceScene } from './space-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [{ id: 'space', build: createSpaceScene }] };
  },
};
