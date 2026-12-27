import { addGroup } from '../../core/geometry.js';
import { createOutside } from '../../core/outside.js';
import { createGridTower } from './grid-model.js';

export function createGridLandscape(THREE,scene,kit){
  const out=createOutside(THREE,scene,kit.shapes,{
    sky:{below:0x91b1a5,horizon:0xdceff2,above:0x64ace0},
    tints:[0x82ab70,0x99b776,0x76a163,0xb0be81],edge:0x91b098,land:-.14,
  });
  const land=addGroup(THREE,scene,'Power grid learning landscape'),s=kit.shapes(land);
  // Square exhibit plaza: a clear centre and the six stations around its perimeter.
  s.box(0xc7cbb9,0,-.045,0,26,.10,26);
  s.box(0x9da9a8,0,-.055,-16,65,.12,4.0);
  for(let i=-15;i<=15;i++)s.box(0xf6e1a5,i*2.2,.017,-16,1.12,.02,.10);
  const deck=addGroup(THREE,scene,'Grid visitor overlook',0,0,0),p=kit.shapes(deck);
  p.box(0xbfaa82,0,.03,0,6.3,.18,5.2);
  for(let i=0;i<11;i++)p.box(i%2?0xd9b785:0xe1c49a,-2.86+i*.572,.135,0,.555,.034,5.05);
  for(const z of [-2.53,2.53]){
    for(let i=0;i<7;i++)p.box(0x6d8b90,-3.0+i, .62,z,.10,1.12,.10);
    for(const y of [.46,1.13])p.box(0x91a8a8,0,y,z,6.10,.085,.085);
  }
  for(const x of [-3.05,3.05]){
    for(let i=1;i<5;i++)p.box(0x6d8b90,x,.62,-2.53+i*1.012,.10,1.12,.10);
    for(const y of [.46,1.13])p.box(0x91a8a8,x,y,0,.085,.085,5.06);
  }
  // Perimeter barriers stop well away from the observer's central deck.
  for(const sign of [-1,1]){
    for(let i=0;i<17;i++)s.box(0x789394,sign*6.5,.52,-7.5+i*.94,.075,1.04,.075);
    for(const y of [.28,.92])s.box(0x9ab1ad,sign*6.5,y,0,.07,.07,15.0);
  }
  // Road, fields, stream and farms in the middle distance.
  s.box(0x6bb3c4,-25,-.12,10,6.0,.13,52);
  for(const side of [-1,1])s.box(0x91ae78,-25+side*3.5,-.06,10,1.0,.15,52);
  s.box(0xa5afac,-25,.09,-16,8.3,.30,4.3);
  for(let i=0;i<18;i++){
    const side=i%2?1:-1,z=-11+i*2.4;
    s.ball(0x9cab9e,-25+side*(2.8+.15*Math.sin(i)),-.03,z,.46,.27,.60);
  }
  for(let i=0;i<9;i++){
    const x=-16+i*5.1,z=16+(i%3)*5.4;
    s.box([0xa4be78,0xb5c98a,0x92af70][i%3],x,-.04,z,4.7,.13,4.2);
    for(let j=0;j<5;j++)s.box(0x779f60,x-1.7+j*.85,.04,z,.08,.04,4.0);
  }
  for(let i=0;i<7;i++){
    const x=-20+i*7.7,z=28+((i%2)*4);
    out.house(x,z,Math.PI,{wall:[0xf0dbbb,0xc8ded4,0xe6cbd3][i%3],roof:0xa67061});
    out.tree(x+3,z-1.8,1.2,0x5e945e);
  }
  for(let i=0;i<7;i++)out.car(-21+i*7.6,-16.0,Math.PI/2,[0xe5a467,0x79b4c8,0xe4d48b][i%3]);
  // Distant district skyline and pylons stand along the horizon, not extra tap targets.
  for(let i=0;i<8;i++)out.block(23+(i%4)*6,-20-Math.floor(i/4)*8,4.5,4.7+(i%3)*2,0xa1bdc3,0xc4d7dc);
  // Additional towers only extend a distinct distant route, with no misleading unconnected cables in the exhibit.
  for(const [x,z] of [[-41,-33],[-24,-37],[-7,-41]])createGridTower(THREE,scene,kit,x,z,1.25);
  const lines=addGroup(THREE,scene,'Distant grid cables'),w=kit.shapes(lines);
  for(let i=0;i<2;i++)for(const lane of [-1.775,0,1.775]){
    const ax=-41+i*17,az=-33-i*4+lane,bx=ax+17,bz=az-4;
    const height=lane===0?7.36:6.52;let a=new THREE.Vector3(ax,height,az);
    for(let j=1;j<=12;j++){
      const t=j/12,b=new THREE.Vector3(ax+(bx-ax)*t,height-1.14*Math.sin(Math.PI*t),az+(bz-az)*t);
      const d=b.clone().sub(a),m=w.pipe(0x637981,...a.clone().add(b).multiplyScalar(.5).toArray(),.043,.043,d.length(),6);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());a=b;
    }
  }
  out.trees(175,16,72,[0x58935d,0x7aa76b,0x4e885e],(x,z)=>Math.abs(x)>28||z>25||z<-32);
  out.hills([0x789e8d,0x91b4a2,0x699d91],27,8.4);out.clouds(0xf8fcff,13);
  // Visible stream currents make the wider outdoor world feel alive.
  const water=new THREE.InstancedMesh(new THREE.BoxGeometry(.065,.015,.78),new THREE.MeshBasicMaterial({color:0xc9f1f3,transparent:true,opacity:.62,depthWrite:false}),42);
  water.name='Grid landscape flowing stream';water.frustumCulled=false;water.raycast=()=>{};scene.add(water);
  const dummy=new THREE.Object3D();let phase=0;
  function update(dt){
    phase=(phase+dt*.055)%1;
    for(let i=0;i<water.count;i++){
      const p=(phase+i*.381966)%1;dummy.position.set(-27.55+(i%10)*.56,-.045,-15+p*50);dummy.scale.set(1,1,.6+(i%3)*.5);dummy.updateMatrix();water.setMatrixAt(i,dummy.matrix);
    }
    water.instanceMatrix.needsUpdate=true;
  }
  function reset(){phase=0;update(0);}
  reset();return {update,reset};
}
