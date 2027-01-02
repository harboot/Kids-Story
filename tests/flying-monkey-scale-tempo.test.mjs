import story from '../stories/flying-monkey/index.js';
import { checkScaleAndTempo } from './helpers/story-checks.mjs';
// Miko is the largest, except next to the big bird he admires.
const main = Object.fromEntries(story.scenes.filter(({ id }) => id !== 'big-bird').map(({ id }) => [id, 'miko']));
checkScaleAndTempo(story, { main, scenery: /^(tree-|mangoes|butterflies|flock|thing-)/, retap: true });
