import story from '../stories/three-little-pigs/index.js';
import { FARM_LAYOUT } from '../stories/three-little-pigs/farm-scene.js';
import { STICKS_LAYOUT } from '../stories/three-little-pigs/sticks-scene.js';
import { BRICKS_LAYOUT } from '../stories/three-little-pigs/bricks-scene.js';
import { STRAW_LAYOUT } from '../stories/three-little-pigs/straw-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

const { cottage } = FARM_LAYOUT, { house } = STRAW_LAYOUT;
checkFilms(story, {
  farm: { ground: (x, z) => (Math.abs(x - cottage.x) < 2.4 && Math.abs(z - cottage.z) < 2 ? 3.4 : 0), hero: 'Mother Pig' },
  straw: { ground: (x, z) => (Math.hypot(x - house.x, z - house.z) < 3.2 ? house.height + house.roofHeight : 0), hero: 'Pip' },
  sticks: { ground: (x, z) => (Math.abs(x - STICKS_LAYOUT.house.x) < 3 && Math.abs(z - STICKS_LAYOUT.house.z) < 2.8 ? STICKS_LAYOUT.house.height + 2 : 0), hero: 'Pod' },
  bricks: { ground: (x, z) => (Math.abs(x - BRICKS_LAYOUT.house.x) < 4.5 && z < BRICKS_LAYOUT.house.z + 3 ? 7 : 0), hero: 'Pip' },
  huff: { ground: (x, z) => (Math.hypot(x - house.x, z - house.z) < 3.2 ? house.height + house.roofHeight : 0), hero: 'Wolfie' },
  puff: { ground: (x, z) => (Math.abs(x - STICKS_LAYOUT.house.x) < 3 && Math.abs(z - STICKS_LAYOUT.house.z) < 2.8 ? STICKS_LAYOUT.house.height + 2 : 0), hero: 'Wolfie' },
  chase: { ground: (x, z) => (Math.abs(x - BRICKS_LAYOUT.house.x) < 4.5 && Math.abs(z - BRICKS_LAYOUT.house.z) < 2.9 ? 7.4 : 0), hero: 'Wolfie' },
  strong: { ground: (x, z) => (Math.abs(x - BRICKS_LAYOUT.house.x) < 4.5 && Math.abs(z - BRICKS_LAYOUT.house.z) < 2.9 ? 7.4 : 0), hero: 'Wolfie' },
  chimney: { ground: (x, z) => (Math.abs(x - BRICKS_LAYOUT.house.x) < 4.5 && Math.abs(z - BRICKS_LAYOUT.house.z) < 2.9 ? 7.4 : 0), hero: 'Wolfie' },
  dinner: { ground: (x, z) => (Math.abs(x - BRICKS_LAYOUT.house.x) < 4.5 && Math.abs(z - BRICKS_LAYOUT.house.z) < 2.9 ? 7.4 : 0), hero: 'Mother Pig' },
}, { characters: ['Mother Pig', 'Pip', 'Pod', 'Penny', 'Wolfie'] });
