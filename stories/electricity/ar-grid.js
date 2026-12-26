import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { smooth,span } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { createGridModel } from './grid-model.js';

// Whole-grid tabletop display with an automatic power journey.
export function createGridAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();object.name='AR electricity grid exhibit';
  const kit=createKit(THREE,object),model=createGridModel(THREE,object,kit,{hitAreas:false});
  model.object.position.set(-4.5,.20,1.6);
  kit.shapes(object).box(0x90ad9b,0,.10,0,41.8,.20,8.8);
  const scale=.88/41.8;object.scale.setScalar(scale);
  createSoftShadow(THREE,object,{radius:[21.7,5.6],opacity:.54,y:.004/scale,name:'AR electricity grid shadow'});
  let time=0;
  function update(dt){
    const calm=reducedMotion();if(!calm)time=(time+dt)%17;
    const fade=1-smooth(span(time,[14,16]));
    const supply=calm?1:smooth(span(time,[.7,1.7]))*fade,
      transmit=calm?1:smooth(span(time,[3,4]))*fade,
      reduce=calm?1:smooth(span(time,[6.3,7.3]))*fade,
      deliver=calm?1:smooth(span(time,[8,9]))*fade;
    model.update(calm?0:dt,{supply,transmit,reduce,deliver,immediate:calm});
  }
  update(0);mergeRigidParts(THREE,object);
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  return {object,yaw:-.15,update};
}
