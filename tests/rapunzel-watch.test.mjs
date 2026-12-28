import story from '../stories/rapunzel/index.js';
import { gardenGround } from '../stories/rapunzel/garden.js';
import { friendGround } from '../stories/rapunzel/friend-scene.js';
import { snipGround } from '../stories/rapunzel/snip-scene.js';
import { awayGround } from '../stories/rapunzel/away-scene.js';
import { fallGround } from '../stories/rapunzel/fall-scene.js';
import { foundGround } from '../stories/rapunzel/found-scene.js';
import { homeGround } from '../stories/rapunzel/home-scene.js';
import { songGround } from '../stories/rapunzel/song-scene.js';
import { climbGround } from '../stories/rapunzel/climb-scene.js';
import { towerGround } from '../stories/rapunzel/tower.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, { garden: { ground: gardenGround, hero: 'Father' }, tower: { ground: towerGround, hero: 'Dame Gothel' },
  song: { ground: songGround, hero: 'Prince’s horse' }, climb: { ground: climbGround, hero: 'Prince' },
  friend: { ground: friendGround, hero: 'Prince' }, snip: { ground: snipGround, hero: 'Dame Gothel' },
  away: { ground: awayGround, hero: 'Rapunzel' }, fall: { ground: fallGround, hero: 'Prince' },
  found: { ground: foundGround, hero: 'Prince’s horse' }, home: { ground: homeGround, hero: 'Prince’s horse' } },
  { hero: 'Father', characters: ['Mother', 'Father', 'Dame Gothel', 'Rapunzel', 'Prince'] });
