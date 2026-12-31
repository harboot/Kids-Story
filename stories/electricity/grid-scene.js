import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko,createLumi } from './characters.js';
import { createGridModel,SQUARE_GRID_LAYOUT,SQUARE_GRID_TOWERS,SQUARE_GRID_POLES } from './grid-model.js';
import { createGridLandscape } from './grid-landscape.js';
import { createGridFilm } from './grid-watch.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const GRID_POSE=Object.freeze({position:[0,15.8,16.3],target:[0,1.35,0],framing:{far:FAR,verticalFov:72,minVerticalFov:52,portraitFovScale:1.30,maxDistanceScale:1.28},lookUpLimit:75});
export const GRID_STEPS=Object.freeze({source:1.1,transmit:3.2,reduce:6.5,deliver:8.0,settle:13.7});
const S=GRID_STEPS,L=SQUARE_GRID_LAYOUT;
function segmentDistance(x,z,a,b){
  const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
}
export function gridGround(x,z){
  const high=[L.stepUp,...SQUARE_GRID_TOWERS,L.stepDown],low=[L.stepDown,...SQUARE_GRID_POLES,L.town];
  if(SQUARE_GRID_TOWERS.some(p=>Math.hypot(x-p.x,z-p.z)<2))return 7.1;
  if(high.slice(1).some((p,i)=>segmentDistance(x,z,high[i],p)<1.9))return 6.5;
  if([L.stepUp,L.stepDown].some(p=>Math.hypot(x-p.x,z-p.z)<2.8))return 4.8;
  if(low.slice(1).some((p,i)=>segmentDistance(x,z,low[i],p)<.95))return 3.9;
  if(Math.hypot(x-L.source.x,z-L.source.z)<3.1)return 3.4;
  if(x>-6&&x<1.5&&z>8&&z<14.6)return 3.7;
  if(Math.abs(x)<3.3&&Math.abs(z)<2.8)return 1.3;
  return .17;
}
const key=(t,look,distance,height,angle=0)=>({t,look,angle,distance,height});
// Track the successive energy markers: source/step-up, high-voltage span,
// step-down, local distribution and the lit town. Return to the central orbit.
const SOURCE=[-10,1.8,6],UP=[-10,2.7,0],HIGH_START=[-7,4.9,-7.5],HIGH_END=[4.5,4.9,-7.5],
  DOWN=[10,2.8,-.5],LOCAL=[8,2.6,8],TOWN=[0,1.8,9];
export const GRID_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,SOURCE,11,7.2,.6),
  key(1.55,SOURCE,8.5,6.4,.6),
  key(3.0,UP,8.5,6.4),
  key(4.3,HIGH_START,9.5,6.7),
  key(5.85,HIGH_END,9.5,6.7),
  key(7.15,DOWN,8.5,6.4),
  key(8.65,LOCAL,8.5,6.4),
  key(10.35,TOWN,8.5,6.0),
  key(12.45,GRID_POSE.target,16.3,14.45),
]});
export const GRID_CINEMATIC=Object.freeze({duration:11.2,absolute:true,fromPose:true,keys:[
  key(1.95,SOURCE,9,6.5,.6),
  key(3.3,UP,8.5,6.4),
  key(4.4,HIGH_START,9.5,6.7),
  key(5.65,HIGH_END,9.5,6.7),
  key(6.9,DOWN,8.5,6.4),
  key(8.15,LOCAL,8.5,6.4),
  key(9.6,TOWN,8.5,6.0),
]});
function reaction(){
  let age=3,level=0;
  return {trigger(){age=0;},update(dt){age+=dt;const want=hold(age,[0,1.6],.70);level+=Math.max(-dt*2.5,Math.min(dt*2.5,want-level));return level;},reset(){age=3;level=0;}};
}

export function createGridScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='powerlines'),...GRID_POSE,orbitGround:gridGround,renderScene:scene});
  const kit=createKit(THREE,scene);
  setupSceneLighting(THREE,scene,{sky:0xcce7ee,fog:[53,125],hemisphere:[0xe5f4ff,0xb0c496,2.05],sun:{color:0xffe9c0,intensity:2.08,position:[-9,16,8]}});
  const landscape=createGridLandscape(THREE,scene,kit),model=createGridModel(THREE,scene,kit,{square:true});
  const niko=createNiko(THREE,scene,L.niko),lumi=createLumi(THREE,scene,kit,L.lumi);
  niko.object.position.y=.16;lumi.object.position.y=.16;niko.object.rotation.y=-.18;lumi.object.rotation.y=-.15;
  const sound=createStorySound(audio),react=Object.fromEntries(['grid-source','grid-stepup','grid-transmission','grid-stepdown','grid-distribution','grid-town','niko','lumi'].map(id=>[id,reaction()]));
  const cue={'grid-source':'generated','grid-stepup':'grid','grid-transmission':'grid','grid-stepdown':'grid','grid-distribution':'restore','grid-town':'restore',niko:'hello',lumi:'robot'};
  const tap=id=>()=>{react[id].trigger();sound(cue[id]);};
  let storyTime=0,passed=()=>false;
  const film=createGridFilm({resetPose,render(t,cues){storyTime=t;passed=cues;}}),action=createActionClock(GRID_CINEMATIC.duration);
  const story=createStoryTap({plan:GRID_CINEMATIC,ready:()=>!film.playing&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('grid-transmission')});
  function update(dt){
    const t=storyTime,n=action.update(dt);
    let supply=1,transmit=1,reduce=1,deliver=1,look=0,hello=0;
    if(!!film.playing){
      supply=smooth(span(t,[S.source,S.source+.85]));transmit=smooth(span(t,[S.transmit,S.transmit+.85]));
      reduce=smooth(span(t,[S.reduce,S.reduce+.9]));deliver=smooth(span(t,[S.deliver,S.deliver+.9]));
      look=hold(t,[2,9.6],.7);hello=hold(t,[11.2,12.5],.7);
      if(passed(.45))sound('hello');
      if(passed(S.source))sound('generated');
      if(passed(S.transmit))sound('grid');
      if(passed(S.reduce))sound('grid');
      if(passed(S.deliver))sound('restore');
      if(passed(11.2))sound('cheer');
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
    if(!film.playing&&!action.active){supply*=1-.55*source;transmit*=1-.45*up;reduce*=1-.45*down;deliver*=1-.45*town;}
    passed=()=>false;
    model.update(reducedMotion()?0:dt,{supply,transmit,reduce,deliver,boost:Math.max(line,distribution),immediate:reducedMotion()});
    landscape.update(reducedMotion()?0:dt);
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look});lumi.update(dt,Math.max(look*.7,react.lumi.update(dt)));
  }
  function resetPose(){storyTime=0;passed=()=>false;action.reset();story.reset();model.reset();landscape.reset();niko.reset();lumi.reset();for(const r of Object.values(react))r.reset();update(0);}
  function reset(){film.reset();resetPose();}
  mergeRigidParts(THREE,scene);reset();
  const targets=model.targets.map(t=>t.id==='grid-transmission'?{...t,cinematic:story.cinematic,onTap:story.onTap}:{...t,onTap:tap(t.id)});
  return { ...template.complete({update,reset,music:MUSIC.powerlines,tapTargets:[...targets,{...niko,onTap:tap('niko')},{...lumi,onTap:tap('lumi')}].map(toTapTarget)}),watch:film };
}
