import { createBubbles } from '../../core/effects/bubbles.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createActionClock,createStoryClock,hold,smooth,span,turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { SWIM_TIME,createAoBing,glide } from './ao-bing.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createCharacter } from './characters.js';
import { createDragonTrack } from './dragon.js';
import { PALACE_LAYOUT,createDragonPalace,createPalaceGate,palaceGround } from './dragon-palace.js';
import { metadata } from './metadata.js';
import { createCoralHome,createCrabGuard,createJellyfish,createPalaceTurtle,createPearlClam,createReefFish,createSchools,createShrimpGuard } from './sea-life.js';

// Scene 5, "The Dragon Palace": Nezha dives through the sunlit water to the bottom of the
// Eastern Sea. The palace gate opens, a blue dragon swims out, coils beside Nezha and
// turns into Ao Bing, the Dragon Prince. The dragon comes from the Dragon Engine
// (dragon.js); the palace, sea life and prince are in their own files for later scenes.
export {palaceGround};
export const PALACE_SPOTS=Object.freeze({nezha:[0,.8,.55],prince:[1.75,-.9,-.42]});
const [NX,NZ,NYAW]=PALACE_SPOTS.nezha,[PX,PZ,PYAW]=PALACE_SPOTS.prince;
// One closed path: the resting coil beside Nezha (points 0 to DRAGON_HOME, tail to head), then once round him.
export const DRAGON_LOOP=Object.freeze([
  [.9,1.9,-6.0],[2.4,1.55,-6.5],[4.0,1.3,-6.0],[4.8,1.2,-4.8],[4.1,1.25,-3.7],[2.6,1.28,-3.35],[1.2,1.25,-3.05],[.75,1.28,-2.15],[1.5,1.5,-1.25],[2.3,2.1,-.35],
  [2.9,1.9,1.3],[2.3,1.4,3.0],[.3,1.12,4.1],[-2.0,1.25,3.3],[-3.1,1.65,1.3],[-2.9,2.05,-1.2],[-2.2,2.3,-3.7],[-.8,2.2,-5.3],
]);
export const DRAGON_HOME=9;
// From the hall, through the gate and into the same coil.
export const DRAGON_ENTRANCE=Object.freeze([[0,3.4,-27],[0,3.1,-21],[0,2.35,-15],[0,1.95,-10.2],[0,1.95,-7.5],...DRAGON_LOOP.slice(0,DRAGON_HOME+1)]);
export const NEZHA_DIVE=Object.freeze([[-5.2,13.5,8.2],[-4.7,9.8,7.2],[-4.9,6.2,5.0],[-3.2,3.3,3.8],[-1.2,1.2,2.9],[NX,.05,NZ]]);

export const PALACE_STEPS=Object.freeze({dive:[0,5.1],gate:[5.1,6.6],dragon:[5.5,9.3],change:[9.4,11.1],bow:[11.2,12.4],wave:[11.4,13.2],close:12.2,settle:13.8});
const S=PALACE_STEPS;
export const PALACE_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  // Down through the sunbeams and the fish beside Nezha.
  {t:0,look:[-4.6,12.6,7.9],angle:.55,distance:6.2,height:2.2},
  {t:2.3,look:[-4.6,7.0,5.5],angle:.75,distance:6.0,height:1.3},
  // The whole palace appears.
  {t:4.5,look:[0,4.1,-11],angle:.10,distance:21.5,height:1.1},
  // The gate opens and the blue dragon comes out.
  {t:6.9,look:[.3,2.2,-6.0],angle:.16,distance:14.2,height:2.0},
  {t:9.2,look:[1.7,1.9,-1.6],angle:.22,distance:8.0,height:2.2},
  // Water spins round him: the dragon is a prince.
  {t:11.4,look:[1.0,1.45,-.2],angle:.05,distance:5.9,height:1.7},
]});
export const TRANSFORM_TAP=Object.freeze({duration:4.4,fromPose:true,absolute:true,keys:[
  {t:1.0,look:[1.7,1.5,-.8],angle:.12,distance:6.2,height:1.9},{t:2.8,look:[1.9,1.6,-1.5],angle:.26,distance:8.0,height:2.5},
]});
export const SWIM_TAP=Object.freeze({duration:9.0,fromPose:true,absolute:true,keys:[
  {t:1.7,look:[1.0,1.5,.5],angle:.32,distance:8.6,height:3.4},{t:4.6,look:[-.4,1.35,.9],angle:-.30,distance:9.2,height:3.9},{t:7.2,look:[.3,1.6,-1.4],angle:.06,distance:9.4,height:3.2},
]});

export function createPalaceScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0x2f8fb0,fog:[17,74],fogColor:0x338fae,hemisphere:[0xd9fbff,0x6d9a93,2.25],
    sun:{color:0xfff3d6,intensity:2.15,position:[-5,16,8]}});
  const sound=createStorySound(audio);
  const palace=createDragonPalace(THREE,kit,scene);
  const bubbles=createBubbles(THREE,scene,{count:90,ceiling:PALACE_LAYOUT.surface-.6,name:'Palace bubbles'});
  const sparkles=createSparkles(THREE,scene,{count:44,name:'Dragon magic light'});
  const point={x:0,y:0,z:0},at=([x,y,z])=>{point.x=x;point.y=y;point.z=z;return point;};
  const puff=spot=>bubbles.emit(at(spot),{amount:12,spread:.8,speed:1.5,size:.10});
  const magic=(spot,strong)=>{
    bubbles.emit(at(spot),{amount:strong?26:12,spread:strong?1.5:.9,speed:1.8,size:.12});
    if(strong)sparkles.emit(at(spot),{amount:22,sphere:1.7,size:.13,life:1.4,tint:0xaef3ff});
  };
  const gate=createPalaceGate(THREE,kit,scene,{sound,burst:puff});
  const hero=createCharacter(THREE,scene,kit,'nezha',{x:NX,z:NZ,yaw:NYAW,sound});
  const cheer=createActionClock(SWIM_TIME,{onEnd(){hero.travel.wave=0;}});
  const prince=createAoBing(THREE,scene,kit,{x:PX,z:PZ,yaw:PYAW,loop:DRAGON_LOOP,home:DRAGON_HOME,sound,burst:magic,onSwim(){cheer.start();}});
  const L=PALACE_LAYOUT,[g1,g2,c1,c2]=L.guards,[clamA,clamB]=L.clams;
  const shrimpWest=createShrimpGuard(THREE,kit,scene,{id:'shrimp-guard-west',x:g1[0],z:g1[1],yaw:.18,flip:-1,sound});
  const shrimpEast=createShrimpGuard(THREE,kit,scene,{id:'shrimp-guard-east',x:g2[0],z:g2[1],yaw:-.18,flip:1,sound});
  const crabWest=createCrabGuard(THREE,kit,scene,{id:'crab-guard-west',x:c1[0],z:c1[1],yaw:1.15,sound});
  const crabEast=createCrabGuard(THREE,kit,scene,{id:'crab-guard-east',x:c2[0],z:c2[1],yaw:-1.10,color:0xe27a35,phase:2.1,sound});
  const turtle=createPalaceTurtle(THREE,kit,scene,{center:[0,-1],radius:5.3,height:3.7,start:2.5,sound,burst:puff});
  const clamPink=createPearlClam(THREE,kit,scene,{id:'pearl-clam',x:clamA[0],z:clamA[1],yaw:clamA[2],size:1.15,sound,burst:puff});
  const clamGold=createPearlClam(THREE,kit,scene,{id:'golden-clam',x:clamB[0],z:clamB[1],yaw:clamB[2],size:.95,colors:[0xf2c98a,0xd99e6a],sound,burst:puff});
  const coral=createCoralHome(THREE,kit,scene,{x:L.reef[0],z:L.reef[1],yaw:.9,sound,burst:puff});
  const reefFish=createReefFish(THREE,kit,scene,{id:'reef-fish',x:-6.2,y:2.9,z:-5.9,colors:[0xff8f3c,0xffb04a,0xff7a4f,0xffc94f],sound,burst:puff});
  const angelFish=createReefFish(THREE,kit,scene,{id:'angel-fish',x:4.7,y:2.1,z:4.4,kind:'angel',colors:[0x6ec8f2,0xf6d55c,0xb99af0],sound,burst:puff});
  const schools=createSchools(THREE,scene,[
    {kind:'silver',count:34,center:[0,-2],radius:11.5,height:6.6,speed:.17,scale:.78,colors:[0xcfe9f2,0xa5d3ea,0xe8f4ee]},
    {kind:'reef',count:22,center:[-3,2],radius:9.5,height:9.6,speed:-.15,scale:.80,colors:[0xffa24a,0xffd35a,0xff7f6a]},
    {kind:'angel',count:16,center:[2,-8],radius:12.5,height:12.2,speed:.12,scale:.95,colors:[0x74c8f0,0xf4e07a,0xc7a4f2]},
    {kind:'reef',count:18,center:[0,1],radius:15,height:3.3,speed:.11,scale:.66,colors:[0x57d0c4,0x6fb4f5,0xf49ac0]},
  ]);
  const jellies=createJellyfish(THREE,kit,scene,[[-9.5,6.4,-7.5,1.15],[9.8,7.2,-6,1.0],[-10.5,5.6,8,1.2],[10.5,6.2,9.5,1.1],[0,8.6,12.5,.9]]);
  const things=[palace,gate,shrimpWest,shrimpEast,crabWest,crabEast,turtle,clamPink,clamGold,coral,reefFish,angelFish,schools,jellies];

  const dive=createDragonTrack(THREE,NEZHA_DIVE.map(p=>[...p])),entrance=createDragonTrack(THREE,DRAGON_ENTRANCE.map(p=>[...p]));
  const from=entrance.distanceOf(2)+1.2,lead={track:entrance,distance:from,swim:1};
  const here=new THREE.Vector3(),ahead=new THREE.Vector3();
  let time=0,heading=Math.PI,vent=0,trail=0;
  function settle(){
    resetTravel(hero.travel);resetTravel(prince.human.travel);
    prince.lead(null);prince.setMorph(0);gate.setOpen(null);
  }
  const clock=createStoryClock({settle:S.settle,reducedMotion,onSettle:settle});
  // Opening: every pose is a function of the clock, so a replay is identical.
  function play(t,dt){
    const d=dive.length*glide(span(t,S.dive),.24);
    dive.at(d,here);dive.at(d+.5,ahead).sub(here);
    const level=Math.hypot(ahead.x,ahead.z),swim=1-smooth(span(t,[S.dive[1]-1.15,S.dive[1]+.15]));
    // Looks along the dive, then at the gate, then at the prince, and home again.
    const want=t<S.dive[1]-.4?Math.atan2(ahead.x,ahead.z):t<8.2?Math.PI-.10:t<12.7?1.95:NYAW;
    heading=t<.05?want:turnToward(heading,want,dt,2.6);
    Object.assign(hero.travel,{weight:1,x:here.x,z:here.z,yaw:heading,swim,dive:smooth((-ahead.y/Math.max(.2,level)-.25)/1.6),
      bow:.8*hold(t,S.bow,.45),wave:hold(t,[S.change[1]-.4,S.settle-.9],.8)});
    gate.setOpen(t>=S.gate[0]&&t<S.close?1:0);
    lead.distance=from+(entrance.length-from)*glide(span(t,S.dragon),.28);
    lead.swim=1-smooth(span(t,[S.dragon[1]-.9,S.dragon[1]+.2]));
    prince.lead(lead);prince.setMorph(t<4.3?0:1-span(t,S.change));
    if(t<4.3)prince.human.object.visible=false;
    Object.assign(prince.human.travel,{cast:1-smooth(span(t,[S.change[1]-.5,S.change[1]+.5])),bow:hold(t,S.bow,.45),wave:hold(t,[S.bow[1],S.settle-.8],.7)});
    if(clock.passed(.15))sound('splash');
    if(clock.passed(2.4))sound('bubbles');
    if(clock.passed(S.gate[0])){sound('gate');puff([0,1.5,-9.4]);}
    if(clock.passed(6.6))sound('dragon');
    if(clock.passed(S.change[0])){sound('transform');magic([PX,1.4,PZ],true);}
    if(clock.passed(S.bow[0]))sound('greet');
    // A stream of bubbles behind Nezha while he swims.
    trail+=dt*swim;
    if(trail>.22){trail=0;bubbles.emit(at([here.x,here.y+1.5,here.z]),{amount:3,spread:.5,speed:1.1,size:.075});}
  }
  const vents=[[L.reef[0],.5,L.reef[1]],[6.6,.3,-3.4],[-5.4,.2,6.6],[4.2,.2,6.4],[-8.6,.3,-8.2],[8.8,.3,3.6]];
  const template=createStoryScene({...metadata.scenes[4],renderScene:scene,position:[0,2.95,5.65],target:[.2,1.35,NZ-.1],intro:PALACE_INTRO,lookUpLimit:60,orbitGround:palaceGround});
  mergeRigidParts(THREE,scene);
  function update(dt){
    time+=dt;const t=clock.update(dt);
    if(!clock.settled)play(t,dt);
    const c=cheer.update(dt);
    if(cheer.active)hero.travel.wave=hold(c,[.5,SWIM_TIME-1.6],.9);
    for(const thing of things)thing.update(dt);
    hero.update(dt);prince.update(dt);
    if(!clock.settled&&t<4.3)prince.human.object.visible=false;
    // Weightless: Nezha keeps drifting a little above the mosaic.
    hero.object.position.y=(clock.settled?0:here.y)+.05+.035*Math.sin(time*1.4);
    vent+=dt;
    if(vent>.62){const n=Math.floor(time/.62)%vents.length;vent=0;bubbles.emit(at(vents[n]),{amount:3,spread:.4,speed:1.25,size:.085});}
    bubbles.update(dt);sparkles.update(dt);
  }
  const princeTap={id:prince.id,object:prince.object,hit:prince.hit,onTap:prince.onTap,
    cinematic:()=>!clock.settled||reducedMotion()?null:{transform:TRANSFORM_TAP,swim:SWIM_TAP}[prince.next]??null};
  return template.complete({music: MUSIC.palace,update,
    tapTargets:[hero,princeTap,gate,shrimpWest,shrimpEast,crabWest,crabEast,turtle,clamPink,clamGold,coral,reefFish,angelFish].map(toTapTarget),
    reset(){
      time=vent=trail=0;heading=Math.PI;clock.reset();cheer.reset();
      for(const thing of things)thing.reset();
      hero.reset();prince.reset();bubbles.clear();sparkles.clear();
      dive.at(0,here);update(0);
    },
  });
}
