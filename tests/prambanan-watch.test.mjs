import story from '../stories/prambanan/index.js';
import { morningGround } from '../stories/prambanan/morning-scene.js';
import { proposalGround } from '../stories/prambanan/proposal-scene.js';
import { conditionGround } from '../stories/prambanan/condition-scene.js';
import { summonGround } from '../stories/prambanan/summon-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  garden: { ground: morningGround },
  proposal: { ground: proposalGround },
  condition: { ground: conditionGround },
  summon: { ground: summonGround, hero: 'Night builder', travel: 1.2 },
}, { hero: 'Rara Jonggrang', characters: ['Rara Jonggrang', 'Bandung Bondowoso', 'Garden stag', 'Night builder'] });
