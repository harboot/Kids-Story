import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {batchDinosaurSurfaces} from './dinosaur-geometry.js';
import {createParasaurolophus} from './parasaurolophus.js';
import {createExplorer} from './explorer.js';
import {createDinosaurParkHabitat,parkHeight,parkRiverCenter} from './dinosaur-park.js';
import {revealIntro,dinosaurCameraPose} from './dinosaur-engine.js';
import {createParasaurolophusFilm} from './parasaurolophus-watch.js';
import {createDinosaurBehavior} from './dinosaur-behavior.js';
import {createBehaviorForage,behaviorClearSpots} from './behavior-plans.js';
import {createStorySound} from './audio.js';
import {createDinosaurAmbient} from './ambient.js';
import {MUSIC} from './music.js';
import {createFeedingPatch,batchStaticVegetation} from './prehistoric-plants.js';
import {metadata} from './metadata.js';

export const PARA_EXPLORER=[4.8,parkHeight(4.8,-.7),-.7];
export const PARA_POSE=dinosaurCameraPose({position:[13.5,5.3,8.2],target:[0,2.15,0]});
export const PARA_INTRO=revealIntro([PARA_EXPLORER[0],1.05,PARA_EXPLORER[2]],PARA_POSE);
export const PARA_HERD=Object.freeze([
  {id:'parasaurolophus',yaw:.05},
  {id:'parasaurolophus-west',position:[-9.7,0,.9],yaw:.8,scale:.79,phase:1.5,feeding:true,crestSize:.92,build:1.03,detail:.65,palette:[0x8b9a70,0xd4c79a,0x4b6d59,0xb97d40,0xe0bc75]},
  {id:'parasaurolophus-young',position:[-9.5,0,6.5],yaw:.8,scale:.48,phase:3.1,crestSize:.48,build:.93,detail:.65,palette:[0x8fa99b,0xd2cc9b,0x50766e,0xb09469,0xe1c68d]},
  {id:'parasaurolophus-bank',position:[-8.0,0,-9.0],yaw:Math.PI,scale:.83,phase:4.7,feeding:true,crestSize:1.02,detail:.65,palette:[0x608a7d,0xbcc3a1,0x355e55,0x9c6848,0xcdab6b]},
  {id:'parasaurolophus-north',position:[.3,0,-9.6],yaw:2.1,scale:.67,phase:5.9,crestSize:.83,detail:.65,palette:[0x8a8875,0xd3c2a5,0x616a57,0xa96547,0xe0ba7c]},
  {id:'parasaurolophus-east',position:[11.4,0,-5.2],yaw:1.1,scale:.81,phase:7.3,feeding:true,crestSize:.95,build:1.04,detail:.65,palette:[0x739480,0xd1c99a,0x3d6c61,0xc0804d,0xe8bc75]},
  {id:'parasaurolophus-east-young',position:[11.6,0,.7],yaw:1.1,scale:.52,phase:8.8,crestSize:.60,build:.95,detail:.65,palette:[0xa6a37b,0xd7cda3,0x627b5a,0xbf9261,0xe4c998]},
]);
export const PARA_PLANS=Object.freeze([
  {},
  {point:[-12.4,3.2],yaw:-.7,initial:'eat',delay:4.1,activity:'eat',family:'west',leader:true},
  {point:[-12.0,8.5],yaw:-.7,initial:'look',delay:4.1,activity:'eat',family:'west'},
  {point:[-8.2,parkRiverCenter(-8.2)+5.15],yaw:Math.PI,initial:'eat',delay:3,activity:'drink',duration:6.8},
  {point:[.4,-11.9],yaw:2.4,initial:'look',delay:3.2,activity:'rest'},
  {point:[13.8,-5.5],yaw:1.1,initial:'eat',delay:5.3,activity:'eat',family:'east',leader:true},
  {point:[13.9,.2],yaw:1.1,initial:'look',delay:5.3,activity:'eat',family:'east'},
]);
export function createParasaurolophusScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true}),meta=metadata.scenes.find(s=>s.id==='parasaurolophus');
  const template=createStoryScene({...meta,renderScene:scene,...PARA_POSE,orbitGround:parkHeight,lookUpLimit:75});
  const clearSpots=PARA_HERD.map(o=>[o.position?.[0]??0,o.position?.[2]??0,2.7*(o.scale??1)]);
  clearSpots.push([PARA_EXPLORER[0],PARA_EXPLORER[2],1.4],...behaviorClearSpots(PARA_HERD,PARA_PLANS));
  const habitat=createDinosaurParkHabitat(THREE,scene,kit,{clearSpots}),sound=createStorySound(audio);
  const dinosaurs=PARA_HERD.map(o=>{
    const [x,,z]=o.position??[0,0,0],scale=o.scale??1;
    if(o.feeding||!o.position){
      const a=o.yaw??0,px=x+Math.sin(a)*3.55*scale,pz=z+Math.cos(a)*3.55*scale;
      if(parkHeight(px,pz)>-.13)createFeedingPatch(THREE,scene,kit,{x:px,z:pz,y:parkHeight(px,pz),size:scale});
    }
    return createParasaurolophus(THREE,scene,kit,sound,{...o,position:[x,parkHeight(x,z),z]});
  });
  createBehaviorForage(THREE,scene,kit,PARA_HERD,PARA_PLANS,parkHeight,3.55);
  const behavior=createDinosaurBehavior(dinosaurs,PARA_PLANS,{ground:parkHeight,explorer:PARA_EXPLORER,riverCenter:parkRiverCenter,spacing:2.90,speedScale:1.05});
  for(const d of dinosaurs)d.update(0);
  const flyer=scene.getObjectByName('Passing pterosaur'),human=createExplorer(THREE,scene,kit,PARA_EXPLORER,{flyer,mainHeight:3.2});
  const ambient=createDinosaurAmbient(audio,{behavior,weather:habitat.weather,explorer:human,riverCenter:parkRiverCenter,flyer,callType:'callPara'});
  // Watch reconstructs the animal's ancient world without present-day people.
  function resetPose(){
    ambient.reset();for(const dino of dinosaurs)dino.reset();behavior.reset();
    for(const dino of dinosaurs){dino.object.visible=true;dino.update(0);}
    human.reset();human.object.visible=true;habitat.reset();
  }
  const film=createParasaurolophusFilm({start(){
    resetPose();human.object.visible=false;
    for(const dino of dinosaurs.slice(1))dino.object.visible=false;
  },animal:dinosaurs[0],ground:parkHeight});
  for(const dino of dinosaurs)batchDinosaurSurfaces(THREE,dino.object);
  batchStaticVegetation(THREE,scene);mergeRigidParts(THREE,scene);
  return {...template.complete({music:MUSIC.parasaurolophus,tapTargets:[...dinosaurs.map(d=>({...d,onTap:()=>behavior.tap(d.id)})),human].map(toTapTarget),
    update(dt){habitat.update(dt);if(!film.playing)behavior.update(dt,habitat.weather);for(const d of dinosaurs)d.update(dt);if(!film.playing)human.update(dt,behavior.states,habitat.weather);},
    unload(){ambient.stop();},reset(){film.reset();resetPose();}}),
    watch:film,behavior,weather:habitat.weather,explorer:human,ambient,descriptionPages:meta.descriptionPages,
    humanView:{targetId:human.id,object:human.object,position:[PARA_EXPLORER[0],PARA_EXPLORER[1]+1.59,PARA_EXPLORER[2]],target:[0,2.15,0]}};
}
