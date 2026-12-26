import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko,createLumi } from './characters.js';
import { createSteamModel,STEAM_LAYOUT } from './steam-model.js';
import { createSteamPlant } from './steam-plant.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const STEAM_POSE=Object.freeze({position:[-5.4,6.8,11.8],target:[-.25,1.9,.35],framing:{far:FAR},lookUpLimit:70});
export const STEAM_STEPS=Object.freeze({heat:1.3,steam:3.1,power:6.3,cooling:7.5,settle:13.4});
const S=STEAM_STEPS,L=STEAM_LAYOUT;
export function steamGround(x,z){
  if(x>-6.15&&x<-1.7&&Math.abs(z)<1.35)return 4.9;
  if(x>-2.65&&x<3.7&&Math.abs(z)<1.4)return 3.45;
  if(Math.abs(x-4.75)<.65&&Math.abs(z)<.65)return 2.78;
  if(Math.abs(x+1)<1.5&&Math.abs(z+2.7)<.8)return 1.6;
  if(Math.abs(z+7.3)<.3&&Math.abs(x)<23)return 1.15;
  if(Math.abs(x)<10&&Math.abs(z+23)<6.5)return 7.15;
  if(Math.hypot(x+18,z+20)<5.3||Math.hypot(x-17,z+23)<5.3)return 13.5;
  return .17;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const STEAM_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[-.4,2.5,-3.4],-.35,18,9),
  key(2.4,[-4.2,2.35,0],-.35,8.9,4.2),
  key(4.7,[-2.2,2.8,0],-.2,8.5,3.6),
  key(7.1,[1.6,2.1,0],-.15,9.0,4.0),
  key(9.5,[-.1,1.65,-1.3],.35,11.5,5.7),
  key(11.8,[-.25,1.9,.35],-.35,12.5,4.9),
]});
export const STEAM_CINEMATIC=Object.freeze({duration:9.8,absolute:true,fromPose:true,keys:[
  key(2.2,[-4.3,2.25,0],-.32,8.7,4.1),
  key(4.65,[-1.5,2.4,0],-.12,8.75,3.9),
  key(7.2,[1.5,2.0,0],.2,9.4,4.4),
]});
function reaction(){
  let age=3,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.6],.7);level+=Math.max(-dt*2.5,Math.min(dt*2.5,want-level));return level;},reset(){age=3;level=0;}};
}

export function createSteamScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='steampower'),...STEAM_POSE,orbitGround:steamGround,renderScene:scene,intro:STEAM_INTRO});
  const kit=createKit(THREE,scene);
  setupSceneLighting(THREE,scene,{sky:0xcfe7ed,fog:[48,120],hemisphere:[0xe7f6ff,0xb3bba2,2.05],sun:{color:0xffe6be,intensity:2.05,position:[-8,14,9]}});
  const plant=createSteamPlant(THREE,scene,kit),model=createSteamModel(THREE,scene,kit);
  const niko=createNiko(THREE,scene,L.niko),lumi=createLumi(THREE,scene,kit,L.lumi);
  niko.object.position.y=.07;lumi.object.position.y=.07;niko.object.rotation.y=-.4;lumi.object.rotation.y=-.35;
  const sound=createStorySound(audio),react=Object.fromEntries(['steam-heat','steam-turbine','steam-generator','steam-condenser','niko','lumi'].map(id=>[id,reaction()]));
  const cue={'steam-heat':'steam','steam-turbine':'turbine','steam-generator':'generated','steam-condenser':'water',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cue[id]);};
  const clock=createStoryClock({settle:S.settle,reducedMotion}),action=createActionClock(STEAM_CINEMATIC.duration);
  const story=createStoryTap({plan:STEAM_CINEMATIC,ready:()=>clock.settled&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('steam-heat')});
  function update(dt){
    const t=clock.update(dt),n=action.update(dt);
    let heat=1,flow=1,power=1,cooling=1,look=0,hello=0;
    if(!clock.settled){
      heat=smooth(span(t,[S.heat,S.heat+1.0]));flow=smooth(span(t,[S.steam,S.steam+1.0]));
      power=smooth(span(t,[S.power,S.power+.9]));cooling=smooth(span(t,[S.cooling,S.cooling+1.0]));
      look=hold(t,[1.3,9.7],.7);hello=hold(t,[10.4,12],.7);
      if(clock.passed(.45))sound('hello');
      if(clock.passed(S.heat))sound('heat');
      if(clock.passed(S.steam))sound('steam');
      if(clock.passed(4.7))sound('turbine');
      if(clock.passed(S.power))sound('generated');
      if(clock.passed(S.cooling))sound('water');
      if(clock.passed(10.4))sound('cheer');
    }else if(action.active){
      heat=1-smooth(span(n,[.05,1.15]))+smooth(span(n,[2.05,3.1]));
      flow=1-smooth(span(n,[.05,1.35]))+smooth(span(n,[3.35,4.35]));
      power=1-smooth(span(n,[.5,1.7]))+smooth(span(n,[5.7,6.7]));
      cooling=1-smooth(span(n,[.5,1.7]))+smooth(span(n,[6.8,7.6]));
      look=hold(n,[2.1,7.7],.7);hello=hold(n,[8.0,8.9],.7);
      if(action.passed(2.05))sound('heat');
      if(action.passed(3.35))sound('steam');
      if(action.passed(4.5))sound('turbine');
      if(action.passed(5.7))sound('generated');
      if(action.passed(6.8))sound('water');
    }
    const h=react['steam-heat'].update(dt),r=react['steam-turbine'].update(dt),g=react['steam-generator'].update(dt),c=react['steam-condenser'].update(dt);
    if(clock.settled&&!action.active){
      heat*=1-.60*h;flow*=1-.60*h-.25*r;power*=1-.60*h-.25*r-.25*g;cooling*=1-.6*c;
    }
    model.update(reducedMotion()?0:dt,{heat,flow,power,cooling,immediate:reducedMotion()});
    plant.update(reducedMotion()?0:dt);
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});lumi.update(dt,Math.max(look*.7,react.lumi.update(dt)));
  }
  function reset(){clock.reset();action.reset();story.reset();model.reset();plant.reset();niko.reset();lumi.reset();for(const x of Object.values(react))x.reset();update(0);}
  mergeRigidParts(THREE,scene);reset();
  const targets=model.targets.map(t=>t.id==='steam-heat'?{...t,cinematic:story.cinematic,onTap:story.onTap}:{...t,onTap:tap(t.id)});
  return template.complete({update,reset,music:MUSIC.hydro,tapTargets:[...targets,{...niko,onTap:tap('niko')},{...lumi,onTap:tap('lumi')}].map(toTapTarget)});
}
