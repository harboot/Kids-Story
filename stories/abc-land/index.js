import { metadata } from './metadata.js';
import { createForestScene } from './forest-scene.js';
import { createSpaceScene } from './space-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [{ id: 'space', build: createSpaceScene }, { id: 'forest', build: createForestScene }] };
  },
};
