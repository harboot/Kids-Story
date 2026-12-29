import { createLittleCottageFilm } from './little-cottage-watch.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createActionClock,createStoryTap,hold,smooth } from '../../core/story-timeline.js';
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
export const COTTAGE_REPLAY={duration:5.5,absolute:true,fromPose:true,keys:[
  {t:1.25,look:[-.1,.94,-.65],angle:.17,distance:4.2,height:.93},
  {t:3.8,look:[-.1,1.05,-.65],angle:-.18,distance:4.25,height:1.15},
]};
const home={x:-.10,z:-.65,yaw:.10};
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
  const action=createActionClock(COTTAGE_REPLAY.duration,{onEnd(){resetTravel(hero.travel);}});
  const tap=createStoryTap({plan:COTTAGE_REPLAY,ready:()=>!film.playing&&!action.active&&!reducedMotion(),playing:()=>action.active,
    start(){action.start();sound('sweep');},react:()=>hero.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='little-cottage'),renderScene:scene,...COTTAGE_POSE,turnLimit:.40,lookUpLimit:20,lookDownLimit:20,orbitGround:cottageGround});
  mergeRigidParts(THREE,scene);
  let sweepBlend=0,restBlend=0;
  function update(dt){
    const u=action.update(dt);
    let {sweep,open,rest}=pose;
    if(u>=0&&action.active){
      sweep=hold(u,[.1,3.9],.8);rest=hold(u,[4,4.6],.6);
      Object.assign(hero.travel,{weight:1,x:home.x,z:home.z,yaw:home.yaw,walk:0,wave:0,bow:0,fear:0,relief:.5,sweep,rest});
    }
    // Retapping a broom during its replay restarts the clock but not the pose.
    sweepBlend+=Math.max(-dt*1.8,Math.min(dt*1.8,sweep-sweepBlend));
    restBlend+=Math.max(-dt*1.8,Math.min(dt*1.8,rest-restBlend));
    if(film.playing||action.active||sweepBlend>0||restBlend>0){
      if(!film.playing){Object.assign(hero.travel,{weight:1,x:home.x,z:home.z,yaw:home.yaw,walk:0,fear:0});}
      hero.travel.sweep=sweepBlend;hero.travel.rest=restBlend;
    }else if(hero.travel.sweep||hero.travel.rest)resetTravel(hero.travel);
    hero.update(dt);
    const floor=COTTAGE.floor*smooth((COTTAGE.front+.48-hero.object.position.z)/.66);
    hero.object.position.y+=floor;shadow.mesh.position.set(hero.object.position.x,floor+.010,hero.object.position.z);shadow.mesh.rotation.y=hero.object.rotation.y;shadow.setHeight((hero.object.position.y-floor)/.3);
    broom.update(dt,sweepBlend);cottage.entrance.update(dt,{storyOpen:open*.78});interiorProps.forEach(p=>p.update(dt));
  }
  const pose={};
  const film=createLittleCottageFilm({hero,cottage,bird,rabbit,sound,pose,reset:restore});
  function reset(){film.reset();}
  function restore(){
    Object.assign(pose,{open:1,sweep:0,rest:0});
    sweepBlend=restBlend=0;action.reset();tap.reset();hero.reset();broom.reset();props.forEach(p=>p.reset());
    if(!film.playing)cottage.entrance.update(1,{storyOpen:.78});
    update(0);
  }
  reset();
  return Object.assign(template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[{...hero,onTap:tap.onTap,cinematic:tap.cinematic},{...broom,onTap(){broom.onTap();if(!film.playing)action.start();}},...props].map(toTapTarget)}),{watch:film});
}
