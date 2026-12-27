import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, createActionClock, createStoryTap, hold } from '../../core/story-timeline.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createQueen } from './queen.js';
import { createMirrorRoom, createMagicMirror } from './mirror-room.js';
import { createStorySound } from './audio.js';
import { GARDEN_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export const MIRROR_POSE={position:[0,2.85,4.8],target:[-.15,1.65,-1.35]};
export const MIRROR_STEPS={ask:[.55,3.05],magic:[2.5,8.85],reveal:[4.45,8.4],shock:[5.6,7.7],resent:[7.5,10.3],settle:12};
export const MIRROR_INTRO={duration:12,absolute:true,keys:[
  {t:0,look:[-.20,1.65,-1.45],angle:.03,distance:6.0,height:1.45},
  {t:2.4,look:[-.80,1.55,-1.85],angle:-.20,distance:4.7,height:.85},
  {t:4.7,look:[.95,2.05,-2.75],angle:.14,distance:3.8,height:.45},
  {t:7.1,look:[-.22,1.72,-1.75],angle:.23,distance:4.7,height:.65},
  {t:9.5,look:[-1.05,1.56,-.87],angle:.37,distance:3.7,height:.65},
]};
export const MIRROR_REPLAY={duration:7.6,absolute:true,fromPose:true,keys:[
  {t:1.5,look:[.95,2.04,-2.75],angle:.12,distance:3.5,height:.55},
  {t:4.3,look:[.95,2.04,-2.75],angle:.04,distance:3.5,height:.55},
  {t:5.8,look:[-.4,1.6,-1.1],angle:.33,distance:4.4,height:.65},
]};
export const mirrorGround=()=>.10;

export function createMagicMirrorScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xb3d6e6,hemisphere:[0xf9e9df,0x765f80,2.0],sun:{color:0xffe3ba,intensity:2.15,position:[-4,7,5]}});
  const sound=createStorySound(audio),fire=createMirrorRoom(THREE,scene,kit,sound);
  const queen=createQueen(THREE,scene,kit,{x:-1.20,z:-.87,yaw:1.95,sound});
  const mirror=createMagicMirror(THREE,scene,kit,sound);
  const clock=createStoryClock({settle:MIRROR_STEPS.settle,reducedMotion}),replay=createActionClock(MIRROR_REPLAY.duration);
  const storyTap=createStoryTap({plan:MIRROR_REPLAY,ready:()=>clock.settled&&!replay.active&&!reducedMotion(),playing:()=>replay.active,
    start(){replay.start();sound('mirror');},react:()=>mirror.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='magic-mirror'),renderScene:scene,...MIRROR_POSE,intro:MIRROR_INTRO,turnLimit:.48,lookUpLimit:24,lookDownLimit:35,orbitGround:mirrorGround});
  mergeColoredParts(THREE,scene);
  function update(dt){
    const t=clock.update(dt),u=replay.update(dt),S=MIRROR_STEPS,playing=!clock.settled;
    let ask=0,magic=0,reveal=0,shock=0,resent=0;
    if(playing){ask=hold(t,S.ask,.75);magic=hold(t,S.magic,.65);reveal=hold(t,S.reveal,.65);shock=hold(t,S.shock,.75);resent=hold(t,S.resent,.75);
      if(clock.passed(.8))sound('queen');if(clock.passed(3))sound('mirror');if(clock.passed(5.1))sound('reveal');
    }else if(u>=0){ask=hold(u,[0,1.2],.70);magic=hold(u,[.4,5.6],.6);reveal=hold(u,[1.65,5.0],.6);shock=hold(u,[3.1,4.6],.7);resent=hold(u,[4.75,6.7],.7);if(replay.passed(1.8))sound('reveal');}
    queen.update(dt,{ask,shock,resent});mirror.update(dt,{magic,reveal});fire.update(dt);
  }
  function reset(){clock.reset();replay.reset();storyTap.reset();queen.reset();mirror.reset();fire.reset();update(0);}
  reset();
  // Reuse the story's established original chamber music.
  return template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[queen,{...mirror,onTap:storyTap.onTap,cinematic:storyTap.cinematic},fire].map(toTapTarget)});
}
