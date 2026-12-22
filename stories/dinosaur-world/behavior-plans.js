import {riverCenter,jurassicRiverCenter} from './environment.js';
import {plantGeometry} from './living-environment.js';

// Two travelling family pairs share each scene with three independent adults.
// Parallel routes leave room for tails and preserve the stationary camera anchor.
export const TRICERATOPS_BEHAVIORS=Object.freeze([
  {},
  {point:[-11.2,3.6],yaw:-.8,initial:'look',delay:4.5,activity:'eat',family:'west',leader:true},
  {point:[12,-1],yaw:1.1,initial:'look',delay:5.5,activity:'eat',family:'east'},
  {point:[-7.3,riverCenter(-7.3)+4.75],yaw:Math.PI,initial:'eat',delay:3.6,activity:'drink',duration:6.5},
  {point:[2.0,-9.1],yaw:1.4,initial:'look',delay:2.4,activity:'rest'},
  {point:[12.0,3.8],yaw:1.1,initial:'look',delay:5.5,activity:'eat',family:'east',leader:true},
  {point:[-11,8.7],yaw:-.8,initial:'look',delay:4.5,activity:'eat',family:'west'},
]);
export const STEGOSAURUS_BEHAVIORS=Object.freeze([
  {},
  {point:[-12.6,4.2],yaw:-.7,initial:'look',delay:4.1,activity:'eat',family:'west',leader:true},
  {point:[8.8,-1],yaw:.85,initial:'look',delay:5.3,activity:'eat',family:'east'},
  {point:[-8.5,jurassicRiverCenter(-8.5)+4.65],yaw:Math.PI,initial:'eat',delay:3.2,activity:'drink',duration:6.5},
  {point:[1.7,-10.3],yaw:1.4,initial:'look',delay:2.8,activity:'rest'},
  {point:[13.4,-.2],yaw:.85,initial:'look',delay:5.3,activity:'eat',family:'east',leader:true},
  {point:[-11.5,9.5],yaw:-.7,initial:'look',delay:4.1,activity:'eat',family:'west'},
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

// Clear the swept route, not only its endpoints, before placing scenery.
export function behaviorClearSpots(herd,plans){
  return plans.flatMap((plan,i)=>{
    if(!plan.point)return [];
    const [x,,z]=herd[i].position, [tx,tz]=plan.point;
    const n=Math.max(1,Math.ceil(Math.hypot(tx-x,tz-z)/1.5));
    return Array.from({length:n+1},(_,j)=>[x+(tx-x)*j/n,z+(tz-z)*j/n,1.8*(herd[i].scale??1)]);
  });
}
