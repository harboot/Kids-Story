import {createStoryScene,toTapTarget} from '../../core/story-scene.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {mergeRigidParts} from '../../core/merge-parts.js';
import {batchDinosaurSurfaces} from './dinosaur-geometry.js';
import {createTyrannosaurus} from './tyrannosaurus.js';
import {createExplorer} from './explorer.js';
import {createRexHabitat,rexHeight,rexRiverCenter,rexRiverWidth} from './rex-habitat.js';
import {revealIntro,dinosaurCameraPose} from './dinosaur-engine.js';
import {createTyrannosaurusFilm} from './tyrannosaurus-watch.js';
import {createDinosaurBehavior} from './dinosaur-behavior.js';
import {createStorySound} from './audio.js';
import {createDinosaurAmbient} from './ambient.js';
import {MUSIC} from './music.js';
import {batchStaticVegetation} from './prehistoric-plants.js';
import {metadata} from './metadata.js';

export const REX_EXPLORER=[5.65,rexHeight(5.65,-2.4),-2.4];
export const REX_POSE=dinosaurCameraPose({position:[17.0,5.85,8.8],target:[0,2.75,0]});
export const REX_INTRO=revealIntro([REX_EXPLORER[0],1.05,REX_EXPLORER[2]],REX_POSE);
export const REX_HERD=Object.freeze([
  {id:'tyrannosaurus',yaw:.12},
  {id:'tyrannosaurus-west',position:[-14,0,1],yaw:-.95,scale:.81,phase:1.6,build:1.04,headSize:.98,detail:.65,palette:[0xa18562,0xd3c29b,0x665541,0xb69d79]},
  {id:'tyrannosaurus-west-young',position:[-19.5,0,-10.9],yaw:-1.05,scale:.43,phase:3.2,build:.85,headSize:.83,legBuild:.78,detail:.65,palette:[0x9c9b64,0xd3c999,0x65704d,0xb5a878]},
  {id:'tyrannosaurus-river',position:[-8.7,0,-11.2],yaw:Math.PI,scale:.76,phase:4.9,build:1.01,headSize:1.02,detail:.65,palette:[0x707f65,0xc6c2a0,0x475745,0xa99a78]},
  {id:'tyrannosaurus-north',position:[7,0,-13.5],yaw:2.2,scale:.66,phase:6.1,build:.97,headSize:.91,detail:.65,palette:[0x92846d,0xd6c4a4,0x62564a,0xb9aa8a]},
  {id:'tyrannosaurus-east',position:[16.5,0,-7],yaw:1.1,scale:.80,phase:7.5,build:1.03,headSize:1.02,detail:.65,palette:[0x858f72,0xc9c3a1,0x4e6050,0xb39e72]},
  {id:'tyrannosaurus-east-young',position:[25.3,0,4.4],yaw:1.2,scale:.47,phase:8.9,build:.87,headSize:.85,legBuild:.81,detail:.65,palette:[0xad9669,0xdfcfaa,0x74624a,0xc6a87d]},
]);
export const REX_PLANS=Object.freeze([
  {},
  {point:[-18.4,2.7],yaw:-.95,initial:'look',delay:4.0,activity:'eat'},
  {point:[-23,-10.1],yaw:-1.05,initial:'look',delay:5.0,activity:'eat'},
  {point:[-8.8,rexRiverCenter(-8.8)+rexRiverWidth(-8.8)+1.35],yaw:Math.PI,initial:'look',delay:3.4,activity:'drink',duration:6.6},
  {point:[8.7,-15.7],yaw:2.2,initial:'look',delay:4.9,activity:'rest'},
  {point:[20,-8.8],yaw:1.1,initial:'look',delay:5.6,activity:'eat'},
  {point:[28.0,1.8],yaw:1.2,initial:'look',delay:6.1,activity:'eat'},
]);
// Individual feeding territories; no assertion that adult T. rex hunted in packs.
export function rexFoodSites(){
  return REX_HERD.map((o,i)=>{
    const p=REX_PLANS[i];if(i&&p.activity!=='eat')return null;
    const [x,,z]=o.position??[0,0,0],at=p.point??[x,z],s=o.scale??1,a=p.yaw??o.yaw??0;
    return {x:at[0],z:at[1],foodX:at[0]+Math.sin(a)*3.20*s,foodZ:at[1]+Math.cos(a)*3.20*s,scale:s};
  });
}
export function createTyrannosaurusScene({THREE,scene,audio}){
  const kit=createSceneKit(THREE,scene,{flatShading:true}),meta=metadata.scenes.find(s=>s.id==='tyrannosaurus');
  const template=createStoryScene({...meta,renderScene:scene,...REX_POSE,orbitGround:rexHeight,lookUpLimit:82});
  const foods=rexFoodSites(),clearSpots=REX_HERD.flatMap((o,i)=>{
    const [x,,z]=o.position??[0,0,0],p=REX_PLANS[i].point??[x,z],s=o.scale??1;
    return Array.from({length:7},(_,j)=>[x+(p[0]-x)*j/6,z+(p[1]-z)*j/6,4.4*s]);
  });
  clearSpots.push([REX_EXPLORER[0],REX_EXPLORER[2],1.6],...foods.filter(Boolean).map(p=>[p.foodX,p.foodZ,1.3*p.scale]));
  const habitat=createRexHabitat(THREE,scene,kit,{clearSpots}),sound=createStorySound(audio),portions=[];
  for(const [i,p] of foods.entries()){
    if(!p)continue;
    const g=new THREE.Group();g.name='Dry-bank food portion';g.position.set(p.foodX,rexHeight(p.foodX,p.foodZ)+.20*p.scale,p.foodZ);g.scale.setScalar(p.scale);scene.add(g);
    // Muted, stylized food and a small pale bone; no carcass or blood.
    kit.mesh(kit.facet,kit.matte(0x876644),0,.11,0,.48,.26,.41,g);
    kit.mesh(kit.round,kit.matte(0xc7bda0),.34,.07,.03,.25,.09,.10,g);portions.push({g,i});
  }
  const dinosaurs=REX_HERD.map((o,i)=>{
    const [x,,z]=o.position??[0,0,0];
    return createTyrannosaurus(THREE,scene,kit,sound,{...o,position:[x,rexHeight(x,z),z],feedingSite:foods[i]});
  });
  const behavior=createDinosaurBehavior(dinosaurs,REX_PLANS,{ground:rexHeight,explorer:REX_EXPLORER,riverCenter:rexRiverCenter,spacing:5.0,explorerGap:4.5,range:34,speedScale:1.65,strideScale:.57});
  for(const d of dinosaurs)d.update(0);
  const flyer=scene.getObjectByName('Passing pterosaur'),human=createExplorer(THREE,scene,kit,REX_EXPLORER,{flyer,mainHeight:4.8});
  const ambient=createDinosaurAmbient(audio,{behavior,weather:habitat.weather,explorer:human,riverCenter:rexRiverCenter,flyer,callType:'callRex'});
  // Watch reconstructs the ancient world without present-day people.
  function resetPose(){
    ambient.reset();for(const dino of dinosaurs)dino.reset();behavior.reset();
    for(const dino of dinosaurs){dino.object.visible=true;dino.update(0);}
    for(const {g} of portions)g.visible=true;
    human.reset();human.object.visible=true;habitat.reset();
  }
  const film=createTyrannosaurusFilm({start(){
    resetPose();human.object.visible=false;
    for(const dino of dinosaurs.slice(1))dino.object.visible=false;
    for(const {g,i} of portions)if(i!==0)g.visible=false;
  },animal:dinosaurs[0],ground:rexHeight});
  for(const d of dinosaurs)batchDinosaurSurfaces(THREE,d.object);
  batchStaticVegetation(THREE,scene);mergeRigidParts(THREE,scene);
  return {...template.complete({music:MUSIC.tyrannosaurus,tapTargets:[...dinosaurs.map(d=>({...d,onTap:()=>behavior.tap(d.id)})),human].map(toTapTarget),
    update(dt){habitat.update(dt);if(!film.playing)behavior.update(dt,habitat.weather);for(const d of dinosaurs)d.update(dt);for(const {g,i} of portions)g.visible=(!film.playing||i===0)&&!dinosaurs[i].object.getObjectByName('Food morsel').visible;if(!film.playing)human.update(dt,behavior.states,habitat.weather);},
    unload(){ambient.stop();},reset(){film.reset();resetPose();}}),
    watch:film,behavior,weather:habitat.weather,explorer:human,ambient,descriptionPages:meta.descriptionPages,
    humanView:{targetId:human.id,object:human.object,position:[REX_EXPLORER[0],REX_EXPLORER[1]+1.59,REX_EXPLORER[2]],target:REX_POSE.target}};
}
