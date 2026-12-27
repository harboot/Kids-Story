import { addGroup } from '../../core/geometry.js';
import { createOutside } from '../../core/outside.js';

const TOWERS=[[-18,-20],[17,-23]];
export function createSteamPlant(THREE,scene,kit){
  const out=createOutside(THREE,scene,kit.shapes,{
    sky:{below:0x8aa8a2,horizon:0xd7edf3,above:0x65acdb},
    tints:[0x79a56a,0x8fb471,0x71965f],edge:0x8aa991,land:-.16,
  });
  const yard=addGroup(THREE,scene,'Power station visitor grounds'),s=kit.shapes(yard);
  s.box(0xaeb7b2,0,-.07,-1,29,.14,19);
  s.box(0xd9c4a2,0,-.02,7.7,26.4,.12,3.0);
  for(let i=0;i<47;i++)s.box(i%2?0xead7b3:0xd8c5a1,-12.7+i*.55,.05,7.7,.53,.035,2.9);
  s.box(0x939fa1,0,-.08,-14,60,.15,4.9);
  s.box(0x9fa8a7,17.2,-.08,-2,4.8,.15,25);
  for(let i=-12;i<=12;i++)s.box(0xf1e0ac,i*2.35,.006,-14,1.2,.025,.12);
  // Low barrier separates the learning deck from the full-size industrial plant.
  for(let i=0;i<29;i++)s.box(0x69848b,-22.4+i*1.6,.57,-10.6,.15,1.14,.15);
  for(const y of [.42,1.07])s.box(0x8ea6ab,0,y,-10.6,45,.09,.13);
  const plant=addGroup(THREE,scene,'Steam station turbine hall',0,0,-23),a=kit.shapes(plant);
  a.box(0xa6bac0,0,3.2,0,19,6.4,12);
  a.box(0x607d88,0,6.6,0,19.5,.40,12.5);
  a.box(0x839ba3,0,6.93,0,16.7,.29,10.5);
  for(let i=0;i<8;i++){
    const x=-8+i*2.27;a.box(0xe3e9e3,x,3.65,6.045,1.85,2.15,.16);
    a.box(0x6393a5,x,3.65,6.15,1.6,1.91,.08);
    a.box(0xa8c3c5,x,3.65,6.22,.08,1.91,.065);
  }
  for(const x of [-7,7]){
    a.box(0x607c86,x,1.0,6.14,2.25,2.0,.28);
    for(let i=0;i<6;i++)a.box(0x92a9ae,x,.29+i*.31,6.32,2.13,.055,.05);
  }
  // Distinctive cooling towers: wide base, narrow neck and flared open rim.
  const profile=[[4.7,.1],[4.65,1.4],[4.20,3.3],[3.45,5.8],[2.75,8.8],[2.48,11.1],[2.60,12.2],[2.90,13.2],[2.65,13.2],[2.36,12.0],[2.23,11]].map(p=>new THREE.Vector2(...p));
  const towerGeo=new THREE.LatheGeometry(profile,36);
  for(const [x,z] of TOWERS){
    const tower=addGroup(THREE,scene,'Cooling tower',x,0,z),v=kit.shapes(tower);
    v.pipe(0x7c969a,0,.16,0,5.05,5.15,.32,36);
    kit.mesh(towerGeo,kit.matte(0xb3c6c5),0,0,0,1,1,1,tower);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;v.box(0x8ca4a8,Math.cos(a)*4.55,.85,Math.sin(a)*4.55,.27,1.6,.27);
    }
    kit.mesh(new THREE.TorusGeometry(2.79,.14,8,36),kit.matte(0xa1b5b9),0,13.20,0,1,1,1,tower).rotation.x=Math.PI/2;
  }
  // Enclosed utility lines and service equipment along the road, far from visitors.
  for(const side of [-1,1]){
    const x=side*10.8;
    s.pipe(0x829fa6,x,2.1,-23,.38,.38,15,16).rotation.x=Math.PI/2;
    s.pipe(0x829fa6,x,2.1,-15.4,.38,.38,5.8,16).rotation.z=Math.PI/2;
    for(let i=0;i<4;i++)s.box(0x778c91,x,.95,-28+i*3.9,.24,1.9,.24);
  }
  for(let i=0;i<6;i++){
    const x=-24+(i%3)*3.3,z=-12-Math.floor(i/3)*4.2;
    s.box(0xb4c4bd,x,.74,z,2.8,1.48,2.5);s.box(0x68828b,x,1.53,z,2.9,.16,2.6);
    for(let j=0;j<6;j++)s.box(0x789ba1,x-1.13+j*.45,.9,z+1.28,.19,.72,.12);
  }
  for(let i=0;i<8;i++){
    const x=-25+i*7.2,z=22+(i%2)*4;
    out.house(x,z,Math.PI,{wall:[0xe5d6b3,0xc4dcd3,0xd9bcc5][i%3],roof:0xb57256});out.tree(x+3,z-2.5,1.2,0x60905c);
  }
  for(let i=0;i<5;i++)out.car(-20+i*9,-13.9,Math.PI/2,[0xeab164,0x76b7c4,0xe7dd9d][i%3]);
  out.trees(165,15,70,[0x58905e,0x78a369,0x4d855e],(x,z)=>Math.abs(x)>26||z>17||z<-39);
  out.hills([0x779e8e,0x88b0a0,0x60998d],26,8.5);out.clouds(0xf5fcff,12);
  // White cooling-tower mist is condensed water, visually distinct from dark smoke.
  const mist=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),
    new THREE.MeshBasicMaterial({color:0xf3f9f8,transparent:true,opacity:.44,depthWrite:false}),44);
  mist.name='Cooling tower water mist';mist.frustumCulled=false;mist.raycast=()=>{};scene.add(mist);
  const dummy=new THREE.Object3D();let phase=0;
  function update(dt){
    phase=(phase+dt*.075)%1;
    for(let i=0;i<mist.count;i++){
      const [x,z]=TOWERS[i%2],p=(phase+Math.floor(i/2)/22)%1,a=i*2.399;
      dummy.position.set(x+p*5+Math.sin(a)*(.8+p),13.25+p*10,z+Math.cos(a)*(.8+p));
      const r=(.55+2.3*p)*(1-.65*Math.pow(p,4));dummy.scale.set(r,r*.78,r);dummy.updateMatrix();mist.setMatrixAt(i,dummy.matrix);
    }
    mist.instanceMatrix.needsUpdate=true;
  }
  function reset(){phase=0;update(0);}
  reset();return {update,reset};
}
