import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';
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
export const GARDEN_STEPS={walk:[.8,4.7],greet:[5.0,7.4],birds:5.5,rabbits:7.3,settle:12};
export const GARDEN_INTRO={duration:12,absolute:true,keys:[
  {t:0,look:[0,11,-32],angle:.1,distance:40,height:1}, // the castle on its hill
  {t:2,look:[0,6,-18],angle:.12,distance:27,height:4},
  {t:3.9,look:[0,1.1,0],angle:.22,distance:6.9,height:2.3},
  {t:6.6,look:[.7,1.2,.2],angle:.42,distance:5.5,height:1.7},
  {t:9.2,look:[.15,1.1,.3],angle:.30,distance:8.2,height:3.2},
]};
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
  const path=createPathMover([[0,0,-3.8],[.2,0,-2],[0,0,0]]);
  const clock=createStoryClock({settle:GARDEN_STEPS.settle,reducedMotion,onSettle(){resetTravel(hero.travel);}});
  const action=createActionClock(5.8,{onEnd(){resetTravel(hero.travel);}});
  const storyTap=createStoryTap({plan:GARDEN_CINEMATIC,ready:()=>clock.settled&&!hero.busy&&!action.active&&!reducedMotion(),playing:()=>action.active,
    start(){action.start();sound('hello');birds[0].onTap();},react:()=>hero.onTap()});
  const template=createStoryScene({...metadata.scenes[0],renderScene:scene,...GARDEN_POSE,intro:GARDEN_INTRO,orbitGround:gardenGround,lookUpLimit:60});
  // The castle is merged on its own (castle.js), in its own coordinates.
  // The larger mesh savings come from the nearby cast and garden scenery.
  castle.removeFromParent();
  mergeColoredParts(THREE,scene);
  scene.add(castle);
  const reset=()=>{clock.reset();action.reset();storyTap.reset();things.forEach(t=>t.reset());if(!reducedMotion())Object.assign(hero.travel,{weight:1,x:0,z:-3.8,yaw:0});hero.update(0);};
  reset();
  return template.complete({music:GARDEN_MUSIC,tapTargets:[{...hero,onTap:storyTap.onTap,cinematic:storyTap.cinematic},...rabbits,...birds,fountain,...staff].map(toTapTarget),
    update(dt){
      const t=clock.update(dt), S=GARDEN_STEPS;
      if(!clock.settled){const p=path.progress(smooth(span(t,S.walk)));
        Object.assign(hero.travel,{weight:1,x:p.position[0],z:p.position[2],yaw:.12,walk:hold(t,S.walk,.55),wave:hold(t,S.greet,.75),bow:hold(t,[7.1,9.4],.75)});
        if(clock.passed(5))sound('hello');
        if(clock.passed(S.birds))birds.forEach(b=>b.onTap());
        if(clock.passed(S.rabbits))rabbits.forEach(r=>r.onTap());
      }
      if(action.active){const u=action.update(dt);if(action.active){Object.assign(hero.travel,{weight:1,x:0,z:0,yaw:.2*hold(u,[.3,5.4],1),wave:hold(u,[.5,3.1],.8),bow:hold(u,[3,5.4],.75)});if(action.passed(2.7))rabbits.forEach(r=>r.onTap());}}
      things.forEach(t=>t.update(dt));
    },reset});
}
