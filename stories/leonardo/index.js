import { createHillsScene } from './hills-scene.js';
import id from './lang/id.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  translations: { id },
  load() {
    return { sceneFactories: [{ id: 'hills', build: createHillsScene }] };
  },
};
