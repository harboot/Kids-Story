import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createGardenScene } from './garden-scene.js';
import { createTowerScene } from './tower-scene.js';
import { createSongScene } from './song-scene.js';
import { createClimbScene } from './climb-scene.js';
import { createFriendScene } from './friend-scene.js';
import { createSnipScene } from './snip-scene.js';
import { createAwayScene } from './away-scene.js';
import { createFallScene } from './fall-scene.js';
import { createFoundScene } from './found-scene.js';
import { createHomeScene } from './home-scene.js';
import { createRapunzelColoring } from './coloring.js';
import { createRapunzelPuzzle } from './puzzle.js';
import { createRapunzelAR } from './ar-adapter.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  coloring: { 'full-story': createRapunzelColoring },
  puzzle: { 'full-story': createRapunzelPuzzle },
  arModels: { 'full-story': createRapunzelAR },
  arText: { character: 'Rapunzel', place: 'Place Rapunzel' },
  load() {
    return { sceneFactories: [
      { id: 'garden', build: createGardenScene },
      { id: 'tower', build: createTowerScene },
      { id: 'song', build: createSongScene },
      { id: 'climb', build: createClimbScene },
      { id: 'friend', build: createFriendScene },
      { id: 'snip', build: createSnipScene },
      { id: 'away', build: createAwayScene },
      { id: 'fall', build: createFallScene },
      { id: 'found', build: createFoundScene },
      { id: 'home', build: createHomeScene },
      createReadingScene(reading),
    ] };
  },
};
