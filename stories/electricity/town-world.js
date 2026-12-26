import { addGroup } from '../../core/geometry.js';
import { createOutside } from '../../core/outside.js';

export function createTownWorld(THREE,scene,kit){
  const out=createOutside(THREE,scene,kit.shapes,{
    sky:{below:0x43576f,horizon:0xe6aa91,above:0x334f86},
    tints:[0x718d73,0x809975,0x668369,0x8b9b76],edge:0x718b81,land:-.15,
    tone:{color:0x5c779c,amount:.25},
  });
  const layout=addGroup(THREE,scene,'Town surrounding streets'),s=kit.shapes(layout);
  // Roads continue beyond the central square to the horizon.
  s.box(0x758690,0,-.095,-5.5,145,.12,5.78);
  s.box(0x758690,7.2,-.092,0,4.78,.12,133);
  s.box(0x87989b,-.5,-.075,16.6,112,.12,4.1);
  s.box(0x87989b,0,-.076,-23.1,110,.12,4.1);
  for(let i=-25;i<=25;i++){
    const x=i*2.65;if(Math.abs(x)>19)s.box(0xdad0a3,x,-.018,-5.5,1.2,.025,.09);
    s.box(0xdad0a3,x,-.018,16.6,1.2,.025,.09);
    s.box(0xdad0a3,x,-.018,-23.1,1.2,.025,.09);
  }
  // Distinct near/middle neighbourhoods and a layered skyline.
  const dark=new THREE.Color(0x304955),warm=new THREE.Color(0xd7d7bb);
  const lit=new THREE.MeshLambertMaterial({color:dark,emissive:0xffbc70,emissiveIntensity:0});
  const skyline=addGroup(THREE,scene,'Distant city windows'),t=kit.shapes(skyline);
  for(let i=0;i<18;i++){
    const row=Math.floor(i/9),x=-36+i%9*8.8,z=-29-row*11, h=5.8+(i*7%5)*2.3,w=5.2+(i%3)*.65,d=4.6;
    t.box([0x829caf,0xa1b4c3,0x8faeae,0xb4bdc1][i%4],x,h/2,z,w,h,d);
    t.box(0x6c8a9c,x,h+.14,z,w+.22,.28,d+.25);
    for(let j=0;j<Math.floor((h-.7)/1.5);j++)for(let k=0;k<4;k++){
      const wx=x-w/2+(k+.5)*w/4,wy=1.0+j*1.5;
      const win=kit.mesh(kit.box,lit,wx,wy,z+d/2+.043,.56,.70,.045,skyline);if(i===0&&j===0&&k===0)win.name='Distant town window';
    }
  }
  for(let i=0;i<8;i++){
    const x=-34+i*9.2;
    out.house(x,23+3*(i%2),Math.PI,{wall:[0xe5c4a5,0xc0d3cf,0xd8b5b5][i%3],roof:0x906c65,glass:0xc8ccbd});
    out.house(x,34+3*(i%2),Math.PI,{wall:0xcbd6d0,roof:0x708e99,glass:0xb4bdb7});
  }
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const x=side*(22.5+(j%2)*7.7),z=-15+j*7.9;
    out.house(x,z,side<0?Math.PI/2:-Math.PI/2,{wall:[0xe5cfac,0xc5d9d4,0xe0c7cf][j%3],roof:0x9e746a});
    out.tree(x+side*3.2,z+2.8,1.4,0x61916b);
  }
  for(let i=0;i<9;i++)out.car(-34+i*8.4,16.7,Math.PI/2,[0xe1a164,0x79b2c5,0xd8c98d][i%3]);
  // Row of distant lamps, powered together with the district.
  const lampMat=new THREE.MeshLambertMaterial({color:0xffe7b0,emissive:0xffbd60,emissiveIntensity:0});
  for(let i=-5;i<=5;i++){
    const x=i*7.0;
    s.pipe(0x667f8b,x,1.7,14.15,.07,.10,3.4,10);
    s.box(0x607b87,x,3.35,14.55,.09,.12,.85);
    const bulb=kit.mesh(kit.round,lampMat,x,3.26,15.0,.23,.10,.21,layout);bulb.name='Distant street lamp';
  }
  out.trees(180,16,72,[0x548761,0x72946c,0x4e815f],(x,z)=>Math.abs(x)>37||z>40||z<-44);
  out.hills([0x6d879b,0x819ca5,0x69879c],27,6.5);
  out.clouds(0xebc6b6,10);
  // A blue-hour moon and small stars, tucked inside the shared sky dome.
  const moon=kit.mesh(kit.round,new THREE.MeshBasicMaterial({color:0xffeac9,fog:false}),-42,42,-40,3.2,3.2,3.2,scene);moon.name='Town evening moon';
  const stars=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xfff0d4,fog:false}),36);
  stars.name='Town early evening stars';stars.frustumCulled=false;stars.raycast=()=>{};scene.add(stars);
  const dummy=new THREE.Object3D();
  for(let i=0;i<stars.count;i++){
    const a=i*2.399,el=.48+.67*((i*.618)%1),r=88;
    dummy.position.set(Math.sin(a)*Math.cos(el)*r,Math.sin(el)*r,Math.cos(a)*Math.cos(el)*r);
    dummy.scale.setScalar(.09+(i%3)*.045);dummy.updateMatrix();stars.setMatrixAt(i,dummy.matrix);
  }
  stars.instanceMatrix.needsUpdate=true;
  function update(street,building){lit.color.copy(dark).lerp(warm,building);lit.emissiveIntensity=1.9*building;lampMat.emissiveIntensity=2.7*street;}
  update(0,0);return {update};
}
