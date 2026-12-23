import {noise,tone} from '../../core/audio-cues.js';

// Procedural, scene-scoped soundscape. No external audio assets; the music is in music.js;
// dinosaur calls are imaginative, not reconstructions of their real voices.
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const position=(x,z,y=.5,range=33)=>({x,z,eyeY:y,range,near:5,floorTolerance:25});
const noteLevel=(notes,weight)=>notes.map(([pitch,opts,offset])=>[pitch,{...opts,level:Math.max(.0002,opts.level*weight)},offset]);
const cues={
  river:[noise(64,59,3.8,.045,0,.72,.95),noise(81,78,3.1,.021,.18,.8,.75)],
  wind:[noise(48,54,3.7,.045,0,.65,1.0),noise(75,70,2.9,.025,.2,.75,.7)],
  rain:[noise(91,87,2.4,.072,0,.65,.45),noise(69,73,2.6,.037,0,.8,.55)],
  insects:[tone(101,104,.13,.012,0,.035),tone(104,102,.16,.01,.22,.03),tone(101,103,.13,.008,.43,.025)],
  splash:[noise(93,60,.32,.052,0,.85,.045),noise(70,54,.3,.02,.12,.9,.05)],
  flyover:[tone(80,67,.42,.023,0,.055),tone(73,65,.36,.017,.48,.035)],
  step:[tone(40,27,.21,.037,0,.012),noise(49,36,.26,.045,0,.8,.014)],
  eat:[noise(86,66,.31,.023,0,1.1,.035),noise(82,64,.28,.016,.36,.8,.035)],
  drink:[noise(79,62,.38,.027,0,.9,.055),noise(86,63,.28,.019,.48,.8,.04)],
  callRex:[tone(34,28,1.2,.043,0,.18),noise(49,32,.94,.029,.08,1.0,.14),tone(46,38,.7,.012,.15,.12)],
  callSpino:[tone(44,33,1.12,.035,0,.14),noise(54,39,.65,.025,.12,1.0,.12)],
  callArgentino:[tone(29,25,1.55,.04,0,.25),tone(41,36,1.25,.018,.12,.22)],
  callBrachio:[tone(34,30,1.48,.038,0,.23),tone(48,44,1.22,.017,.08,.18)],
  callDilo:[tone(62,44,.85,.033,0,.12),noise(74,54,.62,.021,.05,.9,.09)],
  callPara:[tone(43,39,1.2,.035,0,.20),tone(55,51,1.05,.018,.06,.18),tone(62,58,.88,.009,.12,.12)],
  callRaptor:[tone(78,68,.27,.032,0,.045),tone(75,62,.29,.025,.32,.04)],
  callTri:[tone(43,35,.92,.044,0,.15),noise(54,43,.74,.029,.04,.85,.16)],
  callStego:[tone(51,39,.74,.034,0,.12),noise(61,48,.72,.026,.06,.85,.15)],
  shutter:[noise(100,78,.09,.025,0,1.6,.005),noise(86,60,.07,.017,.10,1.3,.005)],
};

export function createDinosaurAmbient(audio,{behavior,weather,explorer,jurassic=false,arid=false,callType=null,riverCenter,flyer}){
  const channel=audio?.createAmbientChannel?.();
  let time,random,next,previous,live=false,wasPhoto=false,lastStep,lastMouth;
  const play=(name,weight=1,at)=>channel?.play(noteLevel(cues[name],weight),at);
  const emit=(key,delay,fn)=>{if(time>=next[key]){fn();next[key]=time+(typeof delay==='function'?delay():delay);}};
  function reset(){
    channel?.stop();live=false;time=0;random=rng(jurassic?513:127);
    next={river:0,wind:.5,rain:0,insect:2.5,splash:5.5,call:8,fly:0};previous=new Map();
    wasPhoto=false;lastStep=lastMouth=-10;
  }
  function update(dt,enabled=true){
    if(!enabled||!channel?.active){if(live)reset();return;}
    if(!Number.isFinite(dt)||dt<=0)return;
    live=true;time+=dt;
    const rain=weather.rain??0,wind=weather.wind??0;
    if(!arid)emit('river',2.5,()=>play('river',.75+.15*rain,position(0,riverCenter(0),0,46)));
    emit('wind',2.65,()=>play('wind',.34+.85*wind));
    if(rain>.065)emit('rain',1.7,()=>play('rain',rain));
    if(rain<.3)emit('insect',()=>4+random()*4,()=>play('insects',.65,position(-7,5,1,30)));
    if(!arid)emit('splash',()=>7+random()*5,()=>play('splash',.75,position(-12,riverCenter(-12),0,38)));
    if(weather.flyover>.35)emit('fly',4.5,()=>play('flyover',weather.flyover,flyer?position(flyer.position.x,flyer.position.z,flyer.position.y,60):undefined));
    const states=behavior.states;
    emit('call',()=>9+random()*8,()=>{
      const d=states[Math.floor(random()*states.length)];
      if(d&&d.task!=='reaction')play(callType??(arid?'callRaptor':jurassic?'callStego':'callTri'),.45+.5*d.scale,position(d.x,d.z,1.4*d.scale));
    });
    for(const d of states){
      const phase=Math.floor(d.stride/Math.PI),before=previous.get(d.id);
      if(before!==undefined&&phase!==before&&d.speed>.12&&d.walk>.5&&time-lastStep>.20){
        lastStep=time;play('step',clamp(d.scale,.45,1),position(d.x,d.z,.25));
      }
      previous.set(d.id,phase);
    }
    if(time-lastMouth>1.8){
      const hungry=states.filter(d=>d.drink>.78||d.eat>.78);
      if(hungry.length){
        const d=hungry[Math.floor(random()*hungry.length)];lastMouth=time;
        play(d.drink>.78?'drink':'eat',.55+.35*d.scale,position(d.x,d.z,1.0*d.scale));
      }
    }
    const photo=explorer.state.photo>.9;
    if(photo&&!wasPhoto&&explorer.object.visible)play('shutter',.8,position(explorer.object.position.x,explorer.object.position.z,1.4,20));
    wasPhoto=photo;
  }
  reset();
  return {update,reset,stop:reset};
}
