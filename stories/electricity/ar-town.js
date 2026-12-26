import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { smooth,span } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { createTownModel } from './town-model.js';

// Tabletop district. Lamps, windows, traffic and fountain start automatically.
export function createTownAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();object.name='AR electric town exhibit';
  const kit=createKit(THREE,object),model=createTownModel(THREE,object,kit,{hitAreas:false,miniature:true});
  kit.shapes(object).box(0x9db19b,0,.10,-.2,38.5,.20,28.7);model.object.position.y=.24;
  const scale=.88/38.5;object.scale.setScalar(scale);
  createSoftShadow(THREE,object,{radius:[20.2,15.25],opacity:.54,y:.004/scale,name:'AR town shadow'});
  let time=0;
  function update(dt){
    const calm=reducedMotion();if(!calm)time=(time+dt)%16;
    const fade=1-smooth(span(time,[13.4,15.4]));
    const street=calm?1:smooth(span(time,[.8,1.7]))*fade,buildings=calm?1:smooth(span(time,[3,4]))*fade,
      trafficPower=calm?1:smooth(span(time,[5.1,6]))*fade,pump=calm?1:smooth(span(time,[7.2,8.2]))*fade;
    model.update(calm?0:dt,{street,buildings,trafficPower,pump,immediate:calm});
  }
  update(0);mergeRigidParts(THREE,object);
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  return {object,yaw:-.25,update};
}
