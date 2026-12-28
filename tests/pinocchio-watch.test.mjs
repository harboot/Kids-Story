import story from '../stories/pinocchio/index.js';
import { WORKSHOP_LAYOUT } from '../stories/pinocchio/workshop-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

const { room } = WORKSHOP_LAYOUT;
const ground = (x, z) => (Math.abs(x - room.x) < room.width / 2 + .6 && Math.abs(z - room.z) < room.depth / 2 + .2 ? room.height + room.rise + 1.6 : 0);
checkFilms(story, { workshop: { ground }, alive: { ground } }, { hero: 'Geppetto', characters: ['Geppetto', 'Pinocchio', 'Stella'] });
