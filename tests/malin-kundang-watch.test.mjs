import story from '../stories/malin-kundang/index.js';
import { promiseGround } from '../stories/malin-kundang/promise-scene.js';
import { farewellGround } from '../stories/malin-kundang/farewell-scene.js';
import { workGround } from '../stories/malin-kundang/work-scene.js';
import { rantauGround } from '../stories/malin-kundang/rantau-scene.js';
import { waitingGround } from '../stories/malin-kundang/waiting-scene.js';
import { returnGround } from '../stories/malin-kundang/return-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  promise: { ground: promiseGround },
  farewell: { ground: farewellGround },
  work: { ground: workGround },
  rantau: { ground: rantauGround },
  waiting: { ground: waitingGround, hero: 'Ibu' },
  return: { ground: returnGround },
}, { hero: 'Malin', characters: ['Malin', 'Ibu', 'Captain', 'Malin’s wife', 'Fisher'] });
