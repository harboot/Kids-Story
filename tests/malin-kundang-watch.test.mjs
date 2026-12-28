import story from '../stories/malin-kundang/index.js';
import { promiseGround } from '../stories/malin-kundang/promise-scene.js';
import { farewellGround } from '../stories/malin-kundang/farewell-scene.js';
import { workGround } from '../stories/malin-kundang/work-scene.js';
import { rantauGround } from '../stories/malin-kundang/rantau-scene.js';
import { waitingGround } from '../stories/malin-kundang/waiting-scene.js';
import { returnGround } from '../stories/malin-kundang/return-scene.js';
import { giftGround } from '../stories/malin-kundang/gift-scene.js';
import { denialGround } from '../stories/malin-kundang/denial-scene.js';
import { tearsGround } from '../stories/malin-kundang/tears-scene.js';
import { stoneGround } from '../stories/malin-kundang/stone-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  promise: { ground: promiseGround },
  farewell: { ground: farewellGround },
  work: { ground: workGround },
  rantau: { ground: rantauGround },
  waiting: { ground: waitingGround, hero: 'Ibu' },
  return: { ground: returnGround },
  gift: { ground: giftGround, hero: 'Ibu' },
  denial: { ground: denialGround },
  tears: { ground: tearsGround, hero: 'Malin’s ship far at sea' },
  stone: { ground: stoneGround },
}, { hero: 'Malin', characters: ['Malin', 'Ibu', 'Captain', 'Malin’s wife', 'Fisher'] });
