import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNeighborhood } from './neighborhood.js';
import { createNiko,createLumi } from './characters.js';
import { createHouseModel,HOUSE_LAYOUT } from './house-model.js';
import { createHouseFilm } from './house-watch.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

// A closer normal orbit prioritises the four rooms, not the distant scenery.
export const HOUSE_POSE=Object.freeze({position:[0,14.9,15.6],target:[0,1.4,0],framing:{far:FAR,verticalFov:72,minVerticalFov:52,maxDistanceScale:1.28,portraitFovScale:1.16},lookUpLimit:65});
export const HOUSE_STEPS=Object.freeze({meter:.8,bedroom:2.6,living:5.0,kitchen:7.4,laundry:10.0,settle:14.0});
const S=HOUSE_STEPS;
// The roof and upper walls are wireframe only; solid furniture is below 3.1.
export function houseGround(x,z){return Math.abs(x)<8.85&&Math.abs(z)<8.85?3.1:.05;}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
const BED=Object.freeze([-4.65,1.2,-4.25]),LIVING=Object.freeze([-4.35,1.2,4.65]);
const KITCHEN=Object.freeze([5.0,1.35,3.45]),LAUNDRY=Object.freeze([4.35,1.25,-4.65]);
export const HOUSE_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,HOUSE_POSE.target,-2.4,14.0,11.5),
  key(3.15,BED,Math.PI,6.0,4.8),
  key(5.45,LIVING,-Math.PI/2,6.0,4.8),
  key(8.55,KITCHEN,0,5.9,4.55),
  key(10.75,LAUNDRY,Math.PI/2,6.0,4.8),
  key(13.1,HOUSE_POSE.target,0,15.6,13.5),
]});
export const HOUSE_CINEMATIC=Object.freeze({duration:12.0,absolute:true,fromPose:true,keys:[
  key(2.85,BED,-2.35,6.0,4.8),
  key(4.55,LIVING,-Math.PI/2,6.0,4.8),
  key(7.45,KITCHEN,0,5.9,4.55),
  key(9.75,LAUNDRY,Math.PI/2,6.0,4.8),
]});
function reaction(){
  let age=4,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.8],.65);level+=Math.max(-dt*3,Math.min(dt*3,want-level));return level;},reset(){age=4;level=0;}};
}
export function createHouseScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='homepower'),...HOUSE_POSE,orbitGround:houseGround,renderScene:scene});
  const kit=createKit(THREE,scene);
  setupSceneLighting(THREE,scene,{sky:0x6b8eac,fog:[38,110],fogColor:0x9ca9b1,hemisphere:[0xffe5cf,0x9cb2a6,1.6],sun:{color:0xffddaa,intensity:1.2,position:[-6,10,7]}});
  createNeighborhood(THREE,scene,kit);
  const model=createHouseModel(THREE,scene,kit,{square:true});
  const niko=createNiko(THREE,scene,HOUSE_LAYOUT.niko),lumi=createLumi(THREE,scene,kit,HOUSE_LAYOUT.lumi);
  niko.object.position.y=lumi.object.position.y=.036;
  const sound=createStorySound(audio);
  const react=Object.fromEntries([...model.targets.map(a=>a.id),'niko','lumi'].map(id=>[id,reaction()]));
  const cues={'home-meter':'restore','home-computer':'tv','home-desk-lamp':'lamp','home-fridge':'robot','home-microwave':'tv','home-washer':'water',lamp:'lamp',fan:'fan',tv:'tv',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cues[id]);};
  let storyTime=0,passed=()=>false;
  const film=createHouseFilm({resetPose,render(t,cues){storyTime=t;passed=cues;}}),action=createActionClock(HOUSE_CINEMATIC.duration);
  const story=createStoryTap({plan:HOUSE_CINEMATIC,ready:()=>!film.playing&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('niko')});
  function update(dt){
    const t=storyTime,n=action.update(dt),dim={};
    for(const a of model.targets)dim[a.id]=react[a.id].update(dt);
    let meterPower=1,bedroom=1,living=1,kitchen=1,laundry=1,open=dim['home-fridge'],look=0,hello=0;
    const ramp=(time,start)=>smooth(span(time,[start,start+.8]));
    if(!!film.playing){
      meterPower=ramp(t,S.meter);bedroom=ramp(t,S.bedroom);living=ramp(t,S.living);kitchen=ramp(t,S.kitchen);laundry=ramp(t,S.laundry);
      open=Math.max(open,hold(t,[8.1,9.4],.6));look=hold(t,[2.1,11.5],.6);hello=hold(t,[12.0,13.5],.6);
      for(const [step,cue] of [[S.meter,'restore'],[S.bedroom,'lamp'],[S.living,'fan'],[S.kitchen,'tv'],[S.laundry,'water'],[12.0,'cheer']])if(passed(step))sound(cue);
    }else if(action.active){
      const fade=1-ramp(n,.02),on=start=>Math.min(1,fade+ramp(n,start));
      bedroom=on(1.4);living=on(3.8);kitchen=on(6.3);laundry=on(8.7);
      open=Math.max(open,hold(n,[6.8,8.1],.6));look=hold(n,[1.4,10],.65);
      for(const [step,cue] of [[1.4,'lamp'],[3.8,'fan'],[6.3,'tv'],[8.7,'water']])if(action.passed(step))sound(cue);
    }
    passed=()=>false;
    model.update(reducedMotion()?0:dt,{meterPower,bedroom,living,kitchen,laundry,dim,open,immediate:reducedMotion()});
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});lumi.update(dt,Math.max(look*.7,react.lumi.update(dt)));
  }
  function resetPose(){storyTime=0;passed=()=>false;action.reset();story.reset();model.reset();for(const r of Object.values(react))r.reset();niko.reset();lumi.reset();update(0);}
  function reset(){film.reset();resetPose();}
  mergeRigidParts(THREE,scene);reset();
  return { ...template.complete({update,reset,music:MUSIC.homepower,tapTargets:[...model.targets.map(a=>({...a,onTap:tap(a.id)})),{...niko,onTap:story.onTap,cinematic:story.cinematic},{...lumi,onTap:tap('lumi')}].map(toTapTarget)}),watch:film };
}
