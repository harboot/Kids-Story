import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko,createLumi } from './characters.js';
import { createGridModel,GRID_LAYOUT,GRID_TOWERS,GRID_POLES } from './grid-model.js';
import { createGridLandscape } from './grid-landscape.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const GRID_POSE=Object.freeze({position:[-2.6,8.2,14.4],target:[1.0,3.0,-.4],framing:{far:FAR},lookUpLimit:75});
export const GRID_STEPS=Object.freeze({source:1.1,transmit:3.2,reduce:6.5,deliver:8.0,settle:13.7});
const S=GRID_STEPS,L=GRID_LAYOUT,Z=-1.2;
export function gridGround(x,z){
  if(x>-15.2&&x<-11.0&&Math.abs(z-Z)<1.9)return 3.3;
  for(const a of [L.stepUp.x,L.stepDown.x])if(Math.abs(x-a)<2&&Math.abs(z-Z)<2.4)return 4.8;
  for(const a of GRID_TOWERS)if(Math.abs(x-a)<1.2&&Math.abs(z-Z)<1.85)return 7.1;
  // The full overhead conductor corridor, including sag and each high attachment.
  if(x>-8.1&&x<8.9&&Math.abs(z-Z)<1.78)return 6.45;
  for(const a of GRID_POLES)if(Math.hypot(x-a,z-Z)<.72)return 3.9;
  if(x>11.5&&x<20.8&&Math.abs(z-Z)<.85)return 3.8;
  if(x>19.1&&x<25.5&&z>-6.2&&z<.3)return 3.65;
  if(Math.abs(z-2.25)<.30&&x>-16.2&&x<24.0)return 1.1;
  if(x>-3.9&&x<3.1&&z>2.8&&z<6.2)return 1.27;
  return .17;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const GRID_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[3,2.6,-1.2],-.13,27,15),
  key(2.1,[-10.6,2.3,-1.2],-.25,10.6,6.5),
  key(4.8,[-1.0,4.55,-1.2],-.08,11.2,5.6),
  key(7.0,[9.4,2.8,-1.2],.05,10.9,5.4),
  key(9.35,[18.3,2.0,-1.2],.12,12.2,5.5),
  key(12.1,[1.0,3.0,.4],-.22,15.4,5.6),
]});
export const GRID_CINEMATIC=Object.freeze({duration:11.2,absolute:true,fromPose:true,keys:[
  key(2.0,[-9.8,2.6,-1.2],-.18,11.0,6.2),
  key(4.6,[-.5,4.7,-1.2],0,11.4,5.7),
  key(7.0,[10.1,2.8,-1.2],.08,10.8,5.2),
  key(9.1,[18.1,2.2,-1.2],.11,12,5.5),
]});
function reaction(){
  let age=3,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.6],.70);level+=Math.max(-dt*2.5,Math.min(dt*2.5,want-level));return level;},reset(){age=3;level=0;}};
}

export function createGridScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='powerlines'),...GRID_POSE,orbitGround:gridGround,renderScene:scene,intro:GRID_INTRO});
  const kit=createKit(THREE,scene);
  setupSceneLighting(THREE,scene,{sky:0xcce7ee,fog:[53,125],hemisphere:[0xe5f4ff,0xb0c496,2.05],sun:{color:0xffe9c0,intensity:2.08,position:[-9,16,8]}});
  const landscape=createGridLandscape(THREE,scene,kit),model=createGridModel(THREE,scene,kit);
  const niko=createNiko(THREE,scene,L.niko),lumi=createLumi(THREE,scene,kit,L.lumi);
  niko.object.position.y=.16;lumi.object.position.y=.16;niko.object.rotation.y=-.18;lumi.object.rotation.y=-.15;
  const sound=createStorySound(audio),react=Object.fromEntries(['grid-source','grid-stepup','grid-transmission','grid-stepdown','grid-distribution','grid-town','niko','lumi'].map(id=>[id,reaction()]));
  const cue={'grid-source':'generated','grid-stepup':'grid','grid-transmission':'grid','grid-stepdown':'grid','grid-distribution':'restore','grid-town':'restore',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cue[id]);};
  const clock=createStoryClock({settle:S.settle,reducedMotion}),action=createActionClock(GRID_CINEMATIC.duration);
  const story=createStoryTap({plan:GRID_CINEMATIC,ready:()=>clock.settled&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('grid-transmission')});
  function update(dt){
    const t=clock.update(dt),n=action.update(dt);
    let supply=1,transmit=1,reduce=1,deliver=1,look=0,hello=0;
    if(!clock.settled){
      supply=smooth(span(t,[S.source,S.source+.85]));transmit=smooth(span(t,[S.transmit,S.transmit+.85]));
      reduce=smooth(span(t,[S.reduce,S.reduce+.9]));deliver=smooth(span(t,[S.deliver,S.deliver+.9]));
      look=hold(t,[2,9.6],.7);hello=hold(t,[11.2,12.5],.7);
      if(clock.passed(.45))sound('hello');
      if(clock.passed(S.source))sound('generated');
      if(clock.passed(S.transmit))sound('grid');
      if(clock.passed(S.reduce))sound('grid');
      if(clock.passed(S.deliver))sound('restore');
      if(clock.passed(11.2))sound('cheer');
    }else if(action.active){
      supply=1-smooth(span(n,[.02,.65]))+smooth(span(n,[1.5,2.3]));
      transmit=1-smooth(span(n,[.10,.95]))+smooth(span(n,[3.5,4.3]));
      reduce=1-smooth(span(n,[.12,1.05]))+smooth(span(n,[6.0,6.85]));
      deliver=1-smooth(span(n,[.18,1.15]))+smooth(span(n,[7.6,8.6]));
      look=hold(n,[2,9],.7);hello=hold(n,[9.2,10.1],.7);
      if(action.passed(1.5))sound('generated');
      if(action.passed(3.5))sound('grid');
      if(action.passed(6.0))sound('grid');
      if(action.passed(7.6))sound('restore');
    }
    const source=react['grid-source'].update(dt),up=react['grid-stepup'].update(dt),line=react['grid-transmission'].update(dt),down=react['grid-stepdown'].update(dt),distribution=react['grid-distribution'].update(dt),town=react['grid-town'].update(dt);
    if(clock.settled&&!action.active){supply*=1-.55*source;transmit*=1-.45*up;reduce*=1-.45*down;deliver*=1-.45*town;}
    model.update(reducedMotion()?0:dt,{supply,transmit,reduce,deliver,boost:Math.max(line,distribution),immediate:reducedMotion()});
    landscape.update(reducedMotion()?0:dt);
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});lumi.update(dt,Math.max(look*.7,react.lumi.update(dt)));
  }
  function reset(){clock.reset();action.reset();story.reset();model.reset();landscape.reset();niko.reset();lumi.reset();for(const r of Object.values(react))r.reset();update(0);}
  mergeRigidParts(THREE,scene);reset();
  const targets=model.targets.map(t=>t.id==='grid-transmission'?{...t,cinematic:story.cinematic,onTap:story.onTap}:{...t,onTap:tap(t.id)});
  return template.complete({update,reset,music:MUSIC.hydro,tapTargets:[...targets,{...niko,onTap:tap('niko')},{...lumi,onTap:tap('lumi')}].map(toTapTarget)});
}
