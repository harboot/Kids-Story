import {addGroup} from '../../core/geometry.js';

export function createSwallowGate(THREE,scene,kit,z,{walls=false}={}){
  const {mesh,matte,box,round,facet}=kit;
  const gate=addGroup(THREE,scene,'Gate of swallows',0,0,z);
  const stone=matte(0xb3b6ba),trim=matte(0xe9dac3),metal=matte(0x294e58);
  const gold=matte(0xe1b06b),teal=matte(0x507c7c);
  const lamp=new THREE.MeshLambertMaterial({color:0xffd391,emissive:0x9d5c2f,emissiveIntensity:.52});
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
    if(walls){
      mesh(box,stone,side*10.01,.91,0,9.32,1.82,.78,gate);
      mesh(box,trim,side*10.01,1.88,0,9.38,.17,1.02,gate);
      for(let i=0;i<7;i++)mesh(box,trim,side*(5.51+i*1.39),2.07,0,.57,.31,.87,gate);
    }
    const hinge=addGroup(THREE,gate,'Avenue gate leaf '+side,side*3.43,0,.06);
    leaves.push({hinge,side});
    const curl=new THREE.TorusGeometry(.27,.033,6,16,Math.PI*1.72);
    for(let i=0;i<3;i++){
      const x=-side*(.67+i*1.02);
      mesh(curl,gold,x,2.78,.091,1,1,1,hinge).rotation.z=side*(.3+i*.66);
      mesh(curl,gold,x,2.15,.091,.8,.8,1,hinge).rotation.z=-side*(.3+i*.66);
    }
    for(const face of [-1,1]){
      const sconce=addGroup(THREE,gate,'Gate lantern',x,3.19,face*1.06);
      mesh(box,metal,0,-.26,0,.51,.11,.48,sconce);
      mesh(box,lamp,0,0,0,.34,.42,.33,sconce);
      for(const dx of [-.196,.196])for(const dz of [-.19,.19])
        mesh(box,metal,dx,0,dz,.04,.51,.04,sconce);
      mesh(new THREE.ConeGeometry(.38,.37,4),metal,0,.38,0,1,1,1,sconce).rotation.y=Math.PI/4;
      mesh(round,gold,0,.59,0,.07,.105,.07,sconce);
    }
    for(let i=0;i<9;i++){
      const u=.13+i*.39,h=3.58+.09*i;
      mesh(box,metal,-side*u,h/2,0,.071,h,.082,hinge);
      mesh(new THREE.ConeGeometry(.087,.20,5),gold,-side*u,h+.08,0,1,1,1,hinge);
    }
    for(const y of [.28,1.4,2.52])mesh(box,metal,-side*1.71,y,0,3.4,.10,.16,hinge);
  }
  const segment=(start,end,innerX,innerY,outerX,outerY,depth)=>{
    const shape=new THREE.Shape();
    shape.moveTo(innerX*Math.cos(start),4.12+innerY*Math.sin(start));
    shape.lineTo(outerX*Math.cos(start),4.12+outerY*Math.sin(start));
    shape.lineTo(outerX*Math.cos(end),4.12+outerY*Math.sin(end));
    shape.lineTo(innerX*Math.cos(end),4.12+innerY*Math.sin(end));
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
  };
  for(let i=0;i<17;i++){
    const start=i*Math.PI/17+.006,end=(i+1)*Math.PI/17-.006;
    const stoneWedge=segment(start,end,3.34,2.02,3.95,2.56,1.02);
    mesh(stoneWedge,i%2?stone:trim,0,0,-.51,1,1,1,gate);
    const inlay=segment(start+.007,end-.007,3.76,2.40,3.84,2.47,.035);
    const a=(start+end)/2;
    for(const face of [-1,1]){
      mesh(inlay,gold,0,0,face>0?.522:-.557,1,1,1,gate);
      if(i%2===0)mesh(facet,teal,3.61*Math.cos(a),4.12+2.26*Math.sin(a),face*.562,.085,.085,.043,gate);
    }
  }
  const plaque=addGroup(THREE,gate,'Swallow crest',0,6.57,.59);
  mesh(new THREE.TorusGeometry(.45,.045,6,24),gold,0,0,.086,1,1,1,plaque);
  mesh(facet,metal,0,0,0,.57,.58,.14,plaque);
  mesh(round,gold,0,-.03,.133,.30,.077,.058,plaque).rotation.z=.22;
  for(const side of [-1,1]){
    mesh(round,gold,side*.15,.096,.14,.21,.053,.045,plaque).rotation.z=side*.55;
  }
  return {
    object:gate,
    open(amount){
      for(const {hinge,side} of leaves)hinge.rotation.y=-side*amount*1.47;
    },
  };
}
