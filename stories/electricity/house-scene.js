import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNeighborhood } from './neighborhood.js';
import { createNiko,createLumi } from './characters.js';
import { createHouseModel,HOUSE_LAYOUT } from './house-model.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const HOUSE_POSE=Object.freeze({position:[0,6.0,14.7],target:[0,1.65,-.25],turnLimit:.49,framing:{far:FAR},lookUpLimit:55});
export const HOUSE_STEPS=Object.freeze({meter:.8,bedroom:2.6,living:5.0,kitchen:7.4,laundry:10.0,settle:14.0});
const S=HOUSE_STEPS;
export function houseGround(x,z){return Math.abs(x)<10.25&&z>-4.65&&z<3.8?3.7:.05;}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const HOUSE_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[0,1.8,-.3],0,21,8.5),
  key(2.8,[-6.9,1.5,-.4],.08,8.4,3.8),
  key(5.3,[-2.5,1.6,-.3],0,8.0,3.1),
  key(7.8,[2.65,1.6,-1],-.05,8.2,3.7),
  key(10.3,[7.25,1.55,-.5],-.10,8.0,3.4),
  key(13,[0,1.65,-.25],0,14.95,4.35),
]});
export const HOUSE_CINEMATIC=Object.freeze({duration:12.0,absolute:true,fromPose:true,keys:[
  key(2.0,[-6.9,1.5,-.4],.08,8.4,3.8),
  key(4.5,[-2.5,1.6,-.3],0,8.0,3.1),
  key(7.0,[2.65,1.6,-1],-.05,8.2,3.7),
  key(9.5,[7.25,1.55,-.5],-.1,8.0,3.4),
  key(11,[0,1.65,-.25],0,14.95,4.35),
]});
function reaction(){
  let age=4,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.8],.65);level+=Math.max(-dt*3,Math.min(dt*3,want-level));return level;},reset(){age=4;level=0;}};
}
export function createHouseScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='homepower'),...HOUSE_POSE,orbitGround:houseGround,renderScene:scene,intro:HOUSE_INTRO});
  const kit=createKit(THREE,scene);
  setupSceneLighting(THREE,scene,{sky:0x6b8eac,fog:[38,110],fogColor:0x9ca9b1,hemisphere:[0xffe5cf,0x9cb2a6,1.6],sun:{color:0xffddaa,intensity:1.2,position:[-6,10,7]}});
  createNeighborhood(THREE,scene,kit);
  const model=createHouseModel(THREE,scene,kit);
  const niko=createNiko(THREE,scene,HOUSE_LAYOUT.niko),lumi=createLumi(THREE,scene,kit,HOUSE_LAYOUT.lumi);
  const sound=createStorySound(audio);
  const react=Object.fromEntries([...model.targets.map(a=>a.id),'niko','lumi'].map(id=>[id,reaction()]));
  const cues={'home-meter':'restore','home-computer':'tv','home-desk-lamp':'lamp','home-fridge':'robot','home-microwave':'tv','home-washer':'water',lamp:'lamp',fan:'fan',tv:'tv',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cues[id]);};
  const clock=createStoryClock({settle:S.settle,reducedMotion}),action=createActionClock(HOUSE_CINEMATIC.duration);
  const story=createStoryTap({plan:HOUSE_CINEMATIC,ready:()=>clock.settled&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('niko')});
  function update(dt){
    const t=clock.update(dt),n=action.update(dt),dim={};
    for(const a of model.targets)dim[a.id]=react[a.id].update(dt);
    let meterPower=1,bedroom=1,living=1,kitchen=1,laundry=1,open=dim['home-fridge'],look=0,hello=0;
    const ramp=(time,start)=>smooth(span(time,[start,start+.8]));
    if(!clock.settled){
      meterPower=ramp(t,S.meter);bedroom=ramp(t,S.bedroom);living=ramp(t,S.living);kitchen=ramp(t,S.kitchen);laundry=ramp(t,S.laundry);
      open=Math.max(open,hold(t,[8.1,9.4],.6));look=hold(t,[2.1,11.5],.6);hello=hold(t,[12.0,13.5],.6);
      for(const [step,cue] of [[S.meter,'restore'],[S.bedroom,'lamp'],[S.living,'fan'],[S.kitchen,'tv'],[S.laundry,'water'],[12.0,'cheer']])if(clock.passed(step))sound(cue);
    }else if(action.active){
      const fade=1-ramp(n,.02),on=start=>Math.min(1,fade+ramp(n,start));
      bedroom=on(1.4);living=on(3.8);kitchen=on(6.3);laundry=on(8.7);
      open=Math.max(open,hold(n,[6.8,8.1],.6));look=hold(n,[1.4,10],.65);
      for(const [step,cue] of [[1.4,'lamp'],[3.8,'fan'],[6.3,'tv'],[8.7,'water']])if(action.passed(step))sound(cue);
    }
    model.update(reducedMotion()?0:dt,{meterPower,bedroom,living,kitchen,laundry,dim,open,immediate:reducedMotion()});
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});lumi.update(dt,Math.max(look*.7,react.lumi.update(dt)));
  }
  function reset(){clock.reset();action.reset();story.reset();model.reset();for(const r of Object.values(react))r.reset();niko.reset();lumi.reset();update(0);}
  mergeRigidParts(THREE,scene);reset();
  return template.complete({update,reset,music:MUSIC.home,tapTargets:[...model.targets.map(a=>({...a,onTap:tap(a.id)})),{...niko,onTap:story.onTap,cinematic:story.cinematic},{...lumi,onTap:tap('lumi')}].map(toTapTarget)});
}
