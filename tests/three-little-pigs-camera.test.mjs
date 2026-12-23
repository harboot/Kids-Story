import { FAREWELL_CINEMATIC, FARM_INTRO, FARM_LAYOUT } from '../stories/three-little-pigs/farm-scene.js';
import { REBUILD_CINEMATIC, STRAW_INTRO, STRAW_LAYOUT } from '../stories/three-little-pigs/straw-scene.js';
import { DANCE_CINEMATIC as POD_DANCE_CINEMATIC, STICKS_INTRO, STICKS_LAYOUT } from '../stories/three-little-pigs/sticks-scene.js';
import { BRICKS_INTRO, BRICKS_LAYOUT, ROW_CINEMATIC } from '../stories/three-little-pigs/bricks-scene.js';
import { BLOW_CINEMATIC, HUFF_INTRO } from '../stories/three-little-pigs/huff-scene.js';
import { PUFF_BLOW_CINEMATIC, PUFF_INTRO } from '../stories/three-little-pigs/puff-scene.js';
import { CHASE_INTRO, SLAM_CINEMATIC, SLIP_CINEMATIC, chaseGround } from '../stories/three-little-pigs/chase-scene.js';
import { STAND_CINEMATIC, STRONG_INTRO } from '../stories/three-little-pigs/strong-scene.js';
import { CHIMNEY_INTRO, CLIMB_CINEMATIC } from '../stories/three-little-pigs/chimney-scene.js';
import { DINNER_INTRO, SHARE_CINEMATIC } from '../stories/three-little-pigs/dinner-scene.js';
import { checkCameraClearance } from './helpers/story-checks.mjs';

// The Three Little Pigs: camera clearance.
// Every opening and story-tap cinematic keeps the camera inside the scene, above the
// ground, roofs and props it passes, and moving smoothly, in landscape and portrait.
// `ground(x, z)` is the height the camera must clear there; `reach` the scene's radius.
const cottage = FARM_LAYOUT.cottage;
const farm = { plan: FARM_INTRO, ground: (x, z) => (Math.abs(x - cottage.x) < 2.4 && Math.abs(z - cottage.z) < 2 ? 3.4 : 0), reach: 30 }; // the yard and the cottage roof
const farewell = { ...farm, plan: FAREWELL_CINEMATIC }; // scene 1's story tap on Mother Pig
const hut = STRAW_LAYOUT.house, cart = STRAW_LAYOUT.cart;
const straw = { plan: STRAW_INTRO, ground: (x, z) => (Math.hypot(x - hut.x, z - hut.z) < 3.2 ? hut.height + hut.roofHeight + .4 : Math.hypot(x - cart.x, z - cart.z) < 2 ? 1.6 : 0), reach: 30 }; // the straw house and the cart
const shack = STICKS_LAYOUT.house;
const sticks = { plan: STICKS_INTRO, ground: (x, z) => (Math.abs(x - shack.x) < 3 && Math.abs(z - shack.z) < 2.8 ? shack.height + 2 : 0), reach: 30 }; // the stick house and its roof
const podDance = { ...sticks, plan: POD_DANCE_CINEMATIC }; // scene 3's story tap on Pod
const site = BRICKS_LAYOUT.house;
const bricks = { plan: BRICKS_INTRO, ground: (x, z) => (Math.abs(x - site.x) < 5.4 && Math.abs(z - site.z) < 3.6 ? 7.4 : 0), reach: 30 }; // the brick house, its roof frame and chimney
const rebuild = { ...straw, plan: REBUILD_CINEMATIC }; // scene 2's story tap on the straw house
const oneMoreRow = { ...bricks, plan: ROW_CINEMATIC }; // scene 4's story tap on Penny
const huff = { ...straw, plan: HUFF_INTRO }; // the same meadow as scene 2
const bigBlow = { ...straw, plan: BLOW_CINEMATIC }; // scene 5's story tap on Wolfie
const puff = { ...sticks, plan: PUFF_INTRO }; // the same woods as scene 3
const puffBlow = { ...sticks, plan: PUFF_BLOW_CINEMATIC }; // scene 6's story tap on Wolfie
const chase = { plan: CHASE_INTRO, ground: chaseGround, reach: 30 }; // up to the brick house
const slamDoor = { ...chase, plan: SLAM_CINEMATIC }; // scene 7's story tap on the door
const slip = { ...chase, plan: SLIP_CINEMATIC }; // and on Wolfie
const strong = { ...bricks, plan: STRONG_INTRO }; // the same hill as scene 4
const stand = { ...bricks, plan: STAND_CINEMATIC }; // scene 8's story tap on the house
const chimney = { ...bricks, plan: CHIMNEY_INTRO }; // the same house, its front open
const climb = { ...bricks, plan: CLIMB_CINEMATIC }; // scene 9's story tap on Wolfie
const dinner = { ...bricks, plan: DINNER_INTRO }; // and again for dinner
const share = { ...bricks, plan: SHARE_CINEMATIC }; // scene 10's story tap on the soup pot

const named = entries => Object.entries(entries).map(([name, entry]) => ({ name, ...entry }));
checkCameraClearance('three-little-pigs', [...named({ farm, farewell, straw, rebuild, sticks, podDance, bricks, oneMoreRow, huff, bigBlow, puff, puffBlow, chase, slamDoor, slip, strong, stand, chimney, climb, dinner, share })]);
