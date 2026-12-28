import {addGroup} from '../../core/geometry.js';
import {createHitBox} from '../../core/story-scene.js';
import {between} from '../../core/story-watch.js';
import {castle} from './castle.js';
import {woodland} from './forest.js';

export const GATE_Z=-4;
export const CASTLE_Z=-42;

export function gateGround(x,z){
  const side=Math.abs(x);
  if(Math.abs(z-GATE_Z)<1.05&&side>=3.38&&side<=5.38)return 8;
  if(Math.abs(z-GATE_Z)<.50&&side>5.38&&side<15)return 2.1;
  if(z<CASTLE_Z+1&&z>CASTLE_Z-8&&side<9)return 12;
  return Math.hypot(x,z)>16?7:0;
}

export function estateGate(THREE,scene,kit,sound){
  woodland(THREE,scene,kit,false,{avenue:true});
  const {mesh,matte,box,round,facet}=kit;
  const keep=castle(THREE,scene,kit,CASTLE_Z);
  keep.object.scale.setScalar(1.18);
  const gate=addGroup(THREE,scene,'Gate of swallows',0,0,GATE_Z);
  const stone=matte(0xb3b6ba),trim=matte(0xe9dac3),metal=matte(0x294e58);
  const gold=matte(0xe1b06b),tile=matte(0xcbbaa2);
  const road=addGroup(THREE,scene,'Castle avenue');
  mesh(box,tile,0,.016,-18,6.4,.028,55,road);
  for(let i=0;i<48;i++){
    const z=5-i*.99;
    for(const side of [-1,1]){
      mesh(box,trim,side*3.12,.046,z,.24,.09,.94,road);
      mesh(box,matte(i%3?0xb8ada3:0xd7c8b2),side*1.54,.035,z,3.02,.017,.96,road);
    }
  }
  const leaves=[];
  for(const side of [-1,1]){
    const x=side*4.32;
    mesh(box,stone,x,2.5,0,1.76,5,1.82,gate);
    for(const y of [.21,.62,4.62,5])mesh(box,trim,x,y,0,2.08,.23,2.03,gate);
    for(let i=0;i<6;i++){
      const y=1.02+i*.58,u=(i%2?.35:-.35)*side;
      mesh(box,trim,x+u,y,.925,.75,.072,.08,gate);
    }
    mesh(new THREE.ConeGeometry(.91,1.65,8),metal,x,5.86,0,1,1,1,gate);
    mesh(round,gold,x,6.8,0,.19,.32,.19,gate);
    mesh(box,stone,side*10.01,.91,0,9.32,1.82,.78,gate);
    mesh(box,trim,side*10.01,1.88,0,9.38,.17,1.02,gate);
    for(let i=0;i<7;i++)mesh(box,trim,side*(5.51+i*1.39),2.07,0,.57,.31,.87,gate);
    const hinge=addGroup(THREE,gate,'Avenue gate leaf '+side,side*3.43,0,.06);
    leaves.push({hinge,side});
    for(let i=0;i<9;i++){
      const u=.13+i*.39,h=3.58+.09*i;
      mesh(box,metal,-side*u,h/2,0,.071,h,.082,hinge);
      mesh(new THREE.ConeGeometry(.087,.20,5),gold,-side*u,h+.08,0,1,1,1,hinge);
    }
    for(const y of [.28,1.4,2.52])mesh(box,metal,-side*1.71,y,0,3.4,.10,.16,hinge);
  }
  for(let i=0;i<=16;i++){
    const a=Math.PI*i/16;
    const arch=mesh(box,i%2?stone:trim,3.64*Math.cos(a),4.12+2.27*Math.sin(a),0,.76,.55,1.02,gate);
    arch.rotation.z=Math.atan2(2.27*Math.cos(a),-3.64*Math.sin(a));
  }
  const plaque=addGroup(THREE,gate,'Swallow crest',0,6.57,.59);
  mesh(facet,metal,0,0,0,.57,.58,.14,plaque);
  mesh(round,gold,0,-.03,.133,.30,.077,.058,plaque).rotation.z=.22;
  for(const side of [-1,1]){
    mesh(round,gold,side*.15,.096,.14,.21,.053,.045,plaque).rotation.z=side*.55;
  }
  const hedges=addGroup(THREE,scene,'Avenue cypresses');
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const x=side*(6+i*.075),z=-8-i*2.43,h=2.8+.37*(i%3);
      mesh(box,matte(0x715c51),x,.64,z,.23,1.28,.23,hedges);
      mesh(round,matte(i%2?0x42766a:0x568772),x,1.74,z,.68,h*.57,.67,hedges);
    }
  }
  const lamp=addGroup(THREE,scene,'Road lantern',-3.56,0,1.6);
  const light=new THREE.MeshLambertMaterial({color:0xffdaa1,emissive:0xfbbb59,emissiveIntensity:.42});
  mesh(box,metal,0,1.09,0,.155,2.18,.155,lamp);
  mesh(box,light,0,2.25,0,.36,.48,.36,lamp);
  for(const y of [.12,2.00,2.51])mesh(box,metal,0,y,0,.49,.13,.49,lamp);
  mesh(new THREE.ConeGeometry(.33,.29,4),gold,0,2.68,0,1,1,1,lamp).rotation.y=Math.PI/4;
  let gateAge=4,lampAge=4;
  const gateTap=()=>{if(gateAge>=2.5){gateAge=0;sound('greet');}};
  return {
    opening:.3,
    react:gateTap,
    targets:[
      {id:'estate-gate',object:gate,hit:createHitBox(THREE,gate,{radius:1.9,y:1.65}),onTap:gateTap},
      {id:'road-lantern',object:lamp,hit:createHitBox(THREE,lamp,{radius:.7,y:1.75}),
        onTap(){if(lampAge>=2.5){lampAge=0;sound('hello');}}},
    ],
    update(dt,t,playing){
      const extra=between(gateAge+=dt,0,2.5,.8);
      const open=playing?this.opening:Math.max(this.opening,extra);
      for(const {hinge,side} of leaves)hinge.rotation.y=-side*open*1.47;
      light.emissiveIntensity=.42+1.4*between(lampAge+=dt,0,2.5,.84);
    },
    reset(){gateAge=lampAge=4;this.opening=.3;},
  };
}
