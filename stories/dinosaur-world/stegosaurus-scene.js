import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {batchDinosaurSurfaces} from './dinosaur-geometry.js';
import {createStegosaurus} from './stegosaurus.js';
import {createExplorer} from './explorer.js';
import {createPrehistoricMeadow,jurassicHeight,jurassicRiverCenter} from './environment.js';
import {revealIntro,dinosaurCameraPose} from './dinosaur-engine.js';
import {createStegosaurusFilm} from './stegosaurus-watch.js';
import {createDinosaurBehavior} from './dinosaur-behavior.js';
import {STEGOSAURUS_BEHAVIORS,createBehaviorForage,behaviorClearSpots} from './behavior-plans.js';
import {createStorySound} from './audio.js';
import {createDinosaurAmbient} from './ambient.js';
import {MUSIC} from './music.js';
import {createFeedingPatch,batchStaticVegetation} from './prehistoric-plants.js';
import {metadata} from './metadata.js';

export const STEGO_EXPLORER=[4.1,0,3.5];
export const STEGO_POSE=dinosaurCameraPose({position:[13.7,5.2,4.8],target:[0,2.05,0]});
export const stegosaurusGround=jurassicHeight;
export const STEGO_HERD=Object.freeze([
  {id:'stegosaurus'},
  {id:'stegosaurus-west',position:[-10,0,1.5],yaw:1.1,scale:.78,plateSize:.94,build:.96,palette:[0x8a8758,0xd0ba82,0x5b6444,0xa36441,0xe1bb77],phase:1.9,feeding:true,detail:.65},
  {id:'stegosaurus-juvenile',position:[8,0,-4.7],yaw:1.1,scale:.47,plateSize:.82,build:.91,palette:[0x82965d,0xc8bd87,0x526840,0xb8864f,0xe6be74],phase:3.5,detail:.65},
  {id:'stegosaurus-northwest',position:[-7.9,0,-10.1],yaw:-2.3,scale:.82,plateSize:1.05,build:1.02,palette:[0x677a55,0xb2ac7d,0x405740,0x885d4b,0xd6a46c],phase:4.9,feeding:true,detail:.65},
  {id:'stegosaurus-north',position:[3.2,0,-10.8],yaw:2.8,scale:.66,plateSize:.91,build:1.02,palette:[0x8b8e65,0xd2bd91,0x5a6647,0x9f6447,0xe3ab6b],phase:6.1,detail:.65},
  {id:'stegosaurus-east',position:[12.6,0,-3.9],yaw:1.1,scale:.8,plateSize:.95,build:.94,palette:[0x788665,0xc8bc91,0x486348,0x956548,0xddb577],phase:7.4,feeding:true,detail:.65},
  {id:'stegosaurus-southwest',position:[-8.9,0,6.8],yaw:1.1,scale:.53,plateSize:.86,build:.94,palette:[0x9c935f,0xd7c090,0x6c7046,0xa67b4b,0xe6c17a],phase:8.8,detail:.65},
]);
export const STEGO_INTRO=revealIntro([STEGO_EXPLORER[0],1.05,STEGO_EXPLORER[2]],STEGO_POSE);
export function createStegosaurusScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const meta=metadata.scenes.find(s=>s.id==='stegosaurus');
  const template=createStoryScene({...meta,renderScene:scene,...STEGO_POSE,orbitGround:stegosaurusGround,lookUpLimit:75});
  const clearSpots=STEGO_HERD.map(o=>[o.position?.[0]??0,o.position?.[2]??0,2.2*(o.scale??1)]);
  clearSpots.push([STEGO_EXPLORER[0],STEGO_EXPLORER[2],1.4]);
  clearSpots.push(...behaviorClearSpots(STEGO_HERD,STEGOSAURUS_BEHAVIORS));
  const set=createPrehistoricMeadow(THREE,scene,kit,{jurassic:true,clearSpots,movingShadows:true});
  const sound=createStorySound(audio);
  const dinosaurs=STEGO_HERD.map(o=>{
    const [x,,z]=o.position??[0,0,0],scale=o.scale??1;
    if(o.feeding||!o.position){
      const a=o.yaw??0,r=3.25*scale,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;
      createFeedingPatch(THREE,scene,kit,{x:px,z:pz,y:jurassicHeight(px,pz),size:scale});
    }
    return createStegosaurus(THREE,scene,kit,sound,{...o,position:[x,jurassicHeight(x,z),z]});
  });
  createBehaviorForage(THREE,scene,kit,STEGO_HERD,STEGOSAURUS_BEHAVIORS,jurassicHeight,3.25);
  const behavior=createDinosaurBehavior(dinosaurs,STEGOSAURUS_BEHAVIORS,{ground:jurassicHeight,explorer:STEGO_EXPLORER,riverCenter:jurassicRiverCenter});
  for(const d of dinosaurs)d.update(0);
  const human=createExplorer(THREE,scene,kit,STEGO_EXPLORER,{flyer:scene.getObjectByName('Passing pterosaur'),mainHeight:3.6});
  const ambient=createDinosaurAmbient(audio,{behavior,weather:set.weather,explorer:human,riverCenter:jurassicRiverCenter,jurassic:true,flyer:scene.getObjectByName('Passing pterosaur')});
  // Watch is a reconstruction: hide the present-day explorer and other animals.
  function resetPose(){
    ambient.reset();for(const dino of dinosaurs)dino.reset();behavior.reset();
    for(const dino of dinosaurs){dino.object.visible=true;dino.update(0);}
    human.reset();human.object.visible=true;set.reset();
  }
  const film=createStegosaurusFilm({start(){
    resetPose();human.object.visible=false;
    for(const dino of dinosaurs.slice(1))dino.object.visible=false;
  },animal:dinosaurs[0],ground:jurassicHeight});
  for(const dino of dinosaurs)batchDinosaurSurfaces(THREE,dino.object);
  batchStaticVegetation(THREE,scene);mergeRigidParts(THREE,scene);
  return {...template.complete({music:MUSIC.stegosaurus,tapTargets:[...dinosaurs.map(d=>({...d,onTap:()=>behavior.tap(d.id)})),human].map(toTapTarget),
    update(dt){set.update(dt);if(!film.playing)behavior.update(dt,set.weather);for(const d of dinosaurs)d.update(dt);if(!film.playing)human.update(dt,behavior.states,set.weather);},
    unload(){ambient.stop();},
    reset(){film.reset();resetPose();}}),
    watch:film,behavior,weather:set.weather,explorer:human,ambient,descriptionPages:meta.descriptionPages,
    humanView:{targetId:human.id,object:human.object,position:[STEGO_EXPLORER[0],1.59,STEGO_EXPLORER[2]],target:[0,2.05,0]}};
}
