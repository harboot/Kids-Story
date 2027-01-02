import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createTreePlayScene } from './tree-play-scene.js';
import { createBigBirdScene } from './big-bird-scene.js';
import { createFairyGiftScene } from './fairy-gift-scene.js';
import { createFirstFlightScene } from './first-flight-scene.js';

const builders = { 'tree-play': createTreePlayScene, 'big-bird': createBigBirdScene, 'fairy-gift': createFairyGiftScene, 'first-flight': createFirstFlightScene };

export default {
  ...metadata,
  translations: { id },
  load() { return { sceneFactories: metadata.scenes.map(({ id }) => ({ id, build: builders[id] })) }; },
};
