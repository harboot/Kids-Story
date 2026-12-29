import { createCottageDinnerFilm } from './cottage-dinner-watch.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createActionClock,createStoryTap,hold } from '../../core/story-timeline.js';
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
  // Keep the seated cast at tappable size. Anchor the scaled hips to the chair below.
  const dinnerScale=1.13;
  dwarfs.forEach(d=>d.object.scale.setScalar(dinnerScale));
  const {food,instruments}=createDinnerProps(THREE,scene,kit,cottage.table,sound);
  const shadow=createSoftShadow(THREE,scene,{radius:[.55,.42],opacity:.53,y:COTTAGE.floor+.012,name:'Dinner Snow White shadow'});
  const shadows=dwarfs.map(d=>createSoftShadow(THREE,scene,{radius:[.37,.30],opacity:.45,y:COTTAGE.floor+.012,name:d.id+' dinner shadow'}));
  const replay=createActionClock(DINNER_REPLAY.duration);
  const musicTap=createStoryTap({plan:DINNER_REPLAY,ready:()=>!film.playing&&!replay.active&&!reducedMotion(),playing:()=>replay.active,start(){replay.start();instruments.onTap();sound('hello');},react:()=>instruments.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='cottage-dinner'),renderScene:scene,...DINNER_POSE,turnLimit:.36,lookUpLimit:20,lookDownLimit:20,orbitGround:cottageGround});
  mergeColoredParts(THREE,scene);
  const pose={};
  const film=createCottageDinnerFilm({hero,pose,food,instruments,cottage,sound,reset:restore});
  let time=0,danceBlend=0,heroWave=0;
  function update(dt){
    time+=dt;
    const u=replay.update(dt),watch=film.playing;
    const sit=watch?pose.sit:1,feast=watch?pose.feast:.40;
    const dancing=watch?pose.dance:u>=0?Math.max(.20,hold(u,[.3,4.3],.85)):.20;
    const wave=u>=0?hold(u,[.6,4],.75)*.65:0;
    danceBlend+=Math.max(-dt*1.35,Math.min(dt*1.35,dancing-danceBlend));
    heroWave+=Math.max(-dt*1.4,Math.min(dt*1.4,wave-heroWave));
    if(!watch)Object.assign(hero.travel,{weight:1,x:home.x,z:home.z,yaw:home.yaw,walk:0,wave:heroWave,bow:0,relief:.45,dance:0});
    hero.update(dt);hero.object.position.y+=COTTAGE.floor;
    shadow.mesh.position.set(hero.object.position.x,COTTAGE.floor+.012,hero.object.position.z);
    dwarfs.forEach((d,i)=>{
      const h=DINNER_CAST[i],a=i*.43;
      const wave=watch?pose.waves[i]:0;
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
      d.update(dt);
      const seatOffset=(dinnerScale-1)*d.rig.joints.get('hips').position.y*d.travel.sit;
      d.object.position.y+=COTTAGE.floor-seatOffset;
      const s=shadows[i];s.mesh.position.set(d.object.position.x,COTTAGE.floor+(h.dancer?.012:.056),d.object.position.z);s.mesh.rotation.y=d.object.rotation.y;s.setHeight(h.dancer?Math.max(0,d.object.position.y-COTTAGE.floor)/.3:0);
    });
    cottage.entrance.update(dt);
    cottage.beds.forEach(b=>b.update(dt));cottage.dining.update(dt);cottage.hearth.update(dt);
    food.update(dt);instruments.update(dt,danceBlend);
  }
  function reset(){film.reset();}
  function restore(){
    cottage.entrance.object.visible=true;
    Object.assign(pose,{sit:0,feast:0,dance:0,waves:dwarfs.map(()=>0)});
    time=danceBlend=heroWave=0;replay.reset();musicTap.reset();hero.reset();dwarfs.forEach(d=>d.reset());
    [cottage.entrance,...cottage.beds,cottage.dining,cottage.hearth,food,instruments].forEach(p=>p.reset());update(0);
  }
  reset();
  return Object.assign(template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[hero,...dwarfs,cottage.entrance,cottage.dining,cottage.hearth,food,{...instruments,onTap:musicTap.onTap,cinematic:musicTap.cinematic}].map(toTapTarget)}),{watch:film});
}
