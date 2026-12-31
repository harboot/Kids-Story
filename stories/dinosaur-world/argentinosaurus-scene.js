import {dinosaurCameraPose} from './dinosaur-engine.js';
import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {batchDinosaurSurfaces} from './dinosaur-geometry.js';
import {createArgentinosaurus} from './argentinosaurus.js';
import {createExplorer} from './explorer.js';
import {createArgentinaHabitat,argentinaHeight,argentinaRiverCenter} from './argentina-habitat.js';
import {createArgentinosaurusFilm} from './argentinosaurus-watch.js';
import {createDinosaurBehavior} from './dinosaur-behavior.js';
import {createStorySound} from './audio.js';
import {createDinosaurAmbient} from './ambient.js';
import {MUSIC} from './music.js';
import {batchStaticVegetation} from './prehistoric-plants.js';
import {metadata} from './metadata.js';

export const ARGENTINO_EXPLORER=[9,argentinaHeight(9,2.5),2.5];
export const ARGENTINO_POSE=dinosaurCameraPose({position:[38,11.5,22],target:[0,5.8,-.5]});
const dx=ARGENTINO_POSE.position[0]-ARGENTINO_POSE.target[0],dz=ARGENTINO_POSE.position[2]-ARGENTINO_POSE.target[2];
const angle=Math.atan2(dx,dz),distance=Math.hypot(dx,dz),height=ARGENTINO_POSE.position[1]-ARGENTINO_POSE.target[1];
export const ARGENTINO_INTRO={duration:14,absolute:true,keys:[
  {t:0,look:[9,1.05,2.5],angle:1.1,distance:2.9,height:.85},
  {t:2,look:[9,1.15,2.5],angle:1.1,distance:3.1,height:1.05},
  {t:7,look:[2.2,4.3,0],angle:1.03,distance:distance*.67,height:height*.72},
  {t:12,look:ARGENTINO_POSE.target,angle,distance,height},
]};
export const ARGENTINO_HERD=Object.freeze([
  {id:'argentinosaurus',yaw:.03},
  {id:'argentinosaurus-west',position:[-31,0,2],yaw:-1.4,scale:.77,phase:1.6,build:1.04,neckScale:.96,detail:.65,palette:[0x8e8971,0xd3c4a0,0x5b5d48,0xaf9e7a]},
  {id:'argentinosaurus-west-young',position:[-32,0,23],yaw:-1.4,scale:.39,phase:3.2,build:.94,neckScale:.91,detail:.65,palette:[0x9b9a6b,0xd8ca9b,0x65704d,0xc2aa77]},
  {id:'argentinosaurus-river',position:[-24,0,-29],yaw:Math.PI,scale:.75,phase:4.9,neckScale:1.02,detail:.65,palette:[0x687f70,0xc4c4a1,0x405a4d,0xa9a782]},
  {id:'argentinosaurus-north',position:[4,0,-31],yaw:2.7,scale:.61,phase:6.1,build:1.03,detail:.65,palette:[0x9a8162,0xd9c4a3,0x6c5646,0xbfa57c]},
  {id:'argentinosaurus-east',position:[34,0,-22],yaw:1.4,scale:.79,phase:7.5,neckScale:.97,detail:.65,palette:[0x879971,0xd3c6a0,0x4b6a52,0xa7aa7e]},
  {id:'argentinosaurus-east-young',position:[44,0,-3],yaw:1.4,scale:.43,phase:8.9,build:.95,neckScale:.92,detail:.65,palette:[0xa39a73,0xe0d0a6,0x68694e,0xbdae80]},
]);
export const ARGENTINO_PLANS=Object.freeze([
  {},
  {point:[-36,3],yaw:-1.4,initial:'look',delay:4.2,activity:'eat',family:'west',leader:true},
  {point:[-37,24],yaw:-1.4,initial:'look',delay:4.2,activity:'eat',family:'west'},
  {point:[-24,argentinaRiverCenter(-24)+7.0],yaw:Math.PI,initial:'look',delay:3.5,activity:'drink',duration:6.0},
  {point:[5.2,-34],yaw:2.7,initial:'look',delay:5.5,activity:'rest'},
  {point:[39,-21.3],yaw:1.4,initial:'look',delay:5.1,activity:'eat',family:'east',leader:true},
  {point:[49,-2.4],yaw:1.4,initial:'look',delay:5.1,activity:'eat',family:'east'},
]);
// A tree at each browse destination (and initial browsing point where needed).
// The head reaches into outer foliage, while the trunk stays out of the path.
export function argentinoBrowseTrees(){
  const trees=[];
  for(let i=0;i<ARGENTINO_HERD.length;i++){
    const o=ARGENTINO_HERD[i],p=ARGENTINO_PLANS[i],s=o.scale??1;
    if(i&&p.activity!=='eat')continue;
    // One large crown can cover both positions on these short parallel routes.
    const [x,,z]=o.position??[0,0,0],angle=o.yaw??0;
    const bx=p.point?(p.point[0]+x)*.5:x,bz=p.point?(p.point[1]+z)*.5:z;
    const reach=16.0*s+1.7;
    trees.push({x:bx+Math.sin(angle)*reach-(i===0?3:0),z:bz+Math.cos(angle)*reach+(i===0?.6:0),height:10.0*s*(o.neckScale??1)+1.4});
  }
  return trees;
}
export function createArgentinosaurusScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true}),meta=metadata.scenes.find(s=>s.id==='argentinosaurus');
  const template=createStoryScene({...meta,renderScene:scene,...ARGENTINO_POSE,framing:{portraitFovScale:1.28},lookUpLimit:85,orbitGround:argentinaHeight});
  const clearSpots=ARGENTINO_HERD.flatMap((o,i)=>{
    const [x,,z]=o.position??[0,0,0],p=ARGENTINO_PLANS[i].point??[x,z],s=o.scale??1;
    return Array.from({length:6},(_,j)=>[x+(p[0]-x)*j/5,z+(p[1]-z)*j/5,10.8*s]);
  });
  clearSpots.push([ARGENTINO_EXPLORER[0],ARGENTINO_EXPLORER[2],1.7]);
  const habitat=createArgentinaHabitat(THREE,scene,kit,{clearSpots,browseTrees:argentinoBrowseTrees()}),sound=createStorySound(audio);
  const dinosaurs=ARGENTINO_HERD.map(o=>{
    const [x,,z]=o.position??[0,0,0];
    return createArgentinosaurus(THREE,scene,kit,sound,{...o,position:[x,argentinaHeight(x,z),z]});
  });
  const behavior=createDinosaurBehavior(dinosaurs,ARGENTINO_PLANS,{ground:argentinaHeight,explorer:ARGENTINO_EXPLORER,riverCenter:argentinaRiverCenter,spacing:12.5,explorerGap:7.5,range:58,speedScale:2.05,strideScale:.28});
  for(const d of dinosaurs)d.update(0);
  const flyer=scene.getObjectByName('Passing pterosaur'),human=createExplorer(THREE,scene,kit,ARGENTINO_EXPLORER,{flyer,mainHeight:11.0});
  const ambient=createDinosaurAmbient(audio,{behavior,weather:habitat.weather,explorer:human,riverCenter:argentinaRiverCenter,jurassic:false,flyer,callType:'callArgentino'});
  // Watch reconstructs the ancient world without present-day people.
  function resetPose(){
    ambient.reset();for(const dino of dinosaurs)dino.reset();behavior.reset();
    for(const dino of dinosaurs){dino.object.visible=true;dino.update(0);}
    
    human.reset();human.object.visible=true;habitat.reset();
  }
  const film=createArgentinosaurusFilm({start(){
    resetPose();human.object.visible=false;
    for(const dino of dinosaurs.slice(1))dino.object.visible=false;
    
  },animal:dinosaurs[0],ground:argentinaHeight});
  for(const d of dinosaurs)batchDinosaurSurfaces(THREE,d.object);
  batchStaticVegetation(THREE,scene);mergeRigidParts(THREE,scene);
  return {...template.complete({music:MUSIC.argentinosaurus,tapTargets:[...dinosaurs.map(d=>({...d,onTap:()=>behavior.tap(d.id)})),human].map(toTapTarget),
    update(dt){habitat.update(dt);if(!film.playing)behavior.update(dt,habitat.weather);for(const d of dinosaurs)d.update(dt);if(!film.playing)human.update(dt,behavior.states,habitat.weather);},
    unload(){ambient.stop();},reset(){film.reset();resetPose();}}),
    watch:film,behavior,weather:habitat.weather,explorer:human,ambient,descriptionPages:meta.descriptionPages,
    humanView:{targetId:human.id,object:human.object,position:[ARGENTINO_EXPLORER[0],ARGENTINO_EXPLORER[1]+1.59,ARGENTINO_EXPLORER[2]],target:ARGENTINO_POSE.target}};
}
