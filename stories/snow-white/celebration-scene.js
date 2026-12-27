import {createSceneKit} from '../../core/scene-kit.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';
import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createStoryClock,createActionClock,createStoryTap,hold,smooth,span} from '../../core/story-timeline.js';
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
export const CELEBRATION_INTRO={duration:13.5,absolute:true,keys:[
  {t:0,look:[0,1.15,-1.55],angle:.08,distance:6.9,height:2.6},
  {t:2.3,look:[-.27,.98,-2.05],angle:.18,distance:3.85,height:1.65},
  {t:5.1,look:[.90,1.3,-1.08],angle:.38,distance:4.2,height:1.28},
  {t:8.1,look:[.42,1.12,.02],angle:.22,distance:5.0,height:1.65},
  {t:11.3,look:[0,1.1,-.26],angle:-.27,distance:6.6,height:2.6},
]};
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
  const clock=createStoryClock({settle:CELEBRATION_INTRO.duration,reducedMotion}),action=createActionClock(CELEBRATION_REPLAY.duration);
  const tap=createStoryTap({plan:CELEBRATION_REPLAY,ready:()=>clock.settled&&!action.active&&!reducedMotion(),playing:()=>action.active,start(){action.start();garden.drum.onTap();},react:()=>garden.drum.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='happily-ever-after'),renderScene:scene,...CELEBRATION_POSE,intro:CELEBRATION_INTRO,orbitGround:gardenGround,lookUpLimit:60});
  garden.castle.removeFromParent();mergeColoredParts(THREE,scene);scene.add(garden.castle);
  let time=0;
  function update(dt){
    time+=dt;const t=Math.min(clock.update(dt),CELEBRATION_INTRO.duration),u=action.update(dt);
    const wake=smooth(span(t,[1.5,4.5])),rise=smooth(span(t,[2.8,5.1])),walk=smooth(span(t,[5.5,7.8]));
    const joy=reducedMotion()?0:Math.max(hold(t,[7.75,12.3],.85),hold(u,[.15,5.4],.8)),idle=reducedMotion()?0:.14*smooth(span(t,[11.6,13.5]));
    const dance=Math.max(.82*joy,idle),roll=(1-rise)*Math.PI/2;
    // Roll upward around the feet and then step from the low cushioned platform.
    Object.assign(hero.travel,{weight:1,x:lerp(.79,-.57,walk),z:lerp(REST.z,.02,walk),yaw:lerp(0,.42,smooth(span(t,[6.4,7.8]))),sleep:1-wake,walk:hold(t,[5.55,7.10],.65),relief:hold(t,[4.2,5.5],.7),dance});
    hero.update(dt);hero.object.rotation.z=roll;hero.object.position.y+=(REST.deck+.59*Math.sin(roll))*(1-smooth(span(t,[5.9,6.4])))+.06*smooth(span(t,[5.9,6.4]));
    cushionShadow.mesh.visible=rise<.99;cushionShadow.mesh.material.opacity=.28*(1-rise);shadows[0].mesh.visible=rise>.8;
    Object.assign(prince.travel,{weight:1,x:lerp(1.35,.77,walk),z:lerp(-.97,.02,walk),yaw:lerp(-2.55,-.42,smooth(span(t,[4.7,7.4]))),walk:hold(t,[5.9,7.1],.65)*.65,heart:hold(t,[2.1,4.9],.85)*.67,bow:hold(t,[4.5,5.6],.8)*.55,dance,wave:.57*joy});
    prince.update(dt);prince.object.position.y+=.06;
    dwarfs.forEach((d,i)=>{
      const p=CELEBRATION_CAST[i],turn=smooth(span(t,[4.8,7.5])),yaw=p.yaw+Math.atan2(Math.sin(Math.atan2(.2-p.x,-2-p.z)-p.yaw),Math.cos(Math.atan2(.2-p.x,-2-p.z)-p.yaw))*(1-turn)*.55;
      Object.assign(d.travel,{weight:1,x:p.x,z:p.z,yaw:yaw+.10*joy*Math.sin(time*1.1+i),wave:.60*hold(t,[4.6+i*.12,6.0+i*.12],.8),dance:dance*(.8+.06*(i%4))});d.update(dt);d.object.position.y+=.06;
    });
    actors.forEach((a,i)=>{const {x,y,z}=a.object.position;shadows[i].mesh.position.set(x,i===0&&walk<.32?Math.max(.066,Math.min(y-.005,.196)):.066,z);shadows[i].mesh.rotation.y=a.object.rotation.y;shadows[i].setHeight(Math.max(0,y-.06)/.6);});
    garden.update(dt,joy,.75*hold(t,[.45,3.6],.9));garden.fountain.update(dt);
    if(!reducedMotion()){if(clock.passed(1.4))sound('reveal');if(clock.passed(4.15))sound('relief');if(clock.passed(8.0))sound('hello');}
  }
  function reset(){time=0;clock.reset();action.reset();tap.reset();actors.forEach(a=>a.reset());garden.reset();garden.fountain.reset();update(0);}
  reset();
  return template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[...actors.map(toTapTarget),toTapTarget(garden.fountain),toTapTarget({...garden.drum,onTap:tap.onTap,cinematic:tap.cinematic})]});
}
