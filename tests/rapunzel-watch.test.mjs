import story from '../stories/rapunzel/index.js';
import { gardenGround } from '../stories/rapunzel/garden.js';
import { songGround } from '../stories/rapunzel/song-scene.js';
import { climbGround } from '../stories/rapunzel/climb-scene.js';
import { towerGround } from '../stories/rapunzel/tower.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, { garden: { ground: gardenGround, hero: 'Father' }, tower: { ground: towerGround, hero: 'Dame Gothel' },
  song: { ground: songGround, hero: 'Prince’s horse' }, climb: { ground: climbGround, hero: 'Prince' } },
  { hero: 'Father', characters: ['Mother', 'Father', 'Dame Gothel', 'Rapunzel', 'Prince'] });
