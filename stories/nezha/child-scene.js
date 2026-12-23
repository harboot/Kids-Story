import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { createStoryClock,createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { createCharacter } from './characters.js';
import { createChentang,createMarketStall,createBasketStack,createChicken,createRock,createLantern,townGround } from './chentang.js';
import { createVillager } from './villagers.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { metadata } from './metadata.js';

export {townGround};
export const CHILD_STEPS=Object.freeze({hop:[1.3,3.1],spill:[3.4,5.8],restore:[6.2,9.2],wave:[9.3,10.5],settle:12.4});
export const CHILD_INTRO=Object.freeze({duration:12.4,absolute:true,keys:[
  {t:0,look:[0,1.4,-1.2],angle:-.12,distance:10,height:6.2},
  {t:3.0,look:[0,1.3,0],angle:-.2,distance:5.7,height:1.9},
  {t:5.8,look:[-1.8,.85,-.1],angle:.02,distance:4.5,height:2},
  {t:9.0,look:[-1,1.1,0],angle:.23,distance:5.8,height:2.1},
]});
export const BASKET_TAP=Object.freeze({duration:5.4,fromPose:true,absolute:true,keys:[
  {t:1.6,look:[-1.5,1,0],angle:.03,distance:4.8,height:1.7},
  {t:3.7,look:[-1.5,1,0],angle:.19,distance:4.7,height:1.8},
]});
export function createChildScene({THREE,scene,audio,reducedMotion=()=>false}){
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  setupSceneLighting(THREE,scene,{sky:0xc5e3ef,fog:[27,65],fogColor:0xd8e8e8,hemisphere:[0xffefdc,0x83926e,2.15],sun:{color:0xffe4ae,intensity:2.55,position:[8,10,6]}});
  createChentang(THREE,scene,kit);
  const sound=createStorySound(audio);
  const hero=createCharacter(THREE,scene,kit,'nezha',{x:0,z:0,sound});
  const stack=createBasketStack(THREE,kit,scene,{x:-1.9,z:.3,sound});
  const fruit=createMarketStall(THREE,kit,scene,{id:'fruit-stall',x:-5.7,z:-2.4,yaw:.52,sound});
  const buns=createMarketStall(THREE,kit,scene,{id:'bun-stall',x:5.8,z:-2.7,yaw:-.52,goods:'buns',sound});
  const cloth=createMarketStall(THREE,kit,scene,{id:'tea-stall',x:0,z:-6.3,goods:'tea',sound});
  const vendor=createVillager(THREE,kit,scene,{id:'fruit-seller',x:-5.4,z:-.75,yaw:.45,role:'merchant',variant:0,sound});
  const baker=createVillager(THREE,kit,scene,{id:'bun-seller',x:5.5,z:-1,yaw:-.45,role:'merchant',variant:1,sound});
  const porter=createVillager(THREE,kit,scene,{id:'porter',x:-3.8,z:3.2,role:'porter',variant:2,sound,
    path:[[-3.8,0,3.2],[-4.5,0,5.6],[-6.3,0,4.9],[-6.1,0,2.6]]});
  const shopper=createVillager(THREE,kit,scene,{id:'shopper',x:4,z:3.4,role:'porter',variant:4,sound,
    path:[[4,0,3.4],[5.7,0,3.9],[6.5,0,6],[4.2,0,6]]});
  const teaSeller=createVillager(THREE,kit,scene,{id:'tea-seller',x:.3,z:-4.7,yaw:.08,role:'merchant',variant:3,sound});
  const visitor=createVillager(THREE,kit,scene,{id:'visitor',x:2.1,z:-4,role:'porter',variant:0,sound,
    path:[[2.1,0,-4],[3,0,-5],[3.8,0,-3],[2.4,0,-2.5]]});
  const stone=createRock(THREE,kit,scene,{x:2.35,z:1.2,sound});
  const hen=createChicken(THREE,kit,scene,{id:'hen',x:-3.7,z:-3.7,sound});
  const lantern=createLantern(THREE,kit,scene,{id:'market-lantern',x:3.7,z:-4.1,sound});
  // Wooden two-wheeled cart beside the market street.
  const cart=addGroup(THREE,scene,'Market handcart',-7.5,0,3.7,.5);
  kit.mesh(kit.box,kit.matte(0x8c5f3e),0,.70,0,1.55,.22,2.1,cart);
  for(const s of [-1,1]){
    const wheel=addGroup(THREE,cart,'Cart wheel',s*.88,.51,0);
    kit.mesh(new THREE.TorusGeometry(.50,.065,6,22),kit.matte(0x68503b),0,0,0,1,1,1,wheel).rotation.y=Math.PI/2;
    for(let i=0;i<6;i++)kit.mesh(kit.box,kit.matte(0xaa8052),0,0,0,.075,.89,.055,wheel).rotation.x=i*Math.PI/6;
    kit.mesh(kit.box,kit.matte(0x785139),s*.62,.83,-1.34,.10,.10,1.5,cart);
    kit.mesh(kit.box,kit.matte(0xa7794b),s*.62,1.04,0,.12,.46,1.94,cart);
  }
  for(let i=0;i<3;i++)kit.mesh(kit.box,kit.matte(0xc19a66),0,.95,(i-1)*.59,1.0,.32,.52,cart);
  const things=[hero,stack,fruit,buns,cloth,vendor,baker,porter,shopper,teaSeller,visitor,stone,hen,lantern];
  const clock=createStoryClock({settle:CHILD_STEPS.settle,reducedMotion,onSettle(){stack.setScatter(0);hero.travel.jump=hero.travel.wave=hero.travel.bow=hero.travel.walk=hero.travel.weight=0;}});
  const action=createActionClock(5.4,{onEnd(){stack.setScatter(0);hero.travel.bow=hero.travel.jump=hero.travel.walk=hero.travel.weight=0;}});
  const storyTap=createStoryTap({plan:BASKET_TAP,ready:()=>clock.settled&&!hero.busy&&!action.active&&!reducedMotion(),playing:()=>action.active,
    start(){action.start();sound('goods');hero.onTap();},react:()=>stack.onTap()});
  const template=createStoryScene({...metadata.scenes[1],renderScene:scene,position:[0,2.75,5.1],target:[0,1.3,0],intro:CHILD_INTRO,lookUpLimit:55,orbitGround:townGround});
  mergeRigidParts(THREE,scene);
  return template.complete({music: MUSIC.child,tapTargets:[hero,{...stack,cinematic:storyTap.cinematic,onTap:storyTap.onTap},fruit,buns,cloth,vendor,baker,porter,shopper,teaSeller,visitor,stone,hen,lantern].map(toTapTarget),
    update(dt){
      const t=clock.update(dt);
      if(!clock.settled){
        hero.travel.jump=hold(t,CHILD_STEPS.hop,.65);
        const spill=smooth(span(t,[CHILD_STEPS.spill[0],CHILD_STEPS.spill[1]]))*(1-smooth(span(t,CHILD_STEPS.restore)));
        stack.setScatter(spill);
        const approach=smooth(span(t,[4.4,6.0]))*(1-smooth(span(t,[8.7,10.2])));
        Object.assign(hero.travel,{weight:1,x:-.92*approach,z:.12*approach,yaw:-.65*approach,walk:Math.max(hold(t,[4.4,5.3],.55),hold(t,[8.7,9.5],.55))});
        hero.travel.bow=hold(t,[6.0,8.9],.8);hero.travel.wave=hold(t,CHILD_STEPS.wave,.7);
        if(clock.passed(CHILD_STEPS.hop[0]))sound('hero');
        if(clock.passed(CHILD_STEPS.spill[0]))sound('goods');
        if(clock.passed(CHILD_STEPS.restore[0]))sound('magic');
        if(clock.passed(CHILD_STEPS.wave[0]))vendor.onTap();
      }
      if(action.active){const u=action.update(dt);if(action.active){stack.setScatter(smooth(u/1.5)*(1-smooth((u-2.0)/2.5)));const approach=smooth((u-.5)/1.25)*(1-smooth((u-3.8)/1.5));Object.assign(hero.travel,{weight:1,x:-.92*approach,z:.12*approach,yaw:-.65*approach,walk:Math.max(hold(u,[.5,1.1],.5),hold(u,[3.8,4.6],.5))});hero.travel.bow=hold(u,[2.0,4.1],.7);}}
      for(const thing of things)thing.update(dt);
    },
    reset(){clock.reset();action.reset();storyTap.reset();for(const thing of things)thing.reset();}});
}
