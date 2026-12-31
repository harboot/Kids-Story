import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {batchDinosaurSurfaces} from './dinosaur-geometry.js';
import {createDilophosaurus} from './dilophosaurus.js';
import {createExplorer} from './explorer.js';
import {createKayentaHabitat,kayentaHeight,kayentaRiverCenter} from './kayenta.js';
import {revealIntro,dinosaurCameraPose} from './dinosaur-engine.js';
import {createDilophosaurusFilm} from './dilophosaurus-watch.js';
import {createDinosaurBehavior} from './dinosaur-behavior.js';
import {behaviorClearSpots} from './behavior-plans.js';
import {createStorySound} from './audio.js';
import {createDinosaurAmbient} from './ambient.js';
import {MUSIC} from './music.js';
import {batchStaticVegetation} from './prehistoric-plants.js';
import {metadata} from './metadata.js';

export const DILO_EXPLORER=[4.5,kayentaHeight(4.5,-.6),-.6];
export const DILO_POSE=dinosaurCameraPose({position:[10.5,4.3,7.9],target:[0,1.8,0]});
export const DILO_INTRO=revealIntro([DILO_EXPLORER[0],1.05,DILO_EXPLORER[2]],DILO_POSE);
export const DILO_HERD=Object.freeze([
  {id:'dilophosaurus',yaw:.05},
  {id:'dilophosaurus-west',position:[-8.5,0,.9],yaw:.8,scale:.79,phase:1.5,feeding:true,crestSize:.92,build:1.03,detail:.65,palette:[0xab8058,0xe2c99b,0x694534,0xc2663b,0xe9b15e]},
  {id:'dilophosaurus-young',position:[-8.4,0,6.5],yaw:.8,scale:.48,phase:3.1,crestSize:.48,build:.93,detail:.65,palette:[0xc29d70,0xe0cc9e,0x84654a,0xb98254,0xe3b873]},
  {id:'dilophosaurus-bank',position:[-8.0,0,-9.0],yaw:Math.PI,scale:.83,phase:4.7,feeding:true,crestSize:1.02,detail:.65,palette:[0x858969,0xd5c5a0,0x555e46,0x9c5141,0xd79a5b]},
  {id:'dilophosaurus-north',position:[.3,0,-9.6],yaw:2.1,scale:.67,phase:5.9,crestSize:.83,detail:.65,palette:[0x9b8c78,0xd9c6aa,0x65564b,0x9e6747,0xe0a66e]},
  {id:'dilophosaurus-east',position:[10.0,0,-5.2],yaw:1.1,scale:.81,phase:7.3,feeding:true,crestSize:.95,build:1.04,detail:.65,palette:[0xb48655,0xe0c18d,0x704a38,0xbc5e40,0xebaa59]},
  {id:'dilophosaurus-east-young',position:[10.1,0,.7],yaw:1.1,scale:.52,phase:8.8,crestSize:.60,build:.95,detail:.65,palette:[0xba9c73,0xe0cda9,0x7e6551,0xc58d62,0xe4c998]},
]);
export const DILO_PLANS=Object.freeze([
  {},
  {point:[-11.4,3.2],yaw:-.7,initial:'eat',delay:4.1,activity:'eat',family:'west',leader:true},
  {point:[-11.0,8.5],yaw:-.7,initial:'look',delay:4.1,activity:'eat',family:'west'},
  {point:[-8.2,kayentaRiverCenter(-8.2)+5.15],yaw:Math.PI,initial:'eat',delay:3,activity:'drink',duration:6.8},
  {point:[.4,-11.9],yaw:2.4,initial:'look',delay:3.2,activity:'rest'},
  {point:[12.8,-5.5],yaw:1.1,initial:'eat',delay:5.3,activity:'eat',family:'east',leader:true},
  {point:[12.9,.2],yaw:1.1,initial:'look',delay:5.3,activity:'eat',family:'east'},
]);
export function createDilophosaurusScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true}),meta=metadata.scenes.find(s=>s.id==='dilophosaurus');
  const template=createStoryScene({...meta,renderScene:scene,...DILO_POSE,orbitGround:kayentaHeight,lookUpLimit:75});
  const clearSpots=DILO_HERD.map(o=>[o.position?.[0]??0,o.position?.[2]??0,2.7*(o.scale??1)]);
  clearSpots.push([DILO_EXPLORER[0],DILO_EXPLORER[2],1.4],...behaviorClearSpots(DILO_HERD,DILO_PLANS));
  const habitat=createKayentaHabitat(THREE,scene,kit,{clearSpots}),sound=createStorySound(audio);
  const dinosaurs=DILO_HERD.map(o=>{
    const [x,,z]=o.position??[0,0,0],scale=o.scale??1;
    return createDilophosaurus(THREE,scene,kit,sound,{...o,position:[x,kayentaHeight(x,z),z]});
  });
  const behavior=createDinosaurBehavior(dinosaurs,DILO_PLANS,{ground:kayentaHeight,explorer:DILO_EXPLORER,riverCenter:kayentaRiverCenter,spacing:2.65,speedScale:1.15});
  for(const d of dinosaurs)d.update(0);
  const flyer=scene.getObjectByName('Passing pterosaur'),human=createExplorer(THREE,scene,kit,DILO_EXPLORER,{flyer,mainHeight:3.4});
  const ambient=createDinosaurAmbient(audio,{behavior,weather:habitat.weather,explorer:human,riverCenter:kayentaRiverCenter,flyer,jurassic:true,callType:'callDilo'});
  // Watch reconstructs the animal's ancient world without present-day people.
  function resetPose(){
    ambient.reset();for(const dino of dinosaurs)dino.reset();behavior.reset();
    for(const dino of dinosaurs){dino.object.visible=true;dino.update(0);}
    human.reset();human.object.visible=true;habitat.reset();
  }
  const film=createDilophosaurusFilm({start(){
    resetPose();human.object.visible=false;
    for(const dino of dinosaurs.slice(1))dino.object.visible=false;
  },animal:dinosaurs[0],ground:kayentaHeight});
  for(const dino of dinosaurs)batchDinosaurSurfaces(THREE,dino.object);
  batchStaticVegetation(THREE,scene);mergeRigidParts(THREE,scene);
  return {...template.complete({music:MUSIC.dilophosaurus,tapTargets:[...dinosaurs.map(d=>({...d,onTap:()=>behavior.tap(d.id)})),human].map(toTapTarget),
    update(dt){habitat.update(dt);if(!film.playing)behavior.update(dt,habitat.weather);for(const d of dinosaurs)d.update(dt);if(!film.playing)human.update(dt,behavior.states,habitat.weather);},
    unload(){ambient.stop();},reset(){film.reset();resetPose();}}),
    watch:film,behavior,weather:habitat.weather,explorer:human,ambient,descriptionPages:meta.descriptionPages,
    humanView:{targetId:human.id,object:human.object,position:[DILO_EXPLORER[0],DILO_EXPLORER[1]+1.59,DILO_EXPLORER[2]],target:[0,1.8,0]}};
}
