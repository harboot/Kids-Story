import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createActionClock,createStoryClock,hold,smooth,span,turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { glide } from './ao-bing.js';
import { createDragonKing,createFlyingDragon } from './ao-guang.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createSashShield,createWaterStream } from './battle-magic.js';
import { createCharacter } from './characters.js';
import { createLantern } from './chentang.js';
import { REALM_LAYOUT,createCloudRealm,createFlyingCranes,createStormClouds,createWindRings,realmGround } from './cloud-realm.js';
import { createDragonTrack } from './dragon.js';
import { createRainbow } from './lotus-lake.js';
import { metadata } from './metadata.js';
import { createStormSky } from './storm-sea.js';
import { KING_ENTRANCE,KING_HOME,KING_LOOP } from './wrath-scene.js';

// Scene 9, "The Hero of Fire and Wind": Nezha meets the Dragon King above the clouds. He
// only shields himself, blows the storm away with his fire wind, and they make peace while
// Ao Bing circles him. In play the storm is a game: the king calls it, Nezha clears it.
export {realmGround};
const LOWER=4.2,TAU=Math.PI*2,SWERVE=[6.4,9.8,-4.6];
const lower=points=>Object.freeze(points.map(point=>{const [x,y,z]=point===KING_LOOP[KING_HOME+1]?SWERVE:point;return [x,y-LOWER,z];}));
/** The king's flight of scene 7, brought down to Nezha's height; it swerves wide of Ao Bing. */
export const REALM_KING_LOOP=lower(KING_LOOP);
export const FRIEND_LOOP=Object.freeze([[1.1,6.4,-6.6],[-1.0,5.8,-6.2],[-3.6,4.7,-4.4],[-4.5,3.4,-1.4],[-4.1,2.6,1.6],[-2.2,2.1,3.9],[1.2,2.1,4.4],[4.2,2.6,2.6],[5.0,4.0,-1.2]]);
export const FRIEND_HOME=3,FRIEND_FLIGHT=5.6;
export const HERO_ENTRANCE=Object.freeze([[17,10,13],[10.5,6.6,9.5],[5.6,3.6,6.4],[1.9,1.0,3.0],[0,0,0]]);
export const HERO_FLIGHT=Object.freeze([[0,0,0],[.9,1.8,2.6],[5.8,3.0,6.0],[9.6,4.2,.6],[7.4,7.2,-5.4],[.5,9.0,-6.4],[-7.4,7.6,-5.2],[-9.8,4.8,.6],[-6.2,2.9,6.0],[-1.3,1.7,3.6],[0,0,0]]);
export const FLY_BEAT=Object.freeze({go:[.3,8.2],end:8.9});
export const SPEAR_BEAT=Object.freeze({raise:[.15,3.0],twirl:[.55,3.05],thrust:[3.0,3.5],end:4.3});
export const SHIELD_BEAT=Object.freeze({sash:[.15,2.8],water:[.85,2.5],end:3.7});
export const WIND_BEAT=Object.freeze({raise:[.15,3.0],twirl:[.45,3.05],gust:[1.0,3.2],end:4.1});
export const CALL_BEAT=Object.freeze({roar:[.2,2.2],end:3.4});
export const PEACE_STEPS=Object.freeze({hero:[.2,3.2],king:[.8,4.4],shield:4.2,wind:7.2,round:8.9,bow:[10.6,12.0],settle:14.0});
const S=PEACE_STEPS;
export const PEACE_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  {t:0,look:[1.0,2.6,-3.5],angle:-.34,distance:16.5,height:4.6},
  {t:2.6,look:[.6,2.5,-2.0],angle:-.18,distance:12.0,height:1.9},
  {t:4.6,look:[1.0,3.0,-3.4],angle:-.06,distance:12.8,height:1.0},
  {t:7.0,look:[.2,2.2,-.2],angle:.14,distance:8.4,height:1.4},
  {t:9.4,look:[.2,2.5,-1.0],angle:.05,distance:12.2,height:2.6},
  {t:12.0,look:[.5,2.7,-1.8],angle:-.12,distance:12.6,height:1.8},
]});
const tapPlan=(duration,keys)=>Object.freeze({duration,fromPose:true,absolute:true,keys});
export const PEACE_TAPS=Object.freeze({
  fly:tapPlan(9.1,[{t:1.8,look:[.6,2.8,-.4],angle:.10,distance:13.0,height:2.2},{t:4.6,look:[0,4.0,-1.6],angle:.02,distance:13.8,height:1.6},{t:7.2,look:[-.5,2.8,-.2],angle:-.10,distance:12.6,height:2.2}]),
  spear:tapPlan(4.6,[{t:1.1,look:[0,1.9,0],angle:-.12,distance:7.2,height:1.2},{t:3.3,look:[.1,1.9,.1],angle:.16,distance:7.0,height:1.2}]),
  shield:tapPlan(4.0,[{t:1.0,look:[-1.6,1.8,-.2],angle:.12,distance:8.8,height:1.5},{t:2.6,look:[-1.2,1.8,0],angle:.22,distance:8.6,height:1.5}]),
  wind:tapPlan(4.6,[{t:1.2,look:[.2,2.4,-.8],angle:.10,distance:10.4,height:2.0},{t:3.3,look:[.4,2.7,-1.6],angle:-.02,distance:12.6,height:2.2}]),
  call:tapPlan(3.8,[{t:1.0,look:[1.4,3.1,-4.8],angle:.02,distance:14.0,height:.8},{t:2.7,look:[.8,2.7,-3.0],angle:-.05,distance:13.0,height:1.4}]),
  king:tapPlan(13,[{t:2.2,look:[2.0,3.4,-3.0],angle:-.10,distance:13.4,height:.9},{t:6.5,look:[0,3.8,-2.4],angle:.10,distance:13.2,height:.6},{t:10.4,look:[-.6,3.4,-3.6],angle:.05,distance:13.6,height:.8}]),
  round:tapPlan(5.8,[{t:1.4,look:[-.4,1.9,-.2],angle:.12,distance:11.0,height:2.6},{t:3.8,look:[.3,1.9,0],angle:-.12,distance:11.2,height:2.8}]),
});

export function createPeaceScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const lights=setupSceneLighting(THREE,scene,{sky:0x66778a,fog:[30,104],hemisphere:[0xeaf0fa,0x8790a0,2.1],sun:{color:0xffe6c2,intensity:1.75,position:[6,12,9]}});
  const sound=createStorySound(audio),L=REALM_LAYOUT;
  const realm=createCloudRealm(THREE,kit,scene),sky=createStormSky(THREE,scene,lights),rainbow=createRainbow(THREE,scene,{sound});
  const sparkles=createSparkles(THREE,scene,{count:110,name:'Fire and wind sparks'}),rings=createWindRings(THREE,scene);
  const hero=createCharacter(THREE,scene,kit,'nezha-hero',{x:0,z:0,yaw:.15,sound});
  const king=createDragonKing(THREE,scene,kit,{loop:REALM_KING_LOOP,home:KING_HOME});
  const friend=createFlyingDragon(THREE,scene,kit,{id:'ao-bing-dragon',name:'Ao Bing',kind:'ao-bing',loop:FRIEND_LOOP,home:FRIEND_HOME,duration:FRIEND_FLIGHT,drift:.22,reach:.95});
  const shield=createSashShield(THREE,scene,{radius:2.05,width:.20});shield.object.name='Sash shield in the sky';
  const stream=createWaterStream(THREE,scene,{size:1.9});stream.object.name='Sky water stream';
  const clouds=createStormClouds(THREE,kit,scene,{sound,onTap(){if(free()&&stormy)clocks.wind.start();}});
  const lantern=createLantern(THREE,kit,scene,{id:'sky-lantern',x:L.lantern[0],z:L.lantern[1],sound}),cranes=createFlyingCranes(THREE,kit,scene,{sound});
  const things=[realm,sky,rainbow,lantern,cranes];
  const kingWay=createDragonTrack(THREE,lower(KING_ENTRANCE)),kingEnd=kingWay.distanceOf(KING_ENTRANCE.length-2),lead={track:kingWay,distance:-8,swim:1};
  const arrival=createDragonTrack(THREE,HERO_ENTRANCE.map(p=>[...p])),flight=createDragonTrack(THREE,HERO_FLIGHT.map(p=>[...p]));
  const YAW=.15,TO_KING=2.5,TO_FRIEND=-1.85;
  const point=new THREE.Vector3(),ahead=new THREE.Vector3(),tip=new THREE.Vector3(),mouth=new THREE.Vector3(),wall=new THREE.Vector3(),facing=new THREE.Vector3(0,0,1),chest=new THREE.Vector3();
  let time=0,heading=YAW,turn=0,mood=0,game=0,trail=0,calm=0,blow=0,stormy=true;
  // What this frame's beat asks for; the hero, the magic and the weather follow.
  const ask={path:null,k:0,rush:0,yaw:YAW,weave:0,reach:0,power:0,from:null,gust:-1};
  const beats={fly:FLY_BEAT,spear:SPEAR_BEAT,shield:SHIELD_BEAT,wind:WIND_BEAT,call:CALL_BEAT},clocks={};
  function rest(){hero.travel.throw=hero.travel.bow=0;hero.spear.pose(0,0);for(const dragon of [king,friend])Object.assign(dragon.motion,{mouth:0,nod:0,look:0});}
  for(const [name,{end}] of Object.entries(beats))clocks[name]=createActionClock(end,{onEnd:rest});
  const running=()=>Object.values(clocks).some(clock=>clock.active);
  const glint=(at,tint,amount=16,speed=1.8)=>sparkles.emit(at,{amount,sphere:speed,size:.14,life:1.3,tint});
  const spark=()=>{trail+=1;if(trail%3===0){hero.spear.tip.getWorldPosition(tip);sparkles.emit(tip,{amount:2,spread:.12,speed:.35,size:.15,life:.9,tint:trail%2?0xffa02e:0xff6a2a});}};
  const twirl=(u,window,turns)=>{const k=span(u,window);if(k>0&&k<1)spark();return k>0&&k<1?TAU*turns*glide(k,.25):0;};
  function playFly(u,passed){
    const k=span(u,FLY_BEAT.go);if(k>0&&k<1){ask.path=flight;ask.k=glide(k,.22);ask.rush=smooth(k/.10)*(1-smooth((k-.86)/.13));}
    if(passed(.05))sound('fire');
    if(passed(FLY_BEAT.go[0]+.6))sound('hero');
  }
  function playSpear(u,passed){
    const {raise,twirl:spin,thrust}=SPEAR_BEAT;hero.travel.throw=hold(u,raise,.55);hero.spear.pose(twirl(u,spin,2),hold(u,thrust,.4));
    if(passed(raise[0]))sound('fire');
    if(passed(thrust[0])){sound('hero');hero.spear.tip.getWorldPosition(tip);glint(tip,0xffb240,22,2.4);}
  }
  /** `dragon` sprays water, and the sash catches all of it. */
  function playShield(u,passed,dragon=friend){
    const {sash,water,end}=SHIELD_BEAT,royal=dragon===king,blowing=hold(u,[water[0]-.4,water[1]],.35);
    if(u<end-.9)ask.yaw=royal?TO_KING:TO_FRIEND;
    ask.weave=hold(u,sash,.5);ask.reach=smooth((u-water[0])/.5);ask.power=(royal?1:.5)*hold(u,water,.3);ask.from=dragon;
    Object.assign(dragon.motion,{mouth:blowing,look:(royal?-.18:.62)*blowing,nod:(royal?.14:.05)*blowing});
    if(passed(sash[0]))sound('sash');
    if(passed(water[0]-.3))sound(royal?'king':'dragon');
    if(passed(water[0]))sound('spout');
    if(passed(water[0]+.6)){sound('guard');glint(wall,0xffd977);}
  }
  function playWind(u,passed){
    const {raise,twirl:spin,gust}=WIND_BEAT;hero.travel.throw=hold(u,raise,.5);hero.spear.pose(twirl(u,spin,2),0);ask.gust=span(u,gust);
    if(passed(raise[0]))sound('fire');
    if(passed(gust[0])){sound('wind');stormy=false;glint(point.set(0,2.8,0),0xffb240,30,4.2);}
  }
  function playCall(u,passed){
    const blowing=hold(u,CALL_BEAT.roar,.45);Object.assign(king.motion,{mouth:blowing,nod:-.10*blowing});if(u<2.4)ask.yaw=TO_KING;
    if(passed(CALL_BEAT.roar[0])){sound('king');stormy=true;}
    if(passed(CALL_BEAT.roar[0]+.8)){sky.strike();sound('thunder');}
  }
  const play={fly:playFly,spear:playSpear,shield:playShield,wind:playWind,call:playCall};
  function settle(){resetTravel(hero.travel);rest();king.lead(null);stormy=false;}
  const clock=createStoryClock({settle:S.settle,reducedMotion,onSettle:settle});
  function opening(t){
    const a=span(t,S.hero);if(a<1){ask.path=arrival;ask.k=a<=0?0:glide(a,.3);ask.rush=1-smooth((a-.70)/.28);}
    const k=span(t,S.king);king.lead(lead);lead.distance=k<=0?-8:kingEnd*glide(k,.32);lead.swim=1-.85*smooth((t-S.king[1]+.9)/.9);
    if(t>=S.hero[1]-.3)ask.yaw=t<S.wind-.4?TO_KING:t<S.bow[0]-.8?YAW:t<S.settle-1.6?TO_KING:YAW;
    const beat=(name,from,who)=>{const u=t-from;if(u>=0&&u<=beats[name].end)play[name](u,step=>clock.passed(from+step),who);};
    beat('shield',S.shield,king);beat('wind',S.wind);
    // Peace: Nezha and the king bow to each other while Ao Bing dances round them.
    const bow=hold(t,S.bow,.7);if(t>S.round){hero.travel.bow=.95*bow;king.motion.nod=.42*bow;king.motion.look=-.10*bow;}
    hero.travel.wave=.9*hold(t,[12.7,13.2],.7);
    if(clock.passed(.6)){sky.strike();sound('thunder');}
    if(clock.passed(S.hero[0]+.3))sound('fire');
    if(clock.passed(S.king[0]+1.6))sound('king');
    if(clock.passed(S.round)){friend.fly();sound('dragon');}
    if(clock.passed(S.bow[0])){sound('peace');}
    if(clock.passed(S.bow[0]+.7)){king.pearlAt(point);glint(point,0xaef3ff,20,2.4);}
    if(clock.passed(12.7))sound('greet');
  }
  const template=createStoryScene({...metadata.scenes[8],renderScene:scene,position:[0,2.7,5.7],target:[.1,1.8,-.2],intro:PEACE_INTRO,lookUpLimit:60,orbitGround:realmGround});
  mergeRigidParts(THREE,scene);
  function update(dt){
    time+=dt;const t=clock.update(dt);Object.assign(ask,{path:null,k:0,rush:0,yaw:YAW,weave:0,reach:0,power:0,from:null,gust:-1});
    if(!clock.settled)opening(t);
    else for(const [name,action] of Object.entries(clocks)){const u=action.update(dt);if(action.active)play[name](u,action.passed);}
    const want=stormy?0:1;calm+=(want-calm)*Math.min(1,dt*(want?1.15:1.5));blow+=Math.sign(want-blow)*Math.min(Math.abs(want-blow),dt/(want?2.6:2.2));
    realm.setCalm(calm);sky.setCalm(calm);rainbow.show(.55*smooth((calm-.6)/.4));clouds.pose(dt,blow);rings.pose(ask.gust);
    for(const thing of things)thing.update(dt);
    let y=0;hero.travel.x=hero.travel.z=0;
    if(ask.path){
      const d=ask.k*ask.path.length;ask.path.at(d,point);ask.path.at(Math.min(ask.path.length,d+.5),ahead);hero.travel.x=point.x;hero.travel.z=point.z;y=point.y;
      if(ask.k<.90)ask.yaw=Math.atan2(ahead.x-point.x,ahead.z-point.z);
      if(t<.03)heading=ask.yaw;
    }
    heading=turnToward(heading,ask.yaw,dt,3.4);Object.assign(hero.travel,{weight:1,yaw:heading,ride:1,rush:ask.rush});
    hero.update(dt);hero.object.position.y=y+.07*Math.sin(time*1.6);
    if(ask.rush>.3&&dt>0){trail+=1;if(trail%2===0)sparkles.emit(point.set(hero.object.position.x,hero.object.position.y+.25,hero.object.position.z),{amount:2,spread:.5,speed:.25,size:.17,life:.8,tint:[0xff6a2a,0xffa02e,0xffdf66][trail%3]});}
    king.update(dt);friend.update(dt);
    chest.set(0,1.85+hero.object.position.y,0);
    if(ask.from){ask.from.object.updateWorldMatrix(true,true);ask.from.mouthAt(mouth);facing.copy(mouth).sub(chest).normalize();}
    wall.copy(chest).addScaledVector(facing,2.12);shield.update(dt,chest,facing,ask.weave);stream.update(dt,mouth,wall,ask.reach,ask.power);sparkles.update(dt);
  }
  const free=()=>clock.settled&&!running()&&!king.flying&&!friend.flying,skills=['fly','spear','shield'];
  const plan=name=>free()&&!reducedMotion()?PEACE_TAPS[name]:null;
  const skill=()=>stormy?'wind':skills[turn];
  const nezhaTap={...hero,cinematic:()=>plan(skill()),onTap(){if(!free()){hero.onTap();return;}clocks[skill()].start();if(skill()!=='wind')turn=(turn+1)%skills.length;}};
  const kingTap={id:king.id,object:king.object,hit:king.hit,cinematic:()=>plan(!stormy&&mood===0?'call':'king'),
    onTap(){if(!free()){sound('king');return;}if(!stormy&&mood===0){mood=1;clocks.call.start();}else{mood=0;king.fly();sound('king');}}};
  const friendTap={id:friend.id,object:friend.object,hit:friend.hit,cinematic:()=>plan(game?'shield':'round'),
    onTap(){if(!free()){sound('dragon');return;}if(game)clocks.shield.start();else{friend.fly();sound('dragon');}game=1-game;}};
  const cloudTap={...clouds,cinematic:()=>stormy?plan('wind'):null};
  return template.complete({music: MUSIC.hero,update,tapTargets:[nezhaTap,friendTap,kingTap,cloudTap,cranes,lantern].map(toTapTarget),
    reset(){
      time=turn=mood=game=trail=calm=blow=0;stormy=true;heading=YAW;clock.reset();for(const action of Object.values(clocks))action.reset();
      for(const thing of [...things,clouds,rings,shield,stream,king,friend])thing.reset();
      hero.reset();rest();sparkles.clear();update(0);
    }});
}
