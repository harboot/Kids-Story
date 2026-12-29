import story from '../stories/monkey-king/index.js';
import { stoneGround } from '../stories/monkey-king/stone-scene.js';
import { caveSceneGround } from '../stories/monkey-king/cave-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  stone: { ground: stoneGround },
  cave: { ground: caveSceneGround },
}, { hero: 'Sun Wukong', characters: ['Sun Wukong'] });
