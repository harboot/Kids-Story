import story from '../stories/three-little-pigs/index.js';
import { FARM_LAYOUT } from '../stories/three-little-pigs/farm-scene.js';
import { STRAW_LAYOUT } from '../stories/three-little-pigs/straw-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

const { cottage } = FARM_LAYOUT, { house } = STRAW_LAYOUT;
checkFilms(story, {
  farm: { ground: (x, z) => (Math.abs(x - cottage.x) < 2.4 && Math.abs(z - cottage.z) < 2 ? 3.4 : 0), hero: 'Mother Pig' },
  straw: { ground: (x, z) => (Math.hypot(x - house.x, z - house.z) < 3.2 ? house.height + house.roofHeight : 0), hero: 'Pip' },
}, { characters: ['Mother Pig', 'Pip', 'Pod', 'Penny'] });
