import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSnowWhite } from './characters.js';
import { DWARFS,createDwarf } from './dwarfs.js';
import { createPrince } from './prince.js';
import { createSleepingClearing,createGlassRest,clearingGround,REST } from './sleeping-clearing.js';
import { createStorySound } from './audio.js';
import { GARDEN_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {clearingGround};
export const SLEEPING_POSE={position:[.18,3.94,7.25],target:[0,1.26,0]};
export const SLEEPING_INTRO={duration:13,absolute:true,keys:[
  {t:0,look:[0,1.35,-.25],angle:.08,distance:7.6,height:3.0},
  {t:2.5,look:[-.35,1.37,0],angle:-.21,distance:4.25,height:1.95},
  {t:4.65,look:[-.25,1.02,-1.92],angle:.09,distance:4.8,height:1.52},
  {t:7.2,look:[2.40,1.32,2.75],angle:.23,distance:4.6,height:1.25},
  {t:9.55,look:[1.25,1.27,1.05],angle:.34,distance:4.3,height:1.35},
  {t:11.45,look:[.0,1.25,.05],angle:.12,distance:5.7,height:2.08},
]};
export const SLEEPING_REPLAY={duration:9.5,absolute:true,fromPose:true,keys:[
  {t:1.5,look:[3.30,1.22,4.1],angle:.18,distance:4.8,height:1.45},
  {t:4.0,look:[2.25,1.25,2.6],angle:.27,distance:4.35,height:1.30},
  {t:6.3,look:[.85,1.28,.55],angle:.30,distance:4.25,height:1.55},
  {t:8.0,look:[0,1.32,0],angle:.1,distance:5.65,height:2.0},
]};
const HOME={x:1.20,z:0,yaw:.05};
const PRINCE_START={x:4.35,z:5.6},PRINCE_END={x:1.59,z:2.22};
const path=createPathMover([[PRINCE_START.x,0,PRINCE_START.z],[3.05,0,3.75],[PRINCE_END.x,0,PRINCE_END.z]]);
const angle=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u;
export const VIGIL_CAST=Object.freeze([
  [-2.60,-.62],[-1.90,-1.94],[-.68,-2.28],[.67,-2.28],[1.98,-1.80],[2.74,-.56],[-2.66,1.00],
].map(([x,z])=>Object.freeze({x,z,yaw:Math.atan2(-x,-z)})));

export function createSleepingScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xc3d9dc,fog:[26,95],fogColor:0xd0dfd2,hemisphere:[0xffe9ce,0x829a91,1.80],sun:{color:0xffe2bb,intensity:1.80,position:[-6,10,7]}});
  const sound=createStorySound(audio),clearing=createSleepingClearing(THREE,scene,kit,sound),rest=createGlassRest(THREE,scene,kit,sound);
  const hero=createSnowWhite(THREE,scene,kit,{...HOME,sound});
  const dwarfs=DWARFS.map((spec,i)=>createDwarf(THREE,scene,kit,spec,{...VIGIL_CAST[i],watching:true,sound}));
  const prince=createPrince(THREE,scene,kit,{...PRINCE_START,yaw:path.progress(0).yaw,sound});
  const heroShadow=createSoftShadow(THREE,scene,{radius:[1.27,.42],opacity:.32,y:.85,name:'Sleeping princess cushion shadow',x:0,z:.06});
  const princeShadow=createSoftShadow(THREE,scene,{radius:[.53,.41],opacity:.48,y:.010,name:'Prince clearing shadow'});
  const shadows=dwarfs.map(d=>createSoftShadow(THREE,scene,{radius:[.39,.32],opacity:.46,y:.010,name:d.id+' vigil shadow'}));
  const clock=createStoryClock({settle:SLEEPING_INTRO.duration,reducedMotion}),replay=createActionClock(SLEEPING_REPLAY.duration);
  const tap=createStoryTap({plan:SLEEPING_REPLAY,ready:()=>clock.settled&&!replay.active&&!reducedMotion(),playing:()=>replay.active,start(){replay.start();sound('relief');},react:()=>rest.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='sleeping-princess'),renderScene:scene,...SLEEPING_POSE,intro:SLEEPING_INTRO,lookUpLimit:55,orbitGround:clearingGround});
  mergeColoredParts(THREE,scene);
  let time=0,hopeBlend=0,heartBlend=0,bowBlend=0;
  function update(dt){
    time+=dt;const t=clock.update(dt),u=replay.update(dt),opening=!clock.settled,rewinding=u>=0&&u<1.8;
    const story=opening?t:u>=1.8?5.2+(13-5.2)*(u-1.8)/(SLEEPING_REPLAY.duration-1.8):13;
    const back=rewinding?smooth(u/1.8):0;
    const travel=rewinding?1-back:smooth(span(story,[5.2,9.0]));
    const p=path.progress(travel),walk=rewinding?.45*Math.sin(Math.PI*back):hold(story,[5.2,8.28],.72);
    let heading=angle(p.yaw,Math.atan2(-PRINCE_END.x,-PRINCE_END.z),smooth((story-8.25)/.75));
    if(rewinding)heading=angle(Math.atan2(-PRINCE_END.x,-PRINCE_END.z),p.yaw,back);
    const hope=rewinding?.65*(1-back):smooth((story-8.75)/1.3)*.65;
    const heart=rewinding?.25*(1-back):Math.max(.25*smooth((story-9.4)/1.0),hold(story,[9.0,11.45],.8)*.80);
    const bow=rewinding?0:hold(story,[9.18,10.72],.78)*.76;
    hopeBlend+=Math.max(-dt*1.3,Math.min(dt*1.3,hope-hopeBlend));
    heartBlend+=Math.max(-dt*1.4,Math.min(dt*1.4,heart-heartBlend));
    bowBlend+=Math.max(-dt*1.4,Math.min(dt*1.4,bow-bowBlend));
    Object.assign(hero.travel,{weight:1,x:HOME.x,z:HOME.z,yaw:HOME.yaw,sleep:1});
    hero.update(dt);hero.object.rotation.z=Math.PI/2;hero.object.position.y=REST.deck+.59;
    heroShadow.mesh.position.set(.13,.844,.065);
    Object.assign(prince.travel,{weight:1,x:p.position[0],z:p.position[2],yaw:heading,walk,heart:heartBlend,bow:bowBlend,wave:0,dance:0});
    prince.update(dt);const g=clearingGround(prince.object.position.x,prince.object.position.z);prince.object.position.y+=g;
    princeShadow.mesh.position.set(prince.object.position.x,g+.012,prince.object.position.z);princeShadow.mesh.rotation.y=heading;princeShadow.setHeight(Math.max(0,prince.object.position.y-g)/.3);
    dwarfs.forEach((d,i)=>{
      const h=VIGIL_CAST[i],toward=Math.atan2(PRINCE_END.x-h.x,PRINCE_END.z-h.z),turn=hopeBlend*(i===5||i===6?.40:.16);
      Object.assign(d.travel,{weight:1,x:h.x,z:h.z,yaw:angle(h.yaw,toward,turn),walk:0,watch:.74,hope:hopeBlend*(.76+i%3*.12),wave:0});
      d.update(dt);d.object.position.y+=clearingGround(h.x,h.z);
      shadows[i].mesh.position.set(h.x,.012,h.z);shadows[i].mesh.rotation.y=d.object.rotation.y;
    });
    const glow=rewinding?0:Math.max(.40*hold(story,[.65,3.2],.75),.65*hold(story,[9.7,11.65],.85));
    rest.update(dt,glow);clearing.butterflies.update(dt);
    if(opening){if(clock.passed(1.1))sound('relief');if(clock.passed(6.1))sound('forest');if(clock.passed(9.4))sound('hello');if(clock.passed(10.6))sound('gem');}
    if(u>=0&&replay.passed(6.2))sound('hello');
  }
  function reset(){time=hopeBlend=heartBlend=bowBlend=0;clock.reset();replay.reset();tap.reset();hero.reset();prince.reset();dwarfs.forEach(d=>d.reset());rest.reset();clearing.butterflies.reset();update(0);}
  reset();
  // The clear panes are intentionally excluded from the pick root. A tap on
  // the princess reaches her, while the metal frame/wood base replays arrival.
  const bedTarget={...toTapTarget({...rest,onTap:tap.onTap,cinematic:tap.cinematic}),pickObject:rest.frame};
  return template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[toTapTarget({...hero,onTap(){rest.onTap();}}),...dwarfs.map(toTapTarget),toTapTarget(prince),bedTarget,toTapTarget(clearing.butterflies)]});
}
