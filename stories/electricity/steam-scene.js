import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko,createLumi } from './characters.js';
import { createSteamModel } from './steam-model.js';
import { createSteamPlant } from './steam-plant.js';
import { createSteamFilm } from './steam-watch.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const STEAM_POSE=Object.freeze({position:[-7.71,10.66,16.73],target:[-0.5,3.8,0.7],framing:{far:FAR},lookUpLimit:70});
export const STEAM_STEPS=Object.freeze({heat:1.3,steam:3.1,power:6.3,cooling:7.5,settle:13.4});
const S=STEAM_STEPS;
export function steamGround(x,z){
  const a=x/2,b=z/2;
  if(a>-6.15&&a<-1.7&&Math.abs(b)<1.35)return 9.8;
  if(a>-2.65&&a<3.7&&Math.abs(b)<1.4)return 6.9;
  if(Math.abs(a-4.75)<.65&&Math.abs(b)<.65)return 5.56;
  if(Math.abs(a+1)<1.5&&Math.abs(b+2.7)<.8)return 3.2;
  if(Math.abs(z+10.6)<.3&&Math.abs(x)<23)return 1.15;
  if(Math.abs(x)<10&&Math.abs(z+23)<6.5)return 7.15;
  if(Math.hypot(x+18,z+20)<5.3||Math.hypot(x-17,z+23)<5.3)return 13.5;
  return .17;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const STEAM_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[-0.8,5,-6.8],-.35,33.3,16.65),
  key(2.4,[-8.4,4.7,0],-.35,16.46,7.77),
  key(4.7,[-4.4,5.6,0],-.2,15.73,6.66),
  key(7.1,[3.2,4.2,0],-.15,16.65,7.4),
  key(9.5,[-0.2,3.3,-2.6],.35,21.28,10.55),
  key(11.8,[-0.5,3.8,0.7],-.423,17.58,6.86),
]});
export const STEAM_CINEMATIC=Object.freeze({duration:9.8,absolute:true,fromPose:true,keys:[
  key(2.2,[-8.6,4.5,0],-.32,16.09,7.58),
  key(4.65,[-3,4.8,0],-.12,16.19,7.21),
  key(7.2,[3,4,0],.2,17.39,8.14),
]});
function reaction(){
  let age=3,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.6],.7);level+=Math.max(-dt*2.5,Math.min(dt*2.5,want-level));return level;},reset(){age=3;level=0;}};
}

export function createSteamScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='steampower'),...STEAM_POSE,orbitGround:steamGround,renderScene:scene});
  const kit=createKit(THREE,scene);
  setupSceneLighting(THREE,scene,{sky:0xcfe7ed,fog:[48,120],hemisphere:[0xe7f6ff,0xb3bba2,2.05],sun:{color:0xffe6be,intensity:2.05,position:[-8,14,9]}});
  const plant=createSteamPlant(THREE,scene,kit),model=createSteamModel(THREE,scene,kit,{scale:2,detail:true});
  const niko=createNiko(THREE,scene,{x:-4.7,z:7.7}),lumi=createLumi(THREE,scene,kit,{x:-2.75,z:7.7});
  niko.object.position.y=.07;lumi.object.position.y=.07;niko.object.rotation.y=-.4;lumi.object.rotation.y=-.35;
  const sound=createStorySound(audio),react=Object.fromEntries(['steam-heat','steam-turbine','steam-generator','steam-condenser','niko','lumi'].map(id=>[id,reaction()]));
  const cue={'steam-heat':'steam','steam-turbine':'turbine','steam-generator':'generated','steam-condenser':'water',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cue[id]);};
  let storyTime=0,passed=()=>false;
  const film=createSteamFilm({resetPose,render(t,cues){storyTime=t;passed=cues;}}),action=createActionClock(STEAM_CINEMATIC.duration);
  const story=createStoryTap({plan:STEAM_CINEMATIC,ready:()=>!film.playing&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('steam-heat')});
  function update(dt){
    const t=storyTime,n=action.update(dt);
    let heat=1,flow=1,power=1,cooling=1,look=0,hello=0;
    if(!!film.playing){
      heat=smooth(span(t,[S.heat,S.heat+1.0]));flow=smooth(span(t,[S.steam,S.steam+1.0]));
      power=smooth(span(t,[S.power,S.power+.9]));cooling=smooth(span(t,[S.cooling,S.cooling+1.0]));
      look=hold(t,[1.3,9.7],.7);hello=hold(t,[10.4,12],.7);
      if(passed(.45))sound('hello');
      if(passed(S.heat))sound('heat');
      if(passed(S.steam))sound('steam');
      if(passed(4.7))sound('turbine');
      if(passed(S.power))sound('generated');
      if(passed(S.cooling))sound('water');
      if(passed(10.4))sound('cheer');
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
    if(!film.playing&&!action.active){
      heat*=1-.60*h;flow*=1-.60*h-.25*r;power*=1-.60*h-.25*r-.25*g;cooling*=1-.6*c;
    }
    passed=()=>false;
    model.update(reducedMotion()?0:dt,{heat,flow,power,cooling,immediate:reducedMotion()});
    plant.update(reducedMotion()?0:dt);
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});lumi.update(dt,Math.max(look*.7,react.lumi.update(dt)));
  }
  function resetPose(){storyTime=0;passed=()=>false;action.reset();story.reset();model.reset();plant.reset();niko.reset();lumi.reset();for(const x of Object.values(react))x.reset();update(0);}
  function reset(){film.reset();resetPose();}
  mergeRigidParts(THREE,scene);reset();
  const targets=model.targets.map(t=>t.id==='steam-heat'?{...t,cinematic:story.cinematic,onTap:story.onTap}:{...t,onTap:tap(t.id)});
  return { ...template.complete({update,reset,music:MUSIC.steampower,tapTargets:[...targets,{...niko,onTap:tap('niko')},{...lumi,onTap:tap('lumi')}].map(toTapTarget)}),watch:film };
}
