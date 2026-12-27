import { addGroup } from '../../core/geometry.js';
import { createOutside } from '../../core/outside.js';

export function createGeneratorPark(THREE,scene,kit){
  const out=createOutside(THREE,scene,kit.shapes,{
    sky:{below:0x8caea5,horizon:0xdff3f6,above:0x5fa9de},
    tints:[0x85af75,0x96bc7d,0x77a466,0xb2c38a],edge:0x9ab69c,land:-.14,
  });
  const plaza=addGroup(THREE,scene,'Science discovery park'),s=kit.shapes(plaza);
  s.pipe(0xb6c7c5,0,-.08,0,15.1,15.3,.16,64);
  s.pipe(0xd6dcd5,0,.005,0,14.7,14.7,.04,64);
  // A tiled circular exhibit plaza with radial paving bands.
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18;
    const tile=s.box(i%2?0xb9cdc9:0xc4d4ce,14.0*Math.sin(a),.033,14.0*Math.cos(a),2.15,.045,1.05);
    tile.rotation.y=a;
  }
  for(const sign of [-1,1])s.box(0xd1c6a9,sign*23,-.04,0,15,.12,4.3);
  s.box(0xc3c9be,0,-.055,-13,4.7,.11,10.4);
  s.box(0x8d9da0,0,-.065,19,74,.13,5.6);
  for(let i=-13;i<=13;i++)s.box(0xf6e5aa,i*2.6,.025,19,1.4,.021,.11);
  // A science centre with blue glass bays and a faceted curved metal roof.
  const hall=addGroup(THREE,scene,'Energy science centre',0,0,-24),h=kit.shapes(hall);
  h.box(0xc9dbd7,0,3.1,0,22,6.2,12);
  for(let i=0;i<9;i++){
    const x=-9.2+i*2.3;
    h.box(0x8baeb6,x,3.45,6.05,2.08,4.6,.15);
    h.box(0x598fa9,x,3.45,6.16,1.92,4.38,.07);
    h.box(0xc7dede,x,3.45,6.23,.095,4.35,.08);
    h.box(0xc7dede,x,3.45,6.23,1.9,.085,.08);
  }
  for(let i=-6;i<=6;i++){
    const z=i*.93,y=6.25+1.85*Math.sqrt(Math.max(0,1-(z/6.35)**2));
    const slab=h.box(0x688f9d,0,y,z,22.6,.20,1.23);slab.rotation.x=Math.atan2(z,Math.max(1,6.5))*0.7;
  }
  h.box(0x99b1b4,0,.12,7.1,7.8,.24,2.3);
  h.box(0x6f9fac,0,1.43,6.45,4.0,2.86,.36);
  h.box(0xd8ebeb,0,1.43,6.65,.10,2.80,.1);
  h.box(0x769aa5,0,3.0,7.1,6.5,.19,2.4);
  for(const x of [-3,3])h.box(0x9ab4ba,x,1.55,8.1,.19,3.1,.19);
  // Energy-themed small sculptures in distant gardens, no duplicated story targets.
  for(const side of [-1,1]){
    const x=side*15,z=-12;
    s.pipe(0x9aadb0,x,.30,z,2.4,2.7,.60,28);
    s.pipe(0x73959d,x,2.1,z,.18,.28,3.7,16);
    const ring=addGroup(THREE,plaza,'Energy sculpture',x,4.1,z);
    kit.mesh(new THREE.TorusGeometry(1.32,.17,8,40),kit.matte(side<0?0xe5b766:0x68b2be),0,0,0,1,1,1,ring);
    kit.mesh(new THREE.TorusGeometry(.87,.12,8,32),kit.matte(0x9abec5),0,0,0,1,1,1,ring).rotation.y=Math.PI/2;
    kit.shapes(ring).ball(0xd7e5de,0,0,0,.37,.37,.37);
  }
  for(let i=0;i<11;i++){
    const a=i/11*Math.PI*2+.2,x=Math.sin(a)*17.2,z=Math.cos(a)*17.2;
    if(Math.abs(x)<4||Math.abs(z)<3)continue;
    const bench=addGroup(THREE,plaza,'Park bench',x,0,z,a),b=kit.shapes(bench);
    for(const dx of [-.77,.77])b.box(0x637f87,dx,.24,0,.15,.48,.61);
    b.box(0xc59c66,0,.54,0,2.0,.17,.67);
    for(let k=0;k<2;k++)b.box(0xc59c66,0,.89+k*.27,-.35,2.0,.16,.11);
    s.pipe(0xa8af9c,x+Math.cos(a)*1.8,.25,z-Math.sin(a)*1.8,.54,.41,.50,10);
    for(let j=0;j<5;j++)s.ball(0x669a61,x+Math.cos(a)*1.8+Math.sin(j*2.4)*.35,.65+(j%3)*.18,z-Math.sin(a)*1.8+Math.cos(j*2.4)*.34,.32,.36,.32);
  }
  for(let i=0;i<8;i++){
    const x=-27+i*7.8,z=28+(i%2)*5;
    out.house(x,z,Math.PI,{wall:[0xf1dbb9,0xd6e4d5,0xe4bec4][i%3],roof:0x9a6b59});
    out.car(x,18.8,Math.PI/2,[0xe1a35b,0x78b6c6,0xe5d39c][i%3]);
  }
  out.trees(170,17,71,[0x589561,0x77a46a,0x4f895f],(x,z)=>Math.abs(x)>21||z>23||z<-35);
  out.hills([0x7ba89a,0x92b5a6,0x679b91],27,7.3);
  out.clouds(0xf6fcff,13);
  // A few animated butterflies well away from the physics model.
  const butterflies=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xf3ce75}),16);
  butterflies.name='Science park butterflies';butterflies.frustumCulled=false;butterflies.raycast=()=>{};scene.add(butterflies);
  const dummy=new THREE.Object3D();let phase=0;
  function update(dt){
    phase=(phase+dt*.32)%(Math.PI*2);
    for(let i=0;i<butterflies.count;i++){
      const angle=i*Math.PI*2/butterflies.count+phase*.35;
      dummy.position.set(Math.sin(angle)*16.3,1.05+.45*Math.sin(phase*3+i),Math.cos(angle)*16.3);
      dummy.rotation.set(0,angle,Math.sin(phase*22+i)*.5);dummy.scale.set(.12,.055,.085);dummy.updateMatrix();butterflies.setMatrixAt(i,dummy.matrix);
    }
    butterflies.instanceMatrix.needsUpdate=true;
  }
  function reset(){phase=0;update(0);}
  reset();return {update,reset};
}
