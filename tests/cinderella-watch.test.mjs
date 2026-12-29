import story from '../stories/cinderella/index.js';
import { hearthGround } from '../stories/cinderella/hearth-scene.js';
import { invitationGround } from '../stories/cinderella/invitation-scene.js';
import { ATTIC } from '../stories/cinderella/attic.js';
import { goodbyeGround } from '../stories/cinderella/goodbye-scene.js';
import { godmotherGround } from '../stories/cinderella/godmother-scene.js';
import { gownGround } from '../stories/cinderella/gown-scene.js';
import { ballGround } from '../stories/cinderella/ball-scene.js';
import { midnightGround } from '../stories/cinderella/midnight-scene.js';
import { pumpkinGround } from '../stories/cinderella/pumpkin-scene.js';
import { slipperGround } from '../stories/cinderella/slipper-scene.js';
import { weddingGround } from '../stories/cinderella/wedding-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  hearth: { ground: hearthGround },
  invitation: { ground: invitationGround },
  goodbye: { ground: (x, z) => z < ATTIC.back - .5 ? ATTIC.outside : goodbyeGround(x, z), travel: 1.2 },
  godmother: { ground: godmotherGround },
  gown: { ground: gownGround, hero: 'Cinderella at the ball' },
  ball: { ground: ballGround, hero: 'Cinderella at the ball' },
  midnight: { ground: midnightGround, hero: 'Cinderella at the ball' },
  pumpkin: { ground: pumpkinGround },
  slipper: { ground: slipperGround },
  wedding: { ground: weddingGround, hero: 'Cinderella at the ball' },
}, { hero: 'Cinderella', characters: ['Cinderella', 'Prunella', 'Marigold', 'Stepmother', 'Palace horse', 'Fairy godmother', 'Cinderella at the ball', 'Prince', 'Royal herald', 'King'] });
