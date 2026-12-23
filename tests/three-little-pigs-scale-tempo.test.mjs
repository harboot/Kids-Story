import story from '../stories/three-little-pigs/index.js';
import { checkScaleAndTempo } from './helpers/story-checks.mjs';

// Size and tempo rules for every scene (see AGENTS.md and tests/helpers/story-checks.mjs).
// A figure hidden as a whole (Pip inside his house in scene 5) is measured as it looks when shown.
const SCENERY = /^(cottage$|birds$|apple-tree-|well$|clothesline$|windmill$|straw-house$|hay-cart$|wheat$|stick-house$|stick-pile$|oak-tree-|brick-house$|brick-pile$|soap-tub$|soup-pot$|bridge$|lantern$|door$)/; // scenery, not figures
const MAIN = { farm: 'mother-pig', straw: 'pip', sticks: 'pod', bricks: 'penny', huff: 'wolfie', puff: 'wolfie', chase: 'wolfie', strong: 'wolfie', chimney: 'wolfie', dinner: 'wolfie' }; // the main (largest) character of each scene

checkScaleAndTempo(story, { main: MAIN, scenery: SCENERY });
