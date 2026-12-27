import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { batchStaticMeshes } from '../../core/static-batch.js';

const TAU=Math.PI*2;

// Low vegetation by the painted pigs, not in their walking space or on the winding path.
// The ordinary story farm is unchanged. Reusing the farm's kit and batching all the
// static blades/flowers keeps the close Play view richly detailed on phones.
export function createColoringMeadow(THREE,scene,kit,spots) {
  const group=addGroup(THREE,scene,'Coloring farm meadow');
  const grass=addGroup(THREE,group,'Coloring grass tufts'),flowers=addGroup(THREE,group,'Coloring wildflowers'),reeds=addGroup(THREE,group,'Coloring tall grass');
  const random=seededRandom(74), {mesh,matte}=kit;
  const greens=[0x4b9b48,0x64a84e,0x83bc53,0x679a43];
  const colors=[0xfff4dc,0xf2c84c,0xe887a8,0xb79cdd,0xf29a65];
  // A slightly bent blade with two faces, with a broad base and a tapered tip.
  const blade=new THREE.BufferGeometry();
  blade.setAttribute('position',new THREE.Float32BufferAttribute([
    -.045,0,0,.045,0,0,.026,.52,.08,
    -.045,0,0,.026,.52,.08,-.026,.52,.08,
    -.026,.52,.08,.026,.52,.08,0,1,.27,
  ],3));blade.computeVertexNormals();
  const bladeMaterials=greens.map(color=>new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide,flatShading:true}));
  const stem=new THREE.CylinderGeometry(1,1,1,5);
  const clear=(x,z,r=.20)=>z>.35&&Math.abs(x-Math.sin(z*.25)*1.6)>.85+r&&spots.every(p=>Math.hypot(x-p.position.x,z-p.position.z)>.72+r);
  const patches=[[-2.7,1.45,1.0],[2.9,1.6,.95],[-2.7,3.35,1.05],[2.7,3.8,.75],[-3.8,4.6,1.0],[3.9,4.5,.85],[-2.1,.7,.52],[2.3,.7,.52],[-3.0,5.7,.9]];
  for(const [cx,cz,radius] of patches){
    for(let i=0;i<27;i++){
      const a=random()*TAU,d=Math.sqrt(random())*radius,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
      if(!clear(x,z))continue;
      for(let j=0;j<4;j++){
        const h=.12+random()*.18,dir=random()*TAU;
        mesh(blade,bladeMaterials[(i+j)%4],x+(random()-.5)*.11,.012,z+(random()-.5)*.11,.80+random()*.5,h,.8+random()*.4,grass).rotation.y=dir;
      }
      if(i%4===0){
        const h=.23+random()*.17;
        mesh(stem,matte(0x4f924a),x,h*.5,z,.013,h,.013,flowers);
        mesh(kit.facet,matte(0x72ae59),x+.045,h*.45,z,.09,.026,.037,flowers).rotation.z=.3;
        for(let k=0;k<5;k++){
          const a=k*TAU/5;
          mesh(kit.facet,matte(colors[(i/4+Math.floor(cx+8))%colors.length]),x+.040*Math.cos(a),h+.012,z+.040*Math.sin(a),.055,.025,.044,flowers).rotation.y=-a;
        }
        mesh(kit.facet,matte(0xe6a83e),x,h+.035,z,.032,.022,.032,flowers);
      }
    }
    // A few upright, feathery ilalang clusters near the outside of each patch.
    for(let i=0;i<3;i++){
      const angle=random()*TAU,x=cx+Math.cos(angle)*radius*.66,z=cz+Math.sin(angle)*radius*.66;
      if(!clear(x,z,.28))continue;
      for(let j=0;j<5;j++){
        const a=j*TAU/5+angle,h=.40+random()*.24;
        mesh(blade,bladeMaterials[j%4],x,.012,z,1.15,h,1.35,reeds).rotation.y=a;
      }
      for(let j=0;j<3;j++){
        const a=j*TAU/3,h=.58+random()*.17,px=x+.06*Math.cos(a),pz=z+.06*Math.sin(a);
        mesh(stem,matte(0x8ba65b),px,h*.5,pz,.011,h,.011,reeds).rotation.z=.08*Math.sin(a);
        mesh(kit.round,matte(0xe5ce96),px,h+.08,pz,.037,.12,.037,reeds).rotation.z=.13*Math.sin(a);
      }
    }
  }
  // Keep the batches separately named for budget and regression checks.
  for(const part of [grass,flowers,reeds])batchStaticMeshes(THREE,part);
  return group;
}
