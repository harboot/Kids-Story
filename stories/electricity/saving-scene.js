import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createActionClock,createStoryTap,hold } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNeighborhood } from './neighborhood.js';
import { createNiko,createLumi } from './characters.js';
import { createSavingModel,SAVING_LAYOUT,SAVING_STEPS,SAVING_FINAL,savingSequence } from './saving-model.js';
import { createSavingFilm } from './saving-watch.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const SAVING_POSE=Object.freeze({position:[0,4.7,10.4],target:[0,1.35,-.1],turnLimit:.49,framing:{far:FAR},lookUpLimit:55});
const S=SAVING_STEPS,L=SAVING_LAYOUT;
export function savingGround(x,z){
  if(Math.abs(x)<6.2&&z>-4.7&&z<3.7){
    if(Math.abs(x)>5.75||z<-4.25)return 3.9;
    for(const [at,r,h] of [[L.lamp,.6,2.9],[L.fan,.85,2.7],[L.tv,1.35,2.3],[L.display,1.05,2.65],[L.niko,.7,2.1]])if(Math.hypot(x-at.x,z-at.z)<r)return h;
    return .1;
  }
  return 0;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const SAVING_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[0,1.6,-.6],.08,13.2,5.1),
  key(2.0,[0,2.0,-2.4],.04,9.8,3.5),
  key(3.8,[-3.6,1.65,.5],-.10,7.7,2.9),
  key(6.2,[1.5,1.65,-1.7],.06,8.1,3.3),
  key(8.4,[3.25,1.65,.65],.10,7.2,2.7),
  key(10.4,[-1.65,1.55,1.65],-.15,7.5,2.9),
  key(12.2,[0,1.35,-.1],0,10.5,3.35),
]});
export const SAVING_CINEMATIC=Object.freeze({duration:11.7,absolute:true,fromPose:true,keys:[
  key(1.9,[0,2,-2.4],.04,9.8,3.5),
  key(3.7,[-3.6,1.65,.5],-.1,7.7,2.9),
  key(6.1,[1.5,1.65,-1.7],.06,8.1,3.3),
  key(8.3,[3.25,1.65,.65],.1,7.2,2.7),
  key(10.3,[-1.65,1.55,1.65],-.15,7.5,2.9),
]});
export function createSavingScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='saving-energy'),...SAVING_POSE,orbitGround:savingGround,renderScene:scene});
  const kit=createKit(THREE,scene);
  const {hemisphere,sun}=setupSceneLighting(THREE,scene,{sky:0x8abde1,fog:[40,110],fogColor:0xb7d4db,hemisphere:[0xffebd5,0x9ab3a2,1.4],sun:{color:0xffe4ae,intensity:1.0,position:[-6,10,6]}});
  createNeighborhood(THREE,scene,kit,{daylight:true});
  const model=createSavingModel(THREE,scene,kit),niko=createNiko(THREE,scene,L.niko),lumi=createLumi(THREE,scene,kit,L.lumi),sound=createStorySound(audio);
  let desired={...SAVING_FINAL},overrides={},helloAge=4,lumiAge=4,displayAge=4;
  let storyTime=0,passed=()=>false;
  const film=createSavingFilm({resetPose,render(t,cues){storyTime=t;passed=cues;}}),action=createActionClock(SAVING_CINEMATIC.duration,{onEnd:()=>{desired={...SAVING_FINAL};}});
  const story=createStoryTap({plan:SAVING_CINEMATIC,ready:()=>!film.playing&&!action.active&&!reducedMotion(),playing:()=>action.active,start:()=>action.start(),react:()=>{helloAge=0;sound('hello');}});
  const cues={curtains:'breeze',lamp:'lamp',tv:'tv',fan:'fan'};
  function tap(id){
    if(id==='saving-display'){displayAge=0;sound('generated');return;}
    const k=id==='saving-curtains'?'curtains':id;
    // A touch on an appliance ends the automated demo and leaves the chosen switch state persistent.
    if(action.active){const snapshot=savingSequence(action.t);action.stop();desired=Object.fromEntries(Object.entries(snapshot).map(([key,v])=>[key,Number(v>=.5)]));}
    if(!!film.playing){overrides[k]=1-Number((overrides[k]??savingSequence(storyTime)[k])>=.5);}
    else desired[k]=1-desired[k];
    sound(cues[k]);
  }
  function update(dt){
    const t=storyTime,n=action.update(dt);
    helloAge+=dt;lumiAge+=dt;displayAge+=dt;
    const opening=!!film.playing,playing=action.active,at=opening?t:n;
    let wanted=desired,look=0,hello=hold(helloAge,[0,1.65],.7);
    if(opening||playing){
      wanted={...savingSequence(at),...(opening?overrides:{})};look=hold(at,[1.2,9.2],.7);hello=Math.max(hello,hold(at,[10.1,11.6],.7));
      for(const [k,cue] of Object.entries(cues))if((opening?passed:action.passed)(S[k]))sound(cue);
      if((opening?passed:action.passed)(10.3))sound('cheer');
    }
    passed=()=>false;
    const daylight=model.update(reducedMotion()?0:dt,wanted,{immediate:reducedMotion(),highlight:hold(displayAge,[0,1.7],.65)});
    hemisphere.intensity=1.08+.65*daylight;sun.intensity=.65+.7*daylight;
    niko.update(dt,{hello,look});lumi.update(dt,Math.max(look*.65,hold(lumiAge,[0,1.65],.7)));
  }
  function resetPose(){storyTime=0;passed=()=>false;action.reset();story.reset();model.reset();desired={...SAVING_FINAL};overrides={};helloAge=lumiAge=displayAge=4;niko.reset();lumi.reset();if(!film.playing)model.update(0,desired,{immediate:true});update(0);}
  function reset(){film.reset();resetPose();}
  mergeRigidParts(THREE,scene);reset();
  return { ...template.complete({update,reset,music:MUSIC['saving-energy'],tapTargets:[...model.targets.map(a=>({...a,onTap:()=>tap(a.id)})),{...niko,onTap:story.onTap,cinematic:story.cinematic},{...lumi,onTap:()=>{lumiAge=0;sound('robot');}}].map(toTapTarget)}),watch:film };
}
