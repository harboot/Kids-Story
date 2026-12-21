// A temporary, playable Phase 1 character and asset preview. The real story
// environment and staged birth cinematic belong to Phase 2.
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createStoryTap } from '../../core/story-timeline.js';
import { createCharacter } from './characters.js';
import { createBirthOrb } from './magic.js';
import { createStorySound,music } from './audio.js';
import { metadata } from './metadata.js';

export const previewGround=()=>0;
export const PREVIEW_INTRO=Object.freeze({duration:10,absolute:true,keys:[
  {t:0,look:[0,1,0],angle:.75,distance:9,height:4},
  {t:3,look:[-1.6,1.05,-.3],angle:.25,distance:5.3,height:1.4},
  {t:6,look:[1.45,1.05,-.3],angle:-.25,distance:5.5,height:1.6},
  {t:8,look:[0,1.1,.4],angle:0,distance:5.2,height:1.5},
]});
export const PEARL_CINEMATIC=Object.freeze({duration:3,fromPose:true,absolute:true,keys:[
  {t:1.15,look:[0,1,2.1],angle:.2,distance:3.3,height:1.1},
  {t:2.1,look:[0,1.35,2.1],angle:.3,distance:3.4,height:1.1},
]});

export function createPreviewScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const {mesh,matte,box,round}=kit;
  setupSceneLighting(THREE,scene,{sky:0xc8e3ed,fog:[22,58],hemisphere:[0xfff3da,0x788e80,2.1],
    sun:{color:0xffe0b5,intensity:2.4,position:[5,9,7]}});
  const ground=addGroup(THREE,scene,'Preview terrace');
  mesh(new THREE.CylinderGeometry(6.5,6.7,.35,48),matte(0x7f9e88),0,-.19,0,1,1,1,ground);
  mesh(new THREE.CylinderGeometry(4.8,4.8,.15,48),matte(0xd6bfa3),0,-.075,0,1,1,1,ground);
  const ring=new THREE.TorusGeometry(4.62,.035,5,64);
  mesh(ring,matte(0x9e725a),0,.01,0,1,1,1,ground).rotation.x=Math.PI/2;
  // Decorative paving and low, lotus-shaped lanterns, clear from all camera angles.
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    mesh(box,matte(0xbfa88c),Math.cos(a)*4.1,.005,Math.sin(a)*4.1,.47,.018,.29,ground).rotation.y=-a;
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+.4;
    const lamp=addGroup(THREE,ground,'Lotus lantern',Math.cos(a)*5.45,0,Math.sin(a)*5.45);
    mesh(new THREE.CylinderGeometry(.25,.32,.13,12),matte(0x526f6b),0,.065,0,1,1,1,lamp);
    mesh(round,matte(0xffd17c),0,.29,0,.15,.17,.15,lamp);
    for(let j=0;j<8;j++){
      const b=j*Math.PI/4;
      mesh(round,matte(j%2?0xd35b52:0xe57b66),Math.sin(b)*.15,.18,Math.cos(b)*.15,.09,.16,.08,lamp).rotation.set(Math.cos(b)*.45,0,-Math.sin(b)*.45);
    }
  }
  const sound=createStorySound(audio);
  const hero=createCharacter(THREE,scene,kit,'nezha',{x:0,z:.1,sound});
  const father=createCharacter(THREE,scene,kit,'li-jing',{x:-1.85,z:-.55,yaw:.2,sound});
  const mother=createCharacter(THREE,scene,kit,'lady-yin',{x:1.85,z:-.55,yaw:-.2,sound});
  const pedestal=addGroup(THREE,ground,'Pearl stand',0,0,2.1);
  mesh(new THREE.CylinderGeometry(.42,.53,.12,12),matte(0x773e37),0,.06,0,1,1,1,pedestal);
  mesh(new THREE.CylinderGeometry(.28,.37,.36,12),matte(0x91473d),0,.29,0,1,1,1,pedestal);
  mesh(new THREE.CylinderGeometry(.47,.36,.12,12),matte(0xd8a34d),0,.50,0,1,1,1,pedestal);
  const orb=createBirthOrb(THREE,scene,kit,{z:2.1,y:1.05,sound});
  const things=[hero,father,mother,orb];
  const clock=createStoryClock({settle:10,reducedMotion,onSettle(){hero.reset();father.reset();mother.reset();orb.reset();}});
  const storyTap=createStoryTap({plan:PEARL_CINEMATIC,ready:()=>clock.settled&&!orb.busy,playing:()=>orb.busy,start:()=>orb.onTap(),react:()=>orb.onTap()});
  const template=createStoryScene({...metadata.scenes[0],renderScene:scene,position:[0,3.6,7.8],target:[0,1.1,.1],lookUpLimit:55,orbitGround:previewGround,intro:PREVIEW_INTRO});
  mergeRigidParts(THREE,scene);
  return template.complete({music,tapTargets:[hero,father,mother,{...orb,cinematic:storyTap.cinematic,onTap:storyTap.onTap}].map(toTapTarget),
    update(dt){clock.update(dt);if(!clock.settled){if(clock.passed(2))father.onTap();if(clock.passed(5))mother.onTap();if(clock.passed(7.2))hero.onTap();}for(const thing of things)thing.update(dt);},
    reset(){clock.reset();storyTap.reset();for(const thing of things)thing.reset();}});
}
