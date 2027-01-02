import story from '../stories/flying-monkey/index.js';
import { checkScaleAndTempo } from './helpers/story-checks.mjs';
checkScaleAndTempo(story, { main: 'miko', scenery: /^(tree-|mangoes|butterflies|flock|thing-)/, retap: true });
