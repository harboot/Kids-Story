import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko,createLumi } from './characters.js';
import { createTownModel,TOWN_LAYOUT } from './town-model.js';
import { createTownWorld } from './town-world.js';
import { createTownFilm } from './town-watch.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const TOWN_POSE=Object.freeze({position:[-4.1,6.3,12.1],target:[0,1.8,1.25],framing:{far:FAR},lookUpLimit:70});
export const TOWN_STEPS=Object.freeze({street:1.75,buildings:3.6,traffic:5.5,pump:7.2,settle:13.5});
const S=TOWN_STEPS,L=TOWN_LAYOUT;
export function townGround(x,z){
  if(Math.abs(x+8.7)<2.62&&Math.abs(z)<2.1)return 4.30;
  if(Math.abs(x+8.5)<2.6&&Math.abs(z-6.3)<2.3)return 3.35;
  if(Math.abs(x-12.2)<2.1&&Math.abs(z-3.1)<1.92)return 3.8;
  if(Math.abs(x-12.6)<2.05&&Math.abs(z-8.1)<1.85)return 3.65;
  for(const [a,b,w,d,h] of [[-11.1,-10.7,2.7,2.2,6],[-5.4,-11.5,2.7,2.55,8.1],[.8,-11.6,2.9,2.5,9.3],[13.1,-11.1,2.6,2.4,6.4]])if(Math.abs(x-a)<w&&Math.abs(z-b)<d)return h;
  for(const [a,b] of [[-4.1,-2.15],[4.1,-2.15],[-4.6,5.55],[4.2,5.55],[-10.3,-7.85],[13.9,-7.85],[11.3,4.35],[-11.5,6.15]])if(Math.hypot(x-a,z-b)<.55)return 3.4;
  if(Math.hypot(x,z-.1)<2.45)return 2.4;
  if(Math.abs(x-7.2)<3.1&&Math.abs(z+5.5)<3.45)return 3.3;
  if(z<-26.0&&z>-44.0&&Math.abs(x)<43)return 15.3;
  return .20;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const TOWN_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[.0,2.3,-3.2],-.20,23,13.5),
  key(2.65,[-3.1,1.95,-.15],-.22,11.7,4.7),
  key(5.0,[-7.0,2.25,2.9],-.05,9.7,4.0),
  key(7.3,[5.5,2.0,-3.0],.18,10.8,5.2),
  key(10.1,[.3,1.7,1.6],-.1,9.3,3.6),
  key(12.0,[0,1.8,1.25],-.34,11.7,4.5),
]});
export const TOWN_CINEMATIC=Object.freeze({duration:10.0,absolute:true,fromPose:true,keys:[
  key(2.0,[-3.1,2.1,-.2],-.18,11.7,5.4),
  key(4.2,[-6.8,2.1,2.5],.02,10.3,4.7),
  key(6.5,[5.4,2.1,-2.8],.15,11.1,5.3),
  key(8.25,[.2,1.8,1.4],-.28,10.0,3.9),
]});
function reaction(){
  let age=3,level=0;return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.6],.7);level+=Math.max(-dt*2.5,Math.min(dt*2.5,want-level));return level;},reset(){age=3;level=0;}};
}
export function createTownScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='townpower'),...TOWN_POSE,orbitGround:townGround,renderScene:scene});
  const kit=createKit(THREE,scene);
  const {hemisphere,sun}=setupSceneLighting(THREE,scene,{sky:0x1c2944,fog:[40,110],fogColor:0x27364e,hemisphere:[0xb5caff,0x59677d,.65],sun:{color:0xa6bbeb,intensity:.37,position:[-10,13,5]}});
  const world=createTownWorld(THREE,scene,kit),model=createTownModel(THREE,scene,kit);
  const niko=createNiko(THREE,scene,L.niko),lumi=createLumi(THREE,scene,kit,L.lumi);
  niko.object.position.y=.15;lumi.object.position.y=.15;niko.object.rotation.y=-.3;lumi.object.rotation.y=-.25;
  const sound=createStorySound(audio),react=Object.fromEntries(['town-lamps','town-clinic','town-shop','town-home','town-traffic','town-fountain','niko','lumi'].map(id=>[id,reaction()]));
  const cue={'town-lamps':'restore','town-clinic':'generated','town-shop':'restore','town-home':'restore','town-traffic':'traffic','town-fountain':'water',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();if(id==='town-traffic')model.requestSignal(reducedMotion());sound(cue[id]);};
  let storyTime=0,passed=()=>false;
  const film=createTownFilm({resetPose,render(t,cues){storyTime=t;passed=cues;}}),action=createActionClock(TOWN_CINEMATIC.duration);
  const story=createStoryTap({plan:TOWN_CINEMATIC,ready:()=>!film.playing&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('town-lamps')});
  function update(dt){
    const t=storyTime,n=action.update(dt);
    let street=1,buildings=1,trafficPower=1,pump=1,look=0,hello=0;
    if(!!film.playing){
      street=smooth(span(t,[S.street,S.street+.9]));buildings=smooth(span(t,[S.buildings,S.buildings+.9]));
      trafficPower=smooth(span(t,[S.traffic,S.traffic+.75]));pump=smooth(span(t,[S.pump,S.pump+1.0]));
      look=hold(t,[1.7,9.4],.7);hello=hold(t,[10.5,12.1],.7);
      if(passed(.45))sound('hello');
      if(passed(S.street))sound('restore');
      if(passed(S.buildings))sound('generated');
      if(passed(S.traffic))sound('traffic');
      if(passed(S.pump))sound('water');
      if(passed(10.5))sound('cheer');
    }else if(action.active){
      street=1-smooth(span(n,[.04,.7]))+smooth(span(n,[1.6,2.35]));
      buildings=1-smooth(span(n,[.08,.9]))+smooth(span(n,[3.0,3.9]));
      trafficPower=1-smooth(span(n,[.10,1]))+smooth(span(n,[5.05,5.85]));
      pump=1-smooth(span(n,[.12,1.05]))+smooth(span(n,[6.7,7.5]));
      look=hold(n,[1.5,8.1],.7);hello=hold(n,[8.3,9.1],.7);
      if(action.passed(1.6))sound('restore');
      if(action.passed(3.0))sound('generated');
      if(action.passed(5.05))sound('traffic');
      if(action.passed(6.7))sound('water');
    }
    const lights=react['town-lamps'].update(dt),clinic=react['town-clinic'].update(dt),shop=react['town-shop'].update(dt),home=react['town-home'].update(dt),fountain=react['town-fountain'].update(dt);
    if(!film.playing&&!action.active){street*=1-.65*lights;pump*=1-.70*fountain;}
    passed=()=>false;
    model.update(reducedMotion()?0:dt,{street,buildings,trafficPower,pump,clinicOn:1-.65*clinic,shopOn:1-.84*shop,homeOn:1-.86*home,immediate:reducedMotion()});
    react['town-traffic'].update(dt);
    world.update(street,buildings);
    hemisphere.intensity=.30+.39*Math.max(street,buildings);sun.intensity=.19+.18*Math.max(street,buildings);
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});lumi.update(dt,Math.max(look*.7,react.lumi.update(dt)));
  }
  function resetPose(){storyTime=0;passed=()=>false;action.reset();story.reset();model.reset();niko.reset();lumi.reset();for(const r of Object.values(react))r.reset();update(0);}
  function reset(){film.reset();resetPose();}
  mergeRigidParts(THREE,scene);reset();
  const targets=model.targets.map(t=>t.id==='town-lamps'?{...t,cinematic:story.cinematic,onTap:story.onTap}:{...t,onTap:tap(t.id)});
  return { ...template.complete({update,reset,music:MUSIC.townpower,tapTargets:[...targets,{...niko,onTap:tap('niko')},{...lumi,onTap:tap('lumi')}].map(toTapTarget)}),watch:film };
}
