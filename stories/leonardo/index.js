import { createHillsScene } from './hills-scene.js';
import id from './lang/id.js';
import { metadata } from './metadata.js';
import { createShieldScene } from './shield-scene.js';

export default {
  ...metadata,
  translations: { id },
  load() {
    return { sceneFactories: [{ id: 'hills', build: createHillsScene }, { id: 'shield', build: createShieldScene }] };
  },
};
