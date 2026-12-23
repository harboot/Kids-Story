import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { createHitBox,createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createActionClock,createStoryClock,hold,smooth,span,turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createAoBing,glide } from './ao-bing.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createGreatWave,createSashShield,createWaterGuard,createWaterStream } from './battle-magic.js';
import { createCharacter } from './characters.js';
import { createDragonTrack } from './dragon.js';
import { createBeachCrab,createSeagull } from './east-sea.js';
import { createUniverseRing } from './magic.js';
import { metadata } from './metadata.js';
import { STORM_LAYOUT,createDolphins,createLighthouse,createStormIslands,createStormSea,createStormSky,createThunderCloud,createWaterspout,stormGround } from './storm-sea.js';

// Scene 6, "Battle of the Dragon Prince": a misunderstanding on two rocks in a stormy
// sea. The ring is turned away by water, the prince becomes a dragon and sprays water, the
// sash becomes a shield, and Nezha leaps over a great wave. Nobody is hurt: the dragon
// flies over Nezha in salute and dives home. Every beat of the opening is a function of
// its own seconds, and the taps play the very same beats.
export {stormGround};
export const BATTLE_SPOTS=Object.freeze({nezha:[-1,.9,.70],prince:[4.4,-1.6,-.95]});
const [NX,NZ,NYAW]=BATTLE_SPOTS.nezha,[PX,PZ,PYAW]=BATTLE_SPOTS.prince,FACING=Math.atan2(PX-NX,PZ-NZ);
export const BATTLE_LOOP=Object.freeze([
  [.9,2.9,-6.2],[3.2,2.3,-6.8],[5.6,1.8,-6.0],[7.0,1.6,-4.1],[7.1,1.75,-1.9],[6.0,2.25,-.5],[4.2,2.75,-.2],
  [2.1,2.4,1.7],[.7,1.6,3.9],[-1.7,1.45,4.9],[-4.2,2.0,3.5],[-5.2,2.7,.6],[-4.3,3.2,-2.5],[-2.0,3.3,-5.0],
]);
export const BATTLE_HOME=6;
// The same coil, then over Nezha's head and down into the sea.
export const FAREWELL=Object.freeze([...BATTLE_LOOP.slice(0,BATTLE_HOME+2),[.1,3.9,1.9],[-2.2,4.6,.1],[-4.2,3.2,-2.7],[-5.4,-.8,-4.8],[-5.9,-6.5,-6.2],[-6,-14,-7]]);
export const RING_BEAT=Object.freeze({release:.8,hit:1.45,caught:2.35,end:3.0});
export const SPOUT_BEAT=Object.freeze({shield:[.15,2.5],water:[.65,2.3],end:3.1});
export const LEAP_BEAT=Object.freeze({roll:[.15,2.35],jump:[1.0,2.25],end:2.9});
export const SHIELD_BEAT=Object.freeze({shield:[.2,2.1],end:2.9});
export const BATTLE_STEPS=Object.freeze({ring:1.6,change:[4.2,5.7],spout:5.7,leap:8.4,farewell:[9.8,13.8],splash:11.95,salute:[11.5,13.1],settle:14});
const S=BATTLE_STEPS;
export const BATTLE_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  {t:0,look:[.8,1.6,-5],angle:-.42,distance:19,height:5.6},
  {t:2.0,look:[1.6,1.5,-.2],angle:-.12,distance:9.4,height:1.9},
  {t:4.1,look:[2.2,1.7,-.6],angle:.05,distance:8.4,height:1.7},
  {t:5.7,look:[2.3,2.0,-1.4],angle:.08,distance:11.2,height:2.5},
  {t:7.4,look:[1.4,1.7,.1],angle:-.05,distance:9.4,height:1.7},
  {t:9.8,look:[-1.4,1.8,.4],angle:.22,distance:9.4,height:2.3},
  {t:12.1,look:[-2.4,2.0,-1.8],angle:.10,distance:11.4,height:2.5},
]});
const tapPlan=(duration,keys)=>Object.freeze({duration,fromPose:true,absolute:true,keys});
export const BATTLE_TAPS=Object.freeze({
  ring:tapPlan(3.6,[{t:.9,look:[1.5,1.5,-.2],angle:-.02,distance:8.6,height:1.8},{t:2.3,look:[1.2,1.5,0],angle:-.10,distance:8.8,height:2.0}]),
  leap:tapPlan(3.6,[{t:.9,look:[-1.9,1.6,.2],angle:.20,distance:9.4,height:2.2},{t:2.0,look:[-1.0,2.1,.8],angle:.14,distance:9.0,height:1.9}]),
  shield:tapPlan(3.4,[{t:1.0,look:[-.6,1.4,.6],angle:.35,distance:6.6,height:1.8}]),
  spout:tapPlan(3.8,[{t:1.0,look:[1.8,1.8,.1],angle:-.02,distance:9.6,height:1.8},{t:2.5,look:[.7,1.6,.4],angle:.06,distance:8.4,height:1.8}]),
  transform:tapPlan(4.0,[{t:1.0,look:[3.8,1.6,-1.4],angle:.10,distance:8.2,height:2.2},{t:2.6,look:[3.8,1.9,-2.2],angle:.18,distance:10.2,height:2.9}]),
  swim:tapPlan(9.0,[{t:1.8,look:[1.2,1.8,.6],angle:.20,distance:10.6,height:3.6},{t:4.7,look:[-1.0,1.8,.8],angle:-.20,distance:11.0,height:3.9},{t:7.2,look:[.6,2.0,-1.4],angle:.05,distance:11.0,height:3.4}]),
});

export function createBattleScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const lights=setupSceneLighting(THREE,scene,{sky:0x5b6f7d,fog:[24,92],fogColor:0x6c828d,hemisphere:[0xdde9f3,0x5f7377,2.2],sun:{color:0xffe6c0,intensity:2.0,position:[-6,10,9]}});
  const sound=createStorySound(audio),L=STORM_LAYOUT;
  createStormIslands(THREE,kit,scene);
  const sea=createStormSea(THREE,scene),sky=createStormSky(THREE,scene,lights,{sound:()=>{}});
  const sparkles=createSparkles(THREE,scene,{count:60,name:'Duel magic sparks'}),splash=createSplash(THREE,scene,{count:90,name:'Great splash'});
  const point={x:0,y:0,z:0},at=([x,y,z])=>{point.x=x;point.y=y;point.z=z;return point;};
  const magic=(spot,strong)=>{splash.emit(at(spot),{amount:strong?22:10,speed:strong?3.2:2.2,spread:.9,size:.09});if(strong)sparkles.emit(at(spot),{amount:20,sphere:1.7,size:.13,life:1.3,tint:0xaef3ff});};
  const hero=createCharacter(THREE,scene,kit,'nezha',{x:NX,z:NZ,yaw:NYAW,sound});
  // One duel beat at a time; `beat` is the running tap action.
  const beats={ring:RING_BEAT,spout:SPOUT_BEAT,leap:LEAP_BEAT,shield:SHIELD_BEAT},clocks={};
  for(const [name,{end}] of Object.entries(beats))clocks[name]=createActionClock(end,{onEnd:rest});
  const running=()=>Object.values(clocks).some(clock=>clock.active);
  const start=name=>{clocks[name].start();};
  const prince=createAoBing(THREE,scene,kit,{x:PX,z:PZ,yaw:PYAW,loop:BATTLE_LOOP,home:BATTLE_HOME,sound,burst:magic,acts:['spout','swim'],onAct:start});
  const projectile=createUniverseRing(THREE,kit,scene,{scale:.63});projectile.object.name='Flying Universe Ring';projectile.object.visible=false;
  const stream=createWaterStream(THREE,scene),shield=createSashShield(THREE,scene),guard=createWaterGuard(THREE,scene);
  const wave=createGreatWave(THREE,scene,{home:[-9.1,-5.2],through:[NX,NZ],water:L.water});
  const waveHit=createHitBox(THREE,wave.object,{radius:2.1,y:1.3,name:'Great wave hit area'});
  const cloud=createThunderCloud(THREE,kit,scene,{sound}),spout=createWaterspout(THREE,kit,scene,{sound}),lighthouse=createLighthouse(THREE,kit,scene,{sound});
  const dolphins=createDolphins(THREE,kit,scene,{x:-5.8,z:7.0,sea,sound}),crab=createBeachCrab(THREE,kit,scene,{x:.75,z:2.55,sound}),gull=createSeagull(THREE,kit,scene,{x:8.2,z:2.6,sound});
  const things=[sea,sky,cloud,spout,lighthouse,dolphins,crab,gull];
  const farewell=createDragonTrack(THREE,FAREWELL.map(p=>[...p])),leave=farewell.distanceOf(BATTLE_HOME),lead={track:prince.track,distance:prince.rest,swim:0};
  const hand=new THREE.Vector3(),aim=new THREE.Vector3(),facing=new THREE.Vector3(Math.sin(FACING),0,Math.cos(FACING)),back=facing.clone().negate(),chest=new THREE.Vector3(),mouth=new THREE.Vector3(),wall=new THREE.Vector3();
  let time=0,heading=NYAW,turn=0,rise=0;
  // What the beats ask for in this frame; the props below follow it.
  const ask={weave:0,guard:0,reach:0,power:0,run:0,size:.62,jump:0};
  const clear=()=>{Object.assign(ask,{weave:0,guard:0,reach:0,power:0,run:0,size:.62+.06*Math.sin(time*.8),jump:0});};
  function rest(){hero.travel.throw=hero.travel.tuck=hero.travel.weight=hero.travel.jump=0;projectile.object.visible=false;hero.ring.object.visible=true;}
  /** Faces the prince for the length of a beat, then turns home. */
  const face=(u,end)=>{Object.assign(hero.travel,{weight:1,x:NX,z:NZ,yaw:NYAW+(FACING-NYAW)*hold(u,[0,end-.65],.6)});};
  function playRing(u,passed){
    const {release,hit,caught,end}=RING_BEAT,flying=u>=release&&u<caught;
    face(u,end);hero.travel.throw=.95*hold(u,[.10,release+.15],.45)+.45*hold(u,[caught-.45,caught],.40);
    projectile.object.visible=flying;hero.ring.object.visible=!flying;
    aim.copy(prince.hit.position).addScaledVector(back,1.15);
    if(flying){
      hero.ring.object.getWorldPosition(hand);
      const out=u<hit,k=out?smooth(span(u,[release,hit])):smooth(span(u,[hit,caught]));
      projectile.object.position.copy(out?hand:aim).lerp(out?aim:hand,k);projectile.object.position.y+=Math.sin(Math.PI*k)*(out?.45:1.2);
      projectile.object.scale.setScalar(.63*(1+.9*(out?k:1-k))); // it grows as it flies
    }
    ask.guard=hold(u,[hit-.45,hit+.45],.35);
    if(passed(release))sound('ring');
    if(passed(hit)){sound('guard');sparkles.emit(aim,{amount:18,sphere:1.5,size:.13,life:.9,tint:0xffd977});stream.burst(aim,12);}
  }
  function playSpout(u,passed){
    face(u,SPOUT_BEAT.end);hero.travel.throw=.85*hold(u,SPOUT_BEAT.shield,.45);
    ask.weave=hold(u,SPOUT_BEAT.shield,.45);
    const [from,to]=SPOUT_BEAT.water;ask.reach=smooth((u-from)/.5);ask.power=hold(u,[from,to],.28);prince.roar=hold(u,[from-.35,to],.3);
    if(passed(SPOUT_BEAT.shield[0]))sound('sash');
    if(passed(from))sound('spout');
  }
  function playShield(u,passed){
    face(u,SHIELD_BEAT.end);hero.travel.throw=.85*hold(u,SHIELD_BEAT.shield,.45);ask.weave=hold(u,SHIELD_BEAT.shield,.45);
    if(passed(SHIELD_BEAT.shield[0]))sound('sash');
    if(passed(1.0))sparkles.emit(at([NX+1.2,1.7,NZ-.5]),{amount:14,sphere:1.2,size:.11,life:1,tint:0xffd977});
  }
  function playLeap(u,passed){
    const {roll,jump,end}=LEAP_BEAT,run=Math.max(0,Math.min(1,span(u,roll))),k=Math.max(0,Math.min(1,span(u,jump)));
    // He looks the wave in the eye, crouches over it and lands where he stood.
    const toWave=NYAW-.95;Object.assign(hero.travel,{weight:1,x:NX,z:NZ,yaw:NYAW+(toWave-NYAW)*hold(u,[0,end-.65],.6),tuck:hold(u,[jump[0],jump[1]-.45],.40)});
    ask.jump=2.95*Math.sin(Math.PI*k)**2;ask.run=run;ask.size=.62+.38*smooth(u/.7)-1.0*smooth((run-.84)/.16);
    if(run>=1)ask.size=0;
    if(passed(roll[0]))sound('wave');
    if(passed(jump[0]))sound('hero');
    if(passed(roll[0]+(roll[1]-roll[0])*wave.meets)){splash.emit(at([NX,.4,NZ+.3]),{amount:26,speed:3.4,spread:1.6,size:.11});}
    if(passed(jump[1]))splash.emit(at([NX,.1,NZ]),{amount:12,speed:1.8,spread:.9,size:.08});
  }
  const play={ring:playRing,spout:playSpout,leap:playLeap,shield:playShield};

  function settle(){resetTravel(hero.travel);resetTravel(prince.human.travel);rest();prince.lead(null);prince.setMorph(0);if(!reducedMotion())prince.arrive();sea.setLevel(.82);}
  const clock=createStoryClock({settle:S.settle,reducedMotion,onSettle:settle});
  function opening(t,dt){
    const beat=(name,from)=>{const u=t-from;if(u>=0&&u<=beats[name].end)play[name](u,step=>clock.passed(from+step));};
    Object.assign(hero.travel,{weight:1,x:NX,z:NZ,throw:0,tuck:0,wave:hold(t,S.salute,.8)});
    prince.lead(lead);prince.setMorph(span(t,S.change));
    Object.assign(prince.human.travel,{cast:smooth(span(t,[S.change[0]-.5,S.change[0]+.4])),bow:0,wave:0});
    beat('ring',S.ring);beat('spout',S.spout);beat('leap',S.leap);
    // His heading is one calm turn from beat to beat.
    const want=t<1||t>S.settle-1?NYAW:t<S.leap-.3?FACING:t<S.farewell[0]+.4?NYAW-.95:NYAW-1.5;
    heading=t<.05?NYAW:turnToward(heading,want,dt,2.4);hero.travel.yaw=heading;
    if(t<S.farewell[0]){lead.track=prince.track;lead.distance=prince.rest;lead.swim=0;}
    else{const k=span(t,S.farewell);lead.track=farewell;lead.distance=leave+(farewell.length-leave)*glide(k,.3);lead.swim=smooth(k*4);if(k>.98)prince.dragon.object.visible=false;}
    if(t>S.leap+LEAP_BEAT.end)ask.size=.62*smooth((t-S.leap-LEAP_BEAT.end-1.4)/1.2);
    if(clock.passed(.5)){sky.strike();sound('thunder');}
    if(clock.passed(S.change[0])){sound('transform');magic([PX,1.4,PZ],true);}
    if(clock.passed(S.farewell[0]+.2))sound('dragon');
    if(clock.passed(S.splash)){sound('splash');splash.emit(at([-5.4,L.water+.2,-4.9]),{amount:34,speed:4.4,spread:1.3,size:.13});}
    if(clock.passed(S.salute[0]))sound('greet');
    if(t>S.farewell[0]+1.5)sea.setLevel(.82);
  }
  const template=createStoryScene({...metadata.scenes[5],renderScene:scene,position:[-.28,2.9,6.2],target:[-.28,1.45,.8],intro:BATTLE_INTRO,lookUpLimit:60,orbitGround:stormGround});
  mergeRigidParts(THREE,scene);
  let regrow=1;
  function update(dt){
    time+=dt;const t=clock.update(dt);clear();
    if(!clock.settled)opening(t,dt);
    else{
      regrow=Math.min(1,regrow+dt/1.6);ask.size*=smooth(regrow);
      for(const [name,action] of Object.entries(clocks)){const u=action.update(dt);if(action.active)play[name](u,action.passed);else if(u>=0&&name==='leap')regrow=0;}
      if(regrow===0)ask.size=0;
    }
    for(const thing of things)thing.update(dt);
    hero.update(dt);prince.update(dt);
    if(!clock.settled&&t>S.farewell[1]-.08){prince.dragon.object.visible=false;}
    rise=ask.jump;hero.object.position.y=rise;
    projectile.update(dt,.9);wave.pose(dt,ask.run,ask.size);
    chest.set(NX,1.35+rise,NZ);shield.update(dt,chest,facing,ask.weave);
    guard.update(dt,prince.hit.position,back,ask.guard);
    // From the dragon's open mouth to the middle of the shield.
    prince.dragon.head.getWorldPosition(mouth);mouth.addScaledVector(back,.85);mouth.y-=.14;wall.copy(chest).addScaledVector(facing,1.46);
    stream.update(dt,mouth,wall,ask.reach,ask.power);
    sparkles.update(dt);splash.update(dt);
  }
  // Nezha's taps go through his three skills; the wave always asks for a leap.
  const free=()=>clock.settled&&!running();
  const skills=['ring','leap','shield'];
  const nezhaTap={...hero,cinematic:()=>free()&&!reducedMotion()?BATTLE_TAPS[skills[turn]]:null,
    onTap(){if(!free()){hero.onTap();return;}start(skills[turn]);turn=(turn+1)%skills.length;}};
  const waveTap={id:'great-wave',object:wave.object,hit:waveHit,cinematic:()=>free()&&!reducedMotion()?BATTLE_TAPS.leap:null,
    onTap(){if(free())start('leap');else{sound('wave');splash.emit(at([wave.object.position.x,1,wave.object.position.z]),{amount:16,speed:2.6,spread:1.2,size:.1});}}};
  const princeTap={id:prince.id,object:prince.object,hit:prince.hit,
    cinematic:()=>free()&&!reducedMotion()?BATTLE_TAPS[prince.next]??null:null,
    onTap(){if(clock.settled&&running())prince.poke();else prince.onTap();}};
  return template.complete({music: MUSIC.prince,update,tapTargets:[nezhaTap,princeTap,waveTap,cloud,spout,lighthouse,dolphins,crab,gull].map(toTapTarget),
    reset(){
      time=turn=rise=0;regrow=1;heading=NYAW;clock.reset();for(const action of Object.values(clocks))action.reset();
      for(const thing of [...things,stream,shield,guard,wave])thing.reset();
      hero.reset();prince.reset();rest();sparkles.clear();splash.clear();update(0);
    }});
}
