import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createCharacter } from './characters.js';
import { createTaiyi } from './taiyi.js';
import { createUniverseRing } from './magic.js';
import { createMountainTemple,createTrainingTarget,createTrainingStone,createPracticePosts,createCrane,templeGround } from './mountain-temple.js';
import { createBell,createLantern,createKoiPond } from './chentang.js';
import { createVillager } from './villagers.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {templeGround};
export const MASTER_STEPS=Object.freeze({show:[1.2,3.1],prepare:[3.4,4.3],release:4.5,hit:6.0,catch:7.5,hop:[8.2,9.6],meditate:[9.5,11.1],settle:13});
export const MASTER_INTRO=Object.freeze({duration:13,absolute:true,keys:[
  {t:0,look:[0,2.3,-5.1],angle:.17,distance:11.2,height:7.4},
  {t:3.2,look:[-1,1.3,-.3],angle:.13,distance:5.8,height:2.3},
  {t:6,look:[2.2,1.4,-1.1],angle:.06,distance:5.9,height:2.0},
  {t:9.2,look:[1.15,1.35,.6],angle:-.38,distance:6.0,height:2.4},
  {t:11.6,look:[0,1.3,0],angle:.05,distance:6.9,height:2.5},
]});
export const RING_TAP=Object.freeze({duration:5.4,fromPose:true,absolute:true,keys:[
  {t:1.55,look:[.8,1.45,-.45],angle:.03,distance:5.6,height:2.0},
  {t:3.35,look:[2.2,1.55,-1.1],angle:.13,distance:5.5,height:2.0},
]});

export function createMasterScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xc5e5ed,fog:[27,68],fogColor:0xdcebe7,hemisphere:[0xfff5df,0x7b9a86,2.2],
    sun:{color:0xffe5b2,intensity:2.4,position:[7,12,6]}});
  const landscape=createMountainTemple(THREE,scene,kit);
  const sound=createStorySound(audio);
  const hero=createCharacter(THREE,scene,kit,'nezha',{x:0,z:0,sound,yaw:.1});
  const master=createTaiyi(THREE,scene,kit,{x:-2.35,z:-.15,yaw:.25,sound});
  const target=createTrainingTarget(THREE,kit,scene,{x:4.2,z:-2.25,sound});
  const stone=createTrainingStone(THREE,kit,scene,{x:-5.3,z:-1.5,sound});
  const posts=createPracticePosts(THREE,kit,scene,{x:3.9,z:2.1,sound});
  const crane=createCrane(THREE,kit,scene,{x:-3.8,z:3.2,sound});
  const bell=createBell(THREE,kit,scene,{x:-5.5,z:3.6,sound});
  const lamp=createLantern(THREE,kit,scene,{id:'temple-lantern',x:5.6,z:4.6,sound});
  const pond=createKoiPond(THREE,kit,scene,{x:6.5,z:-5.8,sound});
  const student=createVillager(THREE,kit,scene,{id:'temple-student',x:-5.1,z:-4.5,role:'gardener',variant:3,sound,
    path:[[-5.1,0,-4.5],[-4.5,0,-6.3],[-6.2,0,-6.2],[-6.1,0,-4.3]]});
  const attendant=createVillager(THREE,kit,scene,{id:'temple-attendant',x:3.6,z:-5.0,role:'porter',variant:1,sound,
    path:[[3.6,0,-5],[4.1,0,-6.7],[2,0,-7.1],[2.1,0,-5.3]]});
  const projectile=createUniverseRing(THREE,kit,scene,{scale:.63});
  projectile.object.name='Flying Universe Ring';projectile.object.visible=false;
  const sparks=createSparkles(THREE,scene,{name:'Training magic sparks',count:30});
  const things=[landscape,hero,master,target,stone,posts,crane,bell,lamp,pond,student,attendant];
  const hand=new THREE.Vector3(),aim=new THREE.Vector3(4.2,1.65,-2.12),point=new THREE.Vector3();
  const S=MASTER_STEPS;
  // Ring is an actual 3D model with continuous outbound and return arcs. The
  // original ring is hidden only while its duplicate flies, then restored.
  function ringFlight(t,release,hit,caught,dt){
    const inFlight=t>=release&&t<caught;
    projectile.object.visible=inFlight;hero.ring.object.visible=!inFlight;
    if(!inFlight)return;
    hero.ring.object.getWorldPosition(hand);
    const out=t<hit,u=out?smooth(span(t,[release,hit])):smooth(span(t,[hit,caught]));
    point.copy(out?hand:aim).lerp(out?aim:hand,u);
    point.y+=Math.sin(Math.PI*u)*(out?.95:1.1);
    projectile.object.position.copy(point);
    projectile.update(dt,.9);
  }
  function finishTraining(){
    hero.travel.throw=hero.travel.jump=hero.travel.weight=hero.travel.walk=hero.travel.wave=0;
    master.travel.meditate=master.travel.wave=0;hero.ring.object.visible=true;projectile.object.visible=false;
  }
  const clock=createStoryClock({settle:S.settle,reducedMotion,onSettle:finishTraining});
  const action=createActionClock(5.4,{onEnd:finishTraining});
  const storyTap=createStoryTap({plan:RING_TAP,ready:()=>clock.settled&&!hero.busy&&!action.active&&!reducedMotion(),
    playing:()=>action.active,start(){action.start();sound('magic');},react:()=>target.onTap()});
  // Motion is maintained by hold envelopes and CORE's travel/rotation controls.
  function trainPose(t,release,hit,caught){
    const facing=hold(t,[release-1.1,caught+.1],.75);
    Object.assign(hero.travel,{weight:1,x:0,z:0,yaw:.1+1.92*facing,throw:hold(t,[release-.8,release+.35],.68)+.40*hold(t,[caught-.65,caught],.65)});
  }
  function impact(){target.onTap();sparks.emit(aim,{amount:14,spread:.28,sphere:.85,size:.11,life:.85,tint:0xffd477});sound('magic');}
  const template=createStoryScene({...metadata.scenes[2],renderScene:scene,position:[0,2.85,4.8],target:[0,1.32,0],intro:MASTER_INTRO,
    lookUpLimit:55,orbitGround:templeGround});
  mergeRigidParts(THREE,scene);
  return template.complete({music: MUSIC.master,tapTargets:[hero,master,{...target,cinematic:storyTap.cinematic,onTap:storyTap.onTap},stone,posts,crane,bell,lamp,pond,student,attendant].map(toTapTarget),
    update(dt){
      const t=clock.update(dt);let flight=null;
      if(!clock.settled){
        master.travel.wave=hold(t,S.show,.74);
        trainPose(t,S.release,S.hit,S.catch);
        // The second lesson is a light hop to the wooden posts and back.
        // The smooth envelope keeps both the root movement and landing continuous.
        const hop=Math.sin(Math.PI*Math.max(0,Math.min(1,span(t,[7.8,10.8]))))**2;
        if(hop>0){hero.travel.x=3.15*hop;hero.travel.z=1.7*hop;hero.travel.yaw=.1+.85*hop;hero.travel.jump=4.1*hop;}
        else hero.travel.jump=0;
        master.travel.meditate=hold(t,S.meditate,.85);
        if(clock.passed(S.show[0]))sound('greet');
        if(clock.passed(S.release))sound('ring');
        if(clock.passed(S.hit))impact();
        if(clock.passed(S.catch))sound('magic');
        if(clock.passed(S.hop[0]))posts.onTap();
        if(clock.passed(S.meditate[0]))sound('meditate');
        flight=[t,S.release,S.hit,S.catch];
      }
      if(action.active){
        const u=action.update(dt);
        if(action.active){
          trainPose(u,1.5,2.8,4.2);
          if(action.passed(1.5))sound('ring');
          if(action.passed(2.8))impact();
          if(action.passed(4.2))sound('magic');
          flight=[u,1.5,2.8,4.2];
        }
      }
      for(const thing of things)thing.update(dt);
      if(flight)ringFlight(...flight,dt);
      sparks.update(dt);
    },
    reset(){clock.reset();action.reset();storyTap.reset();for(const thing of things)thing.reset();finishTraining();projectile.reset();sparks.clear();}
  });
}
