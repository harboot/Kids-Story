import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {batchDinosaurSurfaces} from './dinosaur-geometry.js';
import {createSpinosaurus} from './spinosaurus.js';
import {createExplorer} from './explorer.js';
import {createKemKemHabitat,kemKemHeight,kemKemRiverCenter,kemKemRiverWidth,kemKemWaterAt} from './kem-kem.js';
import {revealIntro,dinosaurCameraPose} from './dinosaur-engine.js';
import {createSpinosaurusFilm} from './spinosaurus-watch.js';
import {createDinosaurBehavior} from './dinosaur-behavior.js';
import {createStorySound} from './audio.js';
import {createDinosaurAmbient} from './ambient.js';
import {MUSIC} from './music.js';
import {batchStaticVegetation} from './prehistoric-plants.js';
import {metadata} from './metadata.js';

const nearBank=x=>kemKemRiverCenter(x)+kemKemRiverWidth(x),farBank=x=>kemKemRiverCenter(x)-kemKemRiverWidth(x);
export const SPINO_EXPLORER=[5.9,kemKemHeight(5.9,2.6),2.6];
export const SPINO_POSE=dinosaurCameraPose({position:[19.5,5.9,10.5],target:[0,2.8,.4]});
export const SPINO_INTRO=revealIntro([SPINO_EXPLORER[0],1.05,SPINO_EXPLORER[2]],SPINO_POSE);
export const SPINO_HERD=Object.freeze([
  {id:'spinosaurus',yaw:Math.PI},
  {id:'spinosaurus-west',position:[-13.5,0,3.2],yaw:Math.PI,scale:.79,phase:1.6,sailSize:.95,build:1.04,detail:.65,palette:[0x648e86,0xc5c39d,0x375f5b,0x99614d,0xd6a77c]},
  {id:'spinosaurus-west-young',position:[-22,0,8.2],yaw:Math.PI,scale:.43,phase:3.2,sailSize:.64,build:.94,detail:.65,palette:[0x94a47f,0xd6cea4,0x546d50,0xb68c5e,0xe5c991]},
  {id:'spinosaurus-far-west',position:[-12.5,0,-23.5],yaw:0,scale:.75,phase:4.9,sailSize:1.02,detail:.65,palette:[0x718e74,0xd0c7a0,0x435e4a,0xa06443,0xd2b16a]},
  {id:'spinosaurus-far-east',position:[9,0,-23.0],yaw:.15,scale:.65,phase:6.1,sailSize:.87,build:1.02,detail:.65,palette:[0x8b9981,0xd6ca9e,0x586d5e,0xb28663,0xe6be77]},
  {id:'spinosaurus-east',position:[14,0,.5],yaw:Math.PI,scale:.81,phase:7.5,sailSize:.94,detail:.65,palette:[0x688b9a,0xd1c8ac,0x405d70,0xa75746,0xe0ac70]},
  {id:'spinosaurus-east-young',position:[26.5,0,3.0],yaw:Math.PI,scale:.47,phase:8.9,sailSize:.70,build:.95,detail:.65,palette:[0x9baf91,0xd8d3af,0x5b806c,0xba9c66,0xe2ca91]},
]);
export const SPINO_PLANS=Object.freeze([
  {},
  {point:[-15,nearBank(-15)+2.6],yaw:Math.PI,initial:'look',delay:3.8,activity:'eat',family:'west',leader:true},
  {point:[-24,nearBank(-24)+1.65],yaw:Math.PI,initial:'look',delay:3.8,activity:'eat',family:'west'},
  {point:[-12,farBank(-12)-1.55],yaw:0,initial:'look',delay:3.3,activity:'drink',duration:6.5},
  {point:[10.3,farBank(10.3)-2.65],yaw:.05,initial:'look',delay:4.8,activity:'rest'},
  {point:[15.8,nearBank(15.8)+2.85],yaw:Math.PI,initial:'look',delay:5.0,activity:'eat',family:'east',leader:true},
  {point:[27.2,nearBank(27.2)+1.8],yaw:Math.PI,initial:'look',delay:5.0,activity:'eat',family:'east'},
]);
export function createSpinosaurusScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true}),meta=metadata.scenes.find(s=>s.id==='spinosaurus');
  const template=createStoryScene({...meta,renderScene:scene,...SPINO_POSE,framing:{portraitFovScale:1.08},orbitGround:kemKemHeight,lookUpLimit:82});
  const clearSpots=SPINO_HERD.flatMap((o,i)=>{
    const [x,,z]=o.position??[0,0,0],p=SPINO_PLANS[i].point??[x,z],s=o.scale??1;
    return Array.from({length:7},(_,j)=>[x+(p[0]-x)*j/6,z+(p[1]-z)*j/6,4.8*s]);
  });clearSpots.push([SPINO_EXPLORER[0],SPINO_EXPLORER[2],1.6]);
  const habitat=createKemKemHabitat(THREE,scene,kit,{clearSpots}),sound=createStorySound(audio);
  const dinosaurs=SPINO_HERD.map(o=>{
    const [x,,z]=o.position??[0,0,0];
    return createSpinosaurus(THREE,scene,kit,sound,{...o,position:[x,kemKemHeight(x,z),z],
      canFish:root=>Math.abs(root.position.z-kemKemRiverCenter(root.position.x))<kemKemRiverWidth(root.position.x)+6.0*root.scale.x,
      waterAt:kemKemWaterAt});
  });
  const behavior=createDinosaurBehavior(dinosaurs,SPINO_PLANS,{ground:kemKemHeight,explorer:SPINO_EXPLORER,riverCenter:kemKemRiverCenter,spacing:5.25,explorerGap:4.4,range:32,speedScale:1.65,strideScale:.60});
  for(const d of dinosaurs)d.update(0);
  const flyer=scene.getObjectByName('Passing pterosaur'),human=createExplorer(THREE,scene,kit,SPINO_EXPLORER,{flyer,mainHeight:4.3});
  const ambient=createDinosaurAmbient(audio,{behavior,weather:habitat.weather,explorer:human,riverCenter:kemKemRiverCenter,flyer,callType:'callSpino'});
  // Watch reconstructs the ancient world without present-day people.
  function resetPose(){
    ambient.reset();for(const dino of dinosaurs)dino.reset();behavior.reset();
    for(const dino of dinosaurs){dino.object.visible=true;dino.update(0);}
    human.reset();human.object.visible=true;habitat.reset();
  }
  const film=createSpinosaurusFilm({start(){
    resetPose();human.object.visible=false;
    for(const dino of dinosaurs.slice(1))dino.object.visible=false;
  },animal:dinosaurs[0],ground:kemKemHeight});
  for(const dino of dinosaurs)batchDinosaurSurfaces(THREE,dino.object);
  batchStaticVegetation(THREE,scene);mergeRigidParts(THREE,scene);
  return {...template.complete({music:MUSIC.spinosaurus,tapTargets:[...dinosaurs.map(d=>({...d,onTap:()=>behavior.tap(d.id)})),human].map(toTapTarget),
    update(dt){habitat.update(dt);if(!film.playing)behavior.update(dt,habitat.weather);for(const d of dinosaurs)d.update(dt);if(!film.playing)human.update(dt,behavior.states,habitat.weather);},
    unload(){ambient.stop();},reset(){film.reset();resetPose();}}),
    watch:film,behavior,weather:habitat.weather,explorer:human,ambient,descriptionPages:meta.descriptionPages,
    humanView:{targetId:human.id,object:human.object,position:[SPINO_EXPLORER[0],SPINO_EXPLORER[1]+1.59,SPINO_EXPLORER[2]],target:SPINO_POSE.target}};
}
