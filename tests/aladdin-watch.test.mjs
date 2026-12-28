import story from '../stories/aladdin/index.js';
import { bazaarGround } from '../stories/aladdin/bazaar-scene.js';
import { doorGround } from '../stories/aladdin/stone-door-scene.js';
import { gardenGround } from '../stories/aladdin/jewel-garden-scene.js';
import { genieGround } from '../stories/aladdin/hello-genie-scene.js';
import { feastGround } from '../stories/aladdin/big-feast-scene.js';
import { courtGround } from '../stories/aladdin/princess-scene.js';
import { palaceGround } from '../stories/aladdin/palace-scene.js';
import { goneGround } from '../stories/aladdin/lamp-gone-scene.js';
import { sleepyGround } from '../stories/aladdin/sleepy-scene.js';
import { partyGround } from '../stories/aladdin/party-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  bazaar: { ground: bazaarGround },
  'stone-door': { ground: doorGround },
}, { hero: 'Aladdin', characters: ['Aladdin', 'Mother', 'Customer', 'Magician'] });

checkFilms(story, {
  'jewel-garden': { ground: gardenGround },
  'hello-genie': { ground: genieGround },
}, { hero: 'Aladdin', characters: ['Aladdin', 'Genie'] });

checkFilms(story, {
  'big-feast': { ground: feastGround },
  princess: { ground: courtGround },
}, { hero: 'Aladdin', characters: ['Aladdin', 'Mother', 'Genie', 'Princess Badra'] });

checkFilms(story, {
  'new-palace': { ground: palaceGround },
  'lamp-gone': { ground: goneGround },
}, { hero: 'Aladdin', characters: ['Aladdin', 'Mother', 'Genie', 'Magician'] });

checkFilms(story, {
  'sleepy-magician': { ground: sleepyGround },
  'lantern-party': { ground: partyGround },
}, { hero: 'Aladdin', characters: ['Aladdin', 'Princess Badra', 'Magician', 'Mother', 'Genie'] });
