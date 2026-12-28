import {createSceneKit} from '../../core/scene-kit.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';
import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createActionClock,createStoryTap,smooth} from '../../core/story-timeline.js';
import {createFilm,between} from '../../core/story-watch.js';
import {mergeColoredParts} from '../../core/merge-parts.js';
import {createSoftShadow} from '../../core/ar/ar-shadow.js';
import {createVillagePerson} from './characters.js';
import {createRoyal} from './royal.js';
import {createStorySound} from './audio.js';
import {VILLAGE_MUSIC} from './music.js';
import {metadata} from './metadata.js';

export const COURT_POSE={position:[.5,3.4,7.4],target:[0,1.3,0]};
export const COURT_REPLAY={duration:6,fromPose:true,absolute:true,keys:[
  {t:1.8,look:[.78,1.78,0],angle:-.2,distance:4.8,height:1.3},
  {t:4,look:[-.2,1.38,0],angle:.18,distance:5.5,height:1.2},
]};
export function follow(actor,t,path,pose={},strideSpeed){
  const i=path.findIndex(([at])=>at>t),j=i<0?path.length-1:i;
  const [a,x,z,yaw]=path[j-1],[b,X,Z,Y]=path[j],u=Math.min(1,(t-a)/(b-a)),k=smooth(u);
  const distance=Math.hypot(X-x,Z-z);
  const walk=strideSpeed
    ? Math.min(1,distance*6*u*(1-u)/((b-a)*strideSpeed))
    : distance>.05?.83*Math.sin(Math.PI*u):0;
  Object.assign(actor.travel,{weight:1,x:x+(X-x)*k,z:z+(Z-z)*k,yaw:yaw+(Y-yaw)*k,
    walk,...pose});
}
export function court({THREE,scene,audio,reducedMotion=()=>false},{index,homes,build,ground,frames,direct,turnLimit,lighting,actorOptions={}}){
  const kit=createSceneKit(THREE,scene,{flatShading:true}),sound=createStorySound(audio);
  setupSceneLighting(THREE,scene,lighting??{sky:0xc3dfe3,fog:[30,110],fogColor:0xc2d8d9,hemisphere:[0xffedd5,0x89987d,1.92],sun:{color:0xffe3bd,intensity:1.92,position:[-7,13,6]}});
  const actors={},shadows={};
  for(const [id,home] of Object.entries(homes)){
    actors[id]=id==='beast'?createRoyal(THREE,scene,kit,id,home,sound):createVillagePerson(THREE,scene,kit,id,home,{sound,...actorOptions[id]});
    shadows[id]=createSoftShadow(THREE,scene,{radius:id==='beast'?[.65,.48]:[.49,.36],opacity:.45,y:.015,name:id+' court shadow'});
  }
  const cast=Object.values(actors),set=build(THREE,scene,kit,sound,actors);
  const shots=frames.map(([x,y,z,angle,distance,height=1.25],i)=>({at:i*10,look:[x,y,z],angle,distance,height}));
  let time=0;
  function clear(){time=0;cast.forEach(a=>a.reset());set.reset();}
  const film=createFilm({duration:70,shots,captionTimes:shots.map(s=>s.at),drift:.17,start:clear,reset:clear,
    act(t,passed){time=t;direct(t,passed,actors,set,sound);}});
  const action=createActionClock(6),hero=actors.beast;
  const tap=createStoryTap({plan:COURT_REPLAY,ready:()=>!film.playing&&!action.active&&!hero.busy&&!reducedMotion(),playing:()=>action.active,
    start(){action.start();sound('greet');set.react();},react:()=>hero.onTap()});
  const template=createStoryScene({...metadata.scenes[index],renderScene:scene,...COURT_POSE,orbitGround:ground,turnLimit});
  mergeColoredParts(THREE,scene);
  function update(dt){
    if(!film.playing){
      time+=dt;const t=action.update(dt);
      Object.assign(hero.travel,{weight:1,...homes.beast,bow:between(t,0,3),wave:between(t,3,6)});
    }
    for(const a of cast){
      a.update(dt);const {x,z}=a.object.position;
      shadows[a.id].mesh.visible=a.object.visible;
      shadows[a.id].mesh.position.set(x,.015,z);
    }
    set.update(dt,time,film.playing);
  }
  function reset(){film.reset();action.reset();tap.reset();update(0);}
  reset();
  const targets=cast.map(a=>a===hero?{...hero,onTap:tap.onTap,cinematic:tap.cinematic}:a);
  return Object.assign(template.complete({music:VILLAGE_MUSIC,update,reset,tapTargets:[...targets,...set.targets].map(toTapTarget)}),{watch:film});
}
