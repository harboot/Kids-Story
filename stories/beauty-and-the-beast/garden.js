import {addGroup} from '../../core/geometry.js';
import {createHitBox} from '../../core/story-scene.js';
import {between} from '../../core/story-watch.js';
import {woodland} from './forest.js';
import {castle} from './castle.js';
import {createSwallowGate} from './swallow-gate.js';

export function rose(THREE,parent,{mesh,round,matte},name,x,y,z,petals=8){
  const flower=addGroup(THREE,parent,name,x,y,z),green=matte(0x336347);
  mesh(new THREE.CylinderGeometry(.018,.021,.56,6),green,0,.1,0,1,1,1,flower);
  for(const s of [-1,1])mesh(round,green,s*.074,.11+s*.05,0,.055,.12,.034,flower).rotation.z=-s*.84;
  for(let i=0;i<petals;i++){
    const a=i*2.4,r=.11-i*.012;
    mesh(round,matte([0xa51c4a,0xd33759,0xff7180][i%3]),r*Math.sin(a),.37+i*.012,r*Math.cos(a),.087,.119,.07,flower).rotation.z=-.4*Math.sin(a);
  }
  return flower;
}
export function garden(THREE,scene,kit,sound,{fading=false,sideView=false,entry=false,expandable=false}={}){
  const thinForest=woodland(THREE,scene,kit,false,{openGarden:expandable});
  const keep=castle(THREE,scene,kit,sideView?-23:-14),{mesh,round,box,matte}=kit;
  if(sideView){
    keep.object.position.x=-6.6;
    keep.object.rotation.y=-.95;
  }
  const stone=matte(0xc4b9ac),leaf=matte(0x336453);
  const gate=entry?createSwallowGate(THREE,scene,kit,-10.2):null;
  if(gate)gate.object.scale.setScalar(.86);
  const beds=addGroup(THREE,scene,'Rose parterre');
  for(let i=0;i<24;i++){
    if(i%6===0)continue;
    const a=i*Math.PI/12,x=5.6*Math.sin(a),z=5.6*Math.cos(a);
    mesh(box,stone,x,.16,z,1.42,.32,.87,beds).rotation.y=a;
    mesh(round,leaf,x,.43,z,.96,.52,.64,beds).rotation.y=a;
    for(let j=0;j<7;j++)mesh(kit.facet,matte(j%2?0xf39a97:0xc13359),x+.53*Math.sin(j*2.4),.75+.19*Math.sin(j),z+.4*Math.cos(j*2.4),.15,.15,.15,beds);
  }
  const fence=addGroup(THREE,scene,'Small rose garden fence');
  const railPost=new THREE.CylinderGeometry(.15,.21,1.15,8);
  function ring(parent,radius,count){
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count,x=radius*Math.sin(a),z=radius*Math.cos(a);
      if(i%(count/4)===0)continue;
      mesh(railPost,stone,x,.575,z,1,1,1,parent);
      mesh(round,stone,x,1.23,z,.24,.24,.24,parent);
      mesh(box,stone,x,1,z,radius*2*Math.PI/count+.03,.12,.16,parent).rotation.y=a;
    }
  }
  ring(fence,10,36);
  if(gate)gate.open(0);
  const extension=expandable?addGroup(THREE,scene,'Expanded rose garden'):null;
  if(extension){
    ring(extension,17.3,52);
    const sandstone=matte(0xe2c7a0);
    for(const side of [-1,1]){
      mesh(box,sandstone,side*9.2,.019,4.2,2.78,.038,17.5,extension);
      for(let i=0;i<8;i++){
        const x=side*(11.5+.43*Math.sin(i)),z=-3.8+2.18*i;
        mesh(box,stone,x,.16,z,2.37,.31,1.36,extension);
        mesh(round,leaf,x,.43,z,1.06,.57,.77,extension);
        for(let j=0;j<11;j++){
          const a=j*2.4;
          mesh(kit.facet,matte(j%2?0xff9094:0xc53264),x+.89*Math.sin(a),.68+.20*Math.sin(j),z+.56*Math.cos(a),.16,.17,.14,extension);
        }
      }
    }
  }
  const urn=addGroup(THREE,scene,'Rose urn',-1.65,0,.25);
  for(const [y,r,b,h] of [[.09,.36,.42,.18],[.31,.24,.32,.3],[.58,.54,.19,.4],[.79,.58,.58,.085]])
    mesh(new THREE.CylinderGeometry(r,b,h,16),stone,0,y,0,1,1,1,urn);
  mesh(round,leaf,0,.83,0,.54,.24,.54,urn);
  if(!fading)for(let i=0;i<5;i++)rose(THREE,urn,kit,'Pink bud '+i,.35*Math.sin(i*1.26),.84,.35*Math.cos(i*1.26)).scale.setScalar(.7);
  const bloom=rose(THREE,scene,kit,'Gift rose',-1.65,1.06,.25,fading?0:8),base=bloom.position.clone(),hand=new THREE.Vector3();
  let age=4,light=4;
  function react(){age=0;sound('hello');}
  function expand(value){
    if(!extension)return;
    extension.visible=value;
    fence.visible=!value;
    thinForest(value);
  }
  return {react,gate,expand,targets:[
    {id:'rose',object:urn,hit:createHitBox(THREE,urn,{radius:.77,y:.89}),onTap:react},
    {id:'castle',object:keep.object,hit:createHitBox(THREE,keep.object,{radius:3,y:3}),onTap(){light=0;sound('greet');}},
  ],reset(){age=light=4;this.pick=0;this.holder=null;},update(dt){
    const u=between(age+=dt,0,2.5,.85);
    keep.light(between(light+=dt,0,2.5,.9));
    bloom.position.copy(base);bloom.scale.setScalar(1+u*.38);bloom.rotation.y=u*2;
    if(this.holder){
      this.holder.rig.sockets.get('leftHand').getWorldPosition(hand);
      bloom.position.lerp(hand,this.pick);
    }
  }};
}
