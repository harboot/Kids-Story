import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createKit } from './props.js';
import { createSavingModel,savingSequence,SAVING_FINAL } from './saving-model.js';

export function createSavingAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();object.name='AR saving energy home';
  const kit=createKit(THREE,object),model=createSavingModel(THREE,object,kit,{hitAreas:false,miniature:true});
  model.object.position.y=.36;
  const scale=.86/12.56;object.scale.setScalar(scale);
  createSoftShadow(THREE,object,{radius:[6.65,4.7],opacity:.55,y:.004/scale,name:'AR saving energy shadow'});
  let time=0;
  function update(dt){
    const calm=reducedMotion();if(!calm)time=(time+dt)%16;
    model.update(calm?0:dt,calm?SAVING_FINAL:savingSequence(time),{immediate:calm});
  }
  update(0);mergeRigidParts(THREE,object);
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  return {object,yaw:-.15,update};
}
