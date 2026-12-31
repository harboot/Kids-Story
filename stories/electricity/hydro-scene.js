import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko, createLumi } from './characters.js';
import { createHydroModel } from './hydro-model.js';
import { createHydroValley } from './hydro-valley.js';
import { createHydroFilm } from './hydro-watch.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const HYDRO_LAYOUT=Object.freeze({niko:{x:-6.35,z:5.65},lumi:{x:-4.45,z:5.65}});
export const HYDRO_POSE=Object.freeze({position:[-6.6,5.5,8.3],target:[-1.35,1.95,.45],framing:{far:FAR},lookUpLimit:60});
export const HYDRO_STEPS=Object.freeze({gate:2.2,flow:3.3,power:6.7,settle:13.6});
const S=HYDRO_STEPS;
export function hydroGround(x,z){
  if(x>-9.6&&x<-6.6&&z>-8&&z<-5.4)return 4.9;
  if(z<-3.75&&z>-6.0&&Math.abs(x)<11.6) return 4;
  if(z< -6.0&&Math.abs(x)<25) return 3.4;
  if(Math.abs(x)<4&&Math.abs(z)<4.2) return 3.95;
  if(x>-9.9&&x<-3.2&&z>3.75&&z<7.9)return 2.2;
  if(x>8.5&&x<16&&z>2.8&&z<11)return 3.1;
  return 0;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const HYDRO_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[-.4,2,-2.8],-.48,17.6,9.1),
  key(2.8,[-1.4,2.2,-2.3],-.48,11.8,6.0),
  key(5.4,[-1.25,1.65,.1],-.85,8.9,4.5),
  key(7.9,[.85,1.8,.7],-.64,10.2,4.8),
  key(10.6,[4,1.8,2.1],-.55,15,7.1),
  key(12.3,[-1.35,1.95,.45],-.58,9.6,3.7),
]});
export const HYDRO_CINEMATIC=Object.freeze({duration:9.4,fromPose:true,absolute:true,keys:[
  key(2.1,[-1.4,2.6,-2.4],-.62,11.6,6),
  key(4.7,[-1.0,1.7,.3],-.86,9.5,4.9),
  key(7.1,[1.0,1.9,.5],-.60,10.5,5.1),
]});
function reaction(){
  let age=3,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.55],.7);level+=Math.max(-dt*2.7,Math.min(dt*2.7,want-level));return level;},reset(){age=3;level=0;}};
}

export function createHydroScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='hydropower'),...HYDRO_POSE,orbitGround:hydroGround,renderScene:scene});
  const kit=createKit(THREE,scene);
  setupSceneLighting(THREE,scene,{sky:0xbadfeb,fog:[45,115],hemisphere:[0xe1f2ff,0xa3bc82,2.1],
    sun:{color:0xffe3b2,intensity:2.0,position:[-9,13,7]}});
  const valley=createHydroValley(THREE,scene,kit),model=createHydroModel(THREE,scene,kit);
  const niko=createNiko(THREE,scene,HYDRO_LAYOUT.niko),lumi=createLumi(THREE,scene,kit,HYDRO_LAYOUT.lumi);
  niko.object.rotation.y=-.38;lumi.object.rotation.y=-.25;
  const sound=createStorySound(audio),react=Object.fromEntries(['gate','turbine','generator','village','niko','lumi'].map(id=>[id,reaction()]));
  const cue={gate:'water',turbine:'turbine',generator:'generated',village:'restore',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cue[id]);};
  let storyTime=0,passed=()=>false;
  const film=createHydroFilm({resetPose,render(t,cues){storyTime=t;passed=cues;}});
  const action=createActionClock(HYDRO_CINEMATIC.duration);
  const story=createStoryTap({plan:HYDRO_CINEMATIC,ready:()=>!film.playing&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('gate')});
  function update(dt){
    const t=storyTime,n=action.update(dt);
    let gate=1,flow=1,power=1,look=0,hello=0;
    if(!!film.playing){
      gate=smooth(span(t,[S.gate,S.gate+.9]));
      flow=smooth(span(t,[S.flow,S.flow+1.1]));
      power=smooth(span(t,[S.power,S.power+.8]));
      look=hold(t,[2.1,8.6],.7);hello=hold(t,[10.0,11.9],.7);
      if(passed(.45))sound('hello');
      if(passed(S.gate))sound('gate');
      if(passed(S.flow))sound('water');
      if(passed(4.8))sound('turbine');
      if(passed(S.power))sound('generated');
      if(passed(10))sound('cheer');
    }else if(action.active){
      gate=1-smooth(span(n,[.05,.8]))+smooth(span(n,[2.15,3.0]));
      flow=1-smooth(span(n,[.15,1.2]))+smooth(span(n,[3.1,4.1]));
      power=1-smooth(span(n,[.6,1.6]))+smooth(span(n,[5.7,6.5]));
      look=hold(n,[2.0,6.5],.7);hello=hold(n,[7.1,8.3],.7);
      if(action.passed(2.15))sound('gate');
      if(action.passed(3.1))sound('water');
      if(action.passed(4.2))sound('turbine');
      if(action.passed(5.7))sound('generated');
    }
    const g=react.gate.update(dt),wheel=react.turbine.update(dt),gen=react.generator.update(dt),village=react.village.update(dt);
    // A local gate tap slows the entire energy chain together; no electricity
    // appears without flowing water. Other taps brighten the running demonstration.
    if(!film.playing&&!action.active){gate*=1-.58*g;flow*=1-.55*g-.20*wheel;power*=1-.55*g-.20*wheel;}
    passed=()=>false;
    model.update(dt,{flow,gateOpen:gate,power:power*(1-.25*gen)});
    valley.update(dt,flow);
    valley.setPower(power*(1-.35*village));
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});
    lumi.update(dt,Math.max(look*.75,react.lumi.update(dt)));
  }
  function resetPose(){storyTime=0;passed=()=>false;action.reset();story.reset();model.reset();valley.reset();niko.reset();lumi.reset();for(const r of Object.values(react))r.reset();update(0);}
  function reset(){film.reset();resetPose();}
  mergeRigidParts(THREE,scene);reset();
  const targets=model.targets.map(target=>target.id==='gate'?{...target,cinematic:story.cinematic,onTap:story.onTap}:{...target,onTap:tap(target.id)});
  return { ...template.complete({update,reset,music:MUSIC.hydropower,tapTargets:[
    ...targets,{...valley.target,onTap:tap('village')},{...niko,onTap:tap('niko')},{...lumi,onTap:tap('lumi')},
  ].map(toTapTarget)}),watch:film };
}
