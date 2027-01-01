import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createFarmScene } from './farm-scene.js';
import { createStrawScene } from './straw-scene.js';
import { createSticksScene } from './sticks-scene.js';
import { createBricksScene } from './bricks-scene.js';
import { createHuffScene } from './huff-scene.js';
import { createPuffScene } from './puff-scene.js';
import { createChaseScene } from './chase-scene.js';
import { createStrongScene } from './strong-scene.js';
import { createChimneyScene } from './chimney-scene.js';
import { createDinnerScene } from './dinner-scene.js';
import { createThreePigsAR } from './ar-adapter.js';
import { createThreePigsColoring } from './coloring.js';
import { createThreePigsPuzzle } from './puzzle.js';
import id from './lang/id.js';

const builders = {
  farm: createFarmScene,
  straw: createStrawScene,
  sticks: createSticksScene,
  bricks: createBricksScene,
  huff: createHuffScene,
  puff: createPuffScene,
  chase: createChaseScene,
  strong: createStrongScene,
  chimney: createChimneyScene,
  dinner: createDinnerScene,
};

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createThreePigsAR },
  arText: { character: 'the three little pigs', place: 'Place Pigs' },
  coloring: { 'full-story': createThreePigsColoring },
  puzzle: { 'full-story': createThreePigsPuzzle },
  load() {
    return { sceneFactories: metadata.scenes.map(({ id, kind }) => kind === 'reading' ? createReadingScene(reading) : { id, build: builders[id] }) };
  },
};
