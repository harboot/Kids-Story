import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { smooth,span,hold } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { createHouseModel } from './house-model.js';

export function createHouseAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();object.name='AR electricity at home exhibit';
  const kit=createKit(THREE,object),model=createHouseModel(THREE,object,kit,{hitAreas:false,miniature:true});
  model.object.position.y=.36;
  const scale=.88/20.1;object.scale.setScalar(scale);
  createSoftShadow(THREE,object,{radius:[10.55,4.65],opacity:.55,y:.004/scale,name:'AR home electricity shadow'});
  let time=0;
  function update(dt){
    const calm=reducedMotion();if(!calm)time=(time+dt)%17;
    const fade=1-smooth(span(time,[15,16.8])),on=start=>calm?1:smooth(span(time,[start,start+.8]))*fade;
    model.update(calm?0:dt,{meterPower:on(.7),bedroom:on(2),living:on(4.2),kitchen:on(6.5),laundry:on(9),open:calm?0:hold(time,[7.3,8.8],.6),immediate:calm});
  }
  update(0);mergeRigidParts(THREE,object);
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  return {object,yaw:-.15,update};
}
