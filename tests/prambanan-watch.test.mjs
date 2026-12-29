import story from '../stories/prambanan/index.js';
import { morningGround } from '../stories/prambanan/morning-scene.js';
import { proposalGround } from '../stories/prambanan/proposal-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  garden: { ground: morningGround },
  proposal: { ground: proposalGround },
}, { hero: 'Rara Jonggrang', characters: ['Rara Jonggrang', 'Bandung Bondowoso', 'Garden stag'] });
