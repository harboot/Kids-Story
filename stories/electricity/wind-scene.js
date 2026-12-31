import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko,createLumi } from './characters.js';
import { createWindFarm,FARM_LAYOUT,VIEW_DECK,FARM_TURBINES } from './wind-farm.js';
import { createWindFilm } from './wind-watch.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const WIND_POSE=Object.freeze({position:[10.15,22.55,-5.15],target:[4.60,20.65,-3.6],framing:{far:FAR},lookUpLimit:75});
export const WIND_STEPS=Object.freeze({breeze:2.1,power:6.5,settle:13.4});
const S=WIND_STEPS,V=VIEW_DECK;
export function windGround(x,z){
  // Keep the orbit out of the turbine and its rotor sweep even in portrait.
  if(Math.abs(x)<9.7&&Math.abs(z-2.625)<.8)return 27.4;
  if(Math.hypot(x,z)<1.75)return 19.2;
  if(Math.abs(x-V.x)<V.width/2+.15&&Math.abs(z-V.z)<V.depth/2+.15)return V.y+1.27;
  if(Math.abs(x)<1.8&&z>-4.6&&z<1.1)return 19.4;
  if(x>3.8&&x<5.9&&z>2.5&&z<4.7)return 3.6;
  if(x>5.9&&x<10.6&&z>-4.6&&z<-.95)return 2.3;
  for(const [a,b,scale] of FARM_TURBINES){
    if(Math.abs(x-a)<3.9*scale&&Math.abs(z-b-1.05*scale)<.8)return 11.0*scale;
    if(Math.hypot(x-a,z-b)<1.25*scale)return 7.65*scale;
  }
  return .15;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const WIND_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[0,13,-2],1.92,22,8.5),
  key(3.1,[4.60,20.65,-3.6],1.86,8.3,2.9),
  key(5.5,[0,18.0,-.5],1.76,10,4.2),
  key(8.1,[0,17.95,-1.65],1.86,7.5,3.1),
  key(10.7,[4.60,20.65,-3.6],2.0,6.8,2.6),
  key(12.0,[4.60,20.65,-3.6],1.90,5.9,2.15),
]});
export const WIND_CINEMATIC=Object.freeze({duration:9.2,fromPose:true,absolute:true,keys:[
  key(2.4,[0,18.0,.5],1.86,11.5,3.7),
  key(5.0,[0,17.95,-1.4],1.9,7.9,3.3),
  key(7.1,[4.60,20.65,-3.6],2.0,6.6,2.6),
]});
function reaction(){
  let age=3,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.55],.7);level+=Math.max(-dt*2.5,Math.min(dt*2.5,want-level));return level;},reset(){age=3;level=0;}};
}

export function createWindScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='windpower'),...WIND_POSE,orbitGround:windGround,renderScene:scene});
  const kit=createKit(THREE,scene);
  setupSceneLighting(THREE,scene,{sky:0xc6e6f4,fog:[50,120],hemisphere:[0xe3f4ff,0xb0c58c,2.05],sun:{color:0xffebc6,intensity:2.1,position:[-8,14,8]}});
  const farm=createWindFarm(THREE,scene,kit);
  const niko=createNiko(THREE,scene,FARM_LAYOUT.niko),lumi=createLumi(THREE,scene,kit,FARM_LAYOUT.lumi);
  niko.object.position.y=V.y;lumi.object.position.y=V.y;
  niko.object.rotation.y=1.8;lumi.object.rotation.y=1.8;
  const sound=createStorySound(audio),react=Object.fromEntries(['wind-turbine','wind-generator','windsock','wind-station','niko','lumi'].map(id=>[id,reaction()]));
  const cue={'wind-turbine':'turbine','wind-generator':'generated',windsock:'breeze','wind-station':'restore',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cue[id]);};
  let storyTime=0,passed=()=>false;
  const film=createWindFilm({resetPose,render(t,cues){storyTime=t;passed=cues;}}),action=createActionClock(WIND_CINEMATIC.duration);
  const story=createStoryTap({plan:WIND_CINEMATIC,ready:()=>!film.playing&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('wind-turbine')});
  function update(dt){
    const t=storyTime,n=action.update(dt);
    let wind=.78,power=.95,look=0,hello=0;
    if(!!film.playing){
      wind=.78*smooth(span(t,[S.breeze,S.breeze+1.5]));
      power=smooth(span(t,[S.power,S.power+.9]));
      look=hold(t,[2.1,9.2],.7);hello=hold(t,[10,11.6],.7);
      if(passed(.45))sound('hello');
      if(passed(S.breeze))sound('breeze');
      if(passed(4.2))sound('turbine');
      if(passed(S.power))sound('generated');
      if(passed(10.3))sound('cheer');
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
    if(!film.playing&&!action.active)wind=Math.min(1,wind+.22*gust);
    // Output is illustrative; no bright operating indicators without wind and a turning rotor.
    power=Math.min(power,wind/.75)*Math.min(1,.86+.14*gen+.14*station);
    passed=()=>false;
    farm.update(dt,wind,power,reducedMotion());
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});
    lumi.update(dt,Math.max(look*.70,react.lumi.update(dt)));
  }
  function resetPose(){storyTime=0;passed=()=>false;action.reset();story.reset();farm.reset();niko.reset();lumi.reset();for(const r of Object.values(react))r.reset();update(0);}
  function reset(){film.reset();resetPose();}
  mergeRigidParts(THREE,scene);reset();
  const targets=[...farm.hero.targets,...farm.targets].map(t=>t.id==='wind-turbine'?{...t,cinematic:story.cinematic,onTap:story.onTap}:{...t,onTap:tap(t.id)});
  return { ...template.complete({update,reset,music:MUSIC.windpower,tapTargets:[...targets,{...niko,onTap:tap('niko')},{...lumi,onTap:tap('lumi')}].map(toTapTarget)}),watch:film };
}
