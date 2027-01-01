import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {batchDinosaurSurfaces} from './dinosaur-geometry.js';
import {createTriceratops} from './triceratops.js';
import {createExplorer} from './explorer.js';
import {createPrehistoricMeadow,meadowHeight,riverCenter} from './environment.js';
import {revealIntro,dinosaurCameraPose} from './dinosaur-engine.js';
import {createTriceratopsFilm} from './triceratops-watch.js';
import {createDinosaurBehavior} from './dinosaur-behavior.js';
import {TRICERATOPS_BEHAVIORS,createBehaviorForage,behaviorClearSpots} from './behavior-plans.js';
import {createStorySound} from './audio.js';
import {createDinosaurAmbient} from './ambient.js';
import {MUSIC} from './music.js';
import {createFeedingPatch,batchStaticVegetation} from './prehistoric-plants.js';
import {metadata} from './metadata.js';
export const EXPLORER=[3.1,0,3.2];
export const TRICERATOPS_POSE=dinosaurCameraPose({position:[10,4.8,10],target:[0,1.75,0]});
export const triceratopsGround=meadowHeight;
export const HERD=Object.freeze([
  {id:'triceratops'},
  {id:'triceratops-subadult',position:[-8.5,0,1.5],yaw:.66,scale:.74,hornSize:.81,frillWidth:.94,build:.94,palette:[0x8a7950,0xc4ae79,0x5d5940,0x99623b,0xdba66b],phase:1.7,feeding:true,detail:.65},
  {id:'triceratops-juvenile',position:[8.8,0,-3.5],yaw:1.53,scale:.48,hornSize:.48,frillWidth:.81,build:1.04,palette:[0x76935a,0xd1bf80,0x4c7149,0xbe804a,0xe3c17a],phase:3.1,detail:.65},
  {id:'triceratops-grazer-northwest',position:[-6.5,0,-8.4],yaw:-2.45,scale:.83,hornSize:.87,frillWidth:1.02,build:1.02,palette:[0x617b50,0xaeaa77,0x3e593f,0x9b633f,0xc7aa62],phase:4.5,feeding:true,detail:.65},
  {id:'triceratops-north',position:[.7,0,-10.1],yaw:2.85,scale:.66,hornSize:.72,frillWidth:.92,build:.95,palette:[0x8c8560,0xbeb284,0x575b43,0xa45c40,0xd6ac72],phase:5.8,detail:.65},
  {id:'triceratops-east',position:[8.8,0,1.3],yaw:1.53,scale:.78,hornSize:.67,frillWidth:.89,build:1.04,palette:[0x788d51,0xbbbd82,0x4c683b,0x9e673d,0xd5ab60],phase:6.7,feeding:true,detail:.65},
  {id:'triceratops-southwest',position:[-8.3,0,6.6],yaw:.66,scale:.53,hornSize:.58,frillWidth:.86,build:1.06,palette:[0x9a8c58,0xc4b47d,0x6d7042,0xc08449,0xe0bc74],phase:8.4,detail:.65},
]);
export const TRICERATOPS_INTRO=revealIntro([EXPLORER[0],1.05,EXPLORER[2]],TRICERATOPS_POSE);
export function createTriceratopsScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const template=createStoryScene({...metadata.scenes[0],renderScene:scene,...TRICERATOPS_POSE,
    orbitGround:triceratopsGround,lookUpLimit:75});
  const clearSpots=HERD.map(o=>[o.position?.[0]??0,o.position?.[2]??0,2.5*(o.scale??1)]);
  clearSpots.push(...behaviorClearSpots(HERD,TRICERATOPS_BEHAVIORS));
  const set=createPrehistoricMeadow(THREE,scene,kit,{clearSpots,movingShadows:true});
  const sound=createStorySound(audio);
  const dinosaurs=HERD.map(options=>{
    const [x,,z]=options.position??[0,0,0];
    if(options.feeding){const a=options.yaw??0,r=3.6*(options.scale??1);
      const px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;createFeedingPatch(THREE,scene,kit,{x:px,z:pz,y:meadowHeight(px,pz),size:options.scale??1});}
    return createTriceratops(THREE,scene,kit,sound,{...options,position:[x,meadowHeight(x,z),z]});
  });
  createFeedingPatch(THREE,scene,kit,{x:0,z:5,y:meadowHeight(0,5),size:1,lowDetail:true});
  createBehaviorForage(THREE,scene,kit,HERD,TRICERATOPS_BEHAVIORS,meadowHeight,3.6);
  const behavior=createDinosaurBehavior(dinosaurs,TRICERATOPS_BEHAVIORS,{ground:meadowHeight,explorer:EXPLORER,riverCenter:riverCenter});
  for(const d of dinosaurs)d.update(0);
  const human=createExplorer(THREE,scene,kit,EXPLORER,{flyer:scene.getObjectByName('Passing pterosaur')});
  const ambient=createDinosaurAmbient(audio,{behavior,weather:set.weather,explorer:human,riverCenter:riverCenter,jurassic:false,flyer:scene.getObjectByName('Passing pterosaur')});
  // Watch is a reconstruction: hide the present-day explorer and other animals.
  function resetPose(){
    ambient.reset();for(const dino of dinosaurs)dino.reset();behavior.reset();
    for(const dino of dinosaurs){dino.object.visible=true;dino.update(0);}
    human.reset();human.object.visible=true;set.reset();
  }
  const film=createTriceratopsFilm({start(){
    resetPose();human.object.visible=false;
    for(const dino of dinosaurs.slice(1))dino.object.visible=false;
  },animal:dinosaurs[0],ground:meadowHeight});
  for(const dino of dinosaurs)batchDinosaurSurfaces(THREE,dino.object);
  batchStaticVegetation(THREE,scene);
  mergeRigidParts(THREE,scene);
  return {...template.complete({music:MUSIC.triceratops,tapTargets:[...dinosaurs.map(d=>({...d,onTap:()=>behavior.tap(d.id)})),human].map(toTapTarget),
    update(dt){set.update(dt);if(!film.playing)behavior.update(dt,set.weather);for(const dino of dinosaurs)dino.update(dt);if(!film.playing)human.update(dt,behavior.states,set.weather);},
    unload(){ambient.stop();},
    reset(){film.reset();resetPose();}}),
    watch:film,behavior,weather:set.weather,explorer:human,ambient,descriptionPages:metadata.scenes[0].descriptionPages,
    humanView:{targetId:human.id,object:human.object,
      position:[EXPLORER[0],1.59,EXPLORER[2]],target:[0,1.9,0]}};
}
