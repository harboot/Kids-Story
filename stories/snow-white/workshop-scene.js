import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget,createHitBox } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth } from '../../core/story-timeline.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createQueen } from './queen.js';
import { createDisguisedQueen } from './disguised-queen.js';
import { createWorkshopRoom,createWorkshopCauldron,createWorkshopApple,workshopGround,POT,BASKET } from './workshop.js';
import { createStorySound } from './audio.js';
import { GARDEN_MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {workshopGround};
export const WORKSHOP_POSE={position:[.10,3.0,6.35],target:[.30,1.24,-.29]};
export const WORKSHOP_INTRO={duration:13,absolute:true,keys:[
  {t:0,look:[-.15,1.42,-.30],angle:.13,distance:6.75,height:1.95},
  {t:2.4,look:[-.92,1.43,-.36],angle:.16,distance:4.20,height:1.03},
  {t:5.1,look:[.68,1.19,-.20],angle:-.24,distance:3.70,height:1.12},
  {t:7.7,look:[-.82,1.40,-.33],angle:.11,distance:4.05,height:.94},
  {t:10.35,look:[2.53,1.31,.40],angle:-.23,distance:3.45,height:1.1},
  {t:11.8,look:[.40,1.32,-.05],angle:.10,distance:5.60,height:1.48},
]};
export const WORKSHOP_REPLAY={duration:9.5,absolute:true,fromPose:true,keys:[
  {t:1.35,look:[-.82,1.40,-.33],angle:.17,distance:4.1,height:1.00},
  {t:3.25,look:[.68,1.30,-.20],angle:-.17,distance:3.7,height:1.06},
  {t:5.55,look:[-.82,1.40,-.33],angle:.11,distance:4.05,height:1.00},
  {t:7.5,look:[2.53,1.27,.43],angle:-.19,distance:3.65,height:1.17},
  {t:8.45,look:[.4,1.3,-.1],angle:.06,distance:5.45,height:1.48},
]};

export function createWorkshopScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0x657d9d,hemisphere:[0xdedbe7,0x777483,1.90],sun:{color:0xffdfb5,intensity:1.75,position:[-4,7,5]}});
  const sound=createStorySound(audio),room=createWorkshopRoom(THREE,scene,kit,sound);
  const stage=addGroup(THREE,scene,'Queen disguise stage',-.86,.035,-.40);
  const queen=createQueen(THREE,stage,kit,{yaw:.93,sound}),traveller=createDisguisedQueen(THREE,stage,kit,{yaw:.19,sound});
  // One persistent hit target spans both costumes, independent of which model is shown.
  for(const figure of [queen,traveller]){figure.hit.removeFromParent();figure.hit.geometry.dispose();figure.hit.material.dispose();}
  const hit=createHitBox(THREE,stage,{radius:.86,y:1.15});
  const shadow=createSoftShadow(THREE,scene,{radius:[.57,.42],opacity:.46,y:.043,name:'Workshop queen shadow'});shadow.mesh.position.set(stage.position.x,.043,stage.position.z);
  const cauldron=createWorkshopCauldron(THREE,scene,kit,sound),apple=createWorkshopApple(THREE,scene,kit,sound);
  const aura=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.085,0),new THREE.MeshBasicMaterial({color:0xd6b7ef}),64);aura.name='Disguise magical swirl';aura.frustumCulled=false;stage.add(aura);
  const veil=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:0xd9b9ef,transparent:true,opacity:0,depthWrite:false}));veil.name='Disguise shimmer veil';veil.position.set(0,1.15,0);veil.scale.set(.83,1.32,.83);stage.add(veil);
  const dummy=new THREE.Object3D();
  const clock=createStoryClock({settle:WORKSHOP_INTRO.duration,reducedMotion}),replay=createActionClock(WORKSHOP_REPLAY.duration);
  const tap=createStoryTap({plan:WORKSHOP_REPLAY,ready:()=>clock.settled&&!replay.active&&!reducedMotion(),playing:()=>replay.active,
    start(){replay.start();sound('mirror');},react:()=>cauldron.onTap()});
  const template=createStoryScene({...metadata.scenes.find(s=>s.id==='secret-workshop'),renderScene:scene,...WORKSHOP_POSE,intro:WORKSHOP_INTRO,turnLimit:.45,lookUpLimit:23,lookDownLimit:30,orbitGround:workshopGround});
  mergeColoredParts(THREE,scene);
  let time=0,isDisguised=false;
  function update(dt){
    time+=dt;const t=clock.update(dt),u=replay.update(dt),opening=!clock.settled;
    let brew=0,magic=0,swirl=0,show=0,advance=1,raise=0,disguised=true;
    if(opening){
      brew=hold(t,[.55,4.45],.8);magic=hold(t,[1.4,6.25],.85);
      raise=smooth((t-3.4)/1.8);advance=smooth((t-8.25)/1.80);
      swirl=hold(t,[6.15,7.9],.80);disguised=t>=7.45;show=hold(t,[9.7,11.35],.8);
      if(clock.passed(1.4))sound('mirror');if(clock.passed(4.35))sound('gem');if(clock.passed(7.1))sound('reveal');if(clock.passed(10.1))sound('gem');
    }else if(u>=0){
      // Replay begins as the traveller, returns briefly to the royal costume,
      // then repeats the magical change. The apple moves back along the same arc.
      const undo=1-smooth(u/1.35);
      advance=u<1.35?undo:smooth((u-6.25)/1.5);
      raise=u<1.35?undo:smooth((u-3.05)/1.15);
      swirl=Math.max(hold(u,[0,.83],.52),hold(u,[4.5,5.75],.72));
      disguised=u<.78||u>=5.4;
      brew=hold(u,[1.35,3.9],.75);magic=hold(u,[1.6,4.7],.75);show=hold(u,[7.35,8.1],.72);
      if(replay.passed(3.5))sound('gem');if(replay.passed(5.15))sound('reveal');
    }
    isDisguised=disguised;queen.object.visible=!disguised;traveller.object.visible=disguised;
    queen.update(dt,{ask:brew*.9,shock:0,resent:0});traveller.update(dt,{show:show*.6});
    cauldron.update(dt,magic);room.book.update(dt);
    const lift=1.28+.72*raise,y=lift+(BASKET.y+.49-lift)*advance+.44*Math.sin(Math.PI*advance);
    apple.update(dt,{x:POT.x+(BASKET.x+.06-POT.x)*advance,y,z:POT.z+(BASKET.z+.035-POT.z)*advance,magic:Math.max(magic*.7,Math.sin(advance*Math.PI))});
    aura.visible=swirl>.025;veil.visible=swirl>.04;veil.material.opacity=.45*swirl;
    for(let i=0;i<64;i++){
      const v=(time*.59+i/64)%1,a=i*2.39996+time*2.10,r=.50+.27*Math.sin(Math.PI*v);
      dummy.position.set(r*Math.sin(a),.11+v*2.45,r*Math.cos(a));dummy.scale.setScalar(swirl*(.48+.52*Math.sin(Math.PI*v)));dummy.updateMatrix();aura.setMatrixAt(i,dummy.matrix);
    }
    aura.instanceMatrix.needsUpdate=true;
  }
  function reset(){time=0;isDisguised=false;clock.reset();replay.reset();tap.reset();queen.reset();traveller.reset();cauldron.reset();apple.reset();room.book.reset();update(0);}
  reset();
  const queenTarget={id:'queen',object:stage,hit,onTap(){(isDisguised?traveller:queen).onTap();}};
  return template.complete({music:GARDEN_MUSIC,update,reset,tapTargets:[queenTarget,{...cauldron,onTap:tap.onTap,cinematic:tap.cinematic},apple,room.book].map(toTapTarget)});
}
