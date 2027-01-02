import { CLIMB_CINEMATIC,TREE_PLAY_POSE,treePlayGround } from '../stories/flying-monkey/tree-play-scene.js';
import { checkCameraClearance } from './helpers/story-checks.mjs';
checkCameraClearance('flying-monkey',[{name:'climb',plan:CLIMB_CINEMATIC,ground:treePlayGround,reach:23,pose:TREE_PLAY_POSE}]);
