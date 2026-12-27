import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget,createHitBox } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSnowWhite } from './characters.js';
import { createDisguisedQueen,createMagicApple } from './disguised-queen.js';
import { createCottageGarden,cottageGardenGround } from './cottage-garden.js';
import { createRabbit,createSongbird } from './animals.js';
import { createStorySound } from './audio.js';
import { GARDEN_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {cottageGardenGround};
export const APPLE_POSE={position:[.2,3.30,7.3],target:[-.65,.95,.25]};
export const APPLE_INTRO={duration:13,absolute:true,keys:[
  {t:0,look:[.20,1.95,-4.3],angle:.11,distance:10.5,height:3.7},
  {t:2.65,look:[.4,1.20,1.35],angle:.22,distance:4.8,height:1.25},
  {t:5.2,look:[-.40,1.36,.38],angle:.15,distance:3.85,height:.98},
  {t:6.85,look:[-1.25,1.56,.22],angle:.08,distance:3.8,height:.90},
  {t:9.6,look:[-2.18,.84,.29],angle:-.18,distance:4.3,height:1.58},
  {t:11.7,look:[-1.38,.87,.48],angle:.22,distance:5.7,height:1.95},
]};
export const APPLE_REPLAY={duration:13.6,absolute:true,fromPose:true,keys:[
  {t:2.2,look:[.20,1.18,1.2],angle:.16,distance:5.2,height:1.40},
  {t:5.55,look:[-.40,1.36,.38],angle:.15,distance:3.85,height:1.0},
  {t:7.8,look:[-1.25,1.56,.22],angle:.08,distance:3.8,height:.9},
  {t:10.6,look:[-2.18,.84,.29],angle:-.18,distance:4.3,height:1.58},
  {t:12.15,look:[-1.38,.87,.48],angle:.17,distance:5.7,height:1.95},
]};
const HERO={x:-1.30,z:.22,yaw:.15},ARRIVAL={x:.68,z:.84,yaw:-1.78},START={x:3.85,z:4.3,yaw:-1.95},EXIT={x:3.68,z:4.0,yaw:.95};
const groundApple=[-.72,.23,.85];
const approach=createPathMover([[START.x,0,START.z],[.90,0,3.0],[ARRIVAL.x,0,ARRIVAL.z]]);
const departure=createPathMover([[ARRIVAL.x,0,ARRIVAL.z],[.82,0,2.96],[EXIT.x,0,EXIT.z]]);
const mix=(a,b,t)=>a+(b-a)*t;
const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;

export function createAppleScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xb8d9df,fog:[27,95],fogColor:0xc6dcce,hemisphere:[0xffecd7,0x8e9c76,1.95],sun:{color:0xffe2b8,intensity:2.05,position:[-5,10,6]}});
  const sound=createStorySound(audio),garden=createCottageGarden(THREE,scene,kit,sound);
  const hero=createSnowWhite(THREE,scene,kit,{...HERO,sound}),traveller=createDisguisedQueen(THREE,scene,kit,{...START,basket:true,basketApple:false,sound});
  const rabbit=createRabbit(THREE,scene,kit,{id:'garden-rabbit',x:-3.55,z:1.74,yaw:.74,sound});
  const bird=createSongbird(THREE,scene,kit,{id:'garden-songbird',x:2.8,z:-.75,yaw:-.54,color:0x7d9fbd,sound});
  const object=addGroup(THREE,scene,'Enchanted apple journey'),fruit=createMagicApple(THREE,kit,object,{scale:.79});
  const biteMark=kit.mesh(kit.round,kit.matte(0xf2d8a5),-.13,.035,.085,.085,.105,.040,fruit);biteMark.name='Apple bite mark';
  const hit=createHitBox(THREE,object,{radius:.31,y:.02});
  const sparks=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.038),new THREE.MeshBasicMaterial({color:0xd9b4f0}),24);sparks.name='Enchanted apple stars';sparks.frustumCulled=false;scene.add(sparks);
  const sleepMagic=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.040),new THREE.MeshBasicMaterial({color:0xffe0a1}),18);sleepMagic.name='Sleeping spell stars';sleepMagic.frustumCulled=false;scene.add(sleepMagic);
  const shadow=createSoftShadow(THREE,scene,{radius:[.62,.43],opacity:.50,y:.078,name:'Garden Snow White shadow'});
  const travellerShadow=createSoftShadow(THREE,scene,{radius:[.48,.37],opacity:.48,y:.012,name:'Garden traveller shadow'});
  const rabbitShadow=createSoftShadow(THREE,scene,{radius:[.43,.36],opacity:.36,y:.012,name:'Garden rabbit shadow'});
  rabbitShadow.mesh.position.set(-3.55,.012,1.74);
  const ball=new THREE.Object3D(),basketPos=new THREE.Vector3(),oldHand=new THREE.Vector3(),heroHand=new THREE.Vector3(),position=new THREE.Vector3(),landing=new THREE.Vector3(...groundApple),offset=new THREE.Vector3(.06,.49,.035);
  const clock=createStoryClock({settle:APPLE_INTRO.duration,reducedMotion}),replay=createActionClock(APPLE_REPLAY.duration);
  let time=0,react=4,sleepTap=4,magicBlend=0,appleBite=false;
  const tap=createStoryTap({plan:APPLE_REPLAY,ready:()=>clock.settled&&!replay.active&&!reducedMotion(),playing:()=>replay.active,start(){replay.start();sound('mirror');},react:()=>{react=0;sound('gem');}});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='enchanted-apple'),renderScene:scene,...APPLE_POSE,intro:APPLE_INTRO,lookUpLimit:55,orbitGround:cottageGardenGround});
  mergeColoredParts(THREE,scene);
  function update(dt){
    time+=dt;react+=dt;sleepTap+=dt;const t=clock.update(dt),u=replay.update(dt),opening=!clock.settled,undo=u>=0&&u<2.1;
    const story=opening?t:u>=2.1?13*(u-2.1)/(APPLE_REPLAY.duration-2.1):13;
    const rewind=undo?smooth(u/2.1):0;
    let sleep=smooth((story-7.75)/2.55),wave=hold(story,[1.8,3.5],.75)*.60;
    let receive=hold(story,[4.5,5.85],.75)*(1-smooth((story-5.65)/.9)),taste=hold(story,[5.65,7.05],.8);
    let heroYaw=angle(HERO.yaw,1.15,smooth((story-1.15)/1.65));
    heroYaw=angle(heroYaw,.12,sleep);
    if(undo){sleep=1-rewind;heroYaw=angle(.12,HERO.yaw,rewind);receive=taste=wave=0;}
    Object.assign(hero.travel,{weight:1,x:HERO.x,z:HERO.z,yaw:heroYaw,walk:0,wave,receive,taste,sleep,relief:0,rest:0});
    hero.update(dt);
    // A gradual side-lying posture on the quilt. The heel/hem and shoulder
    // stay above the cushion throughout the eased tilt.
    hero.object.rotation.z=Math.PI*.50*sleep;
    hero.object.position.y=.056+.57*Math.sin(Math.PI*.50*sleep);
    const p=story<3.7?approach.progress(smooth(span(story,[.15,3.7]))):departure.progress(smooth(span(story,[10.15,13])));
    let x=p.position[0],z=p.position[2],yaw=p.yaw,walk=hold(story,[.15,3.0],.7),offer=hold(story,[3.65,5.95],.8);
    if(story<3.7){yaw=angle(yaw,ARRIVAL.yaw,smooth((story-2.95)/.75));}
    else if(story<10.15){x=ARRIVAL.x;z=ARRIVAL.z;yaw=ARRIVAL.yaw;walk=0;}
    else{yaw=angle(ARRIVAL.yaw,p.yaw,smooth((story-10.15)/.85));walk=hold(story,[10.15,12.3],.7);}
    if(undo){x=mix(EXIT.x,START.x,rewind);z=mix(EXIT.z,START.z,rewind);yaw=angle(departure.progress(1).yaw,approach.progress(0).yaw,rewind);walk=0;offer=0;}
    Object.assign(traveller.travel,{weight:1,x,z,yaw,walk,offer,wave:0});
    traveller.update(dt);
    traveller.object.position.y+=cottageGardenGround(x,z);
    // One real apple, following the moving hand sockets rather than duplicated
    // props or a teleport at the handoff.
    traveller.basket.localToWorld(basketPos.copy(offset));
    traveller.rightHand.getWorldPosition(oldHand);oldHand.y+=.055;
    hero.rightHand.getWorldPosition(heroHand);heroHand.y+=.065;
    const toOld=smooth((story-3.75)/1.05),toHero=smooth((story-4.8)/1.10),toGround=smooth((story-7.4)/1.35);
    position.copy(basketPos).lerp(oldHand,toOld).lerp(heroHand,toHero).lerp(landing,toGround);
    if(undo)position.copy(landing).lerp(basketPos,rewind);
    // Mild arc as the red apple passes between the two hands.
    position.y+=undo?.23*Math.sin(Math.PI*rewind):.13*Math.sin(Math.PI*toOld)+.16*Math.sin(Math.PI*toHero)+.20*Math.sin(Math.PI*toGround);
    const magic=undo?0:Math.max(hold(story,[5.8,7.85],.75),hold(story,[8.0,10.55],.8)*.5);
    const want=Math.max(magic,hold(react,[0,1.5],.65));magicBlend+=Math.max(-dt*1.9,Math.min(dt*1.9,want-magicBlend));
    object.position.copy(position);fruit.rotation.y=.3*Math.sin(time*1.4)*magicBlend;
    appleBite=undo?rewind<.4:story>=6.7;biteMark.visible=appleBite;
    sparks.visible=magicBlend>.04;
    for(let i=0;i<24;i++){const a=i*2.4+time*1.65,r=.28+.14*Math.sin(i+time);ball.position.set(position.x+r*Math.cos(a),position.y+.15*Math.sin(a*2+i),position.z+r*Math.sin(a));ball.scale.setScalar(magicBlend*(.55+.45*Math.sin(time*3+i)));ball.updateMatrix();sparks.setMatrixAt(i,ball.matrix);}
    const spell=undo?0:Math.max(hold(story,[7.1,10.9],.9),sleep*hold(sleepTap,[0,1.6],.65));sleepMagic.visible=spell>.035;
    for(let i=0;i<18;i++){const v=(time*.55+i/18)%1,a=i*2.39996+time;ball.position.set(HERO.x-1.10*sleep+.65*Math.sin(a)*sleep,.48+v*1.2,HERO.z+.42*Math.cos(a));ball.scale.setScalar(spell*(1-v));ball.updateMatrix();sleepMagic.setMatrixAt(i,ball.matrix);}
    sparks.instanceMatrix.needsUpdate=sleepMagic.instanceMatrix.needsUpdate=true;
    shadow.mesh.position.set(HERO.x-1.01*sleep,.079,HERO.z+.10*sleep);shadow.mesh.scale.set(.62+.94*sleep,1,.43+.03*sleep);shadow.mesh.rotation.y=heroYaw*(1-sleep);
    travellerShadow.mesh.position.set(x,cottageGardenGround(x,z)+.012,z);travellerShadow.mesh.rotation.y=yaw;
    rabbit.update(dt);bird.update(dt);garden.watering.update(dt);
    if(opening){if(clock.passed(2.2))sound('hello');if(clock.passed(5.45))sound('gem');if(clock.passed(7.15))sound('reveal');if(clock.passed(9.5))rabbit.onTap();}
    if(u>=0){if(replay.passed(6.9))sound('gem');if(replay.passed(8.5))sound('reveal');}
  }
  function reset(){time=magicBlend=0;react=sleepTap=4;appleBite=false;clock.reset();replay.reset();tap.reset();hero.reset();traveller.reset();rabbit.reset();bird.reset();garden.watering.reset();update(0);}
  reset();
  // After the spell Snow White breathes quietly, but the apple can replay the
  // scene whenever the child wants; tapping the sleeping princess never wakes her.
  const heroTarget={...hero,onTap(){if(!clock.settled||replay.active)hero.onTap();else{sleepTap=0;sound('relief');}}};
  return template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[heroTarget,traveller,{id:'enchanted-apple',object,hit,onTap:tap.onTap,cinematic:tap.cinematic},rabbit,bird,garden.watering].map(toTapTarget)});
}
