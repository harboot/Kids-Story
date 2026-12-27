import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';
import { resetTravel } from '../../core/story-travel.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSnowWhite } from './characters.js';
import { createHuntsman } from './huntsman.js';
import { createRabbit,createSongbird } from './animals.js';
import { createSnowForest,createForestLog,forestGround } from './forest.js';
import { createStorySound } from './audio.js';
import { GARDEN_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export { forestGround };
export const FOREST_POSE={position:[.85,2.65,6.35],target:[0,1.1,.2]};
export const FOREST_STEPS={walk:[.5,4.0],talk:[4.5,7.25],leave:[8.0,10.8],settle:12};
export const FOREST_INTRO={duration:12,absolute:true,keys:[
  {t:0,look:[-.45,1.25,-5.3],angle:.23,distance:5.7,height:2.1},
  {t:3.25,look:[-.4,1.1,-1.85],angle:.30,distance:5.2,height:1.5},
  {t:5.1,look:[-.55,1.22,-.6],angle:.15,distance:4.35,height:.7},
  {t:7.15,look:[-.25,1.23,-.25],angle:.35,distance:4.15,height:.8},
  {t:10.1,look:[.8,1.12,1.15],angle:.22,distance:4.5,height:1.15},
]};
export const FOREST_REPLAY={duration:5.8,absolute:true,fromPose:true,keys:[
  {t:1.4,look:[-1.3,1.08,-.65],angle:.4,distance:3.7,height:.8},
  {t:3.85,look:[-.15,1.1,.45],angle:.25,distance:4.65,height:1.05},
]};
const guidePath=createPathMover([[-1.7,0,-6.4],[-1.2,0,-3.4],[-1.30,0,-.65]]);
const princessPath=createPathMover([[-.35,0,-7.6],[.14,0,-4.0],[.12,0,-.25]]);
const leavePath=createPathMover([[.12,0,-.25],[.67,0,.7],[1.25,0,1.60]]);
const mix=(a,b,t)=>a+(b-a)*smooth(t);
const HOME={hero:{x:1.25,z:1.60,yaw:.52},guide:{x:-1.3,z:-.65,yaw:.95}};

export function createHuntsmanScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xc2d8d2,fog:[18,86],fogColor:0xc4d9cc,hemisphere:[0xf1f0d9,0x687c58,1.95],sun:{color:0xffe4b3,intensity:2.25,position:[7,12,-4]}});
  createSnowForest(THREE,scene,kit);
  const sound=createStorySound(audio),hero=createSnowWhite(THREE,scene,kit,{...HOME.hero,sound}),guide=createHuntsman(THREE,scene,kit,{...HOME.guide,sound});
  const rabbit=createRabbit(THREE,scene,kit,{id:'woodland-rabbit',x:2.85,z:-.85,yaw:-.65,color:0xa58a72,sound});
  const bird=createSongbird(THREE,scene,kit,{id:'woodland-songbird',x:-2.85,z:-2.25,yaw:.25,color:0x699ba6,sound});
  const log=createForestLog(THREE,scene,kit,sound),things=[hero,guide,rabbit,bird,log];
  const shadows=[hero,guide].map((person,i)=>createSoftShadow(THREE,scene,{radius:i?[.62,.43]:[.65,.53],opacity:.53,y:.009,name:person.id+' woodland shadow'}));
  const clock=createStoryClock({settle:FOREST_STEPS.settle,reducedMotion,onSettle(){resetTravel(hero.travel);resetTravel(guide.travel);}});
  const replay=createActionClock(FOREST_REPLAY.duration,{onEnd(){resetTravel(hero.travel);resetTravel(guide.travel);}});
  const storyTap=createStoryTap({plan:FOREST_REPLAY,ready:()=>clock.settled&&!replay.active&&!reducedMotion(),playing:()=>replay.active,
    start(){replay.start();sound('guide');},react:()=>guide.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='huntsman'),renderScene:scene,...FOREST_POSE,intro:FOREST_INTRO,orbitGround:forestGround,lookUpLimit:55});
  mergeRigidParts(THREE,scene);
  const travel=(person,position,yaw,channels)=>Object.assign(person.travel,{weight:1,x:position[0],z:position[2],yaw,...channels});
  function update(dt){
    const t=clock.update(dt),u=replay.update(dt),S=FOREST_STEPS;
    if(!clock.settled){
      const a=guidePath.progress(smooth(span(t,S.walk))),b=princessPath.progress(smooth(span(t,[.5,4.3])));
      const arriving=hold(t,S.walk,.55),heroWalk=hold(t,[.5,4.3],.55);
      const guideYaw=mix(a.yaw,1.25,(t-3.8)/.9);const heroYaw=mix(b.yaw,-1.25,(t-4.0)/1.0);
      travel(guide,a.position,mix(guideYaw,HOME.guide.yaw,(t-7.6)/1.25),{walk:arriving,guide:hold(t,S.talk,.75),bow:hold(t,[4.3,5.3],.7)});
      const leaving=t>=S.leave[0],p=leavePath.progress(smooth(span(t,S.leave)));
      const departingYaw=mix(-1.25,p.yaw,(t-7.55)/.7);
      travel(hero,leaving?p.position:b.position,leaving?mix(departingYaw,HOME.hero.yaw,(t-10.2)/.7):mix(heroYaw,leavePath.progress(0).yaw,(t-7.55)/.7),
        {walk:leaving?hold(t,S.leave,.55):heroWalk,wave:hold(t,[7.0,7.7],.7)*.36,bow:hold(t,[6.6,7.55],.65)*.55,fear:hold(t,[.6,5.8],.8),relief:hold(t,[6.0,11.1],.75)});
      if(clock.passed(4.7))sound('guide');if(clock.passed(7.1))sound('relief');if(clock.passed(9.8)){rabbit.onTap();bird.onTap();}
    }else if(u>=0&&replay.active){
      travel(guide,[HOME.guide.x,0,HOME.guide.z],HOME.guide.yaw,{walk:0,guide:hold(u,[.3,3.6],.75),bow:hold(u,[3.3,4.7],.7)});
      travel(hero,[HOME.hero.x,0,HOME.hero.z],HOME.hero.yaw-.95*hold(u,[.25,4.3],.8),{walk:0,wave:.45*hold(u,[2.2,3.6],.75),fear:0,relief:hold(u,[1.5,4.6],.75),bow:0});
    }
    things.forEach(p=>p.update(dt));
    [hero,guide].forEach((p,i)=>{const s=shadows[i];s.mesh.position.x=p.object.position.x;s.mesh.position.z=p.object.position.z;s.mesh.rotation.y=p.object.rotation.y;s.setHeight(p.object.position.y/.3);});
  }
  function reset(){clock.reset();replay.reset();storyTap.reset();things.forEach(p=>p.reset());update(0);}
  reset();
  return template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[hero,{...guide,onTap:storyTap.onTap,cinematic:storyTap.cinematic},rabbit,bird,log].map(toTapTarget)});
}
