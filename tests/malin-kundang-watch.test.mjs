import story from '../stories/malin-kundang/index.js';
import { promiseGround } from '../stories/malin-kundang/promise-scene.js';
import { farewellGround } from '../stories/malin-kundang/farewell-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  promise: { ground: promiseGround },
  farewell: { ground: farewellGround },
}, { hero: 'Malin', characters: ['Malin', 'Ibu'] });
