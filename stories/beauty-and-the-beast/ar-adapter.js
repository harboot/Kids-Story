import {addGroup} from '../../core/geometry.js';
import {createSceneKit} from '../../core/scene-kit.js';
import {createSoftShadow} from '../../core/ar/ar-shadow.js';
import {mergeColoredParts} from '../../core/merge-parts.js';
import {between} from '../../core/story-watch.js';
import {createRoyal} from './royal.js';

export function createBeautyAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();
  const figure=addGroup(THREE,object,'Beast model');
  figure.scale.setScalar(.34);
  const kit=createSceneKit(THREE,figure,{flatShading:true});
  const beast=createRoyal(THREE,figure,kit,'beast',{x:0,z:0,yaw:0},undefined,{ceremonial:true});
  beast.hit.removeFromParent();
  beast.hit.geometry.dispose();
  beast.hit.material.dispose();
  createSoftShadow(THREE,object,{name:'AR Beast shadow',radius:[.26,.17]});

  const sparks=addGroup(THREE,figure,'Medallion glimmer',0,1.87,.39);
  const glow=new THREE.MeshLambertMaterial({color:0xffdfa1,emissive:0xc89144});
  for(let i=0;i<14;i++){
    const angle=i*2.4;
    kit.mesh(kit.facet,glow,.52*Math.sin(angle),.57*Math.cos(angle),.09*Math.sin(i),.032,.052,.032,sparks);
  }
  let time=0,age=3;
  function update(dt){
    const calm=reducedMotion();
    time+=dt*(calm?.45:1);
    age+=dt;
    const greeting=between(age,0,2.5,.8);
    Object.assign(beast.travel,{weight:1,bow:calm?0:.5*greeting,wave:calm?0:.72*greeting});
    beast.update(dt*(calm?.45:1));
    sparks.visible=greeting>.001;
    sparks.rotation.z=calm?0:time*.62;
    sparks.scale.setScalar(calm?1:.35+.65*greeting);
  }
  function tap(raycaster){
    object.updateWorldMatrix(true,true);
    if(!raycaster.intersectObject(beast.object,true).length)return false;
    if(age>=2.5)age=0;
    return true;
  }
  mergeColoredParts(THREE,figure);
  figure.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  update(0);
  return {object,yaw:0,update,tap};
}
