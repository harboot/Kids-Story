import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox,createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createActionClock,createStoryClock,hold,smooth,span,turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { glide } from './ao-bing.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createCharacter } from './characters.js';
import { createDragonTrack } from './dragon.js';
import { createLotus,petalGeometry } from './lotus.js';
import { LAKE_LAYOUT,createButterflies,createLakeWater,createLeapingKoi,createLotusLake,createRainbow,createSmallBud,lakeGround } from './lotus-lake.js';
import { metadata } from './metadata.js';
import { createCrane } from './mountain-temple.js';
import { createTaiyi } from './taiyi.js';

// Scene 8, "Rebirth of the Lotus": Taiyi sends petals of light into a giant closed lotus on
// a lake in the sky. It opens, Nezha rises in lotus armour, receives the Fire-Tipped Spear
// and flies a round on his Wind Fire Wheels. The taps play the same beats as the opening.
export {lakeGround};
const TAU=Math.PI*2,YAW=.12,POD=.95;
/** One round over the lake, from the lotus and back to it. */
export const FLIGHT=Object.freeze([[0,POD,0],[.9,2.5,2.5],[5.4,3.1,4.8],[8.2,3.8,0],[5.7,4.6,-5.7],[0,5.0,-7.7],[-5.9,4.5,-5.6],[-8.6,3.9,0],[-6.2,3.5,5.0],[-1.2,2.8,3.2],[0,POD,0]]);
export const BLOOM_BEAT=Object.freeze({fold:[.1,.7],close:[.5,1.9],light:[1.6,3.4],open:[2.9,4.9],rise:[3.9,5.0],gear:[4.9,5.7],end:6.2});
export const SPEAR_BEAT=Object.freeze({raise:[.15,3.0],twirl:[.55,3.05],thrust:[3.0,3.5],end:4.3});
export const FLY_BEAT=Object.freeze({go:[.3,8.0],end:8.7});
export const LOTUS_STEPS=Object.freeze({cast:[.5,4.6],petals:[.9,4.3],open:[3.9,6.2],rise:[5.2,6.7],spear:6.7,wheels:[7.2,7.9],fly:[7.9,13.5],settle:14});
const S=LOTUS_STEPS;
export const LOTUS_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  {t:0,look:[0,1.9,-2.5],angle:-.30,distance:15.5,height:5.6},
  {t:2.5,look:[-1.7,1.7,.3],angle:-.08,distance:9.4,height:1.9},
  {t:5.0,look:[0,2.1,0],angle:.10,distance:9.0,height:2.5},
  {t:7.3,look:[0,2.5,0],angle:.03,distance:7.4,height:1.2},
  {t:9.2,look:[.4,3.0,-.6],angle:.10,distance:12.6,height:2.0},
  {t:12.2,look:[-.4,3.1,-.6],angle:-.10,distance:13.2,height:2.1},
]});
const tapPlan=(duration,keys)=>Object.freeze({duration,fromPose:true,absolute:true,keys});
export const LOTUS_TAPS=Object.freeze({
  spear:tapPlan(4.6,[{t:1.1,look:[0,2.7,0],angle:-.12,distance:7.2,height:1.2},{t:3.3,look:[.1,2.6,.1],angle:.16,distance:7.0,height:1.2}]),
  fly:tapPlan(8.9,[{t:1.8,look:[.6,3.0,-.4],angle:.10,distance:12.6,height:2.0},{t:4.6,look:[0,3.4,-1.6],angle:.02,distance:13.2,height:1.6},{t:7.0,look:[-.5,3.0,-.2],angle:-.10,distance:12.4,height:2.0}]),
  bloom:tapPlan(6.5,[{t:1.4,look:[0,2.0,0],angle:-.10,distance:9.4,height:2.8},{t:4.8,look:[0,2.3,0],angle:.12,distance:8.4,height:2.2}]),
});

export function createLotusScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xf3cdca,fog:[34,108],fogColor:0xf0d5d3,hemisphere:[0xfff1ea,0x86b3b4,2.25],sun:{color:0xffe7be,intensity:2.3,position:[7,12,8]}});
  const sound=createStorySound(audio),L=LAKE_LAYOUT;
  const land=createLotusLake(THREE,kit,scene),water=createLakeWater(THREE,kit,scene,land),rainbow=createRainbow(THREE,scene,{sound});
  const sparkles=createSparkles(THREE,scene,{count:110,name:'Lotus light'});
  const lotus=createLotus(THREE,kit,scene,{y:L.water+.02,name:'Grand lotus',podTop:POD-L.water-.02});
  const hero=createCharacter(THREE,scene,kit,'nezha-hero',{x:0,z:0,yaw:YAW,sound}),taiyi=createTaiyi(THREE,scene,kit,{x:L.taiyi[0],z:L.taiyi[1],yaw:1.05,sound});
  const point=new THREE.Vector3(),tip=new THREE.Vector3(),glint=(at,tint,amount=16,speed=1.7)=>sparkles.emit(at,{amount,sphere:speed,size:.14,life:1.3,tint});
  const pink=createSmallBud(THREE,kit,scene,{id:'pink-bud',index:0,sound,sparkle:at=>glint(at,0xffb3c6)}),gold=createSmallBud(THREE,kit,scene,{id:'golden-bud',index:1,sound,sparkle:at=>glint(at,0xffe08a)});
  const koi=createLeapingKoi(THREE,kit,scene,{surface:water.height,sound}),butterflies=createButterflies(THREE,scene,{sound}),crane=createCrane(THREE,kit,scene,{x:L.crane[0],z:L.crane[1],sound});
  const things=[water,rainbow,taiyi,pink,gold,koi,butterflies,crane];
  // Petals of light on their way from Taiyi's hand into the bud, and a soft pillar of light.
  const healing=new THREE.InstancedMesh(petalGeometry(THREE,{rows:3,columns:2,tint:[0xfffbe6,0xffe9a8,0xffc1cf]}),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),30);healing.name='Healing petals';healing.frustumCulled=false;healing.raycast=()=>{};scene.add(healing);
  const pillar=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.05,7.5,24,1,true),new THREE.MeshBasicMaterial({color:0xfff0b8,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));pillar.name='Rebirth light';pillar.position.y=4.4;pillar.raycast=()=>{};scene.add(pillar);
  const lotusHit=createHitBox(THREE,lotus.object,{radius:1.0,y:.6,name:'Grand lotus hit area'});
  const track=createDragonTrack(THREE,FLIGHT.map(p=>[...p])),ahead=new THREE.Vector3(),matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),axis=new THREE.Vector3(.4,1,.2).normalize(),size=new THREE.Vector3();
  let time=0,heading=YAW,turn=0,trail=0;
  // What this frame asks for: bloom, glow, petals of light, his place on the flight, his gear.
  const ask={open:1,light:0,heal:-1,flight:-1,ride:1,rush:0,spear:1,hidden:false,crouch:0,yaw:YAW};
  const home=()=>Object.assign(ask,{open:1,light:0,heal:-1,flight:-1,ride:1,rush:0,spear:1,hidden:false,crouch:0,yaw:YAW});
  const beats={spear:SPEAR_BEAT,fly:FLY_BEAT,bloom:BLOOM_BEAT},clocks={};
  function rest(){hero.travel.throw=0;hero.spear.pose(0,0);taiyi.travel.meditate=0;}
  for(const [name,{end}] of Object.entries(beats))clocks[name]=createActionClock(end,{onEnd:rest});
  const running=()=>Object.values(clocks).some(clock=>clock.active);
  function fly(k){ask.flight=k<=0||k>=1?-1:glide(k,.22);ask.rush=smooth(k/.10)*(1-smooth((k-.86)/.13));}
  function playSpear(u,passed){
    const {raise,twirl,thrust}=SPEAR_BEAT;hero.travel.throw=hold(u,raise,.55);
    const k=Math.max(0,Math.min(1,span(u,twirl))),spinning=k>0&&k<1;hero.spear.pose(k<1?TAU*2*glide(k,.25):0,hold(u,thrust,.4));
    if(spinning){trail+=1;if(trail%3===0){hero.spear.tip.getWorldPosition(tip);sparkles.emit(tip,{amount:2,spread:.12,speed:.35,size:.15,life:.9,tint:trail%2?0xffa02e:0xff6a2a});}}
    if(passed(raise[0]))sound('fire');
    if(passed(thrust[0])){sound('hero');hero.spear.tip.getWorldPosition(tip);glint(tip,0xffb240,22,2.4);}
  }
  function playFly(u,passed){
    fly(span(u,FLY_BEAT.go));
    if(passed(.05))sound('fire');
    if(passed(FLY_BEAT.go[0]+.6))sound('hero');
  }
  function playBloom(u,passed){
    const {fold,close,light,open,rise,gear}=BLOOM_BEAT;
    ask.open=1-smooth(span(u,close))+smooth(span(u,open));ask.light=.75*hold(u,light,.6);ask.heal=span(u,[.9,3.1]);
    ask.crouch=smooth(span(u,fold))*(1-smooth(span(u,rise)));ask.ride=1-smooth(span(u,fold))+smooth(span(u,gear));ask.spear=ask.ride;ask.hidden=u>close[1]-.15&&u<open[0]+.25;
    taiyi.travel.meditate=hold(u,[.2,3.4],.8);
    if(passed(close[0]))sound('meditate');
    if(passed(open[0])){sound('bloom');glint(point.set(0,3.2,0),0xffc6d4,26,2.4);}
    if(passed(gear[0])){sound('fire');glint(point.set(0,1.4,0),0xffa02e,18);}
  }
  const play={spear:playSpear,fly:playFly,bloom:playBloom};
  function settle(){resetTravel(hero.travel);resetTravel(taiyi.travel);rest();rainbow.show(.42);}
  const clock=createStoryClock({settle:S.settle,reducedMotion,onSettle:settle});
  function opening(t){
    ask.open=smooth(span(t,S.open));ask.light=.8*hold(t,[1.6,4.6],1.1);ask.heal=span(t,S.petals);ask.hidden=t<S.open[0]+.3;
    ask.crouch=1-smooth(span(t,S.rise));ask.ride=smooth(span(t,S.wheels));ask.spear=smooth(span(t,[S.spear,S.spear+.7]));
    taiyi.travel.meditate=hold(t,S.cast,.9);taiyi.travel.wave=hold(t,[11.4,13.0],.8);
    hero.travel.throw=.8*hold(t,[S.spear-.2,S.spear+.9],.5);hero.travel.wave=.9*hold(t,[S.rise[1]-.2,S.rise[1]+.3],.6);
    fly(span(t,S.fly));rainbow.show(t<S.open[0]?.05:.5);
    if(clock.passed(S.cast[0]))sound('meditate');
    if(clock.passed(S.petals[0]+.5))sound('magic');
    if(clock.passed(S.open[0])){sound('bloom');glint(point.set(0,3.4,0),0xffc6d4,30,2.6);}
    if(clock.passed(S.spear)){sound('fire');hero.spear.tip.getWorldPosition(tip);glint(tip,0xffb240,18);}
    if(clock.passed(S.wheels[0])){sound('ring');glint(point.set(0,1.3,0),0xffa02e,20);}
    if(clock.passed(S.fly[0]+.4))sound('hero');
    if(clock.passed(11.4))sound('greet');
  }
  const template=createStoryScene({...metadata.scenes[7],renderScene:scene,position:[0,3.7,5.35],target:[0,2.5,0],intro:LOTUS_INTRO,lookUpLimit:60,orbitGround:lakeGround});
  mergeRigidParts(THREE,scene);
  function update(dt){
    time+=dt;const t=clock.update(dt);home();
    if(!clock.settled)opening(t);
    else for(const [name,action] of Object.entries(clocks)){const u=action.update(dt);if(action.active)play[name](u,action.passed);}
    lotus.set(ask.open,ask.light);lotus.update(dt);land.update(time);
    for(const thing of things)thing.update(dt);
    // Nezha: on the pod, or somewhere on his flight.
    let y=POD;
    if(ask.flight>=0){
      const d=ask.flight*track.length;track.at(d,point);track.at(Math.min(track.length,d+.5),ahead);
      hero.travel.x=point.x;hero.travel.z=point.z;y=point.y;
      if(ask.flight<.90)ask.yaw=Math.atan2(ahead.x-point.x,ahead.z-point.z);
    }else hero.travel.x=hero.travel.z=0;
    heading=turnToward(heading,ask.yaw,dt,3.4);
    Object.assign(hero.travel,{weight:1,yaw:heading,ride:ask.ride,rush:ask.rush,bow:.9*ask.crouch,tuck:.42*ask.crouch});
    hero.spear.setSize(ask.spear);hero.update(dt);hero.object.position.y=y+(ask.ride>0?.05*ask.ride*Math.sin(time*1.7):0)-.16*ask.crouch;hero.object.visible=!ask.hidden;
    if(ask.rush>.3&&dt>0){trail+=1;if(trail%2===0)sparkles.emit(point.set(hero.object.position.x,hero.object.position.y+.25,hero.object.position.z),{amount:2,spread:.5,speed:.25,size:.17,life:.8,tint:[0xff6a2a,0xffa02e,0xffdf66][trail%3]});}
    // Light: petals wind from Taiyi into the bud, one after another.
    pillar.material.opacity=.30*ask.light;pillar.visible=ask.light>.02;
    healing.visible=ask.heal>0&&ask.heal<1;
    if(healing.visible)for(let i=0;i<30;i++){
      const u=Math.max(0,Math.min(1,(ask.heal-i/30*.55)/.45)),k=smooth(u),a=i*2.4+u*5.2,r=1.15*Math.sin(Math.PI*u)+.1;
      point.set(L.taiyi[0]*(1-k)+Math.cos(a)*r,1.9+(2.1*k)+.9*Math.sin(Math.PI*u),L.taiyi[1]*(1-k)+Math.sin(a)*r);
      healing.setMatrixAt(i,matrix.compose(point,q.setFromAxisAngle(axis,a*1.3),size.setScalar(.34*Math.sin(Math.PI*u)+.0001)));
    }
    healing.instanceMatrix.needsUpdate=true;sparkles.update(dt);
  }
  const free=()=>clock.settled&&!running(),skills=['spear','fly'];
  const nezhaTap={...hero,cinematic:()=>free()&&!reducedMotion()?LOTUS_TAPS[skills[turn]]:null,
    onTap(){if(!free()){hero.onTap();return;}clocks[skills[turn]].start();turn=(turn+1)%skills.length;}};
  const lotusTap={id:'grand-lotus',object:lotus.object,hit:lotusHit,cinematic:()=>free()&&!reducedMotion()?LOTUS_TAPS.bloom:null,
    onTap(){if(free())clocks.bloom.start();else{sound('bloom');glint(point.set(0,2.4,0),0xffc6d4);}}};
  return template.complete({music: MUSIC.lotus,update,tapTargets:[nezhaTap,lotusTap,taiyi,pink,gold,koi,butterflies,crane].map(toTapTarget),
    reset(){
      time=turn=trail=0;heading=YAW;clock.reset();for(const action of Object.values(clocks))action.reset();
      for(const thing of [...things,lotus])thing.reset();
      hero.reset();rest();sparkles.clear();home();update(0);
    }});
}
