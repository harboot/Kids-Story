import story from '../stories/danau-toba/index.js';
import { fishingGround } from '../stories/danau-toba/fishing-scene.js';
import { promiseGround } from '../stories/danau-toba/promise-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  fishing: { ground: fishingGround, hero: 'Golden fish' },
  promise: { ground: promiseGround },
}, { hero: 'Toba', characters: ['Toba', 'The woman from the golden fish', 'Samosir'] });
