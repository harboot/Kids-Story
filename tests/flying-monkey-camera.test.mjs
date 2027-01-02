import { CLIMB_CINEMATIC, TREE_PLAY_POSE, treePlayGround } from '../stories/flying-monkey/tree-play-scene.js';
import { BIRD_POSE, birdGround, JUMP_CINEMATIC } from '../stories/flying-monkey/big-bird-scene.js';
import { GIFT_CINEMATIC, GIFT_POSE, nightGround } from '../stories/flying-monkey/fairy-gift-scene.js';
import { FLIGHT_CINEMATIC, FLIGHT_POSE, valleyGround } from '../stories/flying-monkey/first-flight-scene.js';
import { lakeGround, PROUD_CINEMATIC, PROUD_POSE } from '../stories/flying-monkey/showing-off-scene.js';
import { peakGround, SHRINK_CINEMATIC, SHRINK_POSE } from '../stories/flying-monkey/shrinking-scene.js';
import { MOUTH_CINEMATIC, MOUTH_POSE, orchardGround } from '../stories/flying-monkey/strange-mouth-scene.js';
import { pondGround, REGRET_CINEMATIC, REGRET_POSE } from '../stories/flying-monkey/reflection-scene.js';
import { CHANCE_CINEMATIC, CHANCE_POSE, ringGround } from '../stories/flying-monkey/second-chance-scene.js';
import { PARTY_POSE } from '../stories/flying-monkey/being-me-scene.js';
import { checkCameraClearance } from './helpers/story-checks.mjs';
checkCameraClearance('flying-monkey', [
  { name: 'climb', plan: CLIMB_CINEMATIC, ground: treePlayGround, reach: 23, pose: TREE_PLAY_POSE },
  { name: 'jump', plan: JUMP_CINEMATIC, ground: birdGround, reach: 23, pose: BIRD_POSE },
  { name: 'gift', plan: GIFT_CINEMATIC, ground: nightGround, reach: 23, pose: GIFT_POSE },
  { name: 'flight', plan: FLIGHT_CINEMATIC, ground: valleyGround, reach: 23, pose: FLIGHT_POSE },
  { name: 'proud', plan: PROUD_CINEMATIC, ground: lakeGround, reach: 23, pose: PROUD_POSE },
  { name: 'shrink', plan: SHRINK_CINEMATIC, ground: peakGround, reach: 23, pose: SHRINK_POSE },
  { name: 'mouth', plan: MOUTH_CINEMATIC, ground: orchardGround, reach: 23, pose: MOUTH_POSE },
  { name: 'regret', plan: REGRET_CINEMATIC, ground: pondGround, reach: 23, pose: REGRET_POSE },
  { name: 'chance', plan: CHANCE_CINEMATIC, ground: ringGround, reach: 23, pose: CHANCE_POSE },
  { name: 'party', plan: CLIMB_CINEMATIC, ground: treePlayGround, reach: 23, pose: PARTY_POSE },
]);
