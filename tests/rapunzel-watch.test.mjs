import story from '../stories/rapunzel/index.js';
import { gardenGround } from '../stories/rapunzel/garden.js';
import { friendGround } from '../stories/rapunzel/friend-scene.js';
import { snipGround } from '../stories/rapunzel/snip-scene.js';
import { songGround } from '../stories/rapunzel/song-scene.js';
import { climbGround } from '../stories/rapunzel/climb-scene.js';
import { towerGround } from '../stories/rapunzel/tower.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, { garden: { ground: gardenGround, hero: 'Father' }, tower: { ground: towerGround, hero: 'Dame Gothel' },
  song: { ground: songGround, hero: 'Prince’s horse' }, climb: { ground: climbGround, hero: 'Prince' },
  friend: { ground: friendGround, hero: 'Prince' }, snip: { ground: snipGround, hero: 'Dame Gothel' } },
  { hero: 'Father', characters: ['Mother', 'Father', 'Dame Gothel', 'Rapunzel', 'Prince'] });
