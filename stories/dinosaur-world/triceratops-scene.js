import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {createTriceratops} from './triceratops.js';
import {createExplorer} from './explorer.js';
import {createPrehistoricMeadow} from './environment.js';
import {revealIntro} from './dinosaur-engine.js';
import {createStorySound} from './audio.js';
import {metadata} from './metadata.js';
export const EXPLORER=[3.1,0,3.2];
export const TRICERATOPS_POSE={position:[10,5.8,10],target:[0,1.65,0]};
export const triceratopsGround=()=>0;
export const TRICERATOPS_INTRO=revealIntro([EXPLORER[0],1.05,EXPLORER[2]],TRICERATOPS_POSE.target,Math.hypot(10,10),4.15);
export function createTriceratopsScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const template=createStoryScene({...metadata.scenes[0],renderScene:scene,...TRICERATOPS_POSE,
    intro:TRICERATOPS_INTRO,orbitGround:triceratopsGround,lookUpLimit:75});
  const set=createPrehistoricMeadow(THREE,scene,kit);
  const dino=createTriceratops(THREE,scene,kit,createStorySound(audio));
  const human=createExplorer(THREE,scene,kit,EXPLORER);
  mergeRigidParts(THREE,scene);
  return {...template.complete({tapTargets:[dino,human].map(toTapTarget),
    update(dt){dino.update(dt);human.update(dt);set.update(dt);},
    reset(){dino.reset();human.reset();set.reset();}}),
    directTap:true, humanView:{targetId:human.id,object:human.object,
      position:[EXPLORER[0],1.59,EXPLORER[2]],target:[0,1.9,0]}};
}
