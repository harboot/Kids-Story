import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {createTriceratops} from './triceratops.js';
import {createExplorer} from './explorer.js';
import {createPrehistoricMeadow,meadowHeight} from './environment.js';
import {revealIntro} from './dinosaur-engine.js';
import {createStorySound} from './audio.js';
import {metadata} from './metadata.js';
export const EXPLORER=[3.1,0,3.2];
export const TRICERATOPS_POSE={position:[10,4.8,10],target:[0,1.75,0]};
export const triceratopsGround=meadowHeight;
export const HERD=Object.freeze([
  {id:'triceratops'},
  {id:'triceratops-subadult',position:[-8.5,0,1.5],yaw:.66,scale:.74,hornSize:.81,frillWidth:.94,build:.94,palette:[0x8a7950,0xc4ae79,0x5d5940,0x99623b,0xdba66b],phase:1.7},
  {id:'triceratops-juvenile',position:[5.8,0,-5.2],yaw:-.65,scale:.48,hornSize:.48,frillWidth:.81,build:1.04,palette:[0x76935a,0xd1bf80,0x4c7149,0xbe804a,0xe3c17a],phase:3.1},
]);
export const TRICERATOPS_INTRO=revealIntro([EXPLORER[0],1.05,EXPLORER[2]],TRICERATOPS_POSE.target,Math.hypot(10,10),3.05);
export function createTriceratopsScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const template=createStoryScene({...metadata.scenes[0],renderScene:scene,...TRICERATOPS_POSE,
    intro:TRICERATOPS_INTRO,orbitGround:triceratopsGround,lookUpLimit:75});
  const set=createPrehistoricMeadow(THREE,scene,kit);
  const sound=createStorySound(audio);
  const dinosaurs=HERD.map(options=>createTriceratops(THREE,scene,kit,sound,options));
  const human=createExplorer(THREE,scene,kit,EXPLORER);
  mergeRigidParts(THREE,scene);
  return {...template.complete({tapTargets:[...dinosaurs,human].map(toTapTarget),
    update(dt){for(const dino of dinosaurs)dino.update(dt);human.update(dt);set.update(dt);},
    reset(){for(const dino of dinosaurs)dino.reset();human.reset();set.reset();}}),
    directTap:true, humanView:{targetId:human.id,object:human.object,
      position:[EXPLORER[0],1.59,EXPLORER[2]],target:[0,1.9,0]}};
}
