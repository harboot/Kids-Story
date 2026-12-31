import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {batchDinosaurSurfaces} from './dinosaur-geometry.js';
import {createVelociraptor} from './velociraptor.js';
import {createExplorer} from './explorer.js';
import {createDjadokhta,djadokhtaHeight} from './djadokhta.js';
import {revealIntro,dinosaurCameraPose} from './dinosaur-engine.js';
import {createVelociraptorFilm} from './velociraptor-watch.js';
import {createDinosaurBehavior} from './dinosaur-behavior.js';
import {behaviorClearSpots} from './behavior-plans.js';
import {createStorySound} from './audio.js';
import {createDinosaurAmbient} from './ambient.js';
import {MUSIC} from './music.js';
import {metadata} from './metadata.js';

export const RAPTOR_EXPLORER=[1.7,djadokhtaHeight(1.7,-.55),-.55];
export const RAPTOR_POSE=dinosaurCameraPose({position:[4.0,1.85,3.1],target:[0,.57,0]});
export const RAPTOR_INTRO=revealIntro([RAPTOR_EXPLORER[0],1.05,RAPTOR_EXPLORER[2]],RAPTOR_POSE);
export const RAPTOR_HERD=Object.freeze([
  {id:'velociraptor',yaw:.1},
  {id:'velociraptor-west',position:[-2.8,0,.35],yaw:.6,scale:.87,phase:1.7,build:1.06,feeding:true,palette:[0xa76c40,0xe6c49a,0x654d38,0xc49b5e]},
  {id:'velociraptor-young',position:[-2.9,0,2.45],yaw:.6,scale:.78,phase:3.3,build:.94,palette:[0xb79e70,0xe6d1a4,0x6e5b43,0xcbae76]},
  {id:'velociraptor-northwest',position:[-3,0,-2.45],yaw:-.8,scale:.85,phase:4.9,feeding:true,palette:[0x805b44,0xd2af85,0x4e4437,0xb5845b]},
  {id:'velociraptor-north',position:[.2,0,-3.15],yaw:1.1,scale:.83,phase:5.8,palette:[0x8a8573,0xdcc6a2,0x514d44,0xb69e70]},
  {id:'velociraptor-east',position:[3.05,0,-2.8],yaw:-1.2,scale:.88,phase:7.2,build:1.05,feeding:true,palette:[0xb68e58,0xe6cda0,0x67533d,0xb87546]},
  {id:'velociraptor-east-young',position:[4.9,0,-2.9],yaw:-1.2,scale:.79,phase:8.5,palette:[0xa39176,0xe4cda5,0x514b45,0xbf9266]},
]);
export const RAPTOR_PLANS=Object.freeze([
  {},
  {point:[-4.8,1],yaw:-.6,initial:'eat',delay:3.2,activity:'look',family:'west',leader:true},
  {point:[-4.7,3.0],yaw:-.6,initial:'look',delay:3.2,activity:'look',family:'west'},
  {point:[-5,-3.9],yaw:-.7,initial:'eat',delay:4.5,activity:'eat'},
  {point:[-.1,-5.8],yaw:Math.PI,initial:'look',delay:2.4,activity:'rest'},
  {point:[3.1,-5.3],yaw:Math.PI,initial:'eat',delay:3.7,activity:'eat',family:'east',leader:true},
  {point:[5,-5.3],yaw:Math.PI,initial:'look',delay:3.7,activity:'eat',family:'east'},
]);

export function createVelociraptorScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const meta=metadata.scenes.find(s=>s.id==='velociraptor');
  const template=createStoryScene({...meta,renderScene:scene,...RAPTOR_POSE,orbitGround:djadokhtaHeight,lookUpLimit:75});
  const clearSpots=RAPTOR_HERD.map(o=>[o.position?.[0]??0,o.position?.[2]??0,1.05*(o.scale??1)]);
  clearSpots.push([RAPTOR_EXPLORER[0],RAPTOR_EXPLORER[2],.9],...behaviorClearSpots(RAPTOR_HERD,RAPTOR_PLANS));
  const habitat=createDjadokhta(THREE,scene,kit,{clear:(x,z)=>clearSpots.some(([px,pz,r])=>Math.hypot(x-px,z-pz)<r)});
  const sound=createStorySound(audio);
  const dinosaurs=RAPTOR_HERD.map(o=>{const [x,,z]=o.position??[0,0,0];return createVelociraptor(THREE,scene,kit,sound,{...o,position:[x,djadokhtaHeight(x,z),z]});});
  const behavior=createDinosaurBehavior(dinosaurs,RAPTOR_PLANS,{ground:djadokhtaHeight,explorer:RAPTOR_EXPLORER,spacing:.97,explorerGap:.9,explorerBuffer:.55,range:10,speedScale:1.35,strideScale:1.5});
  for(const d of dinosaurs)d.update(0);
  const flyer=scene.getObjectByName('Passing pterosaur'),human=createExplorer(THREE,scene,kit,RAPTOR_EXPLORER,{flyer,mainHeight:.84});
  const ambient=createDinosaurAmbient(audio,{behavior,weather:habitat.weather,explorer:human,arid:true,flyer});
  // Watch reconstructs the animal's ancient world without present-day people.
  function resetPose(){
    ambient.reset();for(const dino of dinosaurs)dino.reset();behavior.reset();
    for(const dino of dinosaurs){dino.object.visible=true;dino.update(0);}
    human.reset();human.object.visible=true;habitat.reset();
  }
  const film=createVelociraptorFilm({start(){
    resetPose();human.object.visible=false;
    for(const dino of dinosaurs.slice(1))dino.object.visible=false;
  },animal:dinosaurs[0],ground:djadokhtaHeight});
  for(const dino of dinosaurs)batchDinosaurSurfaces(THREE,dino.object);
  mergeRigidParts(THREE,scene);
  return {...template.complete({music:MUSIC.velociraptor,tapTargets:[...dinosaurs.map(d=>({...d,onTap:()=>behavior.tap(d.id)})),human].map(toTapTarget),
    update(dt){habitat.update(dt);if(!film.playing)behavior.update(dt,habitat.weather);for(const d of dinosaurs)d.update(dt);if(!film.playing)human.update(dt,behavior.states,habitat.weather);},
    unload(){ambient.stop();},reset(){film.reset();resetPose();}}),
    watch:film,behavior,weather:habitat.weather,explorer:human,ambient,descriptionPages:meta.descriptionPages,
    humanView:{targetId:human.id,object:human.object,position:[RAPTOR_EXPLORER[0],RAPTOR_EXPLORER[1]+1.59,RAPTOR_EXPLORER[2]],target:[0,.57,0]}};
}
