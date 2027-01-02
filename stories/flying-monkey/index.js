import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createTreePlayScene } from './tree-play-scene.js';

export default {
  ...metadata,
  translations: { id },
  load() { return { sceneFactories: [{ id: 'tree-play', build: createTreePlayScene }] }; },
};
