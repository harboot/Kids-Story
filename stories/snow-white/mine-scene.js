import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { DWARFS,createDwarf } from './dwarfs.js';
import { createMineValley,createOreStation,createMineCart,createSortingBench,mineGround } from './crystal-mine.js';
import { createStorySound } from './audio.js';
import { GARDEN_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {mineGround};
export const MINE_POSE={position:[1.0,3.5,7.1],target:[-.15,1.0,-.2]};
export const MINE_INTRO={duration:13,absolute:true,keys:[
  {t:0,look:[0,1.35,-6.4],angle:.18,distance:10.5,height:4.7},
  {t:2.3,look:[-2.2,.95,-1.65],angle:.23,distance:4.6,height:1.0},
  {t:4.6,look:[1.72,.95,-1.65],angle:.4,distance:4.55,height:1.05},
  {t:6.8,look:[-4.85,.8,.1],angle:.42,distance:5.0,height:1.75},
  {t:9.1,look:[1.05,.85,.7],angle:.22,distance:4.7,height:1.25},
  {t:11.1,look:[-.2,1.1,.05],angle:.22,distance:6.0,height:2.2},
]};
export const MINE_REPLAY={duration:6,absolute:true,fromPose:true,keys:[
  {t:1.35,look:[-4.85,.7,-.35],angle:.5,distance:4.1,height:.95},
  {t:3.4,look:[-4.85,.7,1.1],angle:.35,distance:4.2,height:1.05},
  {t:4.7,look:[-.5,1.0,.15],angle:.2,distance:5.9,height:1.9},
]};
// Seven coworkers around the middle, not a line across the screen. Keep the
// cart on the west side and the work faces low so the camera can turn all around.
export const MINE_CAST=Object.freeze([
  {x:-2.45,z:-1.55,yaw:.35},{x:-.45,z:-2.35,yaw:.05},{x:1.72,z:-1.52,yaw:-.22},
  {x:3.0,z:.35,yaw:-.75},{x:2.30,z:1.95,yaw:-1.9},{x:-.15,z:1.8,yaw:1.9},{x:-2.72,z:1.12,yaw:.40},
].map(Object.freeze));
export function createMineScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xb9d5df,fog:[25,88],fogColor:0xcbded8,hemisphere:[0xf1eee0,0x7c8977,1.95],sun:{color:0xffe2bb,intensity:2.05,position:[8,13,5]}});
  createMineValley(THREE,scene,kit);
  const sound=createStorySound(audio);
  const dwarfs=DWARFS.map((spec,i)=>createDwarf(THREE,scene,kit,spec,{...MINE_CAST[i],mining:true,sound}));
  const ores=[createOreStation(THREE,scene,kit,{id:'oak-crystals',x:-2.12,z:-.68,color:0x88d5dc,sound}),
    createOreStation(THREE,scene,kit,{id:'flint-crystals',x:1.52,z:-.63,color:0xbf9be2,sound}),
    createOreStation(THREE,scene,kit,{id:'moss-crystals',x:2.30,z:.91,color:0x83c0a0,sound})];
  const cart=createMineCart(THREE,scene,kit,sound),bench=createSortingBench(THREE,scene,kit,sound);
  const shadows=dwarfs.map(d=>createSoftShadow(THREE,scene,{radius:[.45,.35],opacity:.52,y:.009,name:d.id+' mine shadow'}));
  const clock=createStoryClock({settle:MINE_INTRO.duration,reducedMotion,onSettle(){dwarfs.forEach(d=>resetTravel(d.travel));}});
  const replay=createActionClock(MINE_REPLAY.duration);
  const cartTap=createStoryTap({plan:MINE_REPLAY,ready:()=>clock.settled&&!replay.active&&!reducedMotion(),playing:()=>replay.active,
    start(){replay.start();sound('cart');},react:()=>cart.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='seven-dwarfs'),renderScene:scene,...MINE_POSE,intro:MINE_INTRO,orbitGround:mineGround,lookUpLimit:55});
  mergeColoredParts(THREE,scene);
  let time=0,cartMotion=0;const cheer=dwarfs.map(()=>0);
  function update(dt){
    time+=dt;const t=clock.update(dt),u=replay.update(dt),playing=!clock.settled;
    const working=playing?hold(t,[.2,9.6],.75):0;
    const fullCart=playing?hold(t,[5.2,7.7],.9):u>=0?hold(u,[.6,3.65],.85):0;
    cartMotion+=Math.max(-dt*1.5,Math.min(dt*1.5,fullCart-cartMotion));
    dwarfs.forEach((d,i)=>{
      const aim=playing?hold(t,[10.0+i*.09,11.9],.7):0;
      cheer[i]+=Math.max(-dt*1.4,Math.min(dt*1.4,aim-cheer[i]));
      if(playing){
        const focus=smooth((t-9.5)/1.25)*(1-smooth((t-11.6)/1.35)),h=MINE_CAST[i];
        const angleToFront=h.yaw+Math.atan2(Math.sin(-h.yaw),Math.cos(-h.yaw))*focus;
        Object.assign(d.travel,{weight:1,x:h.x,z:h.z,yaw:angleToFront,work:working*(.72+.20*Math.sin(i*1.6)),wave:cheer[i]*.7,walk:0,dance:0});
      }else if(cheer[i]>.001){
        const h=MINE_CAST[i];Object.assign(d.travel,{weight:1,x:h.x,z:h.z,yaw:h.yaw,work:0,wave:cheer[i]*.7,walk:0,dance:0});
      }else if(d.travel.weight)resetTravel(d.travel);
      const ambient=reducedMotion()?0:.20+.20*Math.max(0,Math.sin(time*.65+i*1.4));
      d.update(dt,{idleWork:playing?0:ambient});
      const shadow=shadows[i];shadow.mesh.position.x=d.object.position.x;shadow.mesh.position.z=d.object.position.z;shadow.mesh.rotation.y=d.object.rotation.y;shadow.setHeight(d.object.position.y/.3);
    });
    if(playing){
      if(clock.passed(1.3)||clock.passed(3.0)||clock.passed(4.35))sound('mine-tink');
      if(clock.passed(5.4))sound('cart');
      if(clock.passed(8.5))sound('gem');
      if(clock.passed(10.7))sound('miner-call');
    }
    ores.forEach((ore,i)=>ore.update(dt,dwarfs[[0,2,3][i]].activity));bench.update(dt,Math.max(dwarfs[4].activity,dwarfs[5].activity));cart.update(dt,cartMotion);
  }
  function reset(){time=cartMotion=0;cheer.fill(0);clock.reset();replay.reset();cartTap.reset();dwarfs.forEach(d=>d.reset());ores.forEach(o=>o.reset());bench.reset();cart.reset();update(0);}
  reset();
  return template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[...dwarfs,...ores,bench,{...cart,onTap:cartTap.onTap,cinematic:cartTap.cinematic}].map(toTapTarget)});
}
