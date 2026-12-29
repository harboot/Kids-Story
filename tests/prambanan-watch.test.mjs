import story from '../stories/prambanan/index.js';
import { morningGround } from '../stories/prambanan/morning-scene.js';
import { proposalGround } from '../stories/prambanan/proposal-scene.js';
import { conditionGround } from '../stories/prambanan/condition-scene.js';
import { summonGround } from '../stories/prambanan/summon-scene.js';
import { midnightGround } from '../stories/prambanan/midnight-scene.js';
import { worryGround } from '../stories/prambanan/worry-scene.js';
import { dawnGround } from '../stories/prambanan/dawn-scene.js';
import { fleeGround } from '../stories/prambanan/flee-scene.js';
import { finaleGround } from '../stories/prambanan/finale-scene.js';
import { todayGround } from '../stories/prambanan/today-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  garden: { ground: morningGround },
  proposal: { ground: proposalGround },
  condition: { ground: conditionGround },
  summon: { ground: summonGround, hero: 'Night builder', travel: 1.2 },
  builders: { ground: midnightGround, hero: 'Night builder' },
  worry: { ground: worryGround, travel: 1.1 },
  'false-dawn': { ground: dawnGround },
  flee: { ground: fleeGround, hero: 'Night builder' },
  statue: { ground: finaleGround, hero: 'Courtyard dove' },
  today: { ground: todayGround, hero: 'Visiting girl' },
}, { hero: 'Rara Jonggrang', characters: ['Rara Jonggrang', 'Bandung Bondowoso', 'Garden stag', 'Night builder', 'Visiting girl', 'Visiting boy'] });
