import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';

// Food and instruments unique to the dinner, built on the shared cottage table.
export function createDinnerProps(THREE,scene,kit,table,sound){
  const {mesh,matte,box,round}=kit;
  const platter=addGroup(THREE,table,'Dinner feast',0,.88,0);
  mesh(new THREE.CylinderGeometry(.37,.33,.065,16),matte(0xbd9164),-.44,.035,0,1,1,.72,platter);
  for(let i=0;i<4;i++){
    const loaf=mesh(round,matte(i%2?0xbc7b43:0xd79a59),-.67+i*.145,.12,.03,.095,.09,.145,platter);
    loaf.rotation.y=.3*i;
    mesh(box,matte(0xf0c686),-.67+i*.145,.193,.03,.085,.014,.025,platter).rotation.y=.3*i;
  }
  const jug=addGroup(THREE,platter,'Ceramic pitcher',.38,0,.02);
  mesh(round,matte(0x859e99),0,.20,0,.20,.21,.20,jug);
  mesh(new THREE.CylinderGeometry(.12,.15,.20,14),matte(0x859e99),0,.38,0,1,1,1,jug);
  mesh(new THREE.TorusGeometry(.13,.025,8,16),matte(0xb3c5b3),0,.48,0,1,1,1,jug).rotation.x=Math.PI/2;
  mesh(new THREE.TorusGeometry(.14,.038,8,16),matte(0x859e99),.19,.25,0,1,1,1,jug);
  mesh(new THREE.CylinderGeometry(.105,.105,.012,14),matte(0x47685d),0,.476,0,1,1,1,jug);
  // Two candles, a round cheese and a berry pie.
  for(const s of [-1,1]){const x=s*.92;mesh(new THREE.CylinderGeometry(.085,.1,.03,14),matte(0xc99a54),x,.015,0,1,1,1,platter);mesh(new THREE.CylinderGeometry(.032,.036,.24,10),matte(0xfaf0d8),x,.14,0,1,1,1,platter);mesh(round,new THREE.MeshBasicMaterial({color:0xffc25e}),x,.3,0,.022,.05,.022,platter);}
  mesh(new THREE.CylinderGeometry(.13,.13,.09,16,1,false,.5,5.2),matte(0xf0c25a),0,.06,-.02,1,1,1,platter);
  mesh(new THREE.CylinderGeometry(.2,.16,.07,18),matte(0xd29a58),.02,.05,.3,1,1,1,platter);mesh(new THREE.CylinderGeometry(.17,.17,.02,18),matte(0x8f2f4a),.02,.085,.3,1,1,1,platter);for(const t of [-.5,.5])mesh(box,matte(0xe3b06c),.02,.1,.3,.34,.015,.03,platter).rotation.y=t*Math.PI/2;
  const steam=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.045,0),new THREE.MeshBasicMaterial({color:0xf6e4c5,transparent:true,opacity:.32,depthWrite:false}),12);
  steam.name='Dinner soup steam';steam.frustumCulled=false;table.add(steam);const dummy=new THREE.Object3D();
  const foodHit=createHitBox(THREE,platter,{radius:.61,y:.25});let t=0,tap=4,a=0;
  const food={id:'dinner-feast',object:platter,hit:foodHit,onTap(){tap=0;sound('dishes');},reset(){t=0;tap=4;a=0;},update(dt){
    t+=dt;tap+=dt;const target=hold(tap,[0,1.5],.65);a+=Math.max(-2*dt,Math.min(2*dt,target-a));jug.rotation.z=.24*a*Math.sin(t*3);
    for(let i=0;i<12;i++){const u=(t*.5+i/12)%1,side=i%2?1:-1;dummy.position.set(side*.73+.035*Math.sin(i+t),.99+u*.46,-.52+.04*Math.cos(i+t));dummy.scale.setScalar((.7+a*.3)*(1-u));dummy.updateMatrix();steam.setMatrixAt(i,dummy.matrix);}steam.instanceMatrix.needsUpdate=true;
  }};
  const music=addGroup(THREE,scene,'Cottage instruments',-3.65,.16,2.34);
  const drum=addGroup(THREE,music,'Small hand drum',0,0,0);
  mesh(new THREE.CylinderGeometry(.30,.25,.36,14),matte(0xa46e47),0,.18,0,1,1,1,drum);
  mesh(new THREE.CylinderGeometry(.31,.31,.055,16),matte(0xe0c7a0),0,.38,0,1,1,1,drum);
  for(let i=0;i<10;i++){const v=i*Math.PI/5;mesh(box,matte(0xe5bb75),.281*Math.cos(v),.19,.281*Math.sin(v),.026,.31,.026,drum).rotation.y=-v;}
  const lute=addGroup(THREE,music,'Wooden lute',-.52,.48,-.12,.15);
  lute.rotation.z=-.24;
  mesh(round,matte(0xc7975f),0,0,0,.23,.32,.09,lute);
  mesh(round,matte(0x6f4a39),0,.06,.085,.08,.09,.013,lute);
  mesh(box,matte(0x835a42),0,.39,0,.09,.49,.07,lute);
  mesh(box,matte(0x79563a),0,.66,0,.13,.13,.08,lute);
  for(let i=0;i<4;i++)mesh(box,matte(0xe6cca1),-.032+i*.021,.23,.095,.007,.68,.006,lute);
  const hit=createHitBox(THREE,music,{radius:.60,y:.5});let time=0,react=4,blend=0;
  const instruments={id:'cottage-instruments',object:music,hit,onTap(){react=0;sound('dishes');},reset(){time=blend=0;react=4;},update(dt,dance){
    time+=dt;react+=dt;const want=Math.max(dance*.6,hold(react,[0,1.5],.65));blend+=Math.max(-dt*1.8,Math.min(dt*1.8,want-blend));
    lute.rotation.z=-.24+.10*blend*Math.sin(time*3);drum.scale.y=1+.07*blend*Math.sin(time*6);
  }};
  return {food,instruments};
}
