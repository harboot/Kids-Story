import id from './lang/id.js';
import { createEggsScene } from './eggs-scene.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  translations: { id },
  load() {
    return { sceneFactories: [{ id: 'eggs', build: createEggsScene }] };
  },
};
