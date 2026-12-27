import { addGroup } from '../../core/geometry.js';
import { createOutside } from '../../core/outside.js';

// Road surfaces and scenery use the same exclusion rectangles. Margin is the
// entire footprint (roof or canopy), not merely the centre of the obstacle.
export const TOWN_ROADS=Object.freeze([
  {x:0,z:-5.5,w:145,d:5.78},{x:7.2,z:0,w:4.78,d:133},
  {x:-.5,z:16.6,w:112,d:4.1},{x:0,z:-23.1,w:110,d:4.1},
]);
export function townRoadClear(x,z,margin=0){
  return TOWN_ROADS.every(r=>Math.abs(x-r.x)>r.w/2+margin||Math.abs(z-r.z)>r.d/2+margin);
}
export function createTownWorld(THREE,scene,kit){
  const out=createOutside(THREE,scene,kit.shapes,{
    sky:{below:0x101c35,horizon:0x25334c,above:0x0a1630},
    tints:[0x526073,0x4c5969,0x56606c],edge:0x45536b,land:-.15,
    tone:{color:0x35445c,amount:.18},
  });
  const layout=addGroup(THREE,scene,'Town surrounding streets'),s=kit.shapes(layout);
  // Roads continue beyond the central square to the horizon.
  for(let i=0;i<TOWN_ROADS.length;i++){const r=TOWN_ROADS[i];s.box(0x3e4c5e,r.x,-.095+i*.006,r.z,r.w,.12,r.d);}
  for(let i=-25;i<=25;i++){
    const x=i*2.65;if(Math.abs(x)>19)s.box(0xdad0a3,x,-.018,-5.5,1.2,.025,.09);
    s.box(0xdad0a3,x,-.018,16.6,1.2,.025,.09);
    s.box(0xdad0a3,x,-.018,-23.1,1.2,.025,.09);
  }
  // Distinct near/middle neighbourhoods and a layered skyline.
  const dark=new THREE.Color(0x202d3c),warm=new THREE.Color(0xffd19a);
  const lit=new THREE.MeshLambertMaterial({color:dark,emissive:0xffbc70,emissiveIntensity:0});
  const skyline=addGroup(THREE,scene,'Distant city windows'),t=kit.shapes(skyline);
  for(let i=0;i<18;i++){
    const row=Math.floor(i/9),rawX=-37+i%9*9.8,x=Math.abs(rawX-7.2)<6.1?(rawX<7.2?1:13.4):rawX,z=-29-row*11, h=5.8+(i*7%5)*2.3,w=5.2+(i%3)*.65,d=4.6;
    if(!townRoadClear(x,z,Math.max(w/2,d/2)+.25))continue;
    t.box([0x829caf,0xa1b4c3,0x8faeae,0xb4bdc1][i%4],x,h/2,z,w,h,d);
    t.box(0x6c8a9c,x,h+.14,z,w+.22,.28,d+.25);
    for(let j=0;j<Math.floor((h-.7)/1.5);j++)for(let k=0;k<4;k++){
      const wx=x-w/2+(k+.5)*w/4,wy=1.0+j*1.5;
      const win=kit.mesh(kit.box,lit,wx,wy,z+d/2+.043,.56,.70,.045,skyline);if(i===0&&j===0&&k===0)win.name='Distant town window';
    }
  }
  // Houses use real emissive glazing on every facade, synced with district power.
  const houses=addGroup(THREE,scene,'Residential neighbourhoods');
  const houseMat=new THREE.MeshLambertMaterial({color:dark,emissive:0xffc27a,emissiveIntensity:0});
  const lots=[],treeLots=[];layout.userData.treeLots=treeLots;
  function house(x,z,yaw,wall,roof){
    if(!townRoadClear(x,z,3.0)||lots.some(([a,b])=>Math.hypot(x-a,z-b)<5.8))return;
    lots.push([x,z]);
    const g=addGroup(THREE,houses,'Residential house',x,0,z,yaw),p=kit.shapes(g);
    p.box(wall,0,1.4,0,4,2.8,3.4);
    p.box(roof,0,2.84,0,4.12,.16,3.48);
    for(let j=0;j<4;j++)p.box(wall,0,2.94+j*.25,0,3.94,.26,3.35*(1-(j+.5)/4.5));
    for(const side of [-1,1]){
      p.box(roof,0,3.48,side*.95,4.45,.17,2.32).rotation.x=side*.57;
      for(const dx of [-1.18,1.18]){
        const zz=side*1.735;
        p.box(0xa6b1ae,dx,1.60,zz,.85,.90,.085);
        kit.mesh(kit.box,houseMat,dx,1.60,zz+side*.055,.70,.75,.04,g).name='Residential glowing window';
      }
      for(const dz of [-.8,.8]){
        p.box(0xa6b1ae,side*2.035,1.60,dz,.085,.90,.85);
        kit.mesh(kit.box,houseMat,side*2.09,1.60,dz,.04,.75,.70,g).name='Residential glowing window';
      }
    }
    p.box(0x657d87,0,.84,1.76,.80,1.68,.12);
    p.box(0x85776c,1.15,3.92,-.35,.45,1,.45);
    return g;
  }
  function tree(x,z,k){
    if(townRoadClear(x,z,2.6)&&lots.every(([a,b])=>Math.hypot(x-a,z-b)>3.8)){treeLots.push([x,z,2.6]);out.tree(x,z,k,0x61916b);}
  }
  for(let i=0;i<8;i++){
    let x=-34+i*9.2;if(Math.abs(x-7.2)<5.6)x=x<7.2?1.1:13.3;
    house(x,23+3*(i%2),Math.PI,[0xe5c4a5,0xc0d3cf,0xd8b5b5][i%3],0x906c65);
    house(x,34+3*(i%2),Math.PI,0xcbd6d0,0x708e99);
  }
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const x=side*(22.5+(j%2)*7.7);
    let z=-15+j*7.9;
    for(const r of TOWN_ROADS.filter(r=>r.w>r.d))if(Math.abs(z-r.z)<r.d/2+3.2)z=r.z+(z<r.z?-1:1)*(r.d/2+3.4);
    house(x,z,side<0?Math.PI/2:-Math.PI/2,[0xe5cfac,0xc5d9d4,0xe0c7cf][j%3],0x9e746a);
    tree(x+side*3.7,z+3.0,1.4);
  }
  for(let i=0;i<9;i++){const x=-34+i*8.4;if(Math.abs(x-7.2)>4.0)out.car(x,16.7,Math.PI/2,[0xe1a164,0x79b2c5,0xd8c98d][i%3]);}
  // Row of distant lamps, powered together with the district.
  const lampMat=new THREE.MeshLambertMaterial({color:0xffe7b0,emissive:0xffbd60,emissiveIntensity:0});
  for(let i=-5;i<=5;i++){
    const x=i*7.0;if(Math.abs(x-7.2)<3.1)continue;
    s.pipe(0x667f8b,x,1.7,14.15,.07,.10,3.4,10);
    s.box(0x607b87,x,3.35,14.55,.09,.12,.85);
    const bulb=kit.mesh(kit.round,lampMat,x,3.26,15.0,.23,.10,.21,layout);bulb.name='Distant street lamp';
  }
  out.trees(180,16,72,[0x548761,0x72946c,0x4e815f],(x,z)=>{const ok=(Math.abs(x)>37||z>40||z<-44)&&townRoadClear(x,z,2.7)&&lots.every(([a,b])=>Math.hypot(x-a,z-b)>4.2);if(ok)treeLots.push([x,z,2.7]);return ok;});
  out.hills([0x3d4b61,0x49566d,0x40536a],27,6.5);
  out.clouds(0x424f6a,10);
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
  function update(street,building){lit.color.copy(dark).lerp(warm,building);lit.emissiveIntensity=2.15*building;houseMat.color.copy(dark).lerp(warm,building);houseMat.emissiveIntensity=2.4*building;lampMat.emissiveIntensity=2.7*street;}
  update(0,0);return {update};
}
