import { metadata } from './metadata.js';
import { createFarmScene } from './farm-scene.js';
import { createStrawScene } from './straw-scene.js';
import { createSticksScene } from './sticks-scene.js';
import { createBricksScene } from './bricks-scene.js';
import { createHuffScene } from './huff-scene.js';

const builders = {
  farm: createFarmScene,
  straw: createStrawScene,
  sticks: createSticksScene,
  bricks: createBricksScene,
  huff: createHuffScene,
};

export default {
  ...metadata,
  load() {
    return { sceneFactories: metadata.scenes.map(({ id }) => ({ id, build: builders[id] })) };
  },
};
