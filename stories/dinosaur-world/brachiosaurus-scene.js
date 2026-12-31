import {dinosaurCameraPose} from './dinosaur-engine.js';
import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {batchDinosaurSurfaces} from './dinosaur-geometry.js';
import {createBrachiosaurus} from './brachiosaurus.js';
import {createExplorer} from './explorer.js';
import {createBrachioHabitat,brachioHeight,brachioRiverCenter} from './brachio-habitat.js';
import {createBrachiosaurusFilm} from './brachiosaurus-watch.js';
import {createDinosaurBehavior} from './dinosaur-behavior.js';
import {createStorySound} from './audio.js';
import {createDinosaurAmbient} from './ambient.js';
import {MUSIC} from './music.js';
import {batchStaticVegetation} from './prehistoric-plants.js';
import {metadata} from './metadata.js';

export const BRACHIO_EXPLORER=[6.8,brachioHeight(6.8,1.9),1.9];
export const BRACHIO_POSE=dinosaurCameraPose({position:[25,9.6,16.2],target:[0,5.45,-1.2]});
const dx=BRACHIO_POSE.position[0]-BRACHIO_POSE.target[0],dz=BRACHIO_POSE.position[2]-BRACHIO_POSE.target[2];
const angle=Math.atan2(dx,dz),distance=Math.hypot(dx,dz),height=BRACHIO_POSE.position[1]-BRACHIO_POSE.target[1];
export const BRACHIO_INTRO={duration:12,absolute:true,keys:[
  {t:0,look:[6.8,1.05,1.9],angle:1.1,distance:2.9,height:.85},
  {t:2,look:[6.8,1.15,1.9],angle:1.1,distance:3.1,height:1.05},
  {t:6,look:[1.8,4.15,0],angle:1.03,distance:distance*.67,height:height*.72},
  {t:10,look:BRACHIO_POSE.target,angle,distance,height},
]};
export const BRACHIO_HERD=Object.freeze([
  {id:'brachiosaurus',yaw:.03},
  {id:'brachiosaurus-west',position:[-21,0,2],yaw:-1.4,scale:.77,phase:1.6,build:1.04,neckScale:.96,detail:.65,palette:[0x8e8971,0xd3c4a0,0x5b5d48,0xaf9e7a]},
  {id:'brachiosaurus-west-young',position:[-19,0,18],yaw:-1.4,scale:.39,phase:3.2,build:.94,neckScale:.91,detail:.65,palette:[0x9b9a6b,0xd8ca9b,0x65704d,0xc2aa77]},
  {id:'brachiosaurus-river',position:[-15,0,-21],yaw:Math.PI,scale:.75,phase:4.9,neckScale:1.02,detail:.65,palette:[0x687f70,0xc4c4a1,0x405a4d,0xa9a782]},
  {id:'brachiosaurus-north',position:[5,0,-21],yaw:2.7,scale:.61,phase:6.1,build:1.03,detail:.65,palette:[0x9a8162,0xd9c4a3,0x6c5646,0xbfa57c]},
  {id:'brachiosaurus-east',position:[24,0,-17],yaw:1.4,scale:.79,phase:7.5,neckScale:.97,detail:.65,palette:[0x879971,0xd3c6a0,0x4b6a52,0xa7aa7e]},
  {id:'brachiosaurus-east-young',position:[25,0,-2],yaw:1.4,scale:.43,phase:8.9,build:.95,neckScale:.92,detail:.65,palette:[0xa39a73,0xe0d0a6,0x68694e,0xbdae80]},
]);
export const BRACHIO_PLANS=Object.freeze([
  {},
  {point:[-25.5,3],yaw:-1.4,initial:'look',delay:4.2,activity:'eat',family:'west',leader:true},
  {point:[-23.5,18.7],yaw:-1.4,initial:'look',delay:4.2,activity:'eat',family:'west'},
  {point:[-15,brachioRiverCenter(-15)+6.0],yaw:Math.PI,initial:'look',delay:3.5,activity:'drink',duration:6.0},
  {point:[6.2,-24],yaw:2.7,initial:'look',delay:5.5,activity:'rest'},
  {point:[28.5,-16.3],yaw:1.4,initial:'look',delay:5.1,activity:'eat',family:'east',leader:true},
  {point:[29.0,-1.4],yaw:1.4,initial:'look',delay:5.1,activity:'eat',family:'east'},
]);
// A tree at each browse destination (and initial browsing point where needed).
// The head reaches into outer foliage, while the trunk stays out of the path.
export function brachioBrowseTrees(){
  const trees=[];
  for(let i=0;i<BRACHIO_HERD.length;i++){
    const o=BRACHIO_HERD[i],p=BRACHIO_PLANS[i],s=o.scale??1;
    if(i&&p.activity!=='eat')continue;
    // One large crown can cover both positions on these short parallel routes.
    const [x,,z]=o.position??[0,0,0],angle=o.yaw??0;
    const bx=p.point?(p.point[0]+x)*.5:x,bz=p.point?(p.point[1]+z)*.5:z;
    const reach=11.9*s+1.7;
    trees.push({x:bx+Math.sin(angle)*reach,z:bz+Math.cos(angle)*reach,height:13.7*s*(o.neckScale??1)+1.4});
  }
  return trees;
}
export function createBrachiosaurusScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true}),meta=metadata.scenes.find(s=>s.id==='brachiosaurus');
  const template=createStoryScene({...meta,renderScene:scene,...BRACHIO_POSE,lookUpLimit:85,orbitGround:brachioHeight});
  const clearSpots=BRACHIO_HERD.flatMap((o,i)=>{
    const [x,,z]=o.position??[0,0,0],p=BRACHIO_PLANS[i].point??[x,z],s=o.scale??1;
    return Array.from({length:6},(_,j)=>[x+(p[0]-x)*j/5,z+(p[1]-z)*j/5,7.2*s]);
  });
  clearSpots.push([BRACHIO_EXPLORER[0],BRACHIO_EXPLORER[2],1.7]);
  const habitat=createBrachioHabitat(THREE,scene,kit,{clearSpots,browseTrees:brachioBrowseTrees()}),sound=createStorySound(audio);
  const dinosaurs=BRACHIO_HERD.map(o=>{
    const [x,,z]=o.position??[0,0,0];
    return createBrachiosaurus(THREE,scene,kit,sound,{...o,position:[x,brachioHeight(x,z),z]});
  });
  const behavior=createDinosaurBehavior(dinosaurs,BRACHIO_PLANS,{ground:brachioHeight,explorer:BRACHIO_EXPLORER,riverCenter:brachioRiverCenter,spacing:8.1,explorerGap:5.3,range:38,speedScale:1.75,strideScale:.37});
  for(const d of dinosaurs)d.update(0);
  const flyer=scene.getObjectByName('Passing pterosaur'),human=createExplorer(THREE,scene,kit,BRACHIO_EXPLORER,{flyer,mainHeight:11.3});
  const ambient=createDinosaurAmbient(audio,{behavior,weather:habitat.weather,explorer:human,riverCenter:brachioRiverCenter,jurassic:true,flyer,callType:'callBrachio'});
  // Watch reconstructs the ancient world without present-day people.
  function resetPose(){
    ambient.reset();for(const dino of dinosaurs)dino.reset();behavior.reset();
    for(const dino of dinosaurs){dino.object.visible=true;dino.update(0);}
    human.reset();human.object.visible=true;habitat.reset();
  }
  const film=createBrachiosaurusFilm({start(){
    resetPose();human.object.visible=false;
    for(const dino of dinosaurs.slice(1))dino.object.visible=false;
  },animal:dinosaurs[0],ground:brachioHeight});
  for(const d of dinosaurs)batchDinosaurSurfaces(THREE,d.object);
  batchStaticVegetation(THREE,scene);mergeRigidParts(THREE,scene);
  return {...template.complete({music:MUSIC.brachiosaurus,tapTargets:[...dinosaurs.map(d=>({...d,onTap:()=>behavior.tap(d.id)})),human].map(toTapTarget),
    update(dt){habitat.update(dt);if(!film.playing)behavior.update(dt,habitat.weather);for(const d of dinosaurs)d.update(dt);if(!film.playing)human.update(dt,behavior.states,habitat.weather);},
    unload(){ambient.stop();},reset(){film.reset();resetPose();}}),
    watch:film,behavior,weather:habitat.weather,explorer:human,ambient,descriptionPages:meta.descriptionPages,
    humanView:{targetId:human.id,object:human.object,position:[BRACHIO_EXPLORER[0],BRACHIO_EXPLORER[1]+1.59,BRACHIO_EXPLORER[2]],target:BRACHIO_POSE.target}};
}
