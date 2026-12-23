import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createActionClock,createStoryClock,hold,smooth,span,turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { glide } from './ao-bing.js';
import { createFlyingDragon } from './ao-guang.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createCharacter } from './characters.js';
import { createCheeringCrowd,createCrowdSpot } from './crowd.js';
import { createChentang,createMarketStall } from './chentang.js';
import { createDragonTrack } from './dragon.js';
import { CROWD_SPOTS,FESTIVAL_LAYOUT,createDancingLion,createFestivalDecor,createFestivalDrum,createFestivalSky,createFireworks,createGarlands,createSkyLanterns,festivalGround,stageSpot } from './festival-town.js';
import { createDais } from './flood-town.js';
import { metadata } from './metadata.js';
import { createVillager } from './villagers.js';

// Scene 10, "The Guardian of Chentang": the night festival for Nezha. In play he flies round
// the town, calls Ao Bing, and the two fly off to the sunrise (the ending of the story);
// then he comes home, night falls again and the feast goes on.
export {festivalGround};
const DAIS=.55;
export const FRIEND_LOOP=Object.freeze([[4.5,8.4,-10.5],[-2.2,7.4,-9.4],[-5.6,5.8,-6.0],[-4.7,4.4,-1.8],[-3.0,4.9,3.9],[3.4,6.0,5.4],[8.2,7.6,-1.4]]);
export const FRIEND_HOME=3,FRIEND_FLIGHT=7;
export const FRIEND_ARRIVAL=Object.freeze([[40,30,-48],[27,21,-32],[15,13,-20],...FRIEND_LOOP.slice(0,FRIEND_HOME+2)]);
export const FRIEND_SUNRISE=Object.freeze([...FRIEND_LOOP.slice(0,FRIEND_HOME+1),[-3.0,4.9,3.9],[2.6,6.4,3.8],[5.6,8.6,-2.4],[7.0,11.5,-12],[13,16,-30],[24,20,-60],[36,22,-92]]);
export const HERO_ARRIVAL=Object.freeze([[-15,13,13],[-9.5,8.6,8.2],[-4.4,4.6,5.2],[-1.0,1.3,2.8],[0,0,0]]);
export const HERO_SUNRISE=Object.freeze([[0,0,0],[.9,1.6,2.0],[5.2,4.2,2.4],[9.2,8.4,-4.0],[11.4,12.2,-14],[17.5,16.8,-31],[28,20.5,-60],[40,22,-91]]);
export const HERO_FLIGHT=Object.freeze([[0,0,0],[.9,1.7,2.6],[4.8,3.8,4.4],[8.4,5.8,-1.6],[8.2,7.6,-8.6],[.6,9.2,-13],[-8.2,8.2,-9.4],[-9.0,6.6,-1.6],[-5.0,4.2,4.4],[-1.3,1.7,3.4],[0,0,0]]);
export const FLY_BEAT=Object.freeze({go:[.3,8.4],end:9.1});
export const CALL_BEAT=Object.freeze({raise:[.15,2.4],come:[.7,5.0],end:5.8});
export const SUNRISE_BEAT=Object.freeze({wave:[.2,1.4],hero:[1.0,8.6],friend:[.8,8.6],dawn:[1.6,6.2],night:[9.6,13.2],home:[9.7,13.0],end:14.0});
export const FESTIVAL_STEPS=Object.freeze({hero:[.9,5.0],lanterns:5.2,dance:[5.4,13.4],fireworks:[7.4,9.6],settle:14.0});
const S=FESTIVAL_STEPS;
export const FESTIVAL_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  {t:0,look:[0,2.6,-6.0],angle:.36,distance:17.0,height:6.6},
  {t:3.0,look:[-.6,2.6,-3.0],angle:.12,distance:12.6,height:2.8},
  {t:5.6,look:[0,2.1,-.6],angle:-.10,distance:9.0,height:1.3},
  {t:8.2,look:[.2,4.8,-4.0],angle:.05,distance:13.4,height:-.2},
  {t:11.4,look:[0,5.0,-4.0],angle:-.08,distance:13.8,height:-.3},
]});
const tapPlan=(duration,keys)=>Object.freeze({duration,fromPose:true,absolute:true,keys});
export const FESTIVAL_TAPS=Object.freeze({
  fly:tapPlan(9.3,[{t:1.8,look:[1.6,3.4,-.6],angle:-.10,distance:15.4,height:2.4},{t:4.5,look:[0,5.6,-4.4],angle:.0,distance:18.0,height:.6},{t:7.2,look:[-1.6,3.4,-.6],angle:.10,distance:15.4,height:2.4}]),
  call:tapPlan(6.0,[{t:1.4,look:[1.4,4.6,-4.2],angle:-.06,distance:13.6,height:.2},{t:4.2,look:[-1.8,3.6,-2.4],angle:.10,distance:12.6,height:1.0}]),
  sunrise:tapPlan(14.2,[{t:1.3,look:[-1.4,3.2,-.4],angle:.04,distance:12.6,height:1.8},{t:3.1,look:[2.8,5.2,0],angle:-.26,distance:14.6,height:.8},{t:4.6,look:[6.4,8.2,-7],angle:-.34,distance:21.5,height:-1.2},{t:6.4,look:[8.0,10,-12],angle:-.37,distance:26.5,height:-2.6},{t:9.3,look:[8.0,10.4,-12],angle:-.37,distance:26.5,height:-2.8},{t:12.4,look:[-.4,2.8,-1.0],angle:-.06,distance:11.6,height:2.0}]),
  fireworks:tapPlan(5.0,[{t:1.3,look:[0,5.2,-4.4],angle:.03,distance:13.8,height:-.4},{t:3.6,look:[0,5.4,-4.4],angle:-.05,distance:14.2,height:-.5}]),
  lanterns:tapPlan(5.4,[{t:1.4,look:[.8,2.8,-.8],angle:.10,distance:11.4,height:.8},{t:3.9,look:[.4,5.2,-3.0],angle:.02,distance:13.4,height:-.7}]),
});
const [SX,SZ]=FESTIVAL_LAYOUT.stage,DECK=FESTIVAL_LAYOUT.deck;
export const DANCERS=Object.freeze([
  {id:'baker',role:'merchant',variant:1,x:SX-1.45,y:DECK,z:SZ+.35,yaw:.10},
  {id:'tailor',role:'merchant',variant:0,x:SX+1.45,y:DECK,z:SZ+.35,yaw:-.10},
  {id:'fisher',role:'merchant',variant:2,x:-2.5,z:-3.1,yaw:.40},
  {id:'gardener',role:'merchant',variant:4,x:2.3,z:-2.7,yaw:-.40},
]);

export function createFestivalScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const lights=setupSceneLighting(THREE,scene,{sky:0x1a2450,fog:[34,112],fogColor:0x3b3868,hemisphere:[0xb9c2f2,0x8a5a48,1.75],sun:{color:0xffd2a0,intensity:1.35,position:[6,11,8]}});
  const sound=createStorySound(audio),L=FESTIVAL_LAYOUT;
  createChentang(THREE,scene,kit,{storm:true,clear:stageSpot});createDais(THREE,kit,scene);createFestivalDecor(THREE,kit,scene);
  // Warm light in every window and house lantern.
  for(const [paint,glow,power] of [[0xf0d6aa,0xffa640,.75],[0xc83d36,0xff4a1c,.7],[0xcc3f3c,0xff4a1c,.7]]){const matte=kit.matte(paint);matte.emissive.set(glow);matte.emissiveIntensity=power;}
  const sky=createFestivalSky(THREE,scene,lights),garlands=createGarlands(THREE,scene);
  const glow=[[0,4.2,1.6,28],[0,3.6,-10.2,22]].map(([x,y,z,power])=>{const lamp=new THREE.PointLight(0xff9a4a,power,17,1.6);lamp.position.set(x,y,z);scene.add(lamp);return {lamp,power};});
  const sparkles=createSparkles(THREE,scene,{count:120,name:'Fire wheel sparks'}),bursts=createSparkles(THREE,scene,{count:520,name:'Firework stars',fog:false});
  const hero=createCharacter(THREE,scene,kit,'nezha-hero',{x:0,z:0,yaw:.12,sound});
  const friend=createFlyingDragon(THREE,scene,kit,{id:'ao-bing-dragon',name:'Ao Bing',kind:'ao-bing',loop:FRIEND_LOOP,home:FRIEND_HOME,duration:FRIEND_FLIGHT,drift:.22,reach:.95});
  const dancers=DANCERS.map(who=>createVillager(THREE,kit,scene,{...who,dancer:true,sound}));
  const crowd=createCheeringCrowd(THREE,scene,{spots:CROWD_SPOTS});
  const spots=[['crowd-stage',-2.6,-7.2],['crowd-east',9.4,1.2],['crowd-west',-9.4,1.2],['crowd-front',1.6,9.6]].map(([id,x,z])=>createCrowdSpot(THREE,scene,crowd,{id,x,z,sound}));
  let party=0;
  const drum=createFestivalDrum(THREE,kit,scene,{sound,onBeat(){party=6.5;}}),lion=createDancingLion(THREE,kit,scene,{sound});
  const lanterns=createSkyLanterns(THREE,kit,scene,{sound}),fireworks=createFireworks(THREE,kit,scene,bursts,{sound});
  const stall=createMarketStall(THREE,kit,scene,{id:'bun-stall',x:L.stall[0],z:L.stall[1],yaw:-.52,goods:'buns',sound});
  const things=[garlands,drum,lion,lanterns,fireworks,stall,crowd,...spots,...dancers];
  const track=points=>createDragonTrack(THREE,points.map(p=>[...p]));
  const coming=track(FRIEND_ARRIVAL),there=coming.distanceOf(FRIEND_ARRIVAL.length-2),leaving=track(FRIEND_SUNRISE),off=leaving.distanceOf(FRIEND_HOME);
  const away={track:coming,distance:-30,swim:.4},come={track:coming,distance:0,swim:1},leave={track:leaving,distance:off,swim:1};
  const arrival=track(HERO_ARRIVAL),flight=track(HERO_FLIGHT),sunrise=track(HERO_SUNRISE);
  const YAW=.12,point=new THREE.Vector3(),ahead=new THREE.Vector3();
  let time=0,heading=YAW,turn=0,trail=0,here=false,round=0,quiet=4;
  // What this frame's beat asks for.
  const ask={path:null,k:0,rush:0,yaw:YAW,dawn:0,dance:0,far:false};
  const beats={fly:FLY_BEAT,call:CALL_BEAT,sunrise:SUNRISE_BEAT},clocks={};
  function rest(){hero.travel.throw=hero.travel.wave=hero.travel.bow=0;hero.spear.pose(0,0);friend.motion.mouth=friend.motion.nod=0;}
  for(const [name,{end}] of Object.entries(beats))clocks[name]=createActionClock(end,{onEnd:rest});
  const running=()=>Object.values(clocks).some(clock=>clock.active);
  const ride=(path,k,ease)=>{ask.path=path;ask.k=k<=0?0:glide(k,ease);ask.rush=smooth(k/.12)*(1-smooth((k-.82)/.16));};
  function playFly(u,passed){
    const k=span(u,FLY_BEAT.go);if(k>0&&k<1)ride(flight,k,.22);
    if(passed(.05))sound('fire');
    if(passed(FLY_BEAT.go[0]+.6))sound('hero');
    if(passed(3.4)){fireworks.volley(3,true);crowd.shout();}
  }
  function playCall(u,passed){
    const {raise,come:way}=CALL_BEAT;hero.travel.throw=hold(u,raise,.55);here=true;
    const k=span(u,way);if(k<1){friend.lead(come);come.distance=k<=0?-8:there*glide(k,.34);come.swim=1-.85*smooth((k-.8)/.2);}else friend.lead(null);
    friend.motion.nod=.35*hold(u,[way[1]-.2,way[1]+.2],.45);
    if(passed(raise[0]))sound('fire');
    if(passed(way[0]+.6))sound('dragon');
    if(passed(way[1]-.4)){sound('cheer');crowd.shout();fireworks.volley(3,true);}
  }
  function playSunrise(u,passed){
    const {wave,hero:go,friend:lead,dawn,night,home}=SUNRISE_BEAT;
    hero.travel.wave=.9*hold(u,wave,.4);ask.dance=1;ask.dawn=smooth(span(u,dawn))-smooth(span(u,night));
    const k=span(u,go),f=span(u,lead),h=span(u,home);
    if(h>0){if(h<1){ride(arrival,h,.30);if(passed(home[0]+.02))heading=null;}}
    else if(k>0){ask.path=sunrise;ask.k=k**1.9;ask.rush=smooth(k/.12);ask.far=k>=1;}
    if(f<1){friend.lead(leave);leave.distance=off+(leaving.length-off)*Math.max(0,f)**1.9;leave.swim=.15+.85*smooth(f/.12);}else{here=false;friend.lead(away);}
    if(passed(.1))sound('dragon');
    if(passed(go[0]))sound('fire');
    if(passed(dawn[0]+.6))sound('sunrise');
    if(passed(home[0]+2.6)){sound('greet');fireworks.volley(3,true);}
  }
  const play={fly:playFly,call:playCall,sunrise:playSunrise};
  function settle(){resetTravel(hero.travel);rest();}
  const clock=createStoryClock({settle:S.settle,reducedMotion,onSettle:settle});
  function opening(t){
    const k=span(t,S.hero);if(k<1)ride(arrival,k,.30);
    ask.dance=.25+.75*hold(t,S.dance,.8);
    hero.travel.wave=.9*hold(t,[5.4,7.2],.6);hero.travel.throw=hold(t,[8.0,10.4],.6);
    if(clock.passed(.3))drum.onTap();
    if(clock.passed(S.hero[0]+.4))sound('fire');
    if(clock.passed(S.lanterns)){lanterns.release();sound('lantern');}
    if(clock.passed(S.hero[1]-.4)){crowd.shout();sound('cheer');}
    if(clock.passed(S.dance[0]))sound('greet');
    for(const from of S.fireworks)if(clock.passed(from)){fireworks.volley(5);sound('firework');crowd.shout();}
    if(clock.passed(11.0)){lion.onTap();}
  }
  const template=createStoryScene({...metadata.scenes[9],renderScene:scene,position:[0,2.85,5.75],target:[0,2.0,-.2],intro:FESTIVAL_INTRO,lookUpLimit:60,orbitGround:festivalGround});
  mergeRigidParts(THREE,scene);
  function update(dt){
    time+=dt;const t=clock.update(dt);Object.assign(ask,{path:null,k:0,rush:0,yaw:YAW,dawn:0,dance:.25,far:false});
    if(!here)friend.lead(away);
    if(!clock.settled)opening(t);
    else{
      for(const [name,action] of Object.entries(clocks)){const u=action.update(dt);if(action.active)play[name](u,action.passed);}
      // Small far fireworks keep the feast going.
      quiet-=dt;if(quiet<=0){quiet=5.5;if(!clocks.sunrise.active)fireworks.volley(1+round%2,true);round+=1;}
    }
    party=Math.max(0,party-dt);const mood=party>0?1:ask.dance;for(const dancer of dancers)dancer.dance(mood);crowd.cheer(.42+.58*mood);
    sky.setDawn(ask.dawn);for(const {lamp,power} of glow)lamp.intensity=power*(1-.75*ask.dawn)*(1+.05*Math.sin(time*3.1+power));
    for(const thing of things)thing.update(dt);
    let y=0;hero.travel.x=hero.travel.z=0;
    if(ask.path){
      const d=ask.k*ask.path.length;ask.path.at(d,point);ask.path.at(Math.min(ask.path.length,d+.5),ahead);hero.travel.x=point.x;hero.travel.z=point.z;y=point.y;
      if(ask.k<.90||ask.path===sunrise)ask.yaw=ask.k<.995?Math.atan2(ahead.x-point.x,ahead.z-point.z):heading;
      if(t<.03||heading===null)heading=ask.yaw;
    }
    heading=turnToward(heading??YAW,ask.yaw,dt,3.4);Object.assign(hero.travel,{weight:1,yaw:heading,ride:1,rush:ask.rush});
    hero.update(dt);hero.object.position.y=DAIS+y+.05+.05*Math.sin(time*1.6);hero.object.visible=!ask.far;
    if(ask.rush>.3&&dt>0){trail+=1;if(trail%2===0)sparkles.emit(point.set(hero.object.position.x,hero.object.position.y+.25,hero.object.position.z),{amount:2,spread:.5,speed:.25,size:.17,life:.8,tint:[0xff6a2a,0xffa02e,0xffdf66][trail%3]});}
    friend.object.visible=here;friend.update(dt);sparkles.update(dt);bursts.update(dt);
  }
  const free=()=>clock.settled&&!running()&&!friend.flying,skills=['fly','call','sunrise'];
  const skill=()=>skills[turn]==='call'&&here?'sunrise':skills[turn]==='sunrise'&&!here?'call':skills[turn];
  const plan=name=>free()&&!reducedMotion()?FESTIVAL_TAPS[name]:null;
  let circled=false;
  const start=name=>{if(name!=='fly')circled=false;turn=(skills.indexOf(name)+1)%skills.length;clocks[name].start();};
  const nezhaTap={...hero,cinematic:()=>plan(skill()),onTap(){if(free())start(skill());else hero.onTap();}};
  // Ao Bing comes when he is called, circles Nezha, and then they leave together.
  const friendTap={id:friend.id,object:friend.object,hit:friend.hit,cinematic:()=>plan(!here?'call':circled?'sunrise':'fly'),
    onTap(){if(!free()){sound('dragon');return;}if(!here)start('call');else if(circled)start('sunrise');else{circled=true;friend.fly();sound('dragon');}}};
  const show=(thing,name)=>({...thing,cinematic:()=>plan(name)});
  return template.complete({music: MUSIC.festival,update,tapTargets:[nezhaTap,friendTap,show(lanterns,'lanterns'),show(fireworks,'fireworks'),drum,lion,...dancers,...spots,stall].map(toTapTarget),
    reset(){
      time=turn=trail=party=round=0;quiet=4;here=circled=false;heading=YAW;clock.reset();for(const action of Object.values(clocks))action.reset();
      for(const thing of things)thing.reset();
      hero.reset();friend.reset();rest();sparkles.clear();bursts.clear();update(0);
    }});
}
