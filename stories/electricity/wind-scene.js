import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko,createLumi } from './characters.js';
import { createWindFarm,FARM_LAYOUT } from './wind-farm.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const WIND_POSE=Object.freeze({position:[10.8,8.6,16.3],target:[0,4.3,0],framing:{far:FAR},lookUpLimit:75});
export const WIND_STEPS=Object.freeze({breeze:2.1,power:6.5,settle:13.4});
const S=WIND_STEPS;
export function windGround(x,z){
  if(Math.hypot(x,z)<1.25)return 11;
  if(x>3.8&&x<5.9&&z>2.5&&z<4.7)return 3.6;
  if(x>5.9&&x<10.6&&z>-4.6&&z<-.95)return 2.3;
  if(x>-5.5&&x<-.2&&z>4.0&&z<7.7)return 2.15;
  for(const [a,b] of [[-13,-13],[13,-14],[-26,-25],[1,-31],[29,-29],[-32,8],[27,15]])if(Math.hypot(x-a,z-b)<1.4)return 12.7;
  return .15;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const WIND_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[0,4.2,-3],.40,21.0,9.2),
  key(2.8,[2.8,3.4,2.6],.5,14.6,5.4),
  key(5.3,[0,7.0,.3],.62,13,2.8),
  key(7.9,[0,7.1,-.25],1.02,11.8,2.4),
  key(10.5,[4.5,3.1,-.1],.68,17,5.6),
  key(12.1,[0,4.1,0],.58,19,4.8),
]});
export const WIND_CINEMATIC=Object.freeze({duration:9.2,fromPose:true,absolute:true,keys:[
  key(2.4,[0,6.8,.4],.58,13.5,3.0),
  key(5.0,[0,7.0,-.1],1.0,12,2.4),
  key(7.1,[4,3.6,-.7],.65,17,5.1),
]});
function reaction(){
  let age=3,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.55],.7);level+=Math.max(-dt*2.5,Math.min(dt*2.5,want-level));return level;},reset(){age=3;level=0;}};
}

export function createWindScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='windpower'),...WIND_POSE,orbitGround:windGround,renderScene:scene,intro:WIND_INTRO});
  const kit=createKit(THREE,scene);
  setupSceneLighting(THREE,scene,{sky:0xc6e6f4,fog:[50,120],hemisphere:[0xe3f4ff,0xb0c58c,2.05],sun:{color:0xffebc6,intensity:2.1,position:[-8,14,8]}});
  const farm=createWindFarm(THREE,scene,kit);
  const niko=createNiko(THREE,scene,FARM_LAYOUT.niko),lumi=createLumi(THREE,scene,kit,FARM_LAYOUT.lumi);
  niko.object.rotation.y=.35;lumi.object.rotation.y=.35;
  const sound=createStorySound(audio),react=Object.fromEntries(['wind-turbine','wind-generator','windsock','wind-station','niko','lumi'].map(id=>[id,reaction()]));
  const cue={'wind-turbine':'turbine','wind-generator':'generated',windsock:'breeze','wind-station':'restore',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cue[id]);};
  const clock=createStoryClock({settle:S.settle,reducedMotion}),action=createActionClock(WIND_CINEMATIC.duration);
  const story=createStoryTap({plan:WIND_CINEMATIC,ready:()=>clock.settled&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('wind-turbine')});
  function update(dt){
    const t=clock.update(dt),n=action.update(dt);
    let wind=.78,power=.95,look=0,hello=0;
    if(!clock.settled){
      wind=.78*smooth(span(t,[S.breeze,S.breeze+1.5]));
      power=smooth(span(t,[S.power,S.power+.9]));
      look=hold(t,[2.1,9.2],.7);hello=hold(t,[10,11.6],.7);
      if(clock.passed(.45))sound('hello');
      if(clock.passed(S.breeze))sound('breeze');
      if(clock.passed(4.2))sound('turbine');
      if(clock.passed(S.power))sound('generated');
      if(clock.passed(10.3))sound('cheer');
    }else if(action.active){
      wind=.78*(1-smooth(span(n,[.10,1.2]))+smooth(span(n,[2.2,3.6])));
      power=.95*(1-smooth(span(n,[.15,1.2]))+smooth(span(n,[5.1,6.1])));
      look=hold(n,[2.2,6.9],.7);hello=hold(n,[7.1,8.1],.7);
      if(action.passed(2.2))sound('breeze');
      if(action.passed(3.6))sound('turbine');
      if(action.passed(5.1))sound('generated');
    }
    const gust=Math.max(react['wind-turbine'].update(dt),react.windsock.update(dt));
    const gen=react['wind-generator'].update(dt),station=react['wind-station'].update(dt);
    if(clock.settled&&!action.active)wind=Math.min(1,wind+.22*gust);
    // Output is illustrative; no bright operating indicators without wind and a turning rotor.
    power=Math.min(power,wind/.75)*Math.min(1,.86+.14*gen+.14*station);
    farm.update(dt,wind,power,reducedMotion());
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});
    lumi.update(dt,Math.max(look*.70,react.lumi.update(dt)));
  }
  function reset(){clock.reset();action.reset();story.reset();farm.reset();niko.reset();lumi.reset();for(const r of Object.values(react))r.reset();update(0);}
  mergeRigidParts(THREE,scene);reset();
  const targets=[...farm.hero.targets,...farm.targets].map(t=>t.id==='wind-turbine'?{...t,cinematic:story.cinematic,onTap:story.onTap}:{...t,onTap:tap(t.id)});
  return template.complete({update,reset,music:MUSIC.wind,tapTargets:[...targets,{...niko,onTap:tap('niko')},{...lumi,onTap:tap('lumi')}].map(toTapTarget)});
}
