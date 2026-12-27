import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth } from '../../core/story-timeline.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSnowWhite } from './characters.js';
import { DWARFS,createDwarf } from './dwarfs.js';
import { createSnowForest } from './forest.js';
import { createCottage,cottageClear,cottageGround,COTTAGE,DINNER_TABLE } from './cottage.js';
import { createDinnerProps } from './dinner-props.js';
import { createStorySound } from './audio.js';
import { GARDEN_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {cottageGround};
export const DINNER_POSE={position:[.55,3.08,7.8],target:[.55,1.20,.5]};
export const DINNER_INTRO={duration:13,absolute:true,keys:[
  {t:0,look:[.65,1.25,.25],angle:.06,distance:7.1,height:2.05},
  {t:2.65,look:[.38,1.28,.64],angle:.09,distance:4.4,height:1.15},
  {t:5.4,look:[2.36,1.01,.08],angle:.20,distance:4.5,height:1.25},
  {t:7.5,look:[2.55,1.04,.18],angle:-.22,distance:4.55,height:1.22},
  {t:10.25,look:[-1.74,1.04,2.05],angle:.04,distance:4.20,height:1.22},
  {t:11.7,look:[-.30,1.27,1.08],angle:.05,distance:5.6,height:1.60},
]};
export const DINNER_REPLAY={duration:6,absolute:true,fromPose:true,keys:[
  {t:1.5,look:[-1.7,1.0,2.08],angle:.13,distance:3.9,height:1.15},
  {t:3.65,look:[-1.48,1.05,2.12],angle:-.18,distance:4.2,height:1.35},
  {t:4.8,look:[.0,1.1,1.0],angle:.08,distance:5.3,height:1.5},
]};
const home={x:.26,z:.67,yaw:.42};
export const DINNER_CAST=Object.freeze(DWARFS.map((d,i)=>{
  if(i===3)return Object.freeze({x:-2.33,z:2.15,yaw:.28,dancer:true});
  if(i===4)return Object.freeze({x:-1.02,z:2.15,yaw:-.23,dancer:true});
  const [x,z,yaw]=DINNER_TABLE.settings[i];
  return Object.freeze({x:x+DINNER_TABLE.x,z:z+DINNER_TABLE.z,yaw,dancer:false});
}));

export function createDinnerScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0x677f9f,fog:[22,88],fogColor:0x8395a9,hemisphere:[0xe5d5c3,0x887368,1.52],sun:{color:0xffc17e,intensity:1.48,position:[-4,8,6]}});
  createSnowForest(THREE,scene,kit,{dense:true,dusk:true,clear:cottageClear});
  const sound=createStorySound(audio),cottage=createCottage(THREE,scene,kit,sound,{dinner:true});
  const hero=createSnowWhite(THREE,scene,kit,{...home,sound});
  const dwarfs=DWARFS.map((spec,i)=>createDwarf(THREE,scene,kit,spec,{...DINNER_CAST[i],dinner:true,sound}));
  const {food,instruments}=createDinnerProps(THREE,scene,kit,cottage.table,sound);
  const shadow=createSoftShadow(THREE,scene,{radius:[.55,.42],opacity:.53,y:COTTAGE.floor+.012,name:'Dinner Snow White shadow'});
  const shadows=dwarfs.map(d=>createSoftShadow(THREE,scene,{radius:[.37,.30],opacity:.45,y:COTTAGE.floor+.012,name:d.id+' dinner shadow'}));
  const clock=createStoryClock({settle:DINNER_INTRO.duration,reducedMotion});
  const replay=createActionClock(DINNER_REPLAY.duration);
  const musicTap=createStoryTap({plan:DINNER_REPLAY,ready:()=>clock.settled&&!replay.active&&!reducedMotion(),playing:()=>replay.active,start(){replay.start();instruments.onTap();sound('hello');},react:()=>instruments.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='cottage-dinner'),renderScene:scene,...DINNER_POSE,intro:DINNER_INTRO,turnLimit:.36,lookUpLimit:20,lookDownLimit:20,orbitGround:cottageGround});
  mergeColoredParts(THREE,scene);
  let time=0,danceBlend=0,heroWave=0;
  function update(dt){
    time+=dt;const t=clock.update(dt),u=replay.update(dt),opening=!clock.settled;
    const sit=opening?smooth((t-3.0)/1.65):1;
    const feast=opening?hold(t,[4,8.2],1):.40;
    const dancing=opening?hold(t,[8.0,11.5],.85):u>=0?Math.max(.20,hold(u,[.3,4.3],.85)):.20;
    const wave=opening?hold(t,[.4,2.65],.75):u>=0?hold(u,[.6,4],.75)*.65:0;
    danceBlend+=Math.max(-dt*1.35,Math.min(dt*1.35,dancing-danceBlend));
    heroWave+=Math.max(-dt*1.4,Math.min(dt*1.4,wave-heroWave));
    Object.assign(hero.travel,{weight:1,x:home.x,z:home.z,yaw:home.yaw,walk:0,wave:heroWave,bow:opening?hold(t,[1.2,2.5],.8)*.4:0,relief:.45});
    hero.update(dt);hero.object.position.y+=COTTAGE.floor;
    shadow.mesh.position.set(home.x,COTTAGE.floor+.012,home.z);
    dwarfs.forEach((d,i)=>{
      const h=DINNER_CAST[i],a=i*.43;
      const wave=opening?hold(t,[.15+a*.22,2.6],.85)*.65:0;
      const eating=h.dancer?0:feast*(.55+.40*(.5+.5*Math.sin(time*1.1+a)));
      const step=h.dancer?danceBlend*.12*Math.sin(time*2.5+a):0;
      const shift=h.dancer?0:.03*(1-sit);
      if(!h.dancer){
        const [cx,cz,yaw]=DINNER_TABLE.settings[i];
        // Pull the chair back while the dwarf stands, then slide it underneath
        // during the seated pose transition; no walking through the backrest.
        const pull=.43*(1-sit);
        cottage.chairs[i].position.set(cx-Math.sin(yaw)*pull,0,cz-Math.cos(yaw)*pull);
      }
      Object.assign(d.travel,{weight:1,x:h.x+Math.sin(h.yaw)*shift+step,z:h.z+Math.cos(h.yaw)*shift,yaw:h.yaw+(h.dancer?.15*danceBlend*Math.sin(time*2+a):0),walk:0,wave,work:0,sit:h.dancer?0:sit,eat:eating,dance:h.dancer?danceBlend:0});
      d.update(dt);d.object.position.y+=COTTAGE.floor;
      const s=shadows[i];s.mesh.position.set(d.object.position.x,COTTAGE.floor+(h.dancer?.012:.056),d.object.position.z);s.mesh.rotation.y=d.object.rotation.y;s.setHeight(h.dancer?Math.max(0,d.object.position.y-COTTAGE.floor)/.3:0);
    });
    if(opening){
      if(clock.passed(.75))sound('hello');
      if(clock.passed(4.65))sound('dishes');
      if(clock.passed(8.4))sound('hello');
    }
    cottage.entrance.update(dt,{storyOpen:opening?hold(t,[0,2.1],.75)*.65:0});
    cottage.beds.forEach(b=>b.update(dt));cottage.dining.update(dt);cottage.hearth.update(dt);
    food.update(dt);instruments.update(dt,danceBlend);
  }
  function reset(){
    time=danceBlend=heroWave=0;clock.reset();replay.reset();musicTap.reset();hero.reset();dwarfs.forEach(d=>d.reset());
    [cottage.entrance,...cottage.beds,cottage.dining,cottage.hearth,food,instruments].forEach(p=>p.reset());update(0);
  }
  reset();
  return template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[hero,...dwarfs,cottage.entrance,cottage.dining,cottage.hearth,food,{...instruments,onTap:musicTap.onTap,cinematic:musicTap.cinematic}].map(toTapTarget)});
}
