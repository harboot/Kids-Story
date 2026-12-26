import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { smooth, span } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { createHydroModel } from './hydro-model.js';

// 72 cm working tabletop cutaway, silent and automatic.
export function createHydroAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();object.name='AR hydropower station';
  const kit=createKit(THREE,object),model=createHydroModel(THREE,object,kit,{hitAreas:false});
  const scale=.72/8.2;object.scale.setScalar(scale);
  createSoftShadow(THREE,object,{radius:[4,4.5],opacity:.56,y:.004/scale,name:'AR hydropower shadow'});
  let time=0;
  function update(dt){
    time=(time+dt)%15;
    const gate=reducedMotion()?1:smooth(span(time,[1,2]))*(1-smooth(span(time,[12,13])));
    const flow=reducedMotion()?1:smooth(span(time,[2,3.2]))*(1-smooth(span(time,[12.5,14])));
    const power=reducedMotion()?1:smooth(span(time,[4.5,5.4]))*(1-smooth(span(time,[13,14.5])));
    model.update(reducedMotion()?0:dt,{gateOpen:gate,flow,power,immediate:reducedMotion()});
  }
  update(0);mergeRigidParts(THREE,object);
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  return {object,yaw:-.6,update};
}
