import { addGroup } from '../../core/geometry.js';
import { createPathMover } from '../../core/path-mover.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

const TAU=Math.PI*2;
const colors=[0xc6a477,0xe2c79a,0xdec09b];
const roofs=[0x365c60,0x4b6665,0x84423a];
const TOWN_HOUSES=[
  [-13,-8,0,5.4,4.2],[-6.5,-13,.1,5.1,4.1],[1,-14.5,0,5.8,4.6],[8,-13,-.2,5.1,4.1],
  [14,-7,-Math.PI/2,5.4,4.2],[15,1,-Math.PI/2,4.5,4.3],[13,9,-2.25,5,4.5],
  [-14,1,Math.PI/2,5.3,4],[-12,10,2.4,5,4.4],[-5.8,14,Math.PI,5,4.1],[6.5,14,Math.PI,5,4.1],
];
const ESTATE_HOUSES=[
  [0,-13,0,9.2,5.5],[-10,-9,.85,5,4.2],[10,-9,-.85,5,4.2],
  [-13,1,Math.PI/2,5.4,4.1],[13,1,-Math.PI/2,5.4,4.1],
];
export const TOWN_LAYOUT=Object.freeze(TOWN_HOUSES.map(x=>Object.freeze(x)));
export const ESTATE_LAYOUT=Object.freeze(ESTATE_HOUSES.map(x=>Object.freeze(x)));

// Roof footprint in local coordinates. Camera ground is conservative around roofs.
function roofGround(layout,x,z){
  let height=0;
  for(const [hx,hz,yaw,w,d] of layout){
    const dx=x-hx,dz=z-hz,c=Math.cos(yaw),s=Math.sin(yaw);
    if(Math.abs(c*dx-s*dz)<w/2+.65&&Math.abs(s*dx+c*dz)<d/2+.65)height=Math.max(height,w>8?6.8:4.7);
  }
  return height;
}
const ESTATE_TREES=[[-7,-4],[7,-4],[-8,6],[8,6],[-4,-8],[4,-8]];
const TOWN_TREES=[[-9,-9],[9,-9],[-11,6],[11,6],[-4,11],[4,11]];
const LAMPS=[[-5,-7],[5,-7],[-6,7],[6,7]];
const near=(points,x,z,r)=>points.some(([px,pz])=>Math.hypot(x-px,z-pz)<r);
// The lantern hangs out over the street on the +x side of its post.
const lampGround=(x,z)=>near(LAMPS,x-.4,z,1.1)?3.1:0;
export const estateGround=(x,z)=>Math.max(roofGround(ESTATE_LAYOUT,x,z),near(ESTATE_TREES,x,z,2.0)?3.8:0,lampGround(x,z),near([[4.7,-2]],x,z,1.3)?3.0:0,
  Math.abs(Math.abs(z)-10.5)<.3&&Math.abs(x)>2.5&&Math.abs(x)<10.5?1.1:0);
export const townGround=(x,z)=>Math.max(roofGround(TOWN_LAYOUT,x,z),near(TOWN_TREES,x,z,2.0)?3.8:0,lampGround(x,z),
  near([[-5.7,-2.4],[5.8,-2.7],[0,-6.3]],x,z,2.2)?3.1:0,near([[3.5,-4]],x,z,1.1)?3.0:0);

// Curved hipped roof: four sloping rings and raised corner tips, with tile
// relief following the roof surface. Local geometry uses the same materials
// on all four sides, not an image facade.
function roof(THREE,kit,parent,w,d,y,color,tile=.47){
  const mat=kit.matte(color), trim=kit.matte(0x343f40), gold=kit.matte(0xd0a457);
  const rows=[[-.04,w/2+.52,d/2+.50],[.22,w/2+.30,d/2+.23],[.65,w/2-.08,d/2-.32],[1.05,w/2-.60,d/2-.88],[1.32,w/2-.95,.16]];
  const data=[],idx=[];
  for(let r=0;r<rows.length;r++){
    const [h,a,b]=rows[r];
    for(const [sx,sz] of [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]){
      data.push(sx*a,y+h+(r===0&&sx&&sz?.16:0),sz*b);
    }
  }
  for(let r=0;r<rows.length-1;r++)for(let i=0;i<8;i++){
    const j=(i+1)%8,a=r*8+i,b=r*8+j,c=(r+1)*8+i,e=(r+1)*8+j;
    idx.push(a,b,c,b,e,c);
  }
  idx.push(32,33,34,32,34,36,32,36,38);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(data,3));geo.setIndex(idx);geo.computeVertexNormals();
  // Both sides visible on the thin roof surface; no transparency.
  mat.side=THREE.DoubleSide;kit.mesh(geo,mat,0,0,0,1,1,1,parent);
  const line=(a,b,r,ink)=>{const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),p=new THREE.Vector3(...a).addScaledVector(v,.5);
    const m=kit.mesh(new THREE.CylinderGeometry(r,r,v.length(),5),ink,p.x,p.y,p.z,1,1,1,parent);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());};
  for(const s of [-1,1]){
    for(let i=0;i<=Math.ceil(w/tile);i++){
      const u=-1+2*i/Math.ceil(w/tile);
      for(let r=0;r<rows.length-1;r++){
        const [h,a,b]=rows[r],[h2,a2,b2]=rows[r+1];
        line([u*a,y+h+.035,s*b],[u*a2,y+h2+.035,s*b2],.024,trim);
      }
    }
    for(let r=0;r<rows.length-1;r++){
      const [h,a,b]=rows[r],[h2,a2,b2]=rows[r+1];
      for(const z of [-1,1])line([s*a,y+h+.12,z*b],[s*a2,y+h2+.07,z*b2],.055,trim);
    }
  }
  const ridge=kit.mesh(kit.box,trim,0,y+1.38,0,w-1.68,.13,.23,parent);
  for(const s of [-1,1]){
    const tip=kit.mesh(kit.facet,gold,s*(w/2-.78),y+1.48,0,.19,.32,.19,parent);tip.rotation.z=-s*.45;
    kit.mesh(kit.round,trim,s*(w/2-.88),y+1.42,0,.28,.18,.16,parent);
  }
  return ridge;
}
function house(THREE,kit,parent,{x,z,yaw,w,d,index=0,grand=false}){
  const root=addGroup(THREE,parent,grand?'Li Jing ancestral hall':'Chentang residence',x,0,z,yaw);
  const {mesh,box,matte}=kit;
  const wood=matte(0x7d3c30),dark=matte(0x513a31),wall=matte(colors[index%3]),stone=matte(0x9c9c83),paper=matte(0xf0d6aa),gold=matte(0xc1a05a);
  const h=grand?3.15:2.45;
  mesh(box,stone,0,.17,0,w+.55,.34,d+.55,root);
  mesh(box,wall,0,.34+h/2,0,w,h,d,root);
  for(const s of [-1,1]){
    for(let i=0;i<=4;i++){
      const xx=(-.5+i/4)*w;
      mesh(box,wood,xx,.34+h/2,s*d/2,.17,h+.12,.19,root);
    }
    mesh(box,dark,0,.48,s*d/2+.015*s,w,.17,.13,root);
    mesh(box,dark,0,h+.24,s*d/2,w,.24,.17,root);
    for(const xx of [-w*.32,w*.32]){
      mesh(box,dark,xx,1.65,s*(d/2+.025),.95,1.02,.075,root);
      mesh(box,paper,xx,1.65,s*(d/2+.078),.80,.86,.06,root);
      for(let k=-1;k<=1;k++)mesh(box,wood,xx+k*.23,1.65,s*(d/2+.117),.042,.86,.04,root);
      for(let k=-1;k<=1;k++)mesh(box,wood,xx,1.65+k*.24,s*(d/2+.12),.80,.040,.04,root);
    }
    // Sliding double doors, ring handles and carved transom.
    mesh(box,dark,0,1.25,s*(d/2+.032),1.4,1.82,.10,root);
    for(const q of [-1,1]){
      mesh(box,wood,q*.33,1.27,s*(d/2+.095),.61,1.65,.08,root);
      mesh(box,gold,q*.12,1.27,s*(d/2+.16),.09,.12,.045,root);
    }
    mesh(box,wood,0,2.30,s*(d/2+.08),1.52,.32,.12,root);
    for(let k=-2;k<=2;k++)mesh(box,gold,k*.25,2.30,s*(d/2+.15),.11,.11,.03,root).rotation.z=Math.PI/4;
    for(let i=0;i<3;i++)mesh(box,stone,0,.05+i*.095,s*(d/2+.92-i*.24),1.75,.1,.31,root);
    for(const q of [-1,1]){
      const lx=q*(w/2-.38);
      mesh(box,dark,lx,h+.05,s*(d/2+.13),.035,.37,.035,root);
      mesh(kit.round,matte(0xc83d36),lx,h-.24,s*(d/2+.16),.23,.30,.23,root);
      mesh(box,gold,lx,h-.51,s*(d/2+.16),.035,.17,.035,root);
    }
    for(const q of [-1,1])mesh(box,wood,s*w/2,.34+h/2,q*d/3,.17,h,.17,root);
  }
  roof(THREE,kit,root,w,d,h+.34,roofs[index%3]);
  if(grand){
    const upper=addGroup(THREE,root,'Raised second roof',0,h+.85,0);
    mesh(box,wood,0,.43,0,w*.70,.86,d*.6,upper);
    roof(THREE,kit,upper,w*.72,d*.62,.76,0x425b5a);
  }
  return root;
}

function tree(THREE,kit,parent,x,z,variant=0){
  const root=addGroup(THREE,parent,'Courtyard tree',x,0,z);
  const {mesh,round,matte}=kit;
  mesh(new THREE.CylinderGeometry(.13,.27,2.4,7),matte(0x71513d),0,1.2,0,1,1,1,root).rotation.z=.10;
  for(let i=0;i<7;i++){
    const a=i*2.4,r=i===6?0:.72+.12*Math.sin(i*2);
    mesh(round,matte(variant?i%2?0xeaa8a0:0xce777b:i%2?0x6c9e59:0x427b49),Math.cos(a)*r,2.35+(i%3)*.34,Math.sin(a)*r,1.0,.72,.95,root);
  }
}
function mountains(THREE,kit,scene,storm){
  const root=addGroup(THREE,scene,'Distant mountains');
  for(let i=0;i<17;i++){
    const a=i*TAU/17, r=34+4*Math.sin(i*2.1), h=8+5*(.5+.5*Math.sin(i*4));
    kit.mesh(new THREE.ConeGeometry(4.5+2*Math.cos(i),h,6),kit.matte(storm?i%2?0x556b74:0x62787f:i%2?0x8aa8a6:0x9bb6b5),Math.cos(a)*r,h/2-.4,Math.sin(a)*r,1,1,1,root).rotation.y=i*.4;
  }
  if(storm)return;
  const clouds=addGroup(THREE,scene,'Soft clouds');
  for(let i=0;i<8;i++){
    const a=i*TAU/8;
    for(let j=0;j<3;j++)kit.mesh(kit.round,kit.matte(0xfff5e2),Math.cos(a)*28+j*1.5,11+.5*Math.sin(i+j),Math.sin(a)*28,2.3,1.0,1.25,clouds);
  }
}
function streetLamps(THREE,kit,parent,points){
  const {mesh,box,round,matte}=kit;
  for(const [x,z] of points){
    const root=addGroup(THREE,parent,'Lantern post',x,0,z);
    mesh(box,matte(0x646958),0,.13,0,.48,.26,.48,root);
    mesh(box,matte(0x713c32),0,1.55,0,.15,2.8,.15,root);
    mesh(box,matte(0x713c32),.43,2.85,0,.95,.12,.16,root);
    mesh(box,matte(0x9a743b),.8,2.65,0,.04,.35,.04,root);
    mesh(round,matte(0xcc3f3c),.8,2.30,0,.24,.32,.24,root);
    mesh(box,matte(0xe8b851),.8,2.02,0,.10,.07,.10,root);
  }
}

/** `storm` darkens the mountains and leaves out the fair-weather clouds; `clear(x, z)` keeps a spot free of houses, trees and lamps. */
export function createChentang(THREE,scene,kit,{estate=false,storm=false,clear=()=>false}={}){
  const {mesh,box,round,matte}=kit;
  const ground=addGroup(THREE,scene,estate?'Li Jing estate':'Chentang town');
  mesh(new THREE.CylinderGeometry(28,29,.5,64),matte(0x829e70),0,-.29,0,1,1,1,ground);
  mesh(new THREE.CylinderGeometry(estate?10:12,estate?10:12,.08,64),matte(estate?0xc2b59c:0xc9af8a),0,-.04,0,1,1,1,ground);
  // Broad central street and stone paths, with staggered paving courses.
  for(let i=-12;i<=12;i++)for(let j=-2;j<=2;j++){
    const stone=mesh(box,matte((i+j)%3===0?0xc1aa85:0xd6c4a2),j*.73+(i%2)*.18,.008,i*.73,.69,.018,.69,ground);
    stone.rotation.y=(i+j)%2*.025;
  }
  if(estate)for(let i=-9;i<=9;i++)for(let j=-1;j<=1;j++)mesh(box,matte(0xd4c3a7),i*.78,.024,j*.70,.74,.022,.66,ground);
  (estate?ESTATE_LAYOUT:TOWN_LAYOUT).forEach(([x,z,yaw,w,d],index)=>{if(!clear(x,z))house(THREE,kit,ground,{x,z,yaw,w,d,index,grand:estate&&index===0});});
  mountains(THREE,kit,scene,storm);
  for(let i=0;i<22;i++){
    const a=i*TAU/22+.13,r=(estate?20:23)+1.7*Math.sin(i*1.7);
    tree(THREE,kit,ground,Math.cos(a)*r,Math.sin(a)*r,i%4===0);
  }
  for(const [i,[x,z]] of (estate?ESTATE_TREES:TOWN_TREES).entries())if(!clear(x,z))tree(THREE,kit,ground,x,z,i%3===0);
  streetLamps(THREE,kit,ground,LAMPS.filter(([x,z])=>!clear(x,z)));
  if(estate){
    // Low garden enclosure, with an open central entry. All four sides have detail.
    for(const s of [-1,1])for(let i=-7;i<=7;i++){
      if(Math.abs(i)<2)continue;
      mesh(box,matte(0xdfd1b4),i*1.4,.43,s*10.5,1.38,.86,.27,ground);
      mesh(box,matte(0x65736b),i*1.4,.91,s*10.5,1.43,.16,.40,ground);
    }
  }
  // This entire set is rigid. Flatten its mesh transforms into one static parent,
  // allowing CORE to batch like materials across the houses, trees and pavement.
  ground.updateMatrixWorld(true);
  const rigid=[];
  ground.traverse(node=>{if(node.isMesh&&node.parent!==ground)rigid.push(node);});
  for(const part of rigid)ground.attach(part);
  for(const child of [...ground.children])if(child.isGroup)child.removeFromParent();
  return ground;
}

// A shared prop lifecycle: damped reaction weight, uninterrupted phase clock.
function animated({id,object,hit,duration=2.2,sound=()=>{},cue,pose}){
  let time=0,amount=0,target=0;
  const reaction=createTapReaction({duration,apply(t){target=pulse(t);},rest(){target=0;}});
  return {id,object,hit,get busy(){return reaction.active||amount>.02;},onTap(){reaction.trigger();sound(cue);},
    update(dt){time+=dt;reaction.update(dt);amount+=(target-amount)*Math.min(1,dt*9);pose(time,amount);},
    reset(){time=amount=target=0;reaction.reset();pose(0,0);}};
}
export function createLantern(THREE,kit,parent,{id,x,z,sound}){
  const object=addGroup(THREE,parent,'Silk lantern',x,0,z),shade=addGroup(THREE,object,'Hanging lantern',0,2.2,0);
  const {mesh,box,round,matte}=kit;
  mesh(box,matte(0x673c31),-.6,1.25,0,.14,2.5,.15,object);
  mesh(box,matte(0x673c31),-.29,2.54,0,.79,.12,.14,object);
  mesh(box,matte(0xf4c16c),0,.3,0,.05,.42,.05,shade);
  const fabric=new THREE.MeshStandardMaterial({color:0xc43332,emissive:0xff8b28,emissiveIntensity:.05,flatShading:true});
  mesh(round,fabric,0,-.08,0,.35,.43,.35,shade);
  for(let i=0;i<8;i++){const a=i*TAU/8;mesh(box,matte(0xe4ac48),Math.cos(a)*.30,-.08,Math.sin(a)*.30,.04,.58,.04,shade);}
  for(const y of [-.5,.34])mesh(new THREE.CylinderGeometry(.18,.18,.09,10),matte(0xe1ae51),0,y,0,1,1,1,shade);
  for(let i=0;i<5;i++)mesh(box,matte(0xe1ae51),(i-2)*.047,-.66,0,.025,.24,.028,shade);
  return animated({id,object,hit:createHitBox(THREE,object,{radius:.62,y:2.1}),sound,cue:'lantern',pose(t,a){shade.rotation.z=.035*Math.sin(t*1.5)+a*.25*Math.sin(t*5);fabric.emissiveIntensity=.05+a*1.4;}});
}
export function createBell(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Bronze courtyard bell',x,0,z);
  const {mesh,box,matte}=kit;
  for(const s of [-1,1])mesh(box,matte(0x7c4132),s*.65,1.3,0,.18,2.6,.22,object);
  mesh(box,matte(0x633d31),0,2.55,0,1.65,.20,.32,object);
  const swing=addGroup(THREE,object,'Swinging bell',0,2.40,0);
  mesh(new THREE.LatheGeometry([[.08,0],[.20,-.17],[.25,-.49],[.35,-.72],[.40,-.79],[.29,-.79],[.22,-.52],[.15,-.18],[.08,0]].map(p=>new THREE.Vector2(...p)),16),matte(0xaf803e),0,0,0,1,1,1,swing);
  mesh(new THREE.TorusGeometry(.30,.025,6,20),matte(0xf0bf69),0,-.74,0,1,1,1,swing).rotation.x=Math.PI/2;
  const clapper=addGroup(THREE,swing,'Clapper',0,-.34,0);
  mesh(box,matte(0x775132),0,-.22,0,.04,.44,.04,clapper);mesh(kit.round,matte(0x775132),0,-.45,0,.105,.105,.105,clapper);
  return animated({id:'bell',object,hit:createHitBox(THREE,object,{radius:.65,y:1.85}),sound,cue:'bell',pose(t,a){swing.rotation.z=.36*a*Math.sin(t*7);clapper.rotation.z=-.20*a*Math.sin(t*7-.6);}});
}

export function createKoiPond(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Lotus koi pond',x,0,z);
  const {mesh,round,matte}=kit;
  mesh(new THREE.CylinderGeometry(2,2,.10,32),matte(0x659fa5),0,.04,0,1,1,1,object);
  mesh(new THREE.TorusGeometry(1.97,.18,6,32),matte(0x8e9382),0,.08,0,1,1,1,object).rotation.x=Math.PI/2;
  const fish=[],ring=addGroup(THREE,object,'Water ripples',0,.12,0);
  for(let i=0;i<3;i++)mesh(new THREE.TorusGeometry(.34+i*.32,.014,5,24),matte(0xb1d8d4),0,0,0,1,1,1,ring).rotation.x=Math.PI/2;
  for(let i=0;i<4;i++){
    const koi=addGroup(THREE,object,'Koi '+i);
    mesh(round,matte(i%2?0xf3ce81:0xf5e4c7),0,0,0,.13,.10,.32,koi);
    mesh(round,matte(i%2?0xea9237:0xd5543e),0,.07,.06,.115,.05,.15,koi);
    const tail=addGroup(THREE,koi,'Koi tail',0,0,-.29);
    mesh(kit.facet,matte(0xf0a54e),0,0,-.08,.20,.045,.16,tail);fish.push({koi,tail});
  }
  for(let i=0;i<5;i++){
    const a=i*TAU/5+.4, pad=addGroup(THREE,object,'Lotus',Math.cos(a)*1.45,.15,Math.sin(a)*1.45);
    mesh(round,matte(0x517d49),0,0,0,.31,.045,.27,pad);
    for(let j=0;j<6;j++){const b=j*TAU/6;mesh(round,matte(i%2?0xe9a8aa:0xf2c2b7),Math.cos(b)*.11,.10,Math.sin(b)*.11,.085,.15,.085,pad).rotation.z=-Math.cos(b)*.55;}
    mesh(round,matte(0xffcf6d),0,.13,0,.075,.07,.075,pad);
  }
  return animated({id:'koi-pond',object,hit:createHitBox(THREE,object,{radius:1.8,y:.20}),sound,cue:'splash',pose(t,a){
    fish.forEach(({koi,tail},i)=>{const p=t*.7+i*TAU/4,r=1.13+.12*Math.sin(t+i);koi.position.set(Math.cos(p)*r,.115+a*.22*Math.max(0,Math.sin(t*4+i)),Math.sin(p)*r);koi.rotation.y=-p;tail.rotation.y=.48*Math.sin(t*6+i);});
    ring.scale.setScalar(.65+a*.55+.06*Math.sin(t*2));ring.visible=a>.04;
  }});
}

export function createMarketStall(THREE,kit,parent,{id,x,z,yaw=0,goods='fruit',sound}){
  const object=addGroup(THREE,parent,'Market stall '+goods,x,0,z,yaw);
  const {mesh,box,round,matte}=kit,wood=matte(0x85583d),dark=matte(0x614331);
  const textile=matte(goods==='fruit'?0xb7473b:goods==='buns'?0x47847f:0xcf964d);
  mesh(box,wood,0,.55,0,2.5,1.0,1.28,object);
  mesh(box,dark,0,1.08,0,2.75,.13,1.48,object);
  for(const s of [-1,1])for(const q of [-1,1])mesh(box,wood,s*1.22,1.45,q*.60,.11,2.9,.11,object);
  for(const s of [-1,1]){
    const aw=mesh(box,textile,0,2.85,s*.58,2.96,.10,1.30,object);aw.rotation.x=s*.23;
    for(let i=0;i<7;i++)mesh(box,matte(0xf1d2a4),(i-3)*.40,2.59,s*1.17,.22,.24,.08,object);
  }
  const bins=[];
  for(let i=0;i<3;i++){
    const bin=addGroup(THREE,object,'Display basket '+i,(i-1)*.80,1.18,0);bins.push(bin);
    mesh(new THREE.CylinderGeometry(.36,.27,.14,10),matte(0xb99057),0,0,0,1,1,1,bin);
    if(goods==='tea'){
      const porcelain=matte(i%2?0x7baca0:0xf3e2c7),ink=matte(0x456f77);
      mesh(round,porcelain,0,.22,0,.21,.20,.21,bin);
      mesh(new THREE.CylinderGeometry(.11,.155,.08,12),ink,0,.40,0,1,1,1,bin);
      mesh(round,porcelain,0,.46,0,.055,.055,.055,bin);
      mesh(new THREE.TorusGeometry(.13,.03,5,16,Math.PI*1.6),porcelain,-.20,.23,0,1,1,1,bin).rotation.z=.40;
      mesh(new THREE.CylinderGeometry(.055,.09,.18,8),porcelain,.22,.25,0,1,1,1,bin).rotation.z=-.75;
      continue;
    }
    for(let j=0;j<8;j++){const a=j*TAU/8;mesh(round,matte(goods==='fruit'?[0xc8413b,0xf0b64e,0x7fa14e][i]:goods==='buns'?0xf3ddab:i%2?0xd19e5b:0xb54f41),Math.cos(a)*.22,.13,Math.sin(a)*.22,.12,.10,.12,bin);}
    mesh(round,matte(goods==='fruit'?0xf0b34c:0xf2cf9a),0,.21,0,.14,.12,.14,bin);
  }
  return animated({id,object,hit:createHitBox(THREE,object,{radius:.95,y:1.3}),sound,cue:'goods',pose(t,a){bins.forEach((b,i)=>{b.position.y=1.18+a*.20*Math.max(0,Math.sin(t*5+i));b.rotation.y=a*.22*Math.sin(t*4+i);});}});
}

export function createBasketStack(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Stack of baskets',x,0,z),baskets=[];
  const {mesh,round,matte}=kit;
  for(let i=0;i<3;i++){
    const b=addGroup(THREE,object,'Woven basket '+i,0,.30+i*.48,0);baskets.push(b);
    const r=.48-i*.07;
    mesh(new THREE.CylinderGeometry(r,r*.8,.43,12),matte(0xb9874d),0,0,0,1,1,1,b);
    for(let j=0;j<3;j++)mesh(new THREE.TorusGeometry(r-.015,.025,6,18),matte(j%2?0xe6bc73:0x8b633d),0,-.15+j*.15,0,1,1,1,b).rotation.x=Math.PI/2;
    mesh(new THREE.TorusGeometry(r*.67,.04,5,14,Math.PI),matte(0x90613e),0,.2,0,1,1,1,b);
    for(let j=0;j<7;j++){const a=j*TAU/7;mesh(round,matte(j%2?0xeaa848:0xe5c26d),Math.cos(a)*r*.66,.25,Math.sin(a)*r*.66,.115,.11,.115,b);}
  }
  let scatter=0;
  const reaction=animated({id:'basket-stack',object,hit:createHitBox(THREE,object,{radius:.86,y:.80}),sound,cue:'goods',pose(t,a){const q=Math.max(scatter,a);baskets.forEach((b,i)=>{const d=(i-1)*1.12*q;b.position.set(d,.30+i*.48*(1-q)+.20*Math.sin(i*1.7+.6)*q,.40*q*(i%2?1:-1));b.rotation.z=(i-1)*.86*q;});}});
  return {...reaction,setScatter(v){scatter=v;},reset(){scatter=0;reaction.reset();}};
}
export function createRock(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Heavy stone',x,0,z),rock=addGroup(THREE,object,'Floating stone',0,.53,0);
  kit.mesh(kit.facet,kit.matte(0x777f79),0,0,0,.81,.69,.65,rock);
  kit.mesh(kit.facet,kit.matte(0xa6aba1),.19,.16,.34,.28,.20,.24,rock);
  return animated({id:'heavy-stone',object,hit:createHitBox(THREE,object,{radius:.90,y:.6}),sound,cue:'hero',pose(t,a){rock.position.y=.53+a*1.8;rock.rotation.z=a*.40*Math.sin(t*4);}});
}
export function createChicken(THREE,kit,parent,{x,z,id,sound}){
  const object=addGroup(THREE,parent,'Market hen',x,0,z);object.scale.setScalar(1.14);const body=addGroup(THREE,object,'Hen body',0,.50,0);
  const {mesh,round,matte}=kit,cream=matte(0xf4dfbe),red=matte(0xc8483a),orange=matte(0xe3a54b);
  mesh(round,cream,0,0,0,.38,.39,.46,body);
  const head=addGroup(THREE,body,'Hen head',0,.36,.35);
  mesh(round,cream,0,0,0,.21,.23,.21,head);
  mesh(kit.facet,orange,0,-.025,.23,.11,.08,.14,head);
  for(const s of [-1,1])mesh(round,matte(0x352b27),s*.14,.05,.13,.034,.034,.032,head);
  for(let i=0;i<3;i++)mesh(round,red,0,.22-i*.02,-.1+i*.085,.058,.10,.058,head);
  const wings=[];
  for(const s of [-1,1]){
    const wing=addGroup(THREE,body,'Hen wing',s*.31,.04,0);wings.push(wing);
    mesh(round,matte(0xdcb78d),s*.06,0,-.05,.13,.26,.31,wing);
    mesh(new THREE.CylinderGeometry(.028,.04,.30,6),orange,s*.14,-.43,0,1,1,1,body);
  }
  for(let i=0;i<3;i++)mesh(round,cream,(i-1)*.12,.25,-.44,.11,.33,.12,body).rotation.x=-.60;
  const path=createPathMover([[x,0,z],[x+.9,0,z+.7],[x-.3,0,z+1],[x-.6,0,z]],{closed:true});
  return animated({id,object,hit:createHitBox(THREE,object,{radius:.72,y:.65}),sound,cue:'hen',pose(t,a){
    const p=path.at(t*.33);object.position.x=p.position[0];object.position.z=p.position[2];object.rotation.y=p.yaw;
    body.position.y=.5+.055*Math.sin(t*6)+a*.35*Math.sin(t*5)**2;head.rotation.x=.30*Math.sin(t*4)*(1-a);
    wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*a*.63*Math.sin(t*8);});
  }});
}

// Shared story-local architectural pieces for the mountain temple and later festival.
export { roof as createCurvedRoof, house as createChineseHall };
