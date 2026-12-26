import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { smooth,span } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { createGeneratorModel } from './generator-model.js';

// A self-running tabletop exhibit, demonstrating speed and alternating voltage.
export function createGeneratorAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();object.name='AR generator electricity exhibit';
  const kit=createKit(THREE,object),model=createGeneratorModel(THREE,object,kit,{hitAreas:false});
  const scale=.80/10.2;object.scale.setScalar(scale);
  createSoftShadow(THREE,object,{radius:[6.9,4.8],opacity:.55,y:.004/scale,name:'AR generator shadow'});
  let time=0;
  function update(dt){
    const calm=reducedMotion();if(!calm)time=(time+dt)%15;
    const drive=calm?.88:(.45*smooth(span(time,[.8,2.5]))+.48*smooth(span(time,[5.5,7.2])))*(1-smooth(span(time,[12,14])));
    model.update(calm?0:dt,{driveLevel:drive,fieldFocus:calm?1:.72,immediate:calm});
  }
  update(0);mergeRigidParts(THREE,object);
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  return {object,yaw:-.5,update};
}
