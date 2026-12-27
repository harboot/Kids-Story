import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNiko, createLumi } from './characters.js';
import { createNeighborhood, createRoom } from './neighborhood.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const HOME_LAYOUT=Object.freeze({niko:{x:-.85,z:.9},lumi:{x:1.25,z:.95},lamp:{x:-4.2,z:1.25},fan:{x:3.8,z:1.0},tv:{x:1.9,z:-2.6}});
export const HOME_POSE=Object.freeze({position:[0,4.5,10.5],target:[0,1.25,-.3],turnLimit:.49,framing:{far:FAR},lookUpLimit:50});
export const HOME_STEPS=Object.freeze({outage:2,restore:7.1,settle:12.8});
const L=HOME_LAYOUT, S=HOME_STEPS;
export function homeGround(x,z){
  if(Math.abs(x)<6.2 && z>-4.7 && z<3.7){
    if(Math.abs(x)>5.75 || z<-4.25) return 3.9;
    if(Math.hypot(x-L.lamp.x,z-L.lamp.z)<.6) return 2.9;
    if(Math.hypot(x-L.fan.x,z-L.fan.z)<.8) return 2.7;
    if(Math.hypot(x-L.tv.x,z-L.tv.z)<1.3) return 2;
    if(Math.hypot(x-L.niko.x,z-L.niko.z)<.6) return 2.1;
    return .1;
  }
  return 0;
}
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const HOME_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[0,1.5,-.4],.08,11.7,4.5),
  key(1.8,[0,1.4,-.6],.05,8.4,3.2),
  key(4.4,[-.1,1.25,.6],-.08,6.6,2.6),
  key(6.9,[.1,1.3,-.6],0,8.4,3.4),
  key(9.2,[.9,1.7,-.9],.10,8.2,3.1),
  key(11.2,[0,1.35,-.3],0,9.5,3.2),
]});
export const POWER_CINEMATIC=Object.freeze({duration:7.6,fromPose:true,absolute:true,keys:[
  key(2.3,[0,1.45,-.3],0,8.5,3.4),
  key(4.6,[.7,1.35,-.25],.06,8.4,3.4),
  key(6,[0,1.45,-.3],0,9.3,3.4),
]});

function appliance(THREE,scene,kit,id,name,at,radius,y){
  const object=addGroup(THREE,scene,name,at.x,0,at.z);
  return {id,object,hit:createHitBox(THREE,object,{radius,y}),s:kit.shapes(object)};
}
export function lamp(THREE,scene,kit,at=L.lamp){
  const a=appliance(THREE,scene,kit,'lamp','Floor lamp',at,.62,1.8),s=a.s;
  s.pipe(0x597078,0,.09,0,.48,.5,.18);
  s.pipe(0x597078,0,1.22,0,.062,.069,2.2);
  s.pipe(0xe4a15d,0,2.48,0,.34,.60,.59,16);
  const glow=new THREE.MeshLambertMaterial({color:0xffe9bd,emissive:0xffb850,emissiveIntensity:0});
  const bulb=kit.mesh(kit.round,glow,0,2.23,0,.21,.18,.21,a.object);
  bulb.name='Lamp bulb';
  const light=new THREE.PointLight(0xffc98d,0,10,2);
  light.name='Room lamp light';light.position.set(0,2.2,.08);a.object.add(light);
  return {...a,set(power){glow.emissiveIntensity=2.5*power;light.intensity=18*power;}};
}
export function fan(THREE,scene,kit,at=L.fan){
  const a=appliance(THREE,scene,kit,'fan','Standing fan',at,.86,1.65),s=a.s;
  s.pipe(0xd9e4e3,0,.12,0,.56,.59,.20);
  s.pipe(0x557e89,0,.97,0,.08,.09,1.72);
  s.ball(0x426b77,0,1.95,-.14,.25,.24,.26);
  const rotor=addGroup(THREE,a.object,'Fan rotor',0,1.95,0);
  const r=kit.shapes(rotor);
  r.ball(0x355d68,0,0,.13,.17,.17,.11);
  for(let i=0;i<3;i++){
    const blade=addGroup(THREE,rotor,'Fan blade');blade.rotation.z=i*Math.PI*2/3;
    kit.shapes(blade).ball(0x8fcac5,0,.35,.025,.18,.39,.055).rotation.z=.3;
  }
  const cage=addGroup(THREE,a.object,'Fan cage',0,1.95,.21),c=kit.shapes(cage);
  kit.mesh(new THREE.TorusGeometry(.72,.035,6,40),kit.matte(0x496d78),0,0,0,1,1,1,cage);
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8;
    c.box(0x7697a0,Math.sin(angle)*.36,Math.cos(angle)*.36,0,.018,.72,.022).rotation.z=-angle;
  }
  let speed=0,phase=0;
  return {...a,update(dt,power){speed+=Math.max(-dt*4.5,Math.min(dt*4.5,5.8*power-speed));phase=(phase+speed*dt)%(Math.PI*2);rotor.rotation.z=phase;},reset(){speed=phase=0;rotor.rotation.z=0;}};
}
export function tv(THREE,scene,kit,at=L.tv){
  const a=appliance(THREE,scene,kit,'tv','Television',at,1.1,1.45),s=a.s;
  s.box(0x9f7351,0,.37,0,2.65,.7,.8);
  s.box(0xf0c28f,0,.73,0,2.75,.1,.88);
  s.box(0x36414b,0,1.51,-.04,2.6,1.48,.23);
  s.box(0x36414b,0,.88,0,1.15,.15,.44);
  const screen=new THREE.MeshBasicMaterial({color:0x192936});
  const screenMesh=kit.mesh(kit.box,screen,0,1.53,.09,2.36,1.26,.04,a.object);
  screenMesh.name='Television screen';
  const picture=addGroup(THREE,a.object,'Television picture',0,1.53,.13);
  const p=kit.shapes(picture);
  const sun=new THREE.MeshBasicMaterial({color:0xffdf70});
  kit.mesh(kit.round,sun,.67,.32,0,.19,.19,.014,picture);
  p.box(0x72bca8,0,-.44,0,2.32,.36,.015);
  const boat=addGroup(THREE,picture,'Television sailboat',0,-.17,.025);
  const b=kit.shapes(boat);b.box(0xf7f0d3,0,-.1,0,.65,.10,.03);
  b.cone(0xf4ba56,0,.09,0,.23,.42,3).scale.z=.08;
  const dark=new THREE.Color(0x17232d),bright=new THREE.Color(0x69a7c4);
  return {...a,update(time,power){screen.color.copy(dark).lerp(bright,power);picture.visible=power>.45;boat.position.x=.65*Math.sin(time*.7);}};
}
function reaction(){
  let age=2.5,amount=0;
  return {trigger(){age=0;},step(dt){age+=dt;const want=hold(age,[.02,1.6],.58);amount+=Math.max(-dt*3,Math.min(dt*3,want-amount));return amount;},reset(){age=2.5;amount=0;}};
}

export function createHomeScene({THREE,scene,audio,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes[0],...HOME_POSE,orbitGround:homeGround,renderScene:scene,intro:HOME_INTRO});
  const kit=createKit(THREE,scene);
  const {hemisphere,sun}=setupSceneLighting(THREE,scene,{sky:0x637fa4,fog:[35,95],fogColor:0x9e91a1,hemisphere:[0xc7d8ff,0xa58e83,1.4],sun:{color:0xffd8ae,intensity:.85,position:[-6,10,6]}});
  createNeighborhood(THREE,scene,kit);createRoom(THREE,scene,kit);
  const niko=createNiko(THREE,scene,L.niko),lumi=createLumi(THREE,scene,kit,L.lumi);
  const light=lamp(THREE,scene,kit),wind=fan(THREE,scene,kit),television=tv(THREE,scene,kit),sound=createStorySound(audio);
  const react=Object.fromEntries(['niko','lumi','lamp','fan','tv'].map(k=>[k,reaction()]));
  const tap=id=>()=>{react[id].trigger();sound(id==='niko'?'hello':id==='lumi'?'robot':id);};
  const clock=createStoryClock({settle:S.settle,reducedMotion});
  const action=createActionClock(POWER_CINEMATIC.duration);
  const story=createStoryTap({plan:POWER_CINEMATIC,ready:()=>clock.settled&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('niko')});
  let time=0;
  function update(dt){
    time+=dt;
    const t=clock.update(dt),n=action.update(dt);
    const opening=!clock.settled;
    let power=1,look=0,hello=0;
    if(opening){
      power=1-smooth(span(t,[S.outage,S.outage+.65]))+smooth(span(t,[S.restore,S.restore+.8]));
      look=hold(t,[2.3,6.4],.7);hello=hold(t,[8.5,10.1],.7);
      if(clock.passed(S.outage))sound('outage');
      if(clock.passed(S.restore))sound('restore');
      if(clock.passed(9))sound('cheer');
    }else if(action.active){
      power=1-smooth(span(n,[1.05,1.65]))+smooth(span(n,[4.3,5]));
      look=hold(n,[1.4,4.1],.7);hello=hold(n,[5.2,6.3],.7);
      if(action.passed(1.05))sound('outage');
      if(action.passed(4.3))sound('restore');
    }
    const a=react.lamp.step(dt),b=react.fan.step(dt),c=react.tv.step(dt);
    light.set(power*(1-a*.92));wind.update(dt,power*(1-b*.86));television.update(time,power*(1-c*.95));
    hemisphere.intensity=.58+.86*power;sun.intensity=.44+.36*power;
    niko.update(dt,{hello:Math.max(hello,react.niko.step(dt)),look});
    lumi.update(dt,Math.max(look*.7,react.lumi.step(dt)));
  }
  function reset(){time=0;clock.reset();action.reset();story.reset();for(const r of Object.values(react))r.reset();niko.reset();lumi.reset();wind.reset();update(0);}
  // Name independently animated objects before the static-model merge.
  mergeRigidParts(THREE,scene);reset();
  return template.complete({update,reset,music:MUSIC['power-outage'],tapTargets:[
    {...niko,onTap:story.onTap,cinematic:story.cinematic},
    {...lumi,onTap:tap('lumi')},{...light,onTap:tap('lamp')},
    {...wind,onTap:tap('fan')},{...television,onTap:tap('tv')},
  ].map(toTapTarget)});
}
