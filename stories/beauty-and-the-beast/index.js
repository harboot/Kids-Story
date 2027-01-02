import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createVillageScene } from './village-scene.js';
import { createForestScene } from './forest-scene.js';
import { createRoseScene } from './rose-scene.js';
import { createMeetingScene } from './meeting-scene.js';
import { createEnchantedScene } from './enchanted-scene.js';
import { createLibraryScene } from './library-scene.js';
import { createWinterScene } from './winter-scene.js';
import { createDanceScene } from './dance-scene.js';
import { createPetalScene } from './petal-scene.js';
import { createFinaleScene } from './finale-scene.js';
import {createReadingScene} from '../../core/story-reading.js';
import {reading} from './reading.js';
import {createBeautyAR} from './ar-adapter.js';
import {createBeastColoring} from './coloring.js';
import { createBeautyPuzzle } from './puzzle.js';

const builders = {
  'belles-village': createVillageScene,
  'lost-in-the-forest': createForestScene,
  'the-forbidden-rose': createRoseScene,
  'belle-meets-the-beast': createMeetingScene,
  'the-enchanted-castle': createEnchantedScene,
  'a-growing-friendship': createLibraryScene,
  'a-day-together': createWinterScene,
  'the-royal-dance': createDanceScene,
  'the-last-petal': createPetalScene,
  'the-broken-spell': createFinaleScene,
};

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createBeautyAR },
  coloring: { 'full-story': createBeastColoring },
  puzzle: { 'full-story': createBeautyPuzzle },
  arText: { character: 'the Beast', place: 'Place Beast' },
  load() {
    return { sceneFactories: metadata.scenes.map(({id,kind}) =>
      kind === 'reading' ? createReadingScene(reading) : {id,build:builders[id]}) };
  },
};
