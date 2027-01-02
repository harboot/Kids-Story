import { CLIMB_CINEMATIC, TREE_PLAY_POSE, treePlayGround } from '../stories/flying-monkey/tree-play-scene.js';
import { BIRD_POSE, birdGround, JUMP_CINEMATIC } from '../stories/flying-monkey/big-bird-scene.js';
import { GIFT_CINEMATIC, GIFT_POSE, nightGround } from '../stories/flying-monkey/fairy-gift-scene.js';
import { FLIGHT_CINEMATIC, FLIGHT_POSE, valleyGround } from '../stories/flying-monkey/first-flight-scene.js';
import { checkCameraClearance } from './helpers/story-checks.mjs';
checkCameraClearance('flying-monkey', [
  { name: 'climb', plan: CLIMB_CINEMATIC, ground: treePlayGround, reach: 23, pose: TREE_PLAY_POSE },
  { name: 'jump', plan: JUMP_CINEMATIC, ground: birdGround, reach: 23, pose: BIRD_POSE },
  { name: 'gift', plan: GIFT_CINEMATIC, ground: nightGround, reach: 23, pose: GIFT_POSE },
  { name: 'flight', plan: FLIGHT_CINEMATIC, ground: valleyGround, reach: 23, pose: FLIGHT_POSE },
]);
