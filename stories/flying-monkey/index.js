import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createTreePlayScene } from './tree-play-scene.js';
import { createBigBirdScene } from './big-bird-scene.js';
import { createFairyGiftScene } from './fairy-gift-scene.js';
import { createFirstFlightScene } from './first-flight-scene.js';
import { createShowingOffScene } from './showing-off-scene.js';
import { createShrinkingScene } from './shrinking-scene.js';
import { createStrangeMouthScene } from './strange-mouth-scene.js';
import { createReflectionScene } from './reflection-scene.js';
import { createSecondChanceScene } from './second-chance-scene.js';
import { createBeingMeScene } from './being-me-scene.js';
import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { createMikoAR } from './ar-adapter.js';
import { createMikoColoring } from './coloring.js';
import { createMonkeyPuzzle } from './puzzle.js';

const builders = { 'tree-play': createTreePlayScene, 'big-bird': createBigBirdScene, 'fairy-gift': createFairyGiftScene, 'first-flight': createFirstFlightScene,
  'showing-off': createShowingOffScene, shrinking: createShrinkingScene, 'strange-mouth': createStrangeMouthScene,
  reflection: createReflectionScene, 'second-chance': createSecondChanceScene, 'being-me': createBeingMeScene };

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createMikoAR },
  coloring: { 'full-story': createMikoColoring },
  puzzle: { 'full-story': createMonkeyPuzzle },
  arText: { character: 'Miko', place: 'Place Miko' },
  load() { return { sceneFactories: metadata.scenes.map(({ id, kind }) => (kind === 'reading' ? createReadingScene(reading, metadata.scenes.at(-1)) : { id, build: builders[id] })) }; },
};
