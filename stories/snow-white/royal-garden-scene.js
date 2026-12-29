import { createRoyalGardenFilm } from './royal-garden-watch.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createActionClock,createStoryTap,hold } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSnowWhite } from './characters.js';
import { createRoyalStaff } from './royal-staff.js';
import { createRoyalGarden,createFountain,gardenGround } from './garden.js';
import { createRabbit,createSongbird } from './animals.js';
import { createStorySound } from './audio.js';
import { GARDEN_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {gardenGround};
export const GARDEN_POSE={position:[1.7,3.3,7.9],target:[0,1.2,0]};
export const GARDEN_CINEMATIC={duration:5.8,fromPose:true,absolute:true,keys:[
  {t:1.6,look:[.3,1.1,.1],angle:.26,distance:4.9,height:1.5},
  {t:3.9,look:[.4,1.2,.1],angle:.49,distance:5,height:1.65},
]};
export function createRoyalGardenScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xcbe6ee,fog:[40,115],fogColor:0xdbe9e5,hemisphere:[0xfff3df,0x76866c,2.05],sun:{color:0xffe5b7,intensity:2.2,position:[9,14,7]}});
  const castle=createRoyalGarden(THREE,scene,kit);
  const sound=createStorySound(audio);
  const hero=createSnowWhite(THREE,scene,kit,{sound});
  const rabbits=[createRabbit(THREE,scene,kit,{id:'cream-rabbit',x:2.15,z:1.2,yaw:-.6,sound}),createRabbit(THREE,scene,kit,{id:'brown-rabbit',x:2.7,z:-.4,yaw:-.9,color:0x946747,sound})];
  const birds=[createSongbird(THREE,scene,kit,{id:'blue-songbird',x:-1.7,z:.35,yaw:.25,sound}),createSongbird(THREE,scene,kit,{id:'gold-songbird',x:1.9,z:-2.1,yaw:-.25,color:0xe0a352,sound})];
  const fountain=createFountain(THREE,scene,kit,{sound});
  const staff=createRoyalStaff(THREE,scene,kit,{sound,reducedMotion});
  const things=[hero,...rabbits,...birds,fountain,...staff];
  const action=createActionClock(5.8,{onEnd(){resetTravel(hero.travel);}});
  const storyTap=createStoryTap({plan:GARDEN_CINEMATIC,ready:()=>!film.playing&&!hero.busy&&!action.active&&!reducedMotion(),playing:()=>action.active,
    start(){action.start();sound('hello');birds[0].onTap();},react:()=>hero.onTap()});
  const template=createStoryScene({...metadata.scenes[0],renderScene:scene,...GARDEN_POSE,orbitGround:gardenGround,lookUpLimit:60});
  // The castle is merged on its own (castle.js), in its own coordinates.
  // The larger mesh savings come from the nearby cast and garden scenery.
  castle.removeFromParent();
  mergeColoredParts(THREE,scene);
  scene.add(castle);
  function restore(){
    for(const rabbit of rabbits) rabbit.object.visible=true;
    action.reset();storyTap.reset();things.forEach(t=>t.reset());hero.update(0);
  }
  const film=createRoyalGardenFilm({hero,birds,rabbits,sound,reset:restore});
  const reset=()=>film.reset();
  reset();
  return Object.assign(template.complete({music:GARDEN_MUSIC,tapTargets:[{...hero,onTap:storyTap.onTap,cinematic:storyTap.cinematic},...rabbits,...birds,fountain,...staff].map(toTapTarget),
    update(dt){
      if(action.active){const u=action.update(dt);if(action.active){Object.assign(hero.travel,{weight:1,x:0,z:0,yaw:.2*hold(u,[.3,5.4],1),wave:hold(u,[.5,3.1],.8),bow:hold(u,[3,5.4],.75)});if(action.passed(2.7))rabbits.forEach(r=>r.onTap());}}
      things.forEach(t=>t.update(dt));
    },reset}),{watch:film});
}
