import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko,createLumi } from './characters.js';
import { createGeneratorModel,GENERATOR_LAYOUT } from './generator-model.js';
import { createGeneratorPark } from './generator-park.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const GENERATOR_POSE=Object.freeze({position:[-4.4,5.7,10.5],target:[.7,2.15,.25],framing:{far:FAR},lookUpLimit:70});
export const GENERATOR_STEPS=Object.freeze({start:2.4,fast:6.4,settle:13.3});
const S=GENERATOR_STEPS,L=GENERATOR_LAYOUT;
export function generatorGround(x,z){
  if(Math.abs(x)<2.5&&z>-2.1&&z<.05)return 4.95;
  if(Math.abs(x)<1.45&&z>-4.3&&z<-2.05)return 3.6;
  if(Math.abs(x-L.meter.x)<1.5&&Math.abs(z-L.meter.z)<.75)return 2.9;
  if(Math.hypot(x-L.lamp.x,z-L.lamp.z)<.6)return 2.95;
  if(Math.abs(x)<11.6&&z>-30.4&&z<-15.7)return 8.3;
  for(const a of [-15,15])if(Math.hypot(x-a,z+12)<2.7)return 5.6;
  return .28;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const GENERATOR_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[.0,2.2,-1.5],-.65,16.5,7.6),
  key(2.5,[0,2.5,-2.15],-1.46,9.7,3.3),
  key(5.0,[0,2.58,-.5],-.27,7.4,2.4),
  key(7.7,[2.3,2.1,.1],.15,9.1,2.7),
  key(10.4,[.2,1.8,1.7],-.38,9.4,3.4),
  key(12.0,[.7,2.15,.25],-.46,11.4,3.55),
]});
export const GENERATOR_CINEMATIC=Object.freeze({duration:9.4,absolute:true,fromPose:true,keys:[
  key(2.25,[0,2.58,-1.8],-.95,8.9,3.2),
  key(4.6,[0,2.58,-.4],-.16,7.2,2.4),
  key(7.1,[3.1,2.1,.45],.18,8.9,2.7),
]});
function reaction(){
  let age=3,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.55],.7);level+=Math.max(-dt*2.5,Math.min(dt*2.5,want-level));return level;},reset(){age=3;level=0;}};
}

export function createGeneratorScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='generator'),...GENERATOR_POSE,orbitGround:generatorGround,renderScene:scene,intro:GENERATOR_INTRO});
  const kit=createKit(THREE,scene);
  setupSceneLighting(THREE,scene,{sky:0xcceaf4,fog:[48,120],hemisphere:[0xe7f6ff,0xb2c5a0,2.08],sun:{color:0xffe8c2,intensity:2.15,position:[-8,14,9]}});
  const park=createGeneratorPark(THREE,scene,kit),model=createGeneratorModel(THREE,scene,kit);
  const niko=createNiko(THREE,scene,L.niko),lumi=createLumi(THREE,scene,kit,L.lumi);
  niko.object.position.y=.04;lumi.object.position.y=.04;niko.object.rotation.y=-.42;lumi.object.rotation.y=-.35;
  const sound=createStorySound(audio),react=Object.fromEntries(['generator-rotor','generator-stator','generator-drive','generator-meter','generator-lamp','niko','lumi'].map(id=>[id,reaction()]));
  const cue={'generator-rotor':'turbine','generator-stator':'magnet','generator-drive':'turbine','generator-meter':'generated','generator-lamp':'lamp',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cue[id]);};
  const clock=createStoryClock({settle:S.settle,reducedMotion}),action=createActionClock(GENERATOR_CINEMATIC.duration);
  const story=createStoryTap({plan:GENERATOR_CINEMATIC,ready:()=>clock.settled&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('generator-rotor')});
  function update(dt){
    const t=clock.update(dt),n=action.update(dt);
    let drive=.72,fieldFocus=0,look=0,hello=0;
    if(!clock.settled){
      drive=.45*smooth(span(t,[S.start,S.start+1.6]))+.27*smooth(span(t,[S.fast,S.fast+1.4]));
      fieldFocus=hold(t,[3.6,7],.85);look=hold(t,[2.2,8.3],.7);hello=hold(t,[10,11.8],.7);
      if(clock.passed(.45))sound('hello');
      if(clock.passed(S.start))sound('turbine');
      if(clock.passed(4.0))sound('magnet');
      if(clock.passed(S.fast))sound('generated');
      if(clock.passed(10.3))sound('cheer');
    }else if(action.active){
      drive=.72*(1-smooth(span(n,[.06,1.0])))+.42*smooth(span(n,[2.2,3.7]))+.30*smooth(span(n,[5.4,6.5]));
      fieldFocus=hold(n,[3.1,6.3],.7);look=hold(n,[2.2,6.8],.7);hello=hold(n,[7.1,8.1],.7);
      if(action.passed(2.2))sound('turbine');
      if(action.passed(3.7))sound('magnet');
      if(action.passed(5.4))sound('generated');
    }
    const rotor=react['generator-rotor'].update(dt),stator=react['generator-stator'].update(dt),dr=react['generator-drive'].update(dt),meter=react['generator-meter'].update(dt),lamp=react['generator-lamp'].update(dt);
    if(clock.settled&&!action.active)drive=Math.min(1,drive+.28*Math.max(rotor,dr,meter));
    model.update(reducedMotion()?0:dt,{driveLevel:drive,fieldFocus:Math.max(fieldFocus,stator),lampOn:1-.88*lamp,immediate:reducedMotion()});
    park.update(reducedMotion()?0:dt);
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});lumi.update(dt,Math.max(look*.7,react.lumi.update(dt)));
  }
  function reset(){clock.reset();action.reset();story.reset();model.reset();park.reset();niko.reset();lumi.reset();for(const x of Object.values(react))x.reset();update(0);}
  mergeRigidParts(THREE,scene);reset();
  const targets=model.targets.map(t=>t.id==='generator-rotor'?{...t,cinematic:story.cinematic,onTap:story.onTap}:{...t,onTap:tap(t.id)});
  return template.complete({update,reset,music:MUSIC.wind,tapTargets:[...targets,{...niko,onTap:tap('niko')},{...lumi,onTap:tap('lumi')}].map(toTapTarget)});
}
