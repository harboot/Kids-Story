import story from '../stories/aladdin/index.js';
import { bazaarGround } from '../stories/aladdin/bazaar-scene.js';
import { doorGround } from '../stories/aladdin/stone-door-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  bazaar: { ground: bazaarGround },
  'stone-door': { ground: doorGround },
}, { hero: 'Aladdin', characters: ['Aladdin', 'Mother', 'Customer', 'Magician'] });
