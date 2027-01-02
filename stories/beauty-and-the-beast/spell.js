import {addGroup} from '../../core/geometry.js';
import {createVillagePerson} from './characters.js';

// The prince stands inside the Beast's own object: both forms share one place, one tap area and one
// shadow, and the same coat, waistcoat and medallion (looks.js `prince`, royal.js).
export function spell(THREE,scene,kit,beast){
  const prince=createVillagePerson(THREE,scene,kit,'prince',{x:0,z:0,yaw:0});
  beast.object.add(prince.object);
  const {mesh,round,matte}=kit,head=prince.rig.joints.get('head'),gold=matte(0xe3b45f);
  const s=prince.headScale,crown=addGroup(THREE,head,'Open golden crown',0,.222*s,-.006*s);
  crown.rotation.x=-.08;
  mesh(new THREE.TorusGeometry(.112*s,.012*s,7,26),gold,0,0,0,1,.94,1,crown).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=.111*s*Math.sin(a),z=.104*s*Math.cos(a);
    mesh(new THREE.ConeGeometry(.026*s,.062*s,5),gold,x,.034*s,z,1,1,1,crown);
    mesh(round,gold,x,.068*s,z,.011*s,.011*s,.011*s,crown);
    if(i%2===0)mesh(kit.facet,matte(0xb27baf),1.1*x,.006*s,1.1*z,.013*s,.017*s,.011*s,crown);
  }
  const halo=addGroup(THREE,scene,'Spell sparks');
  const light=new THREE.MeshBasicMaterial({color:0xffdf88});
  for(let i=0;i<72;i++){
    const a=i*2.4,r=.72+.16*Math.sin(i*1.7);
    mesh(kit.facet,light,r*Math.sin(a),1.65*Math.sin(i*.27),r*Math.cos(a),.063,.17,.063,halo);
  }
  const veil=new THREE.MeshBasicMaterial({color:0xfff2bc,transparent:true,opacity:0,depthWrite:false});
  mesh(round,veil,0,0,0,.96,1.74,.96,halo);
  function update(dt,changed,power,t){
    Object.assign(prince.travel,beast.travel);
    prince.update(dt);
    const {x,y,z}=beast.object.position;
    // Both forms share the same interactive root and shadow.
    prince.object.position.set(0,0,0);
    prince.object.rotation.set(0,0,0);
    prince.object.visible=changed;beast.rig.root.visible=!changed;
    halo.visible=power>.001;halo.position.set(x,y+1.5,z);halo.rotation.y=t*2.2;
    halo.scale.setScalar(.3+.75*power);veil.opacity=power**3;
  }
  function reset(){prince.reset();update(0,false,0,0);}
  reset();
  return {prince,halo,update,reset};
}
