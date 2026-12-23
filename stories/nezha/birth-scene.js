import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { createCharacter } from './characters.js';
import { createBirthPearl } from './birth.js';
import { createChentang,createKoiPond,createLantern,createBell,estateGround } from './chentang.js';
import { createVillager } from './villagers.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {estateGround};
export const BIRTH_STEPS=Object.freeze({glow:2.1,open:[3.4,6.7],welcome:[6.8,9.4],settle:12});
export const BIRTH_INTRO=Object.freeze({duration:12,absolute:true,keys:[
  {t:0,look:[0,1.3,-2],angle:.28,distance:9.4,height:5.5},
  {t:3,look:[0,1.1,0],angle:.17,distance:5.0,height:2.1},
  {t:6.4,look:[0,1.65,0],angle:-.06,distance:3.2,height:1.2},
  {t:9.2,look:[0,1.7,0],angle:-.23,distance:5.4,height:2.4},
]});
export const BIRTH_TAP=Object.freeze({duration:4.6,fromPose:true,absolute:true,keys:[
  {t:1.4,look:[0,1.4,0],angle:.04,distance:3.8,height:1.6},
  {t:3.0,look:[0,1.72,0],angle:.12,distance:3.7,height:1.45},
]});

export function createBirthScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xe3ecf0,fog:[26,62],fogColor:0xdbe7e6,hemisphere:[0xffedd1,0x7b9280,2.1],sun:{color:0xffe0aa,intensity:2.35,position:[7,10,5]}});
  createChentang(THREE,scene,kit,{estate:true});
  const sound=createStorySound(audio);
  const pearl=createBirthPearl(THREE,kit,scene,{sound});
  const father=createCharacter(THREE,scene,kit,'li-jing',{x:-1.9,z:.2,yaw:.42,sound});
  const mother=createCharacter(THREE,scene,kit,'lady-yin',{x:1.9,z:.2,yaw:-.42,sound});
  const gardener=createVillager(THREE,kit,scene,{id:'gardener',x:-5,z:-2,role:'gardener',variant:3,sound,
    path:[[-5,0,-2],[-4.4,0,-4.7],[-6.3,0,-5.8],[-7.2,0,-3.8]]});
  const maid=createVillager(THREE,kit,scene,{id:'maid',x:5.8,z:-3,role:'porter',variant:1,sound,
    path:[[5.8,0,-3],[7,0,-4.4],[5,0,-5.5],[4.6,0,-3.8]]});
  const pond=createKoiPond(THREE,kit,scene,{x:-4.4,z:3.6,sound});
  const lantern=createLantern(THREE,kit,scene,{id:'courtyard-lantern',x:4.5,z:3.8,sound});
  const bell=createBell(THREE,kit,scene,{x:4.7,z:-2.0,sound});
  const things=[pearl,father,mother,gardener,maid,pond,lantern,bell];
  const clock=createStoryClock({settle:BIRTH_STEPS.settle,reducedMotion,onSettle(){
    pearl.setOpening(1);father.travel.wave=mother.travel.wave=0;
  }});
  // A tap replay gently closes/reopens the petals (the baby is always unharmed).
  // Reduced motion jumps directly to the revealed state.
  const replay=createActionClock(4.6,{onEnd(){pearl.setOpening(1);}});
  const tap=createStoryTap({plan:BIRTH_TAP,ready:()=>clock.settled&&!pearl.busy&&!replay.active&&!reducedMotion(),playing:()=>replay.active,
    start(){replay.start();sound('magic');},react:()=>pearl.onTap()});
  const template=createStoryScene({...metadata.scenes[0],renderScene:scene,position:[0,2.65,5.0],target:[0,1.35,.1],intro:BIRTH_INTRO,lookUpLimit:55,orbitGround:estateGround});
  mergeRigidParts(THREE,scene);
  return template.complete({music: MUSIC.birth,tapTargets:[{...pearl,cinematic:tap.cinematic,onTap:tap.onTap},father,mother,gardener,maid,pond,lantern,bell].map(toTapTarget),
    update(dt){
      const t=clock.update(dt);
      if(!clock.settled){
        pearl.setOpening(smooth(span(t,BIRTH_STEPS.open)));
        if(clock.passed(BIRTH_STEPS.glow))pearl.onTap();
        if(clock.passed(BIRTH_STEPS.open[0]))sound('birth');
        father.travel.wave=mother.travel.wave=hold(t,BIRTH_STEPS.welcome,.8);
        if(clock.passed(BIRTH_STEPS.welcome[0]))sound('greet');
      }
      if(replay.active){const u=replay.update(dt);if(replay.active)pearl.setOpening(u<1.4?1-smooth(u/1.4):smooth((u-1.4)/1.9));}
      for(const thing of things)thing.update(dt);
    },
    reset(){clock.reset();replay.reset();tap.reset();for(const thing of things)thing.reset();}});
}
