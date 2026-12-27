import { addGroup } from '../../core/geometry.js';
import { hash2 } from '../../core/terrain.js';

const TAU=Math.PI*2;

// Formal flower beds flank the royal paths. Keep their centres and radii in one
// place so the garden staff can work along the edge rather than stand in flowers.
export const FLOWER_BEDS=Object.freeze([
  ...[-1,1].flatMap(side=>[-8.5,-4.2,3.7,8.0].map((z,i)=>Object.freeze({
    x:side*(i===0||i===3?5.7:5.1),z,rx:2.02,rz:1.46,style:i+(side>0?1:0),
  }))),
]);

/** Static coloured instances: hundreds of individual blossoms, without
 * hundreds of draw calls. All geometry and colour allocations happen once. */
function planterBatch(THREE,parent,geometry,name) {
  const records=[],dummy=new THREE.Object3D(),color=new THREE.Color();
  return {
    add(x,y,z,sx,sy,sz,tint,rx=0,ry=0,rz=0){
      dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
      records.push({matrix:dummy.matrix.clone(),tint});
    },
    finish(){
      const mesh=new THREE.InstancedMesh(geometry,new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),records.length);
      mesh.name=name;
      records.forEach(({matrix,tint},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.setHex(tint));});
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();parent.add(mesh);
      return mesh;
    },
  };
}

export function createFlowerGarden(THREE,scene,kit) {
  const {mesh,matte,box,round}=kit;
  const group=addGroup(THREE,scene,'Royal flower parterre');
  const slabs=planterBatch(THREE,group,box,'Garden paving stones');
  const stem=planterBatch(THREE,group,new THREE.CylinderGeometry(1,1,1,5),'Flower stems');
  const leaf=planterBatch(THREE,group,new THREE.IcosahedronGeometry(1,0),'Flower leaves');
  const petal=planterBatch(THREE,group,new THREE.IcosahedronGeometry(1,0),'Flower petals');
  const heart=planterBatch(THREE,group,new THREE.IcosahedronGeometry(1,0),'Flower centres');
  const hedge=planterBatch(THREE,group,new THREE.IcosahedronGeometry(1,1),'Clipped boxwood edging');
  const colors=[0xf8e7a7,0xfff6e7,0xf6a6b8,0xd95583,0xa17fcb,0xe8a44a];
  const grass=[0x4e8449,0x568f4b,0x659d54];
  const paving=[0xe8d1ad,0xe4c9a3,0xeedcbe,0xdac09b];
  const cream=matte(0xe2cfaa);
  // Fine, deliberate paving instead of coarse triangular path colours.
  const plaza=mesh(new THREE.CylinderGeometry(2.96,2.96,.028,64),cream,0,.014,0,1,1,1,group);
  plaza.name='Central circular garden court';
  for(let i=0;i<64;i++){
    const a=i/64*TAU;
    slabs.add(Math.sin(a)*2.84,.038,Math.cos(a)*2.84,.265,.036,.29,paving[i%4],0,a,0);
  }
  for(let radius of [1.4,2.0,2.45]){
    const n=Math.round(TAU*radius/.44);
    for(let i=0;i<n;i++){
      const a=(i+.5*(Math.round(radius*10)%2))/n*TAU;
      slabs.add(Math.sin(a)*radius,.034,Math.cos(a)*radius,.40,.028,.21,paving[i%4],0,a,0);
    }
  }
  for(let i=-28;i<=28;i++){
    const z=i*.53;
    if(Math.abs(z)<3.17)continue;
    for(let j=-2;j<=2;j++)slabs.add(j*.50,.025,z,.48,.05,.51,paving[(i+j+80)%4]);
  }
  for(let i=-22;i<=22;i++){
    const x=i*.53;
    if(Math.abs(x)<3.17)continue;
    for(let j=-1;j<=1;j++)slabs.add(x,.025,j*.50,.51,.05,.48,paving[(i+j+80)%4]);
  }
  const soil=matte(0x85634c);
  const bedShape=new THREE.CylinderGeometry(1,1,.12,48);
  for(const [b,bed] of FLOWER_BEDS.entries()){
    const {x,z,rx,rz,style}=bed;
    mesh(bedShape,soil,x,.06,z,rx,1,rz,group).name='Elliptical flower bed '+(b+1);
    for(let i=0;i<32;i++){
      const a=i*TAU/32;
      hedge.add(x+Math.cos(a)*rx,.18,z+Math.sin(a)*rz,.26,.23,.25,grass[(i+b)%3]);
    }
    // Three concentric ribbons of roses, tulips, daisies and lavender.
    for(let ring=0;ring<3;ring++){
      const n=[8,15,23][ring],r=[.23,.48,.77][ring];
      for(let i=0;i<n;i++){
        const a=(i+.5*(ring%2))*TAU/n;
        const jitter=(hash2(i+1,b*7+ring)-.5)*.12;
        const px=x+Math.cos(a)*(r+jitter)*rx,pz=z+Math.sin(a)*(r+jitter)*rz;
        const type=(style+ring)%4,h=.42+(type===3?.18:0)+.13*hash2(b*8+i,ring+5),f=colors[(style+ring*2)%colors.length];
        const base=.10;
        stem.add(px,base+h*.5,pz,.027,h,.027,0x56954c);
        for(const s of [-1,1]){
          const yaw=a+s*.45,ly=base+h*(s>0?.63:.38);
          leaf.add(px+s*.09*Math.cos(yaw),ly,pz+s*.09*Math.sin(yaw),.18,.045,.075,grass[(i+ring)%3],0,-yaw,s*.34);
        }
        const py=base+h;
        if(type===0){ // layered rose
          for(let k=0;k<5;k++){
            const d=k*TAU/5+a;
            petal.add(px+.115*Math.cos(d),py+.015,pz+.115*Math.sin(d),.145,.095,.115,f,0,-d,.18);
          }
          for(let k=0;k<3;k++){
            const d=k*TAU/3+a;
            petal.add(px+.05*Math.cos(d),py+.085,pz+.05*Math.sin(d),.100,.09,.075,f===0xd95583?0xf18fab:0xf8cbd0,0,-d,0);
          }
          heart.add(px,py+.11,pz,.07,.065,.07,f);
        }else if(type===1){ // tulip cup
          for(let k=0;k<5;k++){
            const d=k*TAU/5+a;
            petal.add(px+.085*Math.cos(d),py+.065,pz+.085*Math.sin(d),.096,.145,.073,f,0,-d,-.20);
          }
          heart.add(px,py+.10,pz,.065,.057,.065,0xf9ca6b);
        }else if(type===2){ // daisy
          for(let k=0;k<7;k++){
            const d=k*TAU/7+a;
            petal.add(px+.12*Math.cos(d),py,pz+.12*Math.sin(d),.125,.05,.065,f,0,-d,0);
          }
          heart.add(px,py+.045,pz,.083,.060,.083,0xe7af36);
        }else{ // lavender spire with clusters of little blossoms
          for(let k=0;k<5;k++){
            const d=k*2.39996+a;
            petal.add(px+.045*Math.cos(d),py+.04+k*.061,pz+.045*Math.sin(d),.08-k*.007,.07,.08-k*.007,k%2?0xb99cde:0x8f6ab6);
          }
        }
      }
    }
  }
  // Formal planters at the castle's approach (outside the normal orbit).
  for(const x of [-3.8,3.8])for(const z of [-12.5,12.5]){
    const urn=addGroup(THREE,group,'Flowering royal urn',x,0,z);
    mesh(box,cream,0,.12,0,.82,.24,.82,urn);
    mesh(new THREE.CylinderGeometry(.27,.35,.6,12),cream,0,.51,0,1,1,1,urn);
    mesh(new THREE.CylinderGeometry(.51,.31,.30,16),cream,0,.94,0,1,1,1,urn);
    mesh(round,matte(0x57964f),0,1.15,0,.48,.29,.48,urn);
    for(let i=0;i<10;i++){
      const a=i*TAU/10;
      petal.add(x+.35*Math.cos(a),1.34,z+.35*Math.sin(a),.15,.12,.15,colors[i%colors.length]);
    }
  }
  slabs.finish();stem.finish();leaf.finish();petal.finish();heart.finish();hedge.finish();
  return group;
}
