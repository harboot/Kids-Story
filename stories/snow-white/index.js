import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createRoyalGardenScene } from './royal-garden-scene.js';
export default { ...metadata, translations: { id }, load() {
  return { sceneFactories: [{ id: 'royal-garden', build: createRoyalGardenScene }] };
} };
