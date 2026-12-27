import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createActionClock,createStoryTap,hold } from '../../core/story-timeline.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createVillagePerson } from './characters.js';
import { createVillage,villageGround } from './village.js';
import { createVillageFilm } from './village-watch.js';
import { createStorySound } from './audio.js';
import { VILLAGE_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {villageGround};
export const VILLAGE_LAYOUT=Object.freeze({
  belle:{x:0,z:.25,yaw:.12},father:{x:1.66,z:.28,yaw:-.25},
  bookseller:{x:-3.55,z:-3.22,yaw:.35},baker:{x:3.6,z:-3.22,yaw:-.35},florist:{x:-4.2,z:1.5,yaw:.6},walker:{x:5.45,z:-.3,yaw:.2},
});
export const VILLAGE_POSE={position:[.8,3.6,7.2],target:[0,1.1,.05]};
export const VILLAGE_REPLAY={duration:5.8,fromPose:true,absolute:true,keys:[
 {t:1.6,look:[0,1.32,.25],angle:.12,distance:3.9,height:1.05},
 {t:3.8,look:[.32,1.24,.25],angle:.45,distance:4.6,height:1.32},
]};
export function createVillageScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xcfe8ef,fog:[36,118],fogColor:0xdce6da,hemisphere:[0xfff3dd,0x859a73,2.05],sun:{color:0xffe0b2,intensity:2.1,position:[-8,13,7]}});
  const sound=createStorySound(audio),village=createVillage(THREE,scene,kit,sound),L=VILLAGE_LAYOUT;
  const actors=Object.fromEntries(Object.entries(L).map(([id,home])=>[id,createVillagePerson(THREE,scene,kit,id,home,{sound})]));
  const {belle,father,bookseller,baker,florist,walker}=actors,cast=Object.values(actors);
  const shadows=cast.map(a=>createSoftShadow(THREE,scene,{radius:a===belle?[.52,.4]:[.39,.30],opacity:.45,y:.056,name:a.id+' village shadow'}));
  const film=createVillageFilm({...actors,village,sound,layout:L});
  const action=createActionClock(VILLAGE_REPLAY.duration);
  const storyTap=createStoryTap({plan:VILLAGE_REPLAY,ready:()=>!film.playing&&!action.active&&!belle.busy&&!reducedMotion(),playing:()=>action.active,
    start(){action.start();sound('book');},react:()=>belle.onTap()});
  const template=createStoryScene({...metadata.scenes[0],renderScene:scene,...VILLAGE_POSE,orbitGround:villageGround,lookUpLimit:60});
  // Merge scenery independently from actor rigs; preserve the roof and timber transforms.
  mergeColoredParts(THREE,scene);
  let time=0;
  function update(dt){
    time+=dt;const u=action.update(dt);
    if(!film.playing){
      Object.assign(belle.travel,{...L.belle,weight:1,read:hold(u,[.2,3.5],.85),wave:hold(u,[3.6,4.9],.75)*.85});
      if(!reducedMotion()){
        const phase=time*.40;Object.assign(walker.travel,{weight:1,x:L.walker.x+.38*Math.sin(phase),z:L.walker.z+.5*Math.sin(phase),yaw:.2+.3*Math.sin(phase),walk:.50*Math.abs(Math.cos(phase))});
      }
    }
    cast.forEach((a,i)=>{
      a.update(dt);a.object.position.y+=.05;const {x,y,z}=a.object.position;
      shadows[i].mesh.position.set(x,.054,z);shadows[i].mesh.rotation.y=a.object.rotation.y;shadows[i].setHeight(Math.max(0,y-.05)/.2);
    });
    village.update(dt);
  }
  function reset(){time=0;film.reset();action.reset();storyTap.reset();cast.forEach(a=>a.reset());village.reset();update(0);}
  reset();
  return Object.assign(template.complete({music:VILLAGE_MUSIC,update,reset,tapTargets:[{...belle,onTap:storyTap.onTap,cinematic:storyTap.cinematic},father,bookseller,baker,florist,walker,...village.targets].map(toTapTarget)}),{watch:film});
}
