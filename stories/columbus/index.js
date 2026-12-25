import { createHarbourScene } from './harbour-scene.js';
import id from './lang/id.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  translations: { id },
  load() {
    return { sceneFactories: [{ id: 'harbour', build: createHarbourScene }] };
  },
};
