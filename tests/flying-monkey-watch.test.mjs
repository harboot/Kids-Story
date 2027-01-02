import story from '../stories/flying-monkey/index.js';
import { treePlayGround } from '../stories/flying-monkey/tree-play-scene.js';
import { birdGround } from '../stories/flying-monkey/big-bird-scene.js';
import { nightGround } from '../stories/flying-monkey/fairy-gift-scene.js';
import { valleyGround } from '../stories/flying-monkey/first-flight-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';
checkFilms(story, {
  'tree-play': { ground: treePlayGround }, 'big-bird': { ground: birdGround },
  'fairy-gift': { ground: nightGround, hero: 'Fairy' }, 'first-flight': { ground: valleyGround },
}, { hero: 'Miko', characters: ['Miko', 'Lulu', 'Koko', 'Fairy', 'Big bird'] });
