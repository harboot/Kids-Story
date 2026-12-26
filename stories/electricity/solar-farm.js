import { addGroup } from '../../core/geometry.js';
import { createOutside } from '../../core/outside.js';
import { createPanelRack,SUN_DIRECTION } from './solar-model.js';

export const SOLAR_ROWS=Object.freeze([
  [-9,-9],[0,-9],[9,-9],[-18,-17],[-9,-17],[0,-17],[9,-17],[18,-17],
  [-18,-25],[-9,-25],[0,-25],[9,-25],[18,-25],[-27,-33],[-18,-33],[-9,-33],[0,-33],[9,-33],[18,-33],[27,-33],
]);

export function createSolarFarm(THREE,scene,kit){
  const out=createOutside(THREE,scene,kit.shapes,{
    sky:{below:0x8cb7a9,horizon:0xe0f4f7,above:0x54ade4},
    tints:[0x82a764,0x93b66b,0x79a05f,0xb0bd7b],edge:0x9cb58f,land:-.13,
  });
  const site=addGroup(THREE,scene,'Solar farm walkways'),s=kit.shapes(site);
  s.box(0xd7c4a3,0,-.04,3.2,15,.10,4.4);
  s.box(0xb1aaa0,0,-.058,11.1,68,.12,4.6);
  s.box(0xc8bda7,24,-.04,-15,4.2,.10,55);
  // Low fence behind the visitor area, staggered rows beyond it.
  for(let i=0;i<32;i++){
    const x=-25+i*1.6;s.box(0x6f8990,x,.51,-5.7,.11,1.02,.11);
  }
  for(const y of [.33,.88])s.box(0x91a8aa,0,y,-5.7,50,.08,.08);
  for(const [x,z] of SOLAR_ROWS)createPanelRack(THREE,scene,kit,{x,z,scale:.94,detail:false});
  for(let i=0;i<5;i++){
    const x=-21+i*8.6,z=22+(i%2)*5;
    out.house(x,z,Math.PI,{wall:[0xf5e2b9,0xc5ded9,0xe8c6ad][i%3],roof:0xb46f55});
    out.tree(x+2.9,z-2.5,1.25,0x538c58);
  }
  out.trees(168,15,70,[0x5c965c,0x79a563,0x4a855c],(x,z)=>Math.abs(x)>29||z>19||z<-38);
  out.hills([0x70a28e,0x8eb7a4,0x6f9e9e],27,8.2);
  out.clouds(0xfafcff,11);
  for(let i=0;i<7;i++)out.car(-33+i*10,10.9,Math.PI/2,[0xe39d63,0x76b5c7,0xe2d489][i%3]);
  // Wildflowers and little stones along the visitor path (not tap targets).
  for(let i=0;i<48;i++){
    const x=-14+(i*.79)%28,z=5.9+(i%4)*.52;
    s.cone(0x558e58,x,.18,z,.07,.42,5);
    s.ball([0xffd97a,0xf0f0d6,0xdab2d7][i%3],x,.40,z,.095,.075,.095);
  }
  // A bright sun inside the sky dome with a moving cloud in front of it.
  const dir=new THREE.Vector3(...SUN_DIRECTION).normalize(),sunPos=dir.clone().multiplyScalar(67);
  const sun=addGroup(THREE,scene,'Sun in the sky',...sunPos.toArray());
  const sunMesh=kit.mesh(kit.round,new THREE.MeshBasicMaterial({color:0xffe49b,fog:false}),0,0,0,4.4,4.4,4.4,sun);
  sunMesh.name='Visible sun';
  const cloudBase=dir.clone().multiplyScalar(54),cloud=addGroup(THREE,scene,'Passing cloud',...cloudBase.toArray());
  const c=kit.shapes(cloud);
  for(const [x,y,z,r] of [[-3.2,0,0,2.6],[-1.2,.8,0,3.3],[1.9,.45,0,3.0],[4.3,-.25,0,1.8],[.2,-.8,.6,2.8]])c.ball(0xeff7f8,x,y,z,r,r*.72,r*.8);
  // Move sideways across the sun's sightline; no weather jump on a reset.
  const across=new THREE.Vector3(dir.z,0,-dir.x).normalize();
  function update(shade){cloud.position.copy(cloudBase).addScaledVector(across,(1-shade)*17);}
  update(1);return {update};
}
