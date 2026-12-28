import story from '../stories/rapunzel/index.js';
import { gardenGround } from '../stories/rapunzel/garden.js';
import { towerGround } from '../stories/rapunzel/tower.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, { garden: { ground: gardenGround, hero: 'Father' }, tower: { ground: towerGround, hero: 'Dame Gothel' } },
  { hero: 'Father', characters: ['Mother', 'Father', 'Dame Gothel', 'Rapunzel'] });
