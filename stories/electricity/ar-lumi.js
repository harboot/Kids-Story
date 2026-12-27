import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createLumi } from './lumi.js';
import { createKit } from './props.js';
import { createStorySound } from './audio.js';

// A single original character, roughly 40 cm tall, with no landscape or base.
export function createLumiAR({THREE,reducedMotion=()=>false,audio}){
  const object=new THREE.Group();object.name='AR Lumi';
  const lumi=createLumi(THREE,object,createKit(THREE,object),{x:0,z:0});
  const scale=.24;object.scale.setScalar(scale);
  const shadow=createSoftShadow(THREE,object,{radius:[.81,.59],opacity:.53,y:.004/scale,name:'AR Lumi shadow'});
  const sound=createStorySound(audio);
  function update(dt){
    lumi.update(reducedMotion()?0:dt);
    shadow.setHeight(lumi.lift/.22);
  }
  function tap(raycaster){
    object.updateWorldMatrix(true,true);
    // Picking remains available when switched off; tapping the floor does nothing.
    if(!raycaster.intersectObject(lumi.hit,false).length)return false;
    lumi.setPower(!lumi.powered);
    sound(lumi.powered?'robot':'outage');update(0);
    return true;
  }
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  update(0);
  return {object,yaw:0,update,tap};
}
