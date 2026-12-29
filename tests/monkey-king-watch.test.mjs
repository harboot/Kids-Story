import story from '../stories/monkey-king/index.js';
import { stoneGround } from '../stories/monkey-king/stone-scene.js';
import { caveSceneGround } from '../stories/monkey-king/cave-scene.js';
import { templeSceneGround } from '../stories/monkey-king/temple-scene.js';
import { palaceSceneGround } from '../stories/monkey-king/palace-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  stone: { ground: stoneGround },
  cave: { ground: caveSceneGround },
  temple: { ground: templeSceneGround },
  palace: { ground: palaceSceneGround },
}, { hero: 'Sun Wukong', characters: ['Sun Wukong'] });
