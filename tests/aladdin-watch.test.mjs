import story from '../stories/aladdin/index.js';
import { bazaarGround } from '../stories/aladdin/bazaar-scene.js';
import { doorGround } from '../stories/aladdin/stone-door-scene.js';
import { gardenGround } from '../stories/aladdin/jewel-garden-scene.js';
import { genieGround } from '../stories/aladdin/hello-genie-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  bazaar: { ground: bazaarGround },
  'stone-door': { ground: doorGround },
}, { hero: 'Aladdin', characters: ['Aladdin', 'Mother', 'Customer', 'Magician'] });

checkFilms(story, {
  'jewel-garden': { ground: gardenGround },
  'hello-genie': { ground: genieGround },
}, { hero: 'Aladdin', characters: ['Aladdin', 'Genie'] });
