import {setupSceneLighting} from '../../core/scene-lighting.js';
export function createPrehistoricMeadow(THREE,scene,kit){
  setupSceneLighting(THREE,scene,{sky:0xaad8df,fog:[24,64],hemisphere:[0xf0f8ed,0x536a39,2.2],sun:{color:0xffedd1,intensity:2.2,position:[8,13,6]}});
  const {mesh,matte,facet,round}=kit;
  const ground=matte(0x829d59), moss=matte(0x5f8447), pale=matte(0xa4b56d), bark=matte(0x70513b), foliage=matte(0x305e44), leaf=matte(0x4c7b4b), stone=matte(0x808d7d);
  mesh(new THREE.CylinderGeometry(48,48,.35,64),ground,0,-.18,0,1,1,1);
  let seed=123;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // A winding ribbon of water with banks, well outside the center of play.
  const river=new THREE.Shape();river.moveTo(-48,-9);river.bezierCurveTo(-15,-8,3,-18,48,-11);river.lineTo(48,-15);river.bezierCurveTo(3,-22,-15,-12,-48,-13);river.closePath();
  const water=mesh(new THREE.ShapeGeometry(river,32),matte(0x65b9c3),0,.012,0,1,1,1);water.rotation.x=Math.PI/2;water.material.side=THREE.DoubleSide;
  const cone=new THREE.ConeGeometry(1,1,10), cylinder=new THREE.CylinderGeometry(.11,.21,1,9);
  for(let i=0;i<31;i++){
    const a=i/31*Math.PI*2+.11*rnd(),r=23+rnd()*6,x=Math.sin(a)*r,z=Math.cos(a)*r,h=4+rnd()*4;
    mesh(cylinder,bark,x,h*.42,z,1,h*.84,1);
    for(let k=0;k<3;k++)mesh(cone,k%2?leaf:foliage,x,h*(.56+k*.18),z,h*(.26-k*.055),h*.56,h*(.26-k*.055));
  }
  for(let i=0;i<17;i++){const a=i/17*Math.PI*2,r=34+rnd()*7;mesh(facet,matte(i%2?0x7b9a93:0x9bafa4),Math.sin(a)*r,1,Math.cos(a)*r,6+rnd()*5,7+rnd()*9,6+rnd()*5);}
  for(let i=0;i<64;i++){
    const a=rnd()*Math.PI*2,r=5.6+rnd()*10,x=Math.sin(a)*r,z=Math.cos(a)*r;
    // Small ferns, tapered leaves arranged in a radial crown.
    if(i%5===0){mesh(facet,stone,x,.18,z,.52,.45,.64);continue;}
    for(let k=0;k<5;k++){
      const angle=k*Math.PI*2/5;const frond=mesh(round,k%2?moss:leaf,x+Math.sin(angle)*.23,.22,z+Math.cos(angle)*.23,.09,.4,.15);
      frond.rotation.set(Math.cos(angle)*.76,angle, -Math.sin(angle)*.76);
    }
  }
  // Food plant by the beak.
  for(let i=0;i<8;i++) {const a=i*Math.PI/4;const f=mesh(round,i%2?leaf:pale,Math.sin(a)*.25,.42,4.6+Math.cos(a)*.25,.1,.57,.16);f.rotation.z=Math.sin(a)*.65;f.rotation.x=Math.cos(a)*.65;}
  return {update() {},reset() {}};
}
