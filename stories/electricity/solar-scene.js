import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko,createLumi } from './characters.js';
import { createSolarModel,SOLAR_LAYOUT } from './solar-model.js';
import { createSolarFarm,SOLAR_ROWS } from './solar-farm.js';
import { createSolarFilm } from './solar-watch.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const SOLAR_POSE=Object.freeze({position:[-7.9,6.3,9.6],target:[.35,1.5,.35],framing:{far:FAR},lookUpLimit:75});
export const SOLAR_STEPS=Object.freeze({sun:2.7,power:5.0,settle:13.2});
const S=SOLAR_STEPS,L=SOLAR_LAYOUT;
export function solarGround(x,z){
  if(Math.abs(x)<3.25&&Math.abs(z+1)<1.75)return 2.8;
  if(Math.abs(x-L.inverter.x)<.8&&Math.abs(z-L.inverter.z)<.8)return 1.85;
  if(Math.hypot(x-L.lamp.x,z-L.lamp.z)<.55)return 2.75;
  if(Math.abs(z+5.7)<.28&&Math.abs(x)<25.5)return 1.05;
  for(const [a,b] of SOLAR_ROWS)if(Math.abs(x-a)<3.1&&Math.abs(z-b)<1.7)return 2.65;
  return .15;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const SOLAR_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[-7,11,2],1.65,18,-5),
  key(2.5,[0,2.15,-1],.55,13,5.3),
  key(5,[0,2.0,-.8],-.35,8.6,4.7),
  key(7.5,[3.15,1.5,-.5],-.38,9.4,4.2),
  key(10.2,[1,1.3,2.1],-.70,9.5,3.4),
  key(11.9,[.35,1.5,.35],-.73,12.2,4.8),
]});
export const SOLAR_CINEMATIC=Object.freeze({duration:9.2,absolute:true,fromPose:true,keys:[
  key(2.2,[0,2.05,-1],-.32,9.6,5.1),
  key(4.7,[0,2.0,-.6],-.55,8.8,4.6),
  key(7.0,[3.7,1.6,.4],-.72,9.7,4.3),
]});
function reaction(){
  let age=3,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.55],.7);level+=Math.max(-dt*2.7,Math.min(dt*2.7,want-level));return level;},reset(){age=3;level=0;}};
}

export function createSolarScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='solarpower'),...SOLAR_POSE,orbitGround:solarGround,renderScene:scene});
  const kit=createKit(THREE,scene),lighting=setupSceneLighting(THREE,scene,{sky:0xc9e9f4,fog:[48,115],hemisphere:[0xe6f4ff,0xc0c88a,2.05],
    sun:{color:0xffe5ac,intensity:2.15,position:[-13.4,13.4,6.4]}});
  const farm=createSolarFarm(THREE,scene,kit),model=createSolarModel(THREE,scene,kit);
  const niko=createNiko(THREE,scene,L.niko),lumi=createLumi(THREE,scene,kit,L.lumi);
  niko.object.rotation.y=-.53;lumi.object.rotation.y=-.4;
  const sound=createStorySound(audio),react=Object.fromEntries(['solar-panel','solar-inverter','solar-lamp','niko','lumi'].map(id=>[id,reaction()]));
  const cue={'solar-panel':'sunlight','solar-inverter':'generated','solar-lamp':'lamp',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cue[id]);};
  let storyTime=0,passed=()=>false;
  const film=createSolarFilm({resetPose,render(t,cues){storyTime=t;passed=cues;}}),action=createActionClock(SOLAR_CINEMATIC.duration);
  const story=createStoryTap({plan:SOLAR_CINEMATIC,ready:()=>!film.playing&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('solar-panel')});
  function update(dt){
    const t=storyTime,n=action.update(dt);
    let shade=0,light=1,power=1,look=0,hello=0;
    // Clouds reduce, not eliminate, solar generation. The lamp brightens after the panel.
    if(!!film.playing){
      shade=1-smooth(span(t,[S.sun,S.sun+1.5]));
      light=.14+.86*(1-shade);power=Math.min(light,.14+.86*smooth(span(t,[S.power,S.power+.9])));
      look=hold(t,[2,8.6],.7);hello=hold(t,[10,11.6],.7);
      if(passed(.45))sound('hello');
      if(passed(S.sun))sound('sunlight');
      if(passed(S.power))sound('generated');
      if(passed(10.1))sound('cheer');
    }else if(action.active){
      shade=smooth(span(n,[.1,1.7]))*(1-smooth(span(n,[3,4.5])));
      light=.14+.86*(1-shade);power=Math.min(light,.14+.86*(1-smooth(span(n,[.1,1.7]))+smooth(span(n,[5.0,6.0]))));
      look=hold(n,[1.8,6.8],.7);hello=hold(n,[7.1,8.1],.7);
      if(action.passed(3))sound('sunlight');
      if(action.passed(5))sound('generated');
    }
    const panel=react['solar-panel'].update(dt),inverter=react['solar-inverter'].update(dt),lamp=react['solar-lamp'].update(dt);
    if(!film.playing&&!action.active){
      shade=.50*panel;light=1-.86*shade;power=light;
    }
    passed=()=>false;
    farm.update(shade);
    lighting.sun.intensity=.45+1.7*light;lighting.hemisphere.intensity=1.22+.83*light;
    model.update(reducedMotion()?0:dt,{light,power,lampOn:1-.88*Math.max(lamp,.5*inverter),immediate:reducedMotion()});
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});
    lumi.update(dt,Math.max(look*.72,react.lumi.update(dt)));
  }
  function resetPose(){storyTime=0;passed=()=>false;action.reset();story.reset();model.reset();niko.reset();lumi.reset();for(const r of Object.values(react))r.reset();update(0);}
  function reset(){film.reset();resetPose();}
  mergeRigidParts(THREE,scene);reset();
  const targets=model.targets.map(t=>t.id==='solar-panel'?{...t,cinematic:story.cinematic,onTap:story.onTap}:{...t,onTap:tap(t.id)});
  return { ...template.complete({update,reset,music:MUSIC.solarpower,tapTargets:[...targets,{...niko,onTap:tap('niko')},{...lumi,onTap:tap('lumi')}].map(toTapTarget)}),watch:film };
}
