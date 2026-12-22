import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox,createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createCharacter } from './characters.js';
import { createVillager } from './villagers.js';
import { createLantern } from './chentang.js';
import { createEasternSea,createCoast,createFishingBoat,createBeachCrab,createFlyingFish,createTurtle,createFishStall,createSeagull,coastGround,sandHeight,VORTEX,WATER_LEVEL } from './east-sea.js';
import { createStorySound,music } from './audio.js';
import { metadata } from './metadata.js';

export {coastGround};
export const SEA_STEPS=Object.freeze({approach:[1.2,3.8],ribbon:[3.7,5.4],whirl:[5.1,7.6],calm:[8.8,11.8],settle:13.4});
export const SEA_INTRO=Object.freeze({duration:13.4,absolute:true,keys:[
  {t:0,look:[0,.6,-4],angle:.16,distance:13.4,height:8.0},
  {t:3.2,look:[0,1.1,-.3],angle:.10,distance:5.6,height:2.1},
  {t:6.3,look:[0,.1,-4.0],angle:.11,distance:7.1,height:4.2},
  {t:9.0,look:[.2,-.1,-6.3],angle:-.12,distance:6.0,height:4.9},
  {t:11.8,look:[0,1.1,.15],angle:-.08,distance:7.0,height:2.8},
]});
export const WHIRL_TAP=Object.freeze({duration:6.6,fromPose:true,absolute:true,keys:[
  {t:1.4,look:[0,1.0,-.4],angle:.05,distance:5.7,height:2.2},
  {t:3.8,look:[.2,.1,-4.5],angle:.10,distance:7.4,height:4.5},
  {t:5.3,look:[0,.6,-2.3],angle:-.10,distance:6.5,height:3.7},
]});

// A single flexible 3D sash ribbon stretches from Nezha's wrist to the sea.
// Vertex buffer updated in place; its curved shape follows the same phase as
// the vortex instead of being a detached projectile.
function createExtendedSash(THREE,parent,sea,hero){
  const n=54,geometry=new THREE.BufferGeometry(),p=new THREE.Float32BufferAttribute(new Float32Array((n+1)*6),3),idx=[];
  p.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('position',p);
  for(let i=0;i<n;i++){let a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
  geometry.setIndex(idx);
  const object=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:0xd8373e,side:THREE.DoubleSide,flatShading:true,emissive:0x401318}));
  object.name='Extended magical red sash';object.frustumCulled=false;object.visible=false;parent.add(object);
  const goldGeometry=new THREE.BufferGeometry(),gp=new THREE.Float32BufferAttribute(new Float32Array((n+1)*6),3);gp.setUsage(THREE.DynamicDrawUsage);goldGeometry.setAttribute('position',gp);goldGeometry.setIndex(idx);
  const edge=new THREE.Mesh(goldGeometry,new THREE.MeshLambertMaterial({color:0xffd17a,side:THREE.DoubleSide,flatShading:true}));edge.name='Sash golden trim';edge.frustumCulled=false;edge.visible=false;parent.add(edge);
  const hand=new THREE.Vector3();let phase=0;
  function update(dt,a){
    phase+=dt*(1.4+2.0*a);object.visible=edge.visible=a>.015;
    if(!object.visible)return;
    hero.grip.getWorldPosition(hand);
    for(let i=0;i<=n;i++){
      const u=i/n*a,wrap=Math.max(0,(u-.60)/.40),angle=phase+wrap*2.6;
      let x=hand.x+(VORTEX.x-hand.x)*Math.min(1,u/.76),z=hand.z+(VORTEX.z-hand.z)*Math.min(1,u/.76);
      x+=Math.sin(phase-u*9)*.26*Math.sin(u*Math.PI)+wrap*.84*Math.cos(angle);
      z+=wrap*.84*Math.sin(angle);
      const y=hand.y+(sea.height(x,z)+.09-hand.y)*smooth(Math.min(1,u/.83))+.47*Math.sin(u*Math.PI);
      const w=.11*(1-.45*u),twist=.21*Math.sin(phase-u*10);
      p.setXYZ(i*2,x-w,y+twist*w,z);p.setXYZ(i*2+1,x+w,y-twist*w,z);
      gp.setXYZ(i*2,x+w-.025,y-twist*w+.008,z);gp.setXYZ(i*2+1,x+w+.006,y-twist*w+.008,z);
    }
    p.needsUpdate=gp.needsUpdate=true;geometry.computeVertexNormals();goldGeometry.computeVertexNormals();
  }
  return {object,update,reset(){phase=0;object.visible=edge.visible=false;}};
}
export function createSeaScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xc1e4ee,fog:[34,76],fogColor:0xd7eaec,hemisphere:[0xfff1d5,0x76a49f,2.15],
    sun:{color:0xffefd0,intensity:2.5,position:[-7,10,6]}});
  createCoast(THREE,kit,scene);
  const sea=createEasternSea(THREE,kit,scene),sound=createStorySound(audio);
  const hero=createCharacter(THREE,scene,kit,'nezha',{x:0,z:.8,yaw:.05,sound});
  const sash=createExtendedSash(THREE,scene,sea,hero);
  const fisher=createVillager(THREE,kit,scene,{id:'fisherman',x:-4.5,z:1.7,yaw:.15,role:'porter',variant:0,sound,
    path:[[-4.5,0,1.7],[-4,0,3.2],[-5.2,0,4.0],[-6.0,0,2.3]]});
  const seller=createVillager(THREE,kit,scene,{id:'fish-seller',x:4.2,z:2.9,yaw:-.4,role:'merchant',variant:1,sound});
  const walker=createVillager(THREE,kit,scene,{id:'coast-villager',x:6.7,z:5.1,role:'porter',variant:4,sound,
    path:[[6.7,0,5.1],[5.1,0,6.4],[3.8,0,5.0],[5.3,0,4.2]]});
  const west=createFishingBoat(THREE,kit,scene,{id:'boat-west',x:-7.4,z:-7.5,yaw:.36,sea,sound});
  const east=createFishingBoat(THREE,kit,scene,{id:'boat-east',x:8.5,z:-12.2,yaw:-.48,sea,sound});
  const crab=createBeachCrab(THREE,kit,scene,{x:-2.75,z:.0,sound});
  const turtle=createTurtle(THREE,kit,scene,{x:3.0,z:.25,sound});
  const fish=createFlyingFish(THREE,kit,scene,{x:4.3,z:-4.5,sea,sound});
  const stall=createFishStall(THREE,kit,scene,{x:4.3,z:4.0,sound});
  const gull=createSeagull(THREE,kit,scene,{x:-3.4,z:-3.8,sound});
  const lantern=createLantern(THREE,kit,scene,{id:'shore-lantern',x:3.8,z:4.6,sound});
  // A small visible calm-water target is available after the opening, even
  // while the actual whirlpool is hidden.
  const focus=addGroup(THREE,scene,'Sea ripple tap target',VORTEX.x,WATER_LEVEL+.035,VORTEX.z);
  const ring=kit.mesh(new THREE.TorusGeometry(.8,.022,6,28),kit.matte(0xc6ecdd),0,0,0,1,1,1,focus);ring.name='Sea ripple';ring.rotation.x=Math.PI/2;
  const hit=createHitBox(THREE,focus,{radius:1.25,y:.09});
  const sparkles=createSparkles(THREE,scene,{count:32,name:'Magic light over the sea'});
  const things=[hero,fisher,seller,walker,west,east,crab,turtle,fish,stall,gull,lantern];
  let time=0,ribbon=0,requested=0;
  function settle(){hero.travel.weight=hero.travel.walk=hero.travel.throw=0;requested=0;sea.setIntensity(0);}
  const clock=createStoryClock({settle:SEA_STEPS.settle,reducedMotion,onSettle:settle});
  const action=createActionClock(6.6,{onEnd:settle});
  function showMagic(){sound('whirl');sparkles.emit({x:VORTEX.x,y:WATER_LEVEL+.4,z:VORTEX.z},{amount:16,spread:1.0,ring:.47,size:.09,life:1.4,tint:0x9ceaf4});}
  const storyTap=createStoryTap({plan:WHIRL_TAP,ready:()=>clock.settled&&!action.active&&!hero.busy&&!reducedMotion(),playing:()=>action.active,
    start(){action.start();sound('sash');},react:()=>{hero.onTap();fish.onTap();}});
  function pose(t,approach,extend,whirl,calm,finish){
    const near=smooth(span(t,approach))*(1-smooth(span(t,finish)));
    const turn=hold(t,[approach[0],finish[0]],.8);
    const m=smooth(span(t,extend))*(1-smooth(span(t,calm)));
    Object.assign(hero.travel,{weight:1,x:0,z:.8-1.35*near,yaw:.05+(Math.PI-.05)*turn,walk:Math.max(hold(t,[approach[0],approach[1]-.65],.6),hold(t,[finish[0],finish[1]-.55],.55)),throw:m*.85});
    requested=m;sea.setIntensity(smooth(span(t,whirl))*(1-smooth(span(t,calm))));
  }
  const template=createStoryScene({...metadata.scenes[3],renderScene:scene,position:[0,3.0,5.6],target:[0,1.25,.8],intro:SEA_INTRO,lookUpLimit:55,orbitGround:coastGround});
  mergeRigidParts(THREE,scene);
  return template.complete({music,tapTargets:[{...hero,cinematic:storyTap.cinematic,onTap:storyTap.onTap},{id:'sea-ripple',object:focus,hit,cinematic:storyTap.cinematic,onTap:storyTap.onTap},
    fisher,seller,walker,west,east,crab,turtle,fish,stall,gull,lantern].map(toTapTarget),
    update(dt){
      time+=dt;const t=clock.update(dt);
      if(!clock.settled){
        pose(t,SEA_STEPS.approach,SEA_STEPS.ribbon,SEA_STEPS.whirl,SEA_STEPS.calm,[10.5,13.0]);
        if(clock.passed(SEA_STEPS.ribbon[0]))sound('sash');
        if(clock.passed(SEA_STEPS.whirl[0]))showMagic();
        if(clock.passed(SEA_STEPS.whirl[1]))fish.onTap();
        if(clock.passed(SEA_STEPS.calm[0]))sound('splash');
      }
      if(action.active){
        const u=action.update(dt);
        if(action.active){
          pose(u,[0,1.4],[1.0,2.1],[2,3.5],[4.25,5.7],[5.0,6.5]);
          if(action.passed(2))showMagic();
          if(action.passed(3.5))fish.onTap();
        }
      }
      sea.update(dt);
      for(const thing of things)thing.update(dt);
      hero.object.position.y=sandHeight(hero.object.position.x,hero.object.position.z);
      ribbon+=(requested-ribbon)*Math.min(1,dt*6);
      sash.update(dt,ribbon);
      focus.position.y=sea.height(VORTEX.x,VORTEX.z)+.035;ring.scale.setScalar(.85+.15*Math.sin(time*1.7));
      focus.visible=sea.intensity<.10;
      sparkles.update(dt);
    },
    reset(){time=ribbon=requested=0;clock.reset();action.reset();storyTap.reset();for(const thing of things)thing.reset();sea.reset();sash.reset();sparkles.clear();settle();focus.visible=true;focus.position.y=WATER_LEVEL+.035;ring.scale.setScalar(1);hero.object.position.y=0;}
  });
}
