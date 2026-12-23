import story from '../stories/pinocchio/index.js';
import { checkScaleAndTempo } from './helpers/story-checks.mjs';

// Size and tempo rules for every scene (see AGENTS.md and tests/helpers/story-checks.mjs).
const SCENERY = /^(round-window$|workbench$|shavings$|fireplace$|cuckoo-clock$|toy-ship$|rocking-horse$|marionettes$|coat$|candle$|moon$|cypress-|pinocchio-nose$|fountain$|school-bell$|puppet-tent$|laundry$|curtain$|coins$|lanterns$|squirrel$|mushrooms$|stream$|carousel$|castle$|seesaw$|ferris$|lollipops$|balloons$|fireworks$|boat$|lighthouse$|waves$|ribs$|pool$|fish$|soup$)/; // scenery and parts, not figures
const MAIN = { workshop: 'geppetto', alive: 'stella', square: 'pinocchio', show: 'bruno', treehouse: 'stella', playtime: 'pinocchio', shore: 'big-blue', belly: 'geppetto', swim: 'big-blue', home: 'stella' }; // the main (largest) character of each scene

checkScaleAndTempo(story, { main: MAIN, scenery: SCENERY, retap: true });
