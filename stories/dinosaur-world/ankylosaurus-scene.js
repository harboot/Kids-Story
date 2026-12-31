import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {batchDinosaurSurfaces} from './dinosaur-geometry.js';
import {createAnkylosaurus} from './ankylosaurus.js';
import {createExplorer} from './explorer.js';
import {createLanceHabitat,lanceHeight,lanceRiverCenter} from './lance.js';
import {revealIntro,dinosaurCameraPose} from './dinosaur-engine.js';
import {createAnkylosaurusFilm} from './ankylosaurus-watch.js';
import {createDinosaurBehavior} from './dinosaur-behavior.js';
import {createBehaviorForage,behaviorClearSpots} from './behavior-plans.js';
import {createStorySound} from './audio.js';
import {createDinosaurAmbient} from './ambient.js';
import {MUSIC} from './music.js';
import {createFeedingPatch,batchStaticVegetation} from './prehistoric-plants.js';
import {metadata} from './metadata.js';

export const ANKY_EXPLORER=[4.5,lanceHeight(4.5,-.6),-.6];
export const ANKY_POSE=dinosaurCameraPose({position:[12.6,4.6,8.2],target:[0,1.30,0]});
export const ANKY_INTRO=revealIntro([ANKY_EXPLORER[0],1.05,ANKY_EXPLORER[2]],ANKY_POSE);
export const ANKY_HERD=Object.freeze([
  {id:'ankylosaurus',yaw:.05},
  {id:'ankylosaurus-west',position:[-9.1,0,1.3],yaw:.8,scale:.80,phase:1.7,feeding:true,armour:.92,clubSize:.94,build:1.02,detail:.65,palette:[0x8d805a,0xb9a680,0x55553c,0xa49a70,0xd4bb87]},
  {id:'ankylosaurus-young',position:[-8.9,0,7.1],yaw:.8,scale:.49,phase:3.0,armour:.72,clubSize:.69,build:.94,detail:.65,palette:[0x89925d,0xc8b891,0x55633f,0xaaa36f,0xd7c28e]},
  {id:'ankylosaurus-bank',position:[-7.9,0,-8.6],yaw:Math.PI,scale:.84,phase:4.4,feeding:true,armour:1.08,clubSize:1.04,detail:.65,palette:[0x637b55,0xc5b58b,0x45583a,0x93996a,0xc5b889]},
  {id:'ankylosaurus-north',position:[.4,0,-9.0],yaw:2.1,scale:.68,phase:5.8,armour:.96,clubSize:.91,detail:.65,palette:[0x947d65,0xc5ad8d,0x665843,0xa58f75,0xd3b585]},
  {id:'ankylosaurus-east',position:[10.9,0,-4.8],yaw:1.1,scale:.82,phase:7.1,feeding:true,build:1.05,clubSize:.97,detail:.65,palette:[0x77875a,0xc6b98a,0x4d613e,0xa0a572,0xd4c08d]},
  {id:'ankylosaurus-east-young',position:[11,0,.8],yaw:1.1,scale:.53,phase:8.6,armour:.80,clubSize:.74,detail:.65,palette:[0x9e9167,0xd0bb8e,0x615e43,0xb4a779,0xdac591]},
]);
export const ANKY_PLANS=Object.freeze([
  {},
  {point:[-12,3.3],yaw:-.7,initial:'eat',delay:4.1,activity:'eat',family:'west',leader:true},
  {point:[-11.8,9.0],yaw:-.7,initial:'look',delay:4.1,activity:'eat',family:'west'},
  {point:[-8.1,lanceRiverCenter(-8.1)+6.05],yaw:Math.PI,initial:'eat',delay:3.0,activity:'drink',duration:6.8},
  {point:[.3,-11.2],yaw:2.4,initial:'look',delay:3.2,activity:'rest'},
  {point:[13.4,-5.3],yaw:1.1,initial:'eat',delay:5.3,activity:'eat',family:'east',leader:true},
  {point:[13.3,.3],yaw:1.1,initial:'look',delay:5.3,activity:'eat',family:'east'},
]);
export function createAnkylosaurusScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const meta=metadata.scenes.find(s=>s.id==='ankylosaurus');
  const template=createStoryScene({...meta,renderScene:scene,...ANKY_POSE,orbitGround:lanceHeight,lookUpLimit:75});
  const clearSpots=ANKY_HERD.map(o=>[o.position?.[0]??0,o.position?.[2]??0,2.65*(o.scale??1)]);
  clearSpots.push([ANKY_EXPLORER[0],ANKY_EXPLORER[2],1.4],...behaviorClearSpots(ANKY_HERD,ANKY_PLANS));
  const habitat=createLanceHabitat(THREE,scene,kit,{clearSpots}),sound=createStorySound(audio);
  const dinosaurs=ANKY_HERD.map(o=>{
    const [x,,z]=o.position??[0,0,0],scale=o.scale??1;
    if(o.feeding||!o.position){
      const a=o.yaw??0,px=x+Math.sin(a)*2.95*scale,pz=z+Math.cos(a)*2.95*scale;
      if(lanceHeight(px,pz)>-.13)createFeedingPatch(THREE,scene,kit,{x:px,z:pz,y:lanceHeight(px,pz),size:scale});
    }
    return createAnkylosaurus(THREE,scene,kit,sound,{...o,position:[x,lanceHeight(x,z),z]});
  });
  createBehaviorForage(THREE,scene,kit,ANKY_HERD,ANKY_PLANS,lanceHeight,2.95);
  const behavior=createDinosaurBehavior(dinosaurs,ANKY_PLANS,{ground:lanceHeight,explorer:ANKY_EXPLORER,riverCenter:lanceRiverCenter,spacing:2.75,speedScale:.82});
  for(const d of dinosaurs)d.update(0);
  const flyer=scene.getObjectByName('Passing pterosaur'),human=createExplorer(THREE,scene,kit,ANKY_EXPLORER,{flyer,mainHeight:1.8});
  const ambient=createDinosaurAmbient(audio,{behavior,weather:habitat.weather,explorer:human,riverCenter:lanceRiverCenter,flyer});
  // Watch reconstructs the animal's ancient world without present-day people.
  function resetPose(){
    ambient.reset();for(const dino of dinosaurs)dino.reset();behavior.reset();
    for(const dino of dinosaurs){dino.object.visible=true;dino.update(0);}
    human.reset();human.object.visible=true;habitat.reset();
  }
  const film=createAnkylosaurusFilm({start(){
    resetPose();human.object.visible=false;
    for(const dino of dinosaurs.slice(1))dino.object.visible=false;
  },animal:dinosaurs[0],ground:lanceHeight});
  for(const dino of dinosaurs)batchDinosaurSurfaces(THREE,dino.object);
  batchStaticVegetation(THREE,scene);mergeRigidParts(THREE,scene);
  return {...template.complete({music:MUSIC.ankylosaurus,tapTargets:[...dinosaurs.map(d=>({...d,onTap:()=>behavior.tap(d.id)})),human].map(toTapTarget),
    update(dt){habitat.update(dt);if(!film.playing)behavior.update(dt,habitat.weather);for(const d of dinosaurs)d.update(dt);if(!film.playing)human.update(dt,behavior.states,habitat.weather);},
    unload(){ambient.stop();},reset(){film.reset();resetPose();}}),
    watch:film,behavior,weather:habitat.weather,explorer:human,ambient,descriptionPages:meta.descriptionPages,
    humanView:{targetId:human.id,object:human.object,position:[ANKY_EXPLORER[0],ANKY_EXPLORER[1]+1.59,ANKY_EXPLORER[2]],target:[0,1.3,0]}};
}
