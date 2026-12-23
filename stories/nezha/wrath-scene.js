import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createActionClock,createStoryClock,hold,smooth,span,turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createDragonKing } from './ao-guang.js';
import { glide } from './ao-bing.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createSashShield,createWaterStream } from './battle-magic.js';
import { createCharacter } from './characters.js';
import { createChentang,createLantern,createMarketStall } from './chentang.js';
import { createDragonTrack } from './dragon.js';
import { createFishingBoat } from './east-sea.js';
import { FLOOD_LAYOUT,createDais,createDucks,createFlood,createRefuge,createTownRain,createWarningGong,floodGround,refugeSpot } from './flood-town.js';
import { createRedSash,createUniverseRing } from './magic.js';
import { metadata } from './metadata.js';
import { createStormSky,createThunderCloud } from './storm-sea.js';
import { createVillager } from './villagers.js';

// Scene 7, "The Dragon King's Wrath": Chentang (scene 2) in a storm. The townspeople climb
// to the refuge, Ao Guang breaks out of the clouds, Nezha's sash becomes a dome over his
// neighbours, and then he gives his ring and sash away so that the storm ends. The
// opening and the taps play the same beats; each is a function of its own seconds.
export {floodGround};
// He circles the town high above the roofs and hovers at KING_HOME, facing the square.
export const KING_LOOP=Object.freeze([
  [-17,14.5,-7],[-14.5,15.5,-16],[-7,15,-22.5],[1.5,13.2,-22],[4.6,10.8,-16.5],[2.2,8.9,-10.2],
  [4.6,9.8,-4.2],[11.5,12.2,-1.5],[15.5,14.4,5.5],[10.5,15.5,14],[0,15.8,16.5],[-10.5,15.5,13.5],[-16.5,14.6,4],
]);
export const KING_HOME=5;
export const KING_ENTRANCE=Object.freeze([[-46,40,14],[-34,31,6],[-23,20,-1],...KING_LOOP.slice(0,KING_HOME+2)]);
export const SHIELD_BEAT=Object.freeze({sash:[.15,3.9],water:[1.15,3.5],end:4.9});
export const GIFT_BEAT=Object.freeze({raise:[.15,2.9],leave:.95,arrive:3.0,back:[6.2,7.9],end:8.6});
export const ROAR_BEAT=Object.freeze({roar:[.2,2.5],end:4.6});
export const WRATH_STEPS=Object.freeze({gong:.3,king:[1.4,5.5],shield:4.9,gift:9.6,settle:14});
const S=WRATH_STEPS,IDLE_TIDE=.64;
export const WRATH_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  {t:0,look:[-2.6,1.4,-4],angle:.30,distance:15.5,height:7.2},
  {t:2.2,look:[-3.6,1.8,-4.4],angle:.16,distance:12,height:3.4},
  {t:4.7,look:[-.4,5.0,-6.2],angle:.04,distance:14.6,height:.2},
  {t:7.4,look:[-2.6,3.9,-5.2],angle:.16,distance:14.0,height:.8},
  {t:9.8,look:[.2,2.9,-1.2],angle:.10,distance:9.4,height:1.2},
  {t:12.2,look:[.7,4.7,-4.0],angle:-.02,distance:13.0,height:.2},
]});
const tapPlan=(duration,keys)=>Object.freeze({duration,fromPose:true,absolute:true,keys});
export const WRATH_TAPS=Object.freeze({
  shield:tapPlan(5.6,[{t:1.3,look:[-2.6,3.7,-5.0],angle:.14,distance:13.6,height:.9},{t:3.8,look:[-3.0,3.6,-5.2],angle:.05,distance:13.0,height:1.1}]),
  gift:tapPlan(8.8,[{t:1.0,look:[.1,2.8,-.8],angle:.08,distance:8.8,height:1.3},{t:3.2,look:[.7,4.7,-4.0],angle:-.03,distance:13.0,height:.3},{t:6.2,look:[.5,4.3,-3.4],angle:.10,distance:12.4,height:.6}]),
  roar:tapPlan(5.0,[{t:1.1,look:[.8,5.6,-6.0],angle:.02,distance:14.2,height:-.3},{t:3.2,look:[.5,4.6,-4.4],angle:-.06,distance:13.0,height:.4}]),
  fly:tapPlan(13,[{t:2.2,look:[2.0,5.4,-3.6],angle:-.10,distance:13.4,height:.4},{t:6.5,look:[0,5.8,-3.0],angle:.10,distance:13.2,height:.2},{t:10.4,look:[-1.0,5.6,-4.6],angle:.05,distance:13.8,height:.2}]),
});
// Everyone's way from the street to a place on the refuge: up the front or the side stairs.
const [RX,RZ]=FLOOD_LAYOUT.refuge,[HW,HD]=FLOOD_LAYOUT.half,DECK=FLOOD_LAYOUT.deck;
const front=lane=>[[RX+lane,0,RZ+HD+1.45],[RX+lane,DECK,RZ+HD]],side=lane=>[[RX+HW+1.45,0,RZ+lane],[RX+HW,DECK,RZ+lane]];
export const EVACUEES=Object.freeze([
  {id:'baker',role:'merchant',variant:1,yaw:.75,trail:[[2.6,0,-6.4],...side(.55),[-5.6,DECK,-6.35]]},
  {id:'fisher',role:'porter',variant:2,yaw:.6,trail:[[3.4,0,-9.2],...side(-.6),[-6.0,DECK,-8.5]]},
  {id:'gardener',role:'gardener',variant:4,yaw:.55,trail:[[-2.7,0,-3.4],...front(.6),[-7.7,DECK,-8.9]]},
  {id:'tailor',role:'merchant',variant:0,yaw:.65,trail:[[-7.6,0,1.6],...front(-.6),[-8.3,DECK,-6.9]]},
]);

export function createWrathScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const lights=setupSceneLighting(THREE,scene,{sky:0x56687a,fog:[24,90],fogColor:0x6d808c,hemisphere:[0xd9e5f0,0x6a7568,2.1],sun:{color:0xffe3bb,intensity:1.75,position:[6,11,8]}});
  const sound=createStorySound(audio),L=FLOOD_LAYOUT;
  createChentang(THREE,scene,kit,{storm:true,clear:refugeSpot});createRefuge(THREE,kit,scene);createDais(THREE,kit,scene);
  const flood=createFlood(THREE,scene),sky=createStormSky(THREE,scene,lights),rain=createTownRain(THREE,scene,{surface:flood.height});
  const sparkles=createSparkles(THREE,scene,{count:80,name:'Gift of magic sparks'});
  const hero=createCharacter(THREE,scene,kit,'nezha',{x:0,z:0,yaw:.25,sound});
  const king=createDragonKing(THREE,scene,kit,{loop:KING_LOOP,home:KING_HOME});
  const people=EVACUEES.map(({trail,...who})=>createVillager(THREE,kit,scene,{...who,x:trail[0][0],z:trail[0][2],trail,sound}));
  const ring=createUniverseRing(THREE,kit,scene,{scale:.95}),sash=createRedSash(THREE,kit,scene,{scale:1.7});
  ring.object.name='Given Universe Ring';sash.object.name='Given red sash';
  const dome=createSashShield(THREE,scene,{radius:5.1,width:.40,turns:6.2,steps:300,lead:.16});dome.object.name='Sash dome over the refuge';
  const stream=createWaterStream(THREE,scene,{size:2.6});stream.object.name='Dragon King water stream';
  let alarm=0;
  const gong=createWarningGong(THREE,kit,scene,{sound,onRing(){alarm=9;}});
  const afloat={height:(x,z)=>Math.max(.09,flood.height(x,z))};
  const boat=createFishingBoat(THREE,kit,scene,{id:'rescue-boat',x:L.boat[0],z:L.boat[1],yaw:-.6,sea:afloat,sound});
  const ducks=createDucks(THREE,kit,scene,{surface:flood.height,sound}),cloud=createThunderCloud(THREE,kit,scene,{sound,at:[20.5,10.5,-9]});
  const stall=createMarketStall(THREE,kit,scene,{id:'bun-stall',x:L.stall[0],z:L.stall[1],yaw:-.52,goods:'buns',sound}),lantern=createLantern(THREE,kit,scene,{id:'storm-lantern',x:3.3,z:-3.9,sound});
  const things=[flood,sky,gong,boat,ducks,cloud,stall,lantern,...people];
  const entrance=createDragonTrack(THREE,KING_ENTRANCE.map(p=>[...p])),arrive=entrance.distanceOf(KING_ENTRANCE.length-2),lead={track:entrance,distance:0,swim:1};
  const YAW=.25,TO_KING=2.35,TO_REFUGE=-1.95;
  const refuge=new THREE.Vector3(RX,DECK+.7,RZ),facing=new THREE.Vector3(),mouth=new THREE.Vector3(),wall=new THREE.Vector3(),hand=new THREE.Vector3(),pearl=new THREE.Vector3(),spot=new THREE.Vector3();
  let time=0,heading=YAW,turn=0,kingTurn=0,calm=0,tide=0,force=.55;
  // What this frame's beat asks for; eased weather and the props follow.
  const ask={weave:0,reach:0,power:0,gift:-1,calm:0,tide:0,rain:0};
  const beats={shield:SHIELD_BEAT,gift:GIFT_BEAT,roar:ROAR_BEAT},clocks={};
  for(const [name,{end}] of Object.entries(beats))clocks[name]=createActionClock(end,{onEnd:rest});
  const running=()=>Object.values(clocks).some(clock=>clock.active);
  const gear=visible=>{hero.ring.object.visible=hero.sash.object.visible=visible;};
  function rest(){hero.travel.throw=hero.travel.bow=hero.travel.weight=0;Object.assign(king.motion,{mouth:0,nod:0,look:0});gear(true);}
  const face=(u,end,yaw)=>{Object.assign(hero.travel,{weight:1,x:0,z:0,yaw:YAW+(yaw-YAW)*hold(u,[0,end-1.05],1.0)});};
  const glint=(at,tint,amount=16)=>sparkles.emit(at,{amount,sphere:1.9,size:.16,life:1.3,tint});
  function playShield(u,passed){
    const {sash:wind,water,end}=SHIELD_BEAT;face(u,end,TO_REFUGE);hero.travel.throw=hold(u,wind,.6);
    ask.weave=hold(u,wind,.8);ask.reach=smooth((u-water[0])/.6);ask.power=hold(u,water,.35);ask.tide=1;ask.rain=1;
    const blow=hold(u,[water[0]-.6,water[1]],.5);Object.assign(king.motion,{mouth:blow,look:-.85*blow,nod:.38*blow});
    if(passed(wind[0]))sound('sash');
    if(passed(water[0]-.5))sound('king');
    if(passed(water[0]))sound('spout');
    if(passed(water[0]+.7)){sound('guard');glint(wall,0xffd977);}
  }
  function playGift(u,passed){
    const {raise,leave,arrive:there,back,end}=GIFT_BEAT;face(u,end,TO_KING);
    hero.travel.throw=1.05*hold(u,raise,.7)+.8*hold(u,back,.6);hero.travel.bow=.7*hold(u,[there+.2,there+.8],.5);
    const out=smooth(span(u,[leave,there])),home=smooth(span(u,back));
    ask.gift=u>=leave&&u<back[1]?out-home:-1;gear(u<leave||u>=back[1]);
    ask.calm=u>=there-.5&&u<back[0]-.4?1:0;ask.tide=ask.calm?0:u<there?.9:IDLE_TIDE;ask.rain=u<there?.9:.55;
    // He looks down at the gift, then bows his great head.
    const bow=hold(u,[there-.2,back[0]-.5],.9);Object.assign(king.motion,{mouth:0,look:-.20*hold(u,[leave,back[1]],.8),nod:.22*hold(u,[leave,back[1]],.8)+.26*bow});
    if(passed(leave)){sound('magic');glint(hand,0xffd977,12);}
    if(passed(there)){sound('transform');glint(pearl,0xaef3ff,26);}
    if(passed(there+.9))sound('king');
    if(passed(back[0]))sound('ring');
    if(passed(back[1])){sound('magic');glint(hand,0xffd977,12);}
  }
  function playRoar(u,passed){
    const {roar}=ROAR_BEAT,blow=hold(u,roar,.5);Object.assign(king.motion,{mouth:blow,look:-.12*blow,nod:.30*blow-.12*hold(u,[0,.1],.3)});ask.tide=u<3.4?1:IDLE_TIDE;ask.rain=1;
    if(passed(roar[0])){sound('king');alarm=8;}
    if(passed(roar[0]+.6)){sky.strike();sound('thunder');}
  }
  const play={shield:playShield,gift:playGift,roar:playRoar};
  function settle(){
    resetTravel(hero.travel);hero.travel.yaw=YAW;rest();king.lead(null);
    // The magic comes back to him, so that play can go on.
    if(!reducedMotion()){hero.grip.getWorldPosition(hand);glint(hand,0xffd977,18);sound('ring');}
  }
  const clock=createStoryClock({settle:S.settle,reducedMotion,onSettle:settle});
  function opening(t,dt){
    ask.tide=smooth((t-.8)/6);ask.rain=1;
    for(const person of people)person.goTo(1);
    const u=span(t,S.king);king.lead(lead);lead.distance=(arrive)*glide(u,.32);lead.swim=1-.85*smooth((t-S.king[1]+.9)/.9);
    if(u<0)lead.distance=-8; // still behind the clouds
    const beat=(name,from)=>{const v=t-from;if(v>=0&&v<=beats[name].end)play[name](v,step=>clock.passed(from+step));};
    beat('shield',S.shield);beat('gift',S.gift);
    const want=t<S.shield-.9?-1.4:t<S.gift-.5?TO_REFUGE:t<S.settle-1.25?TO_KING-Math.PI*2:YAW;
    heading=t<.05?YAW:turnToward(heading,want,dt,2.1);Object.assign(hero.travel,{weight:1,x:0,z:0,yaw:heading,wave:.9*hold(t,[.9,2.9],.7)});
    if(clock.passed(S.gong)){gong.onTap();}
    if(clock.passed(1.2)){sky.strike();sound('thunder');}
    if(clock.passed(S.king[0]+1.5))sound('king');
  }
  const template=createStoryScene({...metadata.scenes[6],renderScene:scene,position:[0,2.5,5.7],target:[0,2.6,-.2],intro:WRATH_INTRO,lookUpLimit:60,orbitGround:floodGround});
  mergeRigidParts(THREE,scene);
  function update(dt){
    time+=dt;const t=clock.update(dt);Object.assign(ask,{weave:0,reach:0,power:0,gift:-1,calm:0,tide:IDLE_TIDE,rain:.55});
    if(!clock.settled)opening(t,dt);
    else{
      alarm=Math.max(0,alarm-dt);
      for(const [name,action] of Object.entries(clocks)){const u=action.update(dt);if(action.active)play[name](u,action.passed);}
      if(clocks.shield.active)alarm=Math.max(alarm,3);
      // Between alarms the neighbours take turns to look after things in the square.
      people.forEach((person,i)=>person.goTo(alarm>0||(time+i*7)%35<21?1:0));
    }
    const ease=rate=>Math.min(1,dt*rate);
    calm+=(ask.calm-calm)*ease(ask.calm>calm?1.7:.7);tide+=(ask.tide-tide)*ease(clock.settled?.9:2);force+=((ask.calm?0:ask.rain)-force)*ease(2.4);
    flood.setTide(tide);sky.setCalm(calm);
    for(const thing of things)thing.update(dt);
    hero.update(dt);hero.object.position.y=L.dais;king.update(dt);rain.update(dt,force<.05?0:force);
    hero.object.updateWorldMatrix(true,true);king.object.updateWorldMatrix(true,true);
    hero.grip.getWorldPosition(hand);king.mouthAt(mouth);king.pearlAt(pearl);
    // The dome faces the Dragon King's breath, a little upward.
    facing.copy(mouth).sub(refuge).normalize();facing.y+=.35;facing.normalize();wall.copy(refuge).addScaledVector(facing,5.15);
    dome.update(dt,refuge,facing,ask.weave,hand);stream.update(dt,mouth,wall,ask.reach,ask.power);
    ring.object.visible=sash.object.visible=ask.gift>=0;
    if(ask.gift>=0){
      const k=Math.min(1,ask.gift),r=.85*Math.sin(Math.PI*k),a=time*2.4;spot.copy(hand).lerp(pearl,k);spot.y+=1.1*Math.sin(Math.PI*k);
      const size=1-.75*smooth((k-.86)/.14);
      ring.update(dt,.9);ring.object.position.set(spot.x+Math.cos(a)*r,spot.y,spot.z+Math.sin(a)*r);ring.object.scale.setScalar(.95*size);
      sash.update(dt,.9);sash.object.position.set(spot.x-Math.cos(a)*r,spot.y,spot.z-Math.sin(a)*r);sash.object.rotation.y=-a;sash.object.scale.setScalar(1.7*size);
    }
    sparkles.update(dt);
  }
  const free=()=>clock.settled&&!running()&&!king.flying,skills=['shield','gift'],moods=['roar','fly'];
  const nezhaTap={...hero,cinematic:()=>free()&&!reducedMotion()?WRATH_TAPS[skills[turn]]:null,
    onTap(){if(!free()){hero.onTap();return;}clocks[skills[turn]].start();turn=(turn+1)%skills.length;}};
  const kingTap={id:king.id,object:king.object,hit:king.hit,cinematic:()=>free()&&!reducedMotion()?WRATH_TAPS[moods[kingTurn]]:null,
    onTap(){if(!free()){sound('king');return;}const mood=moods[kingTurn];kingTurn=(kingTurn+1)%moods.length;if(mood==='fly'){king.fly();sound('king');}else clocks.roar.start();}};
  return template.complete({music: MUSIC.storm,update,tapTargets:[nezhaTap,kingTap,...people,gong,boat,ducks,stall,lantern,cloud].map(toTapTarget),
    reset(){
      time=turn=kingTurn=calm=tide=alarm=0;force=.55;heading=YAW;clock.reset();for(const action of Object.values(clocks))action.reset();
      for(const thing of [...things,rain,dome,stream,ring,sash])thing.reset();
      hero.reset();king.reset();rest();sparkles.clear();update(0);
    }});
}
