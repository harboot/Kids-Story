import { createHappilyEverAfterFilm } from './happily-ever-after-watch.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';
import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createActionClock,createStoryTap,hold,smooth,span} from '../../core/story-timeline.js';
import {mergeColoredParts} from '../../core/merge-parts.js';
import {createSoftShadow} from '../../core/ar/ar-shadow.js';
import {createSnowWhite} from './characters.js';
import {DWARFS,createDwarf} from './dwarfs.js';
import {createPrince} from './prince.js';
import {createCelebrationGarden,REST} from './celebration-garden.js';
import {gardenGround} from './garden.js';
import {createStorySound} from './audio.js';
import {GARDEN_MUSIC} from './music.js';
import {metadata} from './metadata.js';

export const CELEBRATION_POSE={position:[.55,3.65,7.0],target:[0,1.08,-.22]};
export const CELEBRATION_REPLAY={duration:6.4,absolute:true,fromPose:true,keys:[
  {t:1.8,look:[.25,1.17,.05],angle:.26,distance:4.7,height:1.65},
  {t:4.2,look:[0,1.16,-.14],angle:-.32,distance:5.4,height:2.0},
]};
export const CELEBRATION_CAST=Object.freeze([[-2.42,-1.72],[-2.5,-.20],[-1.7,1.55],[-.1,2.18],[1.6,1.74],[2.62,.92],[2.7,-1.65]].map(([x,z])=>Object.freeze({x,z,yaw:Math.atan2(-x,-z)})));
const lerp=(a,b,k)=>a+(b-a)*k;
export function createCelebrationScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xcde9ef,fog:[40,115],fogColor:0xe0eae3,hemisphere:[0xfff2dc,0x879977,2.05],sun:{color:0xffdda3,intensity:2.1,position:[8,13,7]}});
  const sound=createStorySound(audio),garden=createCelebrationGarden(THREE,scene,kit,sound);
  const hero=createSnowWhite(THREE,scene,kit,{x:.79,z:REST.z,sound});
  const prince=createPrince(THREE,scene,kit,{x:1.35,z:-.97,yaw:-2.55,sound});
  const dwarfs=DWARFS.map((spec,i)=>createDwarf(THREE,scene,kit,spec,{...CELEBRATION_CAST[i],celebrating:true,sound}));
  const cushionShadow=createSoftShadow(THREE,scene,{radius:[1.24,.42],opacity:.28,x:REST.x,z:REST.z,y:REST.deck+.005,name:'Royal cushion shadow'});
  const actors=[hero,prince,...dwarfs],shadows=actors.map((a,i)=>createSoftShadow(THREE,scene,{radius:i<2?[.53,.42]:[.40,.32],opacity:.42,y:.065,name:a.id+' celebration shadow'}));
  const action=createActionClock(CELEBRATION_REPLAY.duration);
  const tap=createStoryTap({plan:CELEBRATION_REPLAY,ready:()=>!film.playing&&!action.active&&!reducedMotion(),playing:()=>action.active,start(){action.start();garden.drum.onTap();},react:()=>garden.drum.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='happily-ever-after'),renderScene:scene,...CELEBRATION_POSE,orbitGround:gardenGround,lookUpLimit:60});
  garden.castle.removeFromParent();mergeColoredParts(THREE,scene);scene.add(garden.castle);
  let time=0;
  function update(dt){
    time+=dt;const watching=film.playing,t=watching?pose.story:13.5,u=action.update(dt);
    const wake=smooth(span(t,[1.9,3.1])),rise=smooth(span(t,[2.8,5.1])),walk=smooth(span(t,[5.5,7.8]));
    const joy=watching?pose.joy:reducedMotion()?0:hold(u,[.15,5.4],.8),idle=watching||reducedMotion()?0:.14;
    const dance=Math.max(.82*joy,idle),roll=(1-rise)*Math.PI/2;
    // Roll upward around the feet and then step from the low cushioned platform.
    Object.assign(hero.travel,{weight:1,x:lerp(.79,-.57,walk),z:lerp(REST.z,.02,walk),yaw:lerp(0,.42,smooth(span(t,[6.4,7.8]))),sleep:1-wake,walk:pose.walk,wave:pose.wave,bow:pose.bow,relief:hold(t,[4.2,5.5],.7),dance});
    hero.update(dt);hero.object.rotation.z=roll;hero.object.position.y+=(REST.deck+.59*Math.sin(roll))*(1-smooth(span(t,[5.9,6.4])))+.06*smooth(span(t,[5.9,6.4]));
    cushionShadow.mesh.visible=rise<.99;cushionShadow.mesh.material.opacity=.28*(1-rise);shadows[0].mesh.visible=rise>.8;
    Object.assign(prince.travel,{weight:1,x:lerp(1.35,.77,walk),z:lerp(-.97,.02,walk),yaw:lerp(-2.55,-.42,pose.turn),walk:pose.walk*.65,heart:pose.heart,bow:pose.princeBow,dance,wave:.57*joy});
    prince.update(dt);prince.object.position.y+=.06;
    dwarfs.forEach((d,i)=>{
      const p=CELEBRATION_CAST[i],turn=smooth(span(t,[4.8,7.5])),yaw=p.yaw+Math.atan2(Math.sin(Math.atan2(.2-p.x,-2-p.z)-p.yaw),Math.cos(Math.atan2(.2-p.x,-2-p.z)-p.yaw))*(1-turn)*.55;
      Object.assign(d.travel,{weight:1,x:p.x,z:p.z,yaw:yaw+.10*joy*Math.sin(time*1.1+i),wave:pose.greetings[i],dance:dance*(.8+.06*(i%4))});d.update(dt);d.object.position.y+=.06;
    });
    actors.forEach((a,i)=>{const {x,y,z}=a.object.position;shadows[i].mesh.position.set(x,i===0&&walk<.32?Math.max(.066,Math.min(y-.005,.196)):.066,z);shadows[i].mesh.rotation.y=a.object.rotation.y;shadows[i].setHeight(Math.max(0,y-.06)/.6);});
    garden.update(dt,joy,pose.magic);garden.fountain.update(dt);
  }
  const pose={};
  const film=createHappilyEverAfterFilm({pose,garden,sound,reset:restore});
  function reset(){film.reset();}
  function restore(){
    Object.assign(pose,{story:0,turn:1,joy:0,magic:0,walk:0,wave:0,bow:0,heart:0,princeBow:0,greetings:dwarfs.map(()=>0)});
    time=0;action.reset();tap.reset();actors.forEach(a=>a.reset());garden.reset();garden.fountain.reset();update(0);
  }
  reset();
  return Object.assign(template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[...actors.map(toTapTarget),toTapTarget(garden.fountain),toTapTarget({...garden.drum,onTap:tap.onTap,cinematic:tap.cinematic})]}),{watch:film});
}
