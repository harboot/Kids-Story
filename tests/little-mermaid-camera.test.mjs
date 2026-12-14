import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';
import { PLAY_CINEMATIC, UNDER_THE_SEA_INTRO } from '../stories/little-mermaid/under-the-sea-scene.js';
import { TREASURE_INTRO, MUSIC_CINEMATIC } from '../stories/little-mermaid/treasure-scene.js';
import { BIRTHDAY_INTRO, PRINCE_CINEMATIC } from '../stories/little-mermaid/birthday-scene.js';
import { RESCUE_CINEMATIC, STORM_INTRO } from '../stories/little-mermaid/storm-scene.js';
import { BEACH_INTRO, SHORE_CINEMATIC } from '../stories/little-mermaid/beach-scene.js';
import { beachHeight } from '../stories/little-mermaid/beach.js';
import { PALACE_CINEMATIC, PALACE_INTRO, PALACE_LAYOUT } from '../stories/little-mermaid/palace-scene.js';
import { VOICE_CINEMATIC, WITCH_INTRO } from '../stories/little-mermaid/witch-scene.js';
import { DANCE_CINEMATIC, GARDEN_INTRO } from '../stories/little-mermaid/garden-scene.js';
import { PARTY_INTRO, WISH_CINEMATIC } from '../stories/little-mermaid/party-scene.js';
import { DECK, SEA_LEVEL } from '../stories/little-mermaid/party.js';
import { AIR_INTRO, AIR_LAYOUT, FOAM_CINEMATIC } from '../stories/little-mermaid/air-scene.js';
import { checkCameraClearance } from './helpers/story-checks.mjs';

// The Little Mermaid: camera clearance.
// Every opening and story-tap cinematic keeps the camera inside the scene, above the
// ground, roofs and props it passes, and moving smoothly, in landscape and portrait.
// `ground(x, z)` is the height the camera must clear there; `reach` the scene's radius.
const floorScenes = Object.entries({ UNDER_THE_SEA_INTRO, PLAY_CINEMATIC, TREASURE_INTRO, MUSIC_CINEMATIC, WITCH_INTRO, VOICE_CINEMATIC }).map(([name, plan]) => ({ name, plan, ground: seaFloorHeight, reach: 21 })); // on the deep floor
const surface = { plan: BIRTHDAY_INTRO, ground: () => .25, reach: 30 };
const princeMoment = { plan: PRINCE_CINEMATIC, ground: () => .25, reach: 30 }; // low in the water, looking up at the prince // above the waves; no cliffs at the surface
const storm = { plan: STORM_INTRO, ground: () => 1, reach: 30 }; // above the tall storm waves
const rescueMoment = { plan: RESCUE_CINEMATIC, ground: () => 1, reach: 30 };
const beach = { plan: BEACH_INTRO, ground: (x, z) => Math.max(beachHeight(x, z), .3), reach: 30 }; // above the sand and the morning sea
const shoreMoment = { ...beach, plan: SHORE_CINEMATIC };
const palaceMoment = { plan: PALACE_CINEMATIC, ground: (x, z) => Math.max(beachHeight(x, z, PALACE_LAYOUT.shore, 1), .3), reach: 30 };
const palace = { plan: PALACE_INTRO, ground: (x, z) => Math.max(beachHeight(x, z, PALACE_LAYOUT.shore, 1), .3), reach: 30 };
const danceMoment = { plan: DANCE_CINEMATIC, ground: () => 0, reach: 30 };
const garden = { plan: GARDEN_INTRO, ground: (x, z) => (Math.abs(x) < 12 && z < -16 ? 7 : 0), reach: 30 }; // the lawn, and the great palace far back
const partyGround = (x, z) => (x < -2.4 && x > -7.6 && Math.abs(z) < 3 ? DECK + 4.2 : Math.abs(x) < 9.5 && Math.abs(z) < 3.3 ? DECK + .7 : SEA_LEVEL + .3);
const wishMoment = { plan: WISH_CINEMATIC, ground: partyGround, reach: 30 };
const party = { plan: PARTY_INTRO, ground: (x, z) => (x < -2.4 && x > -7.6 && Math.abs(z) < 3 ? DECK + 4.2 : Math.abs(x) < 9.5 && Math.abs(z) < 3.3 ? DECK + .7 : SEA_LEVEL + .3), reach: 30 }; // deck, tent, sea
const hero = AIR_LAYOUT.hero;
const foamMoment = { plan: FOAM_CINEMATIC, ground: (x, z) => (Math.abs(x - hero.x) < 2.4 && Math.abs(z - hero.z) < 2 ? hero.y + 2.2 : .25), reach: 30 };
const air = { plan: AIR_INTRO, ground: (x, z) => (Math.abs(x - hero.x) < 2.4 && Math.abs(z - hero.z) < 2 ? hero.y + 2.2 : .25), reach: 30 }; // above the waves and clear of her cloud (side keys)

const named = entries => Object.entries(entries).map(([name, entry]) => ({ name, ...entry }));
checkCameraClearance('little-mermaid', [...floorScenes, ...named({ surface, princeMoment, storm, rescueMoment, beach, shoreMoment, palace, palaceMoment, garden, danceMoment, party, wishMoment, air, foamMoment })]);
