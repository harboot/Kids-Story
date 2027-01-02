import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { createSnowWhiteAR } from './ar-adapter.js';
import { createCastleColoring } from './coloring.js';
import { createSnowWhitePuzzle } from './puzzle.js';
import { metadata, closing } from './metadata.js';
import id from './lang/id.js';
import { createRoyalGardenScene } from './royal-garden-scene.js';
import { createMagicMirrorScene } from './magic-mirror-scene.js';
import { createHuntsmanScene } from './huntsman-scene.js';
import { createCottageScene } from './cottage-scene.js';
import { createSleepingScene } from './sleeping-scene.js';
import { createAppleScene } from './apple-scene.js';
import { createWorkshopScene } from './workshop-scene.js';
import { createDinnerScene } from './dinner-scene.js';
import { createCelebrationScene } from './celebration-scene.js';
import { createMineScene } from './mine-scene.js';
export default { ...metadata, translations: { id },
  arModels: { 'full-story': createSnowWhiteAR },
  coloring: { 'full-story': createCastleColoring },
  puzzle: { 'full-story': createSnowWhitePuzzle },
  arText: { character: 'the seven dwarfs', place: 'Place the Seven Dwarfs', placed: 'Tap a character to say hello.' },
  load() {
  return { sceneFactories: [{ id: 'royal-garden', build: createRoyalGardenScene }, { id: 'magic-mirror', build: createMagicMirrorScene }, { id: 'huntsman', build: createHuntsmanScene }, { id: 'little-cottage', build: createCottageScene }, { id: 'seven-dwarfs', build: createMineScene }, { id: 'cottage-dinner', build: createDinnerScene }, { id: 'secret-workshop', build: createWorkshopScene }, { id: 'enchanted-apple', build: createAppleScene }, { id: 'sleeping-princess', build: createSleepingScene }, { id: 'happily-ever-after', build: createCelebrationScene }, createReadingScene(reading, closing)] };
} };
