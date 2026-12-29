import { createMagicMirrorFilm } from './magic-mirror-watch.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import {  createActionClock, createStoryTap, hold } from '../../core/story-timeline.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createQueen } from './queen.js';
import { createMirrorRoom, createMagicMirror } from './mirror-room.js';
import { createStorySound } from './audio.js';
import { GARDEN_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export const MIRROR_POSE={position:[0,2.85,4.8],target:[-.15,1.65,-1.35]};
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
  const pose={}, replay=createActionClock(MIRROR_REPLAY.duration);
  const storyTap=createStoryTap({plan:MIRROR_REPLAY,ready:()=>!film.playing&&!replay.active&&!reducedMotion(),playing:()=>replay.active,
    start(){replay.start();sound('mirror');},react:()=>mirror.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='magic-mirror'),renderScene:scene,...MIRROR_POSE,turnLimit:.48,lookUpLimit:24,lookDownLimit:35,orbitGround:mirrorGround});
  mergeColoredParts(THREE,scene);
  function update(dt){
    const u=replay.update(dt);
    let {ask=0,magic=0,reveal=0,shock=0,resent=0}=pose;
    if(u>=0){ask=hold(u,[0,1.2],.70);magic=hold(u,[.4,5.6],.6);reveal=hold(u,[1.65,5.0],.6);shock=hold(u,[3.1,4.6],.7);resent=hold(u,[4.75,6.7],.7);if(replay.passed(1.8))sound('reveal');}
    queen.update(dt,{ask,shock,resent});mirror.update(dt,{magic,reveal});fire.update(dt);
  }
  const film=createMagicMirrorFilm({pose,sound,reset:restore});
  function reset(){film.reset();}
  function restore(){
    Object.assign(pose,{ask:0,magic:0,reveal:0,shock:0,resent:0});
    replay.reset();storyTap.reset();queen.reset();mirror.reset();fire.reset();update(0);}
  reset();
  // Reuse the story's established original chamber music.
  return Object.assign(template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[queen,{...mirror,onTap:storyTap.onTap,cinematic:storyTap.cinematic},fire].map(toTapTarget)}),{watch:film});
}
