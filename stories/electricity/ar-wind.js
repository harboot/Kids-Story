import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { smooth,span } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { createWindTurbine,WIND_DIMENSIONS } from './wind-model.js';

// About 80 cm tall: an automatically running direct-drive teaching turbine.
export function createWindAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();object.name='AR wind turbine';
  const kit=createKit(THREE,object),turbine=createWindTurbine(THREE,object,kit,{hitAreas:false});
  const scale=.80/(WIND_DIMENSIONS.hub+.05+WIND_DIMENSIONS.radius);object.scale.setScalar(scale);
  createSoftShadow(THREE,object,{radius:[1.8,1.8],opacity:.55,y:.004/scale,name:'AR wind turbine shadow'});
  let time=0;
  function update(dt){
    const calm=reducedMotion();
    if(!calm)time=(time+dt)%15;
    const wind=calm?.85:smooth(span(time,[.8,2.5]))*(1-smooth(span(time,[12,14])));
    const power=calm?1:smooth(span(time,[4.6,5.5]))*(1-smooth(span(time,[12,13])));
    turbine.update(calm?0:dt,{wind,power,immediate:calm});
  }
  update(0);mergeRigidParts(THREE,object);
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  return {object,yaw:.55,update};
}
