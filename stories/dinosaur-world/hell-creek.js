// Hell Creek floodplain-specific layer. The two backwaters are artistic
// examples of seasonally wet terrain, not a map of one fossil locality.
import {plantGeometry} from './living-environment.js';
export const HELL_CREEK_POOLS=Object.freeze([
  Object.freeze({x:-1.5,z:10.7,rx:3.6,rz:2.65,level:-.16}),
  Object.freeze({x:14,z:-8.2,rx:2.9,rz:2.15,level:-.16}),
]);
export const poolDistance=(p,x,z)=>Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz);
export function backwaterDepth(x,z){
  let depth=0;
  for(const p of HELL_CREEK_POOLS){
    const d=poolDistance(p,x,z);
    if(d<1)depth=Math.max(depth,.78*(1-d**4));
  }
  return depth;
}
export const wetPoolMargin=(x,z)=>HELL_CREEK_POOLS.some(p=>poolDistance(p,x,z)<1.05);
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

export function createHellCreekHabitat(THREE,scene,kit,{ground,course,clear}){
  const rnd=random(915),{mesh,matte}=kit,dummy=new THREE.Object3D(),tau=Math.PI*2;
  dummy.rotation.order='YXZ'; // yaw rotates the horizontal long axis of fallen trunks
  const eligible=(x,z)=>!clear(x,z)&&!wetPoolMargin(x,z)&&Math.abs(z-course(x))>4.1&&ground(x,z)>-.1;
  function instances(name,geometry,material,items){
    const m=new THREE.InstancedMesh(geometry,material,items.length);m.name=name;
    items.forEach((p,i)=>{
      dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.sx,p.sy,p.sz);
      dummy.rotation.set(p.rx??0,p.yaw??0,p.rz??0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
      if(p.color)m.setColorAt(i,new THREE.Color(p.color));
    });m.instanceMatrix.needsUpdate=true;scene.add(m);return m;
  }
  // Dark shallow water lies inside the depression, with the outer edge
  // naturally hidden by the rising terrain. No duplicate ground surfaces.
  const waterMat=new THREE.MeshPhongMaterial({color:0x477b66,specular:0x9cbbaa,shininess:26,side:THREE.DoubleSide});
  for(const [i,p] of HELL_CREEK_POOLS.entries()){
    const geo=new THREE.CircleGeometry(1,36);geo.rotateX(-Math.PI/2);
    const water=mesh(geo,waterMat,p.x,p.level,p.z,p.rx*.99,1,p.rz*.99);
    water.name='Hell Creek backwater '+(i+1);
    water.receiveShadow=true;
  }
  const ringCount=12,segments=12,ringPositions=new Float32Array(ringCount*segments*6);
  const rings=new THREE.BufferGeometry();rings.setAttribute('position',new THREE.BufferAttribute(ringPositions,3).setUsage(THREE.DynamicDrawUsage));
  const ripple=new THREE.LineSegments(rings,new THREE.LineBasicMaterial({color:0x9bc1ae,transparent:true,opacity:.45,depthWrite:false}));
  ripple.name='Hell Creek backwater ripples';ripple.frustumCulled=false;ripple.raycast=()=>{};scene.add(ripple);
  const seeds=Array.from({length:ringCount},(_,i)=>{
    const p=HELL_CREEK_POOLS[i%2];return {p,x:p.x+(rnd()-.5)*p.rx*.75,z:p.z+(rnd()-.5)*p.rz*.75,phase:rnd()};
  });
  const circle=Array.from({length:segments+1},(_,i)=>[Math.cos(i/segments*tau),Math.sin(i/segments*tau)]);
  let time=0,clock=1;
  function update(dt,weather={}){
    time+=dt;clock+=dt;if(clock<1/30-1e-8)return;clock=0;
    for(const [i,s] of seeds.entries()){
      const k=(s.phase+time*(.27+.22*(weather.rain??0)))%1,r=.08+.35*k;
      for(let j=0;j<segments;j++){
        const a=circle[j],b=circle[j+1],o=(i*segments+j)*6,y=s.p.level+.018;
        ringPositions.set([s.x+a[0]*r,y,s.z+a[1]*r,s.x+b[0]*r,y,s.z+b[1]*r],o);
      }
    }rings.attributes.position.needsUpdate=true;
  }

  // Ferns ring the backwaters and river, not the open dinosaur paths.
  const ferns=[];
  for(const p of HELL_CREEK_POOLS)for(let i=0;i<9;i++){
    const a=i/9*tau+.24,x=p.x+Math.cos(a)*p.rx*1.24,z=p.z+Math.sin(a)*p.rz*1.24;
    if(!eligible(x,z))continue;
    const s=.8+rnd()*.42;ferns.push({x,y:ground(x,z),z,sx:s,sy:s,sz:s,yaw:rnd()*tau});
  }
  instances('Hell Creek wet-bank ferns',plantGeometry(THREE,'fern'),new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide}),ferns);
  // Layer shrubs in irregular clumps across the forest edge, avoiding the
  // explorer, water and all authored near-camera travel corridors.
  const shrubs=[];
  for(let i=0;i<32;i++){
    const a=i/32*tau+.15,r=14.5+rnd()*7,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(!eligible(x,z))continue;
    for(let j=0;j<3;j++){
      const px=x+(rnd()-.5)*1.5,pz=z+(rnd()-.5)*1.5;
      if(!eligible(px,pz))continue;
      const s=.48+rnd()*.6;shrubs.push({x:px,y:ground(px,pz)+s*.4,z:pz,sx:s,sy:s*.6,sz:s*.85,yaw:rnd()*tau,color:[0x709c62,0x527c4b,0xa3b978][j]});
    }
  }
  const lowPoly=new THREE.IcosahedronGeometry(1,0);
  instances('Hell Creek leafy shrub clusters',lowPoly,matte(0x69874e),shrubs);
  const trunks=[],crowns=[];
  for(let i=0;i<15;i++){
    const a=i/15*tau+.22,r=24+rnd()*3,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(!eligible(x,z))continue;
    const h=9+rnd()*5,y=ground(x,z);
    trunks.push({x,y:y+h*.43,z,sx:.28,sy:h*.86,sz:.28,yaw:a});
    for(let j=0;j<4;j++){
      const b=a+j*tau/4,w=h*(.22+rnd()*.045);
      crowns.push({x:x+Math.cos(b)*h*.14,y:y+h*(.77+rnd()*.13),z:z+Math.sin(b)*h*.14,sx:w,sy:h*.16,sz:w*.9,yaw:b,color:[0x609154,0x4d794b,0x7d9b59,0x66894e][j]});
    }
  }
  instances('Hell Creek woodland infill trunks',new THREE.CylinderGeometry(.62,1,1,6),matte(0x74553d),trunks);
  instances('Hell Creek woodland infill crowns',lowPoly,matte(0x70955f),crowns);
  // Three deadwood pieces; placement checks the full length, not just the center.
  const logs=[],ends=[];
  for(const [x,z,yaw,length] of [[-4.8,13.6,.5,2.8],[14.8,-5.2,1.0,2.5],[-16.8,6.8,-.6,3.3]]){
    const dx=Math.sin(yaw),dz=Math.cos(yaw);
    if(![-1,0,1].every(k=>eligible(x+k*dx*length*.5,z+k*dz*length*.5)))continue;
    const y=ground(x,z)+.24;
    logs.push({x,y,z,sx:.24,sy:length,sz:.24,rx:Math.PI/2,yaw});
    for(const k of [-1,1])ends.push({x:x+k*dx*length*.505,y,z:z+k*dz*length*.505,sx:.21,sy:.023,sz:.21,rx:Math.PI/2,yaw});
  }
  instances('Hell Creek fallen deadwood',new THREE.CylinderGeometry(.88,1,1,9),matte(0x644c35),logs);
  instances('Hell Creek exposed woody ends',new THREE.CylinderGeometry(1,1,1,9),matte(0xc29a68),ends);
  update(0);
  return {update,reset(){time=0;clock=1;update(0);},counts:{ferns:ferns.length,shrubs:shrubs.length,trees:trunks.length,logs:logs.length}};
}
