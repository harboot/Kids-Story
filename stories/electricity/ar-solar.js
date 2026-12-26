import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { smooth,span } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { createSolarModel } from './solar-model.js';

// Automatic tabletop PV exhibit with the same panel, inverter and lamp.
export function createSolarAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();object.name='AR solar electricity exhibit';
  const kit=createKit(THREE,object),model=createSolarModel(THREE,object,kit,{hitAreas:false});
  const scale=.78/9;object.scale.setScalar(scale);
  createSoftShadow(THREE,object,{radius:[5.1,3.9],opacity:.53,y:.004/scale,name:'AR solar panel shadow'});
  let time=0;
  function update(dt){
    const calm=reducedMotion();
    if(!calm)time=(time+dt)%15;
    const light=calm?1:.14+.86*smooth(span(time,[1,2.8]))*(1-smooth(span(time,[12,14])));
    const power=calm?1:.14+.86*smooth(span(time,[4.2,5.2]))*(1-smooth(span(time,[12,14])));
    model.update(calm?0:dt,{light,power,immediate:calm});
  }
  update(0);mergeRigidParts(THREE,object);
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  return {object,yaw:-.55,update};
}
