import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { smooth,span } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { createSteamModel } from './steam-model.js';

// Automatic miniature enclosed-cycle steam exhibit, using the same story model.
export function createSteamAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();object.name='AR steam electricity exhibit';
  const kit=createKit(THREE,object),model=createSteamModel(THREE,object,kit,{hitAreas:false});
  const scale=.80/12.5;object.scale.setScalar(scale);
  createSoftShadow(THREE,object,{radius:[6.7,3.7],opacity:.55,y:.004/scale,name:'AR steam station shadow'});
  let time=0;
  function update(dt){
    const calm=reducedMotion();if(!calm)time=(time+dt)%16;
    const fade=1-smooth(span(time,[13,15]));
    const heat=calm?1:smooth(span(time,[.6,1.8]))*fade,
      flow=calm?1:smooth(span(time,[2.4,3.7]))*fade,
      power=calm?1:smooth(span(time,[5.7,6.7]))*fade,
      cooling=calm?1:smooth(span(time,[7.2,8.2]))*fade;
    model.update(calm?0:dt,{heat,flow,power,cooling,immediate:calm});
  }
  update(0);mergeRigidParts(THREE,object);
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  return {object,yaw:-.45,update};
}
