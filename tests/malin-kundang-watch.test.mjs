import story from '../stories/malin-kundang/index.js';
import { promiseGround } from '../stories/malin-kundang/promise-scene.js';
import { farewellGround } from '../stories/malin-kundang/farewell-scene.js';
import { workGround } from '../stories/malin-kundang/work-scene.js';
import { rantauGround } from '../stories/malin-kundang/rantau-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  promise: { ground: promiseGround },
  farewell: { ground: farewellGround },
  work: { ground: workGround },
  rantau: { ground: rantauGround },
}, { hero: 'Malin', characters: ['Malin', 'Ibu', 'Captain', 'Malin’s wife'] });
