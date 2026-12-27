import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createStoneScene } from './stone-scene.js';
import { createCaveScene } from './cave-scene.js';
import { createTempleScene } from './temple-scene.js';
import { createPalaceScene } from './palace-scene.js';
import { createHeavenScene } from './heaven-scene.js';
import { createMountainScene } from './mountain-scene.js';
import { createFreedScene } from './freed-scene.js';
import { createWestScene } from './west-scene.js';
import { createTricksterScene } from './trickster-scene.js';
import { createScrollsScene } from './scrolls-scene.js';
import { createMonkeyKingAR } from './ar-adapter.js';
import { createMonkeyKingColoring } from './coloring.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createMonkeyKingAR },
  coloring: { 'full-story': createMonkeyKingColoring },
  arText: { character: 'the Monkey King', place: 'Place the Monkey King' },
  load() {
    return { sceneFactories: [
      { id: 'stone', build: createStoneScene },
      { id: 'cave', build: createCaveScene },
      { id: 'temple', build: createTempleScene },
      { id: 'palace', build: createPalaceScene },
      { id: 'heaven', build: createHeavenScene },
      { id: 'mountain', build: createMountainScene },
      { id: 'freed', build: createFreedScene },
      { id: 'west', build: createWestScene },
      { id: 'trickster', build: createTricksterScene },
      { id: 'scrolls', build: createScrollsScene },
      createReadingScene(reading),
    ] };
  },
};
