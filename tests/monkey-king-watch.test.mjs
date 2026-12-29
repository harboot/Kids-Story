import story from '../stories/monkey-king/index.js';
import { stoneGround } from '../stories/monkey-king/stone-scene.js';
import { caveSceneGround } from '../stories/monkey-king/cave-scene.js';
import { templeSceneGround } from '../stories/monkey-king/temple-scene.js';
import { palaceSceneGround } from '../stories/monkey-king/palace-scene.js';
import { heavenSceneGround } from '../stories/monkey-king/heaven-scene.js';
import { mountainSceneGround } from '../stories/monkey-king/mountain-scene.js';
import { freedGround } from '../stories/monkey-king/freed-scene.js';
import { westGround } from '../stories/monkey-king/west-scene.js';
import { tricksterGround } from '../stories/monkey-king/trickster-scene.js';
import { scrollsGround } from '../stories/monkey-king/scrolls-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  stone: { ground: stoneGround },
  cave: { ground: caveSceneGround },
  temple: { ground: templeSceneGround },
  palace: { ground: palaceSceneGround },
  heaven: { ground: heavenSceneGround },
  mountain: { ground: mountainSceneGround, travel: .8 },
  freed: { ground: freedGround },
  west: { ground: westGround },
  trickster: { ground: tricksterGround },
  scrolls: { ground: scrollsGround },
}, { hero: 'Sun Wukong', characters: ['Sun Wukong', 'Heavenly soldier', 'Zhu Bajie', 'Sha Wujing', 'White horse'] });
