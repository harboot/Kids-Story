import {riverCenter,jurassicRiverCenter} from './environment.js';
import {plantGeometry} from './living-environment.js';

// The seven original individuals keep their own local territories, including
// a single designated riverbank visitor. Main adults never translate.
export const TRICERATOPS_BEHAVIORS=Object.freeze([
  {},
  {point:[-11.2,3.6],yaw:-.8,initial:'eat',delay:4.5,activity:'eat'},
  {point:[7.6,-8.2],yaw:.7,initial:'look',delay:1.2,activity:'look'},
  {point:[-7.3,riverCenter(-7.3)+4.75],yaw:Math.PI,initial:'eat',delay:3.6,activity:'drink',duration:6.5},
  {point:[2.0,-9.1],yaw:1.4,initial:'look',delay:2.4,activity:'rest'},
  {point:[12.0,3.8],yaw:1.1,initial:'eat',delay:5.5,activity:'eat'},
  {point:[-6.6,11.0],yaw:-.85,initial:'look',delay:1.8,activity:'rest'},
]);
export const STEGOSAURUS_BEHAVIORS=Object.freeze([
  {},
  {point:[-12.6,4.2],yaw:-.7,initial:'eat',delay:4.1,activity:'eat'},
  {point:[8.3,-8.0],yaw:.5,initial:'look',delay:1.0,activity:'look'},
  {point:[-8.5,jurassicRiverCenter(-8.5)+4.65],yaw:Math.PI,initial:'eat',delay:3.2,activity:'drink',duration:6.5},
  {point:[1.7,-10.3],yaw:1.4,initial:'look',delay:2.8,activity:'rest'},
  {point:[13.4,-.2],yaw:.85,initial:'eat',delay:5.3,activity:'eat'},
  {point:[-7.3,12.8],yaw:-.8,initial:'look',delay:1.5,activity:'rest'},
]);

// Very low-cost edible plant patches at planned foraging destinations.
export function createBehaviorForage(THREE,scene,kit,herd,plans,ground,reach){
  const geo=plantGeometry(THREE,'fern'),mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true});
  for(const [i,p] of plans.entries()){
    if(p.activity!=='eat'||!p.point)continue;
    const scale=herd[i].scale??1,x=p.point[0]+Math.sin(p.yaw)*reach*scale,z=p.point[1]+Math.cos(p.yaw)*reach*scale;
    const m=kit.mesh(geo,mat,x,ground(x,z),z,scale*1.15,scale*1.15,scale*1.15);m.name='Forage patch';
  }
}
