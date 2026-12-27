import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createRoyalGardenScene } from './royal-garden-scene.js';
import { createMagicMirrorScene } from './magic-mirror-scene.js';
import { createHuntsmanScene } from './huntsman-scene.js';
export default { ...metadata, translations: { id }, load() {
  return { sceneFactories: [{ id: 'royal-garden', build: createRoyalGardenScene }, { id: 'magic-mirror', build: createMagicMirrorScene }, { id: 'huntsman', build: createHuntsmanScene }] };
} };
