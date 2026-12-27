import {createSceneKit} from '../../core/scene-kit.js';
import {createSoftShadow} from '../../core/ar/ar-shadow.js';
import {mergeColoredParts} from '../../core/merge-parts.js';
import {between} from '../../core/story-watch.js';
import {createVillagePerson} from './characters.js';
import {createRoyal} from './royal.js';
import {spell} from './spell.js';

export function createBeautyAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group(),figures=new THREE.Group();
  object.add(figures);figures.scale.setScalar(.34);
  const kit=createSceneKit(THREE,figures,{flatShading:true});
  const belle=createVillagePerson(THREE,figures,kit,'belle',{x:-.77,z:0,yaw:.18});
  const beast=createRoyal(THREE,figures,kit,'beast',{x:.77,z:0,yaw:-.18});
  const magic=spell(THREE,figures,kit,beast);
  for(const actor of [belle,beast,magic.prince]){
    actor.hit.removeFromParent();actor.hit.geometry.dispose();actor.hit.material.dispose();
  }
  for(const [name,x,r] of [['Belle',-.77,.21],['Beast',.77,.25]]){
    createSoftShadow(THREE,object,{name:'AR '+name+' shadow',x:x*.34,radius:[r,.15]});
  }
  let age=3,changed=false,swapped=true,time=0;
  function update(dt){
    const calm=reducedMotion(),step=dt*(calm?.48:1);
    time+=step;age+=dt;
    if(!swapped&&age>=1){changed=!changed;swapped=true;}
    belle.update(step);beast.update(step);
    magic.update(step,changed,calm?0:between(age,0,2,.94),time);
  }
  function tap(raycaster){
    object.updateWorldMatrix(true,true);
    const target=changed?magic.prince:beast;
    const hits=raycaster.intersectObjects([belle.object,target.object],true);
    const hit=hits.find(({object:part})=>{
      for(let p=part;p;p=p.parent)if(!p.visible)return false;
      return true;
    });
    if(!hit)return false;
    for(let p=hit.object;p;p=p.parent){
      if(p===belle.object){belle.onTap();return true;}
    }
    if(age>=2){
      if(reducedMotion())changed=!changed;
      else {age=0;swapped=false;}
      update(0);
    }
    return true;
  }
  mergeColoredParts(THREE,figures);
  figures.traverse(n=>{if(n.isMesh){n.castShadow=false;n.receiveShadow=false;}});
  update(0);
  return {object,yaw:0,update,tap};
}
