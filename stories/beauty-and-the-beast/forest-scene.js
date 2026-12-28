import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createActionClock,createStoryTap,hold } from '../../core/story-timeline.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createVillagePerson } from './characters.js';
import { createStorySound } from './audio.js';
import { VILLAGE_MUSIC } from './music.js';
import { metadata } from './metadata.js';
import {createDome} from '../../core/outside.js';
import {forest,forestGround} from './forest.js';
import {createFilm,between} from '../../core/story-watch.js';
import {smooth,span} from '../../core/story-timeline.js';

export const FOREST_POSE={position:[.75,3.2,7],target:[0,1.2,-.6]};
export const FOREST_REPLAY={duration:6,fromPose:true,absolute:true,keys:[
  {t:1.7,look:[-.55,1.3,0],angle:.15,distance:4,height:1},
  {t:4,look:[.54,1.35,-.6],angle:-.35,distance:5.3,height:1.3},
]};
export const FOREST_FILM=[
  [0,0,1.2,2,.65,5],[10,-1,1.25,-.6,.34,5],[20,.8,1.1,-1,.15,5.7],
  [30,1,1.35,-.9,-.32,4],[40,.7,1.3,-2,.38,5.7],
  [50,0,2.5,-6,.18,8],[60,0,2,-9,-.34,6],
].map(([at,x,y,z,angle,distance])=>({at,look:[x,y,z],angle,distance,height:1.4}));
const path=[[0,1,4,3.35],[10,-.55,0,4],[16,-1,-.85,4.4],[20,-1,-.85,1.55],
  [28,2.3,-1,1.4],[33,2.3,-1,-.6],[39,.5,-.75,-1.6],[43,.5,-.75,-3.2],
  [50,-1,-4,-3.4],[57,.5,-6.2,-3.55],[64,.25,-9,-2.9],[70,0,-11,-3.15]];
function journey(t){
  const i=path.findIndex(p=>p[0]>t),j=i<0?path.length-1:i;
  const [a,x,z,yaw]=path[j-1],[b,X,Z,Y]=path[j],u=span(t,[a,b]),k=smooth(u);
  return {weight:1,x:x+(X-x)*k,z:z+(Z-z)*k,yaw:yaw+(Y-yaw)*k,
    walk:Math.hypot(X-x,Z-z)>.1?.8*Math.sin(Math.PI*u):0,
    bow:.6*between(t,13,18,1),wave:between(t,31,36,1)+between(t,65,70,1),
    talk:between(t,30,38,1)+between(t,64,69,1)};
}
export function createForestScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true}),sound=createStorySound(audio);
  const {sun,hemisphere}=setupSceneLighting(THREE,scene,{
    sky:0xe6a09d,fog:[19,100],fogColor:0xc68d9d,
    hemisphere:[0xf6b9b7,0x51446d,1.42],
    sun:{color:0xffb276,intensity:1.85,position:[-29,9,-40]},
  });
  createDome(THREE,scene,{below:0x916f91,horizon:0xf7a77d,above:0x534e88,name:'Dusk sky'});
  const disk=new THREE.Mesh(new THREE.SphereGeometry(3.4,24,12),
    new THREE.MeshBasicMaterial({color:0xffc387,fog:false}));
  disk.name='Setting sun';
  disk.position.set(-35,12,-62);
  scene.add(disk);
  const mist=new THREE.Color(0x84799b),apricot=scene.fog.color.clone();
  const set=forest(THREE,scene,kit,sound),home={x:0,z:0,yaw:.1};
  const father=createVillagePerson(THREE,scene,kit,'father',home,{sound});
  const shadow=createSoftShadow(THREE,scene,{radius:[.46,.34],opacity:.48,y:.012,name:'Trail shadow'});
  let time=0,guide=0,shine=0;
  function clear(){father.reset();set.reset();time=guide=shine=0;}
  const film=createFilm({shots:FOREST_FILM,duration:70,captionTimes:FOREST_FILM.map(s=>s.at),drift:.16,start:clear,reset:clear,
    act(t,passed){
      time=t;Object.assign(father.travel,journey(t));
      guide=smooth(span(t,[41,62]));shine=between(t,51,69,2);
      if(passed(14))set.targets[1].onTap();
      if(passed(32)||passed(65))sound('father');
      if(passed(40))sound('greet');
      if(passed(52))sound('hello');
    }});
  const action=createActionClock(6);
  const tap=createStoryTap({plan:FOREST_REPLAY,ready:()=>!film.playing&&!action.active&&!father.busy&&!reducedMotion(),playing:()=>action.active,
    start(){action.start();set.targets[1].onTap();},react:()=>father.onTap()});
  const template=createStoryScene({...metadata.scenes[1],renderScene:scene,...FOREST_POSE,orbitGround:forestGround,lookUpLimit:60});
  mergeColoredParts(THREE,scene);
  function update(dt){
    if(!film.playing){
      time+=dt;
      const t=action.update(dt);
      Object.assign(father.travel,{...home,weight:1,yaw:.1-1.4*hold(t,[.2,2],1)+1.2*hold(t,[2.5,5],1),wave:hold(t,[3,5],.9)});
      shine=hold(t,[3,5],1);
    }
    father.update(dt);
    const {x,z}=father.object.position;shadow.mesh.position.set(x,.012,z);
    const dusk=film.playing?smooth(span(time,[6,66])):0;
    disk.position.y=12-5.2*dusk;
    scene.fog.color.copy(apricot).lerp(mist,dusk*.72);
    sun.intensity=1.85-1.14*dusk;
    hemisphere.intensity=1.42-.27*dusk;
    set.update(dt,time,guide,shine);
  }
  function reset(){film.reset();clear();action.reset();tap.reset();update(0);}
  reset();
  return Object.assign(template.complete({music:VILLAGE_MUSIC,update,reset,tapTargets:[
    {...father,onTap:tap.onTap,cinematic:tap.cinematic},...set.targets].map(toTapTarget)}),{watch:film});
}
