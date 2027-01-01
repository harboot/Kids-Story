import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createWorkshopScene } from './workshop-scene.js';
import { createAliveScene } from './alive-scene.js';
import { createSquareScene } from './square-scene.js';
import { createShowScene } from './show-scene.js';
import { createTreehouseScene } from './treehouse-scene.js';
import { createPlaytimeScene } from './playtime-scene.js';
import { createShoreScene } from './shore-scene.js';
import { createBellyScene } from './belly-scene.js';
import { createSwimScene } from './swim-scene.js';
import { createHomeScene } from './home-scene.js';
import { createPinocchioColoring } from './coloring.js';
import { createPinocchioAR } from './ar-adapter.js';
import { createPinocchioPuzzle } from './puzzle.js';
import id from './lang/id.js';

const builders = {
  workshop: createWorkshopScene,
  alive: createAliveScene,
  square: createSquareScene,
  show: createShowScene,
  treehouse: createTreehouseScene,
  playtime: createPlaytimeScene,
  shore: createShoreScene,
  belly: createBellyScene,
  swim: createSwimScene,
  home: createHomeScene,
};

export default {
  ...metadata,
  translations: { id },
  coloring: { 'full-story': createPinocchioColoring },
  puzzle: { 'full-story': createPinocchioPuzzle },
  arModels: { 'full-story': createPinocchioAR },
  arText: { character: 'Pinocchio', place: 'Place Pinocchio' },
  load() {
    return { sceneFactories: metadata.scenes.map(({ id, kind }) => kind === 'reading' ? createReadingScene(reading) : { id, build: builders[id] }) };
  },
};
