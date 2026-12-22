import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction,pulse } from '../../core/tap-reactions.js';
import { createCurvedRoof,createChineseHall } from './chentang.js';

const TAU=Math.PI*2;
const TREES=[[-7.8,-5.5],[7.7,-5.4],[-7.7,4.2],[7.5,4.5],[-10,-.5],[10,.5]];
const HALLS=[[-9,-9.7,.72,4.8,3.7],[9,-9.7,-.72,4.8,3.7]];
const near=(x,z,px,pz,r)=>Math.hypot(x-px,z-pz)<r;
export function templeGround(x,z){
  let h=0;
  if(Math.abs(x)<4.8&&z<-9.4&&z>-16.2)h=6.7;
  for(const [px,pz] of HALLS)if(near(x,z,px,pz,3.4))h=Math.max(h,4.8);
  if(TREES.some(([px,pz])=>near(x,z,px,pz,1.4)))h=Math.max(h,4.0);
  if(near(x,z,4.2,-2.25,1.1))h=Math.max(h,2.3);
  if(near(x,z,-5.3,-1.5,1.0))h=Math.max(h,1.8);
  if(near(x,z,-5.5,3.6,.75))h=Math.max(h,2.7);
  if(near(x,z,5.6,4.6,.75))h=Math.max(h,2.6);
  if(near(x,z,-12,-6,2.1)||near(x,z,12,-6,2.1))h=Math.max(h,7.2);
  if(near(x,z,3.9,2.1,1.3))h=Math.max(h,1.1);
  return h;
}

function rockIsland(THREE,kit,parent,x,z,r,h,y=0){
  const data=[],idx=[],n=12;
  const levels=[[-h,r*.60],[-h*.69,r*.76],[-h*.30,r*.84],[0,r]];
  for(let j=0;j<levels.length;j++){
    const [yy,rr]=levels[j];
    for(let i=0;i<n;i++){
      const a=i*TAU/n,scale=1+.12*Math.sin(i*4.4+z+j*.8);
      data.push(Math.cos(a)*rr*scale,yy+.17*Math.sin(i*2.4)*(j===levels.length-1?0:1),Math.sin(a)*rr*scale);
    }
  }
  for(let j=0;j<levels.length-1;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,c,b,b,c,d);
  }
  const cap=levels.length*n;data.push(0,0,0);
  for(let i=0;i<n;i++)idx.push(cap,(levels.length-1)*n+(i+1)%n,(levels.length-1)*n+i);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(data,3));g.setIndex(idx);g.computeVertexNormals();
  const stone=kit.matte(0x758589);stone.side=THREE.DoubleSide;
  kit.mesh(g,stone,x,y,z,1,1,1,parent);
}
function peachTree(THREE,kit,parent,x,z,i){
  const {mesh,round,matte}=kit,trunk=matte(0x76513a),leaf=matte(0x6f9863);
  const root=addGroup(THREE,parent,'Peach blossom tree',x,0,z);
  mesh(new THREE.CylinderGeometry(.13,.28,2.35,7),trunk,0,1.17,0,1,1,1,root).rotation.z=.12;
  for(let j=0;j<5;j++){
    const a=j*TAU/5+.2*i,branch=addGroup(THREE,root,'Peach branch',0,1.6,0,a);
    mesh(new THREE.CylinderGeometry(.06,.105,1.22,6),trunk,0,.38,.43,1,1,1,branch).rotation.x=.84;
    mesh(round,matte(j%2?0xf0b0ac:0xd97c89),0,1.04,.83,.83,.62,.76,branch);
    mesh(round,matte(0xf4c2ba),.23,1.32,.64,.55,.48,.52,branch);
    mesh(round,leaf,-.38,.94,.58,.24,.17,.24,branch);
    if(j%2)mesh(round,matte(0xf5a46d),.28,.75,.70,.10,.12,.10,branch);
  }
}
function pine(THREE,kit,parent,x,z,size){
  const {mesh,matte}=kit;
  mesh(new THREE.CylinderGeometry(.12,.20,1.8,7),matte(0x685445),x,.9*size,z,size,size,size,parent);
  for(let i=0;i<3;i++)mesh(new THREE.ConeGeometry(.94-i*.20,1.28,9),matte(i%2?0x587f6a:0x3e6d58),x,(1.38+i*.6)*size,z,size,size,size,parent);
}
function mountainHall(THREE,kit,parent){
  const r=addGroup(THREE,parent,'Taiyi mountain temple',0,0,-12.4);
  const {mesh,box,matte}=kit,stone=matte(0x9da9a3),red=matte(0x8f453c),gold=matte(0xe1b461),jade=matte(0x3c6866),cream=matte(0xe9d7b3);
  mesh(box,stone,0,.35,0,8.8,.7,5.4,r);
  for(let i=0;i<5;i++)mesh(box,stone,0,.065+i*.13,3.75-i*.26,3.5,.13,.30,r);
  // Open pillared porch with solid inner walls; sightlines remain clear from every angle.
  mesh(box,cream,0,2.0,-.65,6.7,2.65,3.2,r);
  for(const s of [-1,1])for(let i=-2;i<=2;i++){
    mesh(new THREE.CylinderGeometry(.13,.18,2.7,10),red,i*1.55,2.05,s*2.18,1,1,1,r);
    mesh(new THREE.CylinderGeometry(.25,.29,.18,10),stone,i*1.55,.80,s*2.18,1,1,1,r);
    mesh(box,gold,i*1.55,3.30,s*2.18,.38,.19,.38,r);
  }
  for(const side of [-1,1]){
    mesh(box,red,0,3.45,side*2.2,7.65,.27,.34,r);
    mesh(box,jade,0,3.19,side*2.64,2.16,.58,.09,r);
    for(let i=-2;i<=2;i++)mesh(box,gold,i*.35,3.19,side*2.70,.19,.19,.03,r).rotation.z=Math.PI/4;
    for(const s of [-1,1]){
      mesh(box,red,s*1.95,1.95,side*1.03-.65,1.1,1.38,.12,r);
      mesh(box,cream,s*1.95,1.95,side*1.09-.65,.91,1.2,.07,r);
      for(let i=-2;i<=2;i++)mesh(box,jade,s*1.95+i*.18,1.95,side*1.15-.65,.032,1.2,.03,r);
      for(let i=-2;i<=2;i++)mesh(box,jade,s*1.95,1.95+i*.23,side*1.16-.65,.91,.032,.03,r);
    }
  }
  createCurvedRoof(THREE,kit,r,8,5.0,3.6,0x3c6866);
  const upper=addGroup(THREE,r,'Second temple roof',0,4.32,0);
  mesh(box,red,0,.39,0,4.85,.78,2.6,upper);
  mesh(box,gold,0,.72,0,4.93,.12,2.68,upper);
  createCurvedRoof(THREE,kit,upper,5.3,3.3,.76,0x4f7771);
  mesh(kit.round,gold,0,6.6,0,.26,.28,.26,r);
  return r;
}

function addClouds(THREE,kit,scene){
  const strata=[];
  for(let i=0;i<14;i++){
    const a=i*TAU/14,r=22+3*Math.sin(i*2.1),g=addGroup(THREE,scene,'Drifting mountain cloud',Math.cos(a)*r,-2.1+1.1*Math.sin(i),Math.sin(a)*r);
    for(let j=0;j<4;j++)kit.mesh(kit.round,kit.matte(j%2?0xe8f3ee:0xf4f8ee),(j-1.5)*1.7,.25*Math.sin(j*2+i),0,2.2,.8+(.2*j),1.4,g);
    strata.push({g,x:g.position.x,z:g.position.z,y:g.position.y});
  }
  let time=0;
  function update(dt){time+=dt;strata.forEach(({g,x,y,z},i)=>{g.position.set(x+.7*Math.sin(time*.21+i),y+.22*Math.sin(time*.35+i),z+.45*Math.cos(time*.19+i));});}
  return {update,reset(){time=0;update(0);}};
}
function waterfall(THREE,kit,parent,x,z,side){
  const r=addGroup(THREE,parent,'Mountain waterfall',x,0,z,side*.40);
  const {mesh,round,matte}=kit;
  // A layered rock spring above a cascade, with solid faceted trough and foam.
  for(let i=0;i<7;i++)mesh(kit.facet,matte(i%2?0x627a79:0x8c9b8d),Math.sin(i*2.2)*1.4,1.0+i*.83,-.85-.24*Math.cos(i),1.45,.95,1.05,r);
  const flow=addGroup(THREE,r,'Water curtain');
  mesh(kit.box,matte(0x81c8d3),0,2.8,0,.96,5.5,.20,flow);
  const strips=[];
  for(let i=0;i<7;i++){const p=mesh(kit.box,matte(i%2?0xc4ebea:0x9cdae1),(i-3)*.13,2.5,.13,.055,.72,.035,flow);p.name='Falling water streak';strips.push(p);}
  const pool=addGroup(THREE,r,'Spring basin',0,0,.86);
  mesh(new THREE.CylinderGeometry(1.62,1.68,.15,28),matte(0x639da8),0,.065,0,1,1,1,pool);
  mesh(new THREE.TorusGeometry(1.59,.105,6,28),matte(0x748e82),0,.10,0,1,1,1,pool).rotation.x=Math.PI/2;
  const foam=[];
  for(let i=0;i<10;i++){const a=i*TAU/10,p=mesh(round,matte(0xd4f0e9),Math.sin(a)*.45,.18,Math.cos(a)*.45,.18,.09,.18,pool);p.name='Water foam';foam.push(p);}
  let t=0;
  function update(dt){t+=dt;strips.forEach((p,i)=>p.position.y=.25+(5.0-(t*2.9+i*.73)%5));foam.forEach((p,i)=>p.scale.set(.16+.06*Math.sin(t*4+i),.08,.16+.06*Math.sin(t*4+i)));}
  return {update,reset(){t=0;update(0);}};
}

export function createMountainTemple(THREE,scene,kit){
  const {mesh,box,round,matte}=kit,ground=addGroup(THREE,scene,'Mountain sanctuary terrain');
  // The cliff top stays well below the grass, and the grass below the paved court: level tops would flicker.
  rockIsland(THREE,kit,ground,0,0,16,8,-.26);
  mesh(new THREE.CylinderGeometry(15.1,15.4,.30,56),matte(0x83a17c),0,-.19,0,1,1,1,ground);
  mesh(new THREE.CylinderGeometry(8.3,8.3,.08,48),matte(0xc5c2a8),0,-.04,0,1,1,1,ground);
  // Yin/yang-inspired circular practice mosaic (traditional symbol, no text).
  mesh(new THREE.TorusGeometry(3.15,.048,6,48),matte(0x67897d),0,.023,0,1,1,1,ground).rotation.x=Math.PI/2;
  mesh(new THREE.TorusGeometry(3.42,.035,6,48),matte(0x9a8a67),0,.025,0,1,1,1,ground).rotation.x=Math.PI/2;
  for(let i=0;i<32;i++){const a=i*TAU/32;mesh(box,matte(i%2?0xa9a995:0x9caa9c),Math.cos(a)*4.15,.008,Math.sin(a)*4.15,.68,.021,.33,ground).rotation.y=-a;}
  for(let i=0;i<14;i++)for(let j=-1;j<=1;j++)mesh(box,matte((i+j)%2?0xd6cdb2:0xbdbfa9),j*.70,.02,-4.8-i*.47,.67,.024,.44,ground);
  mountainHall(THREE,kit,ground);
  for(const [i,[x,z,yaw,w,d]] of HALLS.entries())createChineseHall(THREE,kit,ground,{x,z,yaw,w,d,index:i,grand:false});
  TREES.forEach(([x,z],i)=>peachTree(THREE,kit,ground,x,z,i));
  // Mountain railings with carved stone bases around the cliff path.
  for(let i=0;i<36;i++){
    const a=i*TAU/36;
    if(Math.sin(a)<-.8)continue;
    const x=Math.cos(a)*13.6,z=Math.sin(a)*13.6;
    mesh(box,matte(0x70867c),x,.32,z,.23,.64,.23,ground);
    mesh(round,matte(0xafbdaf),x,.69,z,.16,.16,.16,ground);
    mesh(box,matte(0x9cae9e),Math.cos(a+.085)*13.6,.52,Math.sin(a+.085)*13.6,2.24,.10,.14,ground).rotation.y=-a-Math.PI/2-.085;
  }
  for(let i=0;i<20;i++){
    const a=i*TAU/20+.13,r=12.4+.6*Math.sin(i*3);
    if(Math.sin(a)<-.65)continue;
    pine(THREE,kit,ground,Math.cos(a)*r,Math.sin(a)*r,.7+.3*(i%3));
  }
  // Multiple distant mountain strata, tall irregular karst-like silhouettes.
  for(let i=0;i<20;i++){
    const a=i*TAU/20,r=30+6*Math.sin(i*2.2),h=8+7*(.5+.5*Math.sin(i*1.8));
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    rockIsland(THREE,kit,ground,x,z,3.5+1.5*Math.cos(i*2),14,h-6);
    mesh(new THREE.ConeGeometry(3.0+Math.sin(i),h*.55,7),matte(i%2?0x7c9d96:0x91adaa),x,h*.27+h-6,z,1,1,1,ground).rotation.y=i*.6;
  }
  // Static meshes under one parent for CORE batching.
  ground.updateMatrixWorld(true);const rigid=[];
  ground.traverse(node=>{if(node.isMesh&&node.parent!==ground)rigid.push(node);});
  for(const part of rigid)ground.attach(part);
  for(const child of [...ground.children])if(child.isGroup)child.removeFromParent();
  const clouds=addClouds(THREE,kit,scene);
  const falls=[waterfall(THREE,kit,scene,-12,-6,1),waterfall(THREE,kit,scene,12,-6,-1)];
  return {update(dt){clouds.update(dt);for(const f of falls)f.update(dt);},reset(){clouds.reset();falls.forEach(f=>f.reset());}};
}

// Tappable practice equipment uses stable moving groups instead of allocating in update.
function animated({id,object,hit,sound,cue,pose,duration=2.3}){
  let t=0,q=0,target=0;
  const reaction=createTapReaction({duration,apply(u){target=pulse(u);},rest(){target=0;}});
  return {id,object,hit,get busy(){return reaction.active||q>.02;},onTap(){reaction.trigger();sound(cue);},
    update(dt){t+=dt;reaction.update(dt);q+=(target-q)*Math.min(1,dt*8);pose(t,q);},
    reset(){t=q=target=0;reaction.reset();pose(0,0);}};
}
export function createTrainingTarget(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Ring practice target',x,0,z);
  const {mesh,box,matte}=kit;
  mesh(box,matte(0x88765d),0,.13,0,1.05,.26,.86,object);
  mesh(box,matte(0x774d36),0,.92,0,.17,1.5,.20,object);
  const board=addGroup(THREE,object,'Rotating training disc',0,1.65,0);
  for(let i=0;i<4;i++)mesh(new THREE.CylinderGeometry(.62-i*.135,.62-i*.135,.09,24),matte([0x824c38,0xe4be72,0xb6493d,0xe4be72][i]),0,0,i*.050,1,1,1,board).rotation.x=Math.PI/2;
  mesh(new THREE.TorusGeometry(.6,.045,6,24),matte(0x4b645c),0,0,.06,1,1,1,board);
  return animated({id:'training-target',object,hit:createHitBox(THREE,object,{radius:.81,y:1.65}),sound,cue:'target',pose(t,q){board.rotation.y=q*.75*Math.sin(t*5);board.rotation.z=q*.35*Math.sin(t*7);}});
}

export function createTrainingStone(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Magic training stone',x,0,z);
  const halves=[];
  for(const s of [-1,1]){
    const p=addGroup(THREE,object,'Stone half',s*.25,.65,0);
    kit.mesh(kit.facet,kit.matte(0x85938a),0,0,0,.42,.69,.54,p);
    kit.mesh(kit.facet,kit.matte(0xb4c0ad),s*.12,.21,.31,.24,.29,.23,p);
    halves.push(p);
  }
  const gem=kit.mesh(kit.facet,new THREE.MeshBasicMaterial({color:0xeac970}),0,.7,0,.14,.50,.15,object);gem.name='Stone glow';
  return animated({id:'training-stone',object,hit:createHitBox(THREE,object,{radius:.85,y:.72}),sound,cue:'stone',pose(t,q){
    halves.forEach((p,i)=>{const s=i?1:-1;p.position.x=s*(.25+.65*q);p.position.y=.65+.35*q;p.rotation.z=-s*.30*q;});
    gem.visible=q>.05;gem.scale.y=.50+.24*q;
  }});
}
export function createPracticePosts(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Wooden practice posts',x,0,z),posts=[];
  for(let i=0;i<5;i++){
    const p=addGroup(THREE,object,'Bouncing post '+i,(i-2)*.48,0,(i%2?1:-1)*.33);
    const h=.65+(i%3)*.20;
    kit.mesh(new THREE.CylinderGeometry(.19,.25,h,9),kit.matte(0x9a6d47),0,h*.5,0,1,1,1,p);
    kit.mesh(new THREE.CylinderGeometry(.20,.20,.06,9),kit.matte(0xe0b66f),0,h,0,1,1,1,p);
    posts.push(p);
  }
  return animated({id:'practice-posts',object,hit:createHitBox(THREE,object,{radius:1.1,y:.6}),sound,cue:'wood',pose(t,q){posts.forEach((p,i)=>{p.position.y=q*.27*Math.sin(t*5+i)**2;});}});
}
export function createCrane(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'White crane',x,0,z);object.scale.setScalar(.88);const body=addGroup(THREE,object,'Crane body',0,.95,0);
  const {mesh,round,matte}=kit,white=matte(0xf8eddb),black=matte(0x414d4a),red=matte(0xb74841),beak=matte(0x9d8145);
  mesh(round,white,0,0,0,.36,.34,.49,body);
  const neck=addGroup(THREE,body,'Crane neck',0,.18,.29);
  mesh(new THREE.CylinderGeometry(.085,.11,.49,8),white,0,.25,0,1,1,1,neck).rotation.x=.15;
  mesh(round,white,0,.55,.08,.15,.15,.19,neck);
  mesh(round,red,0,.65,.08,.10,.045,.12,neck);
  mesh(new THREE.ConeGeometry(.065,.34,6),beak,0,.54,.29,1,1,1,neck).rotation.x=Math.PI/2;
  for(const s of [-1,1])mesh(round,black,s*.12,.58,.15,.027,.027,.027,neck);
  const wings=[];
  for(const s of [-1,1]){
    const wing=addGroup(THREE,body,'Crane wing',s*.28,0,0);wings.push(wing);
    for(let i=0;i<5;i++)mesh(round,i>2?black:white,s*(.19+i*.105),-.05,-.12-i*.06,.22,.075,.29,wing).rotation.y=s*.20;
    mesh(new THREE.CylinderGeometry(.034,.05,.87,7),beak,s*.12,.44,0,1,1,1,object);
    mesh(kit.box,beak,s*.12,.047,.10,.12,.055,.27,object);
  }
  return animated({id:'crane',object,hit:createHitBox(THREE,object,{radius:.7,y:1.1}),sound,cue:'crane',pose(t,q){
    neck.rotation.x=.08*Math.sin(t*2)+q*.26*Math.sin(t*4);body.position.y=.95+q*.23*Math.sin(t*4)**2;
    wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*q*.72*Math.sin(t*7);});
  }});
}
