import story from '../stories/danau-toba/index.js';
import { fishingGround } from '../stories/danau-toba/fishing-scene.js';
import { promiseGround } from '../stories/danau-toba/promise-scene.js';
import { homeGround } from '../stories/danau-toba/home-scene.js';
import { lunchGround } from '../stories/danau-toba/lunch-scene.js';
import { nibbleGround } from '../stories/danau-toba/nibble-scene.js';
import { brokenGround } from '../stories/danau-toba/broken-promise-scene.js';
import { warningGround } from '../stories/danau-toba/warning-scene.js';
import { floodGround } from '../stories/danau-toba/flood-scene.js';
import { lakeGround } from '../stories/danau-toba/lake-scene.js';
import { lakeLevel } from '../stories/danau-toba/lake-weather.js';
import { islandGround } from '../stories/danau-toba/island-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  fishing: { ground: fishingGround, hero: 'Golden fish' },
  promise: { ground: promiseGround },
  home: { ground: homeGround, hero: 'Samosir' },
  lunch: { ground: lunchGround, hero: 'Samosir', travel: .8 },
  nibble: { ground: nibbleGround, hero: 'Samosir' },
  'broken-promise': { ground: brokenGround, hero: 'Samosir', travel: .5 },
  warning: { ground: warningGround, hero: 'Samosir' },
  flood: { ground: floodGround, hero: 'Samosir' },
  lake: { ground: (x, z) => Math.max(lakeLevel, lakeGround(x, z)), hero: 'The woman from the golden fish' },
  island: { ground: islandGround, hero: 'Neighbours’ boat' },
}, { hero: 'Toba', characters: ['Toba', 'The woman from the golden fish', 'Samosir'] });
