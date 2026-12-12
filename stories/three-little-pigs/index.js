import { metadata } from './metadata.js';
import { createFarmScene } from './farm-scene.js';
import { createStrawScene } from './straw-scene.js';
import { createSticksScene } from './sticks-scene.js';
import { createBricksScene } from './bricks-scene.js';
import { createHuffScene } from './huff-scene.js';
import { createPuffScene } from './puff-scene.js';

const builders = {
  farm: createFarmScene,
  straw: createStrawScene,
  sticks: createSticksScene,
  bricks: createBricksScene,
  huff: createHuffScene,
  puff: createPuffScene,
};

export default {
  ...metadata,
  load() {
    return { sceneFactories: metadata.scenes.map(({ id }) => ({ id, build: builders[id] })) };
  },
};
