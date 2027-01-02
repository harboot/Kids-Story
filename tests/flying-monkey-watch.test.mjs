import story from '../stories/flying-monkey/index.js';
import { treePlayGround } from '../stories/flying-monkey/tree-play-scene.js';
import { birdGround } from '../stories/flying-monkey/big-bird-scene.js';
import { nightGround } from '../stories/flying-monkey/fairy-gift-scene.js';
import { valleyGround } from '../stories/flying-monkey/first-flight-scene.js';
import { lakeGround } from '../stories/flying-monkey/showing-off-scene.js';
import { peakGround } from '../stories/flying-monkey/shrinking-scene.js';
import { orchardGround } from '../stories/flying-monkey/strange-mouth-scene.js';
import { pondGround } from '../stories/flying-monkey/reflection-scene.js';
import { ringGround } from '../stories/flying-monkey/second-chance-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';
checkFilms(story, {
  'tree-play': { ground: treePlayGround }, 'big-bird': { ground: birdGround },
  'fairy-gift': { ground: nightGround, hero: 'Fairy' }, 'first-flight': { ground: valleyGround },
  'showing-off': { ground: lakeGround }, shrinking: { ground: peakGround }, 'strange-mouth': { ground: orchardGround },
  reflection: { ground: pondGround }, 'second-chance': { ground: ringGround }, 'being-me': { ground: treePlayGround },
}, { hero: 'Miko', characters: ['Miko', 'Lulu', 'Koko', 'Fairy', 'Big bird'] });
