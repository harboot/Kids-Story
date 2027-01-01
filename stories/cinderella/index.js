import { createReadingScene } from '../../core/story-reading.js';
import { createCinderellaAR } from './ar-adapter.js';
import { createCinderellaColoring } from './coloring.js';
import { createBallScene } from './ball-scene.js';
import { createGodmotherScene } from './godmother-scene.js';
import { createGoodbyeScene } from './goodbye-scene.js';
import { createGownScene } from './gown-scene.js';
import { createHearthScene } from './hearth-scene.js';
import { createInvitationScene } from './invitation-scene.js';
import { createMidnightScene } from './midnight-scene.js';
import { metadata } from './metadata.js';
import { createPumpkinScene } from './pumpkin-scene.js';
import { createCinderellaPuzzle } from './puzzle.js';
import { reading } from './reading.js';
import { createSlipperScene } from './slipper-scene.js';
import { createWeddingScene } from './wedding-scene.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createCinderellaAR },
  coloring: { 'full-story': createCinderellaColoring },
  puzzle: { 'full-story': createCinderellaPuzzle },
  arText: { character: 'Cinderella', place: 'Place Cinderella' },
  load() {
    return { sceneFactories: [
      { id: 'hearth', build: createHearthScene },
      { id: 'invitation', build: createInvitationScene },
      { id: 'goodbye', build: createGoodbyeScene },
      { id: 'godmother', build: createGodmotherScene },
      { id: 'gown', build: createGownScene },
      { id: 'ball', build: createBallScene },
      { id: 'midnight', build: createMidnightScene },
      { id: 'pumpkin', build: createPumpkinScene },
      { id: 'slipper', build: createSlipperScene },
      { id: 'wedding', build: createWeddingScene },
      createReadingScene(reading),
    ] };
  },
};
