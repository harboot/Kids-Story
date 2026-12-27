import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';
import { resetTravel } from '../../core/story-travel.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSnowWhite } from './characters.js';
import { createRabbit,createSongbird } from './animals.js';
import { createSnowForest } from './forest.js';
import { createCottage,createCottageBroom,cottageClear,cottageGround,COTTAGE } from './cottage.js';
import { createStorySound } from './audio.js';
import { GARDEN_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {cottageGround};
export const COTTAGE_POSE={position:[.28,3.15,7.1],target:[.1,1.15,-.35]};
export const COTTAGE_STEPS={walk:[.45,5.15],open:[1.35,5.9],sweep:[5.25,9.0],rest:[9.4,11.6],settle:13};
export const COTTAGE_INTRO={duration:13,absolute:true,keys:[
  {t:0,look:[0,1.65,2.35],angle:-.18,distance:10.2,height:2.85},
  {t:2.6,look:[.06,1.2,3.8],angle:.15,distance:5.8,height:1.35},
  {t:5.4,look:[-.05,1.17,.15],angle:.20,distance:4.8,height:1.0},
  {t:7.45,look:[-.10,1.0,-.65],angle:-.18,distance:4.8,height:1.1},
  {t:10.6,look:[-.1,1.25,-.65],angle:.18,distance:4.5,height:.95},
]};
export const COTTAGE_REPLAY={duration:5.5,absolute:true,fromPose:true,keys:[
  {t:1.25,look:[-.1,.94,-.65],angle:.17,distance:4.2,height:.93},
  {t:3.8,look:[-.1,1.05,-.65],angle:-.18,distance:4.25,height:1.15},
]};
const home={x:-.10,z:-.65,yaw:.10},path=createPathMover([[-.65,0,7.0],[-.10,0,4.15],[-.05,0,2.55],[-.10,0,-.65]]);
export function createCottageScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0x9aabc1,fog:[22,88],fogColor:0x9faeb8,hemisphere:[0xd3dce6,0x9d806e,1.55],sun:{color:0xffc69b,intensity:1.55,position:[-7,9,5]}});
  createSnowForest(THREE,scene,kit,{dense:true,dusk:true,clear:cottageClear});
  const sound=createStorySound(audio),cottage=createCottage(THREE,scene,kit,sound),hero=createSnowWhite(THREE,scene,kit,{...home,sound});
  const broom=createCottageBroom(THREE,scene,kit,hero,sound);
  const rabbit=createRabbit(THREE,scene,kit,{id:'cottage-rabbit',x:-2.7,z:5.1,yaw:.48,sound});
  const bird=createSongbird(THREE,scene,kit,{id:'cottage-songbird',x:2.7,z:4.8,yaw:-.4,color:0x849bbd,sound});
  const interiorProps=[...cottage.beds,cottage.dining,cottage.hearth,rabbit,bird];
  const props=[cottage.entrance,...interiorProps];
  const shadow=createSoftShadow(THREE,scene,{radius:[.62,.45],opacity:.58,y:.009,name:'Cottage Snow White shadow'});
  const clock=createStoryClock({settle:COTTAGE_STEPS.settle,reducedMotion,onSettle(){resetTravel(hero.travel);}});
  const action=createActionClock(COTTAGE_REPLAY.duration,{onEnd(){resetTravel(hero.travel);}});
  const tap=createStoryTap({plan:COTTAGE_REPLAY,ready:()=>clock.settled&&!action.active&&!reducedMotion(),playing:()=>action.active,
    start(){action.start();sound('sweep');},react:()=>hero.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='little-cottage'),renderScene:scene,...COTTAGE_POSE,intro:COTTAGE_INTRO,turnLimit:.40,lookUpLimit:20,lookDownLimit:20,orbitGround:cottageGround});
  mergeRigidParts(THREE,scene);
  let sweepBlend=0,restBlend=0;
  function update(dt){
    const t=clock.update(dt),u=action.update(dt),S=COTTAGE_STEPS;let sweep=0,open=1,rest=0;
    if(!clock.settled){
      const p=path.progress(smooth(span(t,S.walk))),turn=smooth((t-4.45)/.8);
      sweep=hold(t,S.sweep,.8);rest=hold(t,S.rest,.7);open=smooth((t-S.open[0])/.9);
      Object.assign(hero.travel,{weight:1,x:p.position[0],z:p.position[2],yaw:p.yaw+Math.atan2(Math.sin(home.yaw-p.yaw),Math.cos(home.yaw-p.yaw))*turn,
        walk:hold(t,S.walk,.6),wave:0,bow:0,fear:hold(t,[0,2.4],.8),relief:hold(t,[3.6,11.8],.8),sweep,rest});
      if(clock.passed(1.6))sound('door');if(clock.passed(5.5))sound('sweep');
      if(clock.passed(8.1))cottage.beds[2].onTap();if(clock.passed(9.5))sound('relief');
    }else if(u>=0&&action.active){
      sweep=hold(u,[.1,3.9],.8);rest=hold(u,[4,4.6],.6);
      Object.assign(hero.travel,{weight:1,x:home.x,z:home.z,yaw:home.yaw,walk:0,wave:0,bow:0,fear:0,relief:.5,sweep,rest});
    }
    // Retapping a broom during its replay restarts the clock but not the pose.
    sweepBlend+=Math.max(-dt*1.8,Math.min(dt*1.8,sweep-sweepBlend));
    restBlend+=Math.max(-dt*1.8,Math.min(dt*1.8,rest-restBlend));
    if(!clock.settled||action.active||sweepBlend>0||restBlend>0){
      if(clock.settled){Object.assign(hero.travel,{weight:1,x:home.x,z:home.z,yaw:home.yaw,walk:0,fear:0});}
      hero.travel.sweep=sweepBlend;hero.travel.rest=restBlend;
    }else if(hero.travel.sweep||hero.travel.rest)resetTravel(hero.travel);
    hero.update(dt);
    const floor=COTTAGE.floor*smooth((COTTAGE.front+.48-hero.object.position.z)/.66);
    hero.object.position.y+=floor;shadow.mesh.position.set(hero.object.position.x,floor+.010,hero.object.position.z);shadow.mesh.rotation.y=hero.object.rotation.y;shadow.setHeight((hero.object.position.y-floor)/.3);
    broom.update(dt,sweepBlend);cottage.entrance.update(dt,{storyOpen:open*.78});interiorProps.forEach(p=>p.update(dt));
  }
  function reset(){sweepBlend=restBlend=0;clock.reset();action.reset();tap.reset();hero.reset();broom.reset();props.forEach(p=>p.reset());update(0);}
  reset();
  return template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[{...hero,onTap:tap.onTap,cinematic:tap.cinematic},{...broom,onTap(){broom.onTap();if(clock.settled)action.start();}},...props].map(toTapTarget)});
}
