import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

export const GRID_LAYOUT=Object.freeze({
  source:{x:-13,z:-1.2},stepUp:{x:-9.4,z:-1.2},tower:{x:0,z:-1.2},
  stepDown:{x:10.2,z:-1.2},town:{x:20.7,z:-1.2},
  niko:{x:-1.3,z:4.2},lumi:{x:.65,z:4.2},
});
export const GRID_TOWERS=Object.freeze([-5.2,0,5.4]);
export const GRID_POLES=Object.freeze([13.3,16.2,18.8]);
const Z=-1.2, clamp=x=>Math.max(0,Math.min(1,x));
const LANES=[-1.42,0,1.42];
export const SQUARE_GRID_LAYOUT=Object.freeze({
  source:{x:-10,z:8},stepUp:{x:-10,z:1},tower:{x:0,z:-8},
  stepDown:{x:10,z:0},town:{x:-1,z:10},
  niko:{x:-1,z:0},lumi:{x:1,z:0},
});
export const SQUARE_GRID_TOWERS=Object.freeze([{x:-10,z:-7},{x:0,z:-8},{x:10,z:-7}]);
export const SQUARE_GRID_POLES=Object.freeze([{x:10,z:5},{x:8,z:10},{x:4,z:10}]);
const yawBetween=(a,b)=>-Math.atan2(b.z-a.z,b.x-a.x);
const orient=(obj,yaw)=>{obj.rotation.y=yaw;return obj;};
const attachment=(obj,x,y,z)=>[obj.position.x+x*Math.cos(obj.rotation.y)+z*Math.sin(obj.rotation.y),y,obj.position.z-x*Math.sin(obj.rotation.y)+z*Math.cos(obj.rotation.y)];


function beam(THREE,s,color,a,b,width=.08){
  const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  const m=s.box(color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,d.length(),width);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;
}

// Tapered four-legged pylon with diagonal lattice braces and porcelain insulators.
// An illustrative teaching scale, not engineering drawings for an actual grid.
export function createGridTower(THREE,parent,kit,x,z=Z,scale=1){
  const object=addGroup(THREE,parent,'Transmission lattice tower',x,0,z);object.scale.setScalar(scale);
  const s=kit.shapes(object),steel=0x8ca5ad,braces=0x69868e;
  const levels=[0,1.25,2.5,3.75,5.0,6.0],widths=[.91,.76,.61,.47,.34,.26];
  const corner=(i,j)=>{const a=[[-1,-1],[1,-1],[1,1],[-1,1]][j%4];return [a[0]*widths[i],levels[i],a[1]*widths[i]];};
  for(let j=0;j<4;j++){
    const p=corner(0,j);s.box(0xaebcba,p[0],.13,p[2],.52,.26,.52);
  }
  for(let i=0;i<levels.length-1;i++){
    for(let j=0;j<4;j++){
      beam(THREE,s,steel,corner(i,j),corner(i+1,j),.12);
      beam(THREE,s,braces,corner(i+1,j),corner(i+1,j+1),.075);
      beam(THREE,s,braces,corner(i,j),corner(i+1,j+1),.067);
      beam(THREE,s,braces,corner(i,j+1),corner(i+1,j),.067);
    }
  }
  for(const z0 of [-1,1]){
    beam(THREE,s,steel,[0,5.73,0],[0,5.73,z0*1.67],.14);
    beam(THREE,s,braces,[0,5.13,0],[0,5.73,z0*1.67],.10);
    beam(THREE,s,braces,[.26,6.0,0],[0,5.73,z0*1.67],.075);
    for(let i=0;i<5;i++)s.pipe(0xd3e0df,0,5.67-i*.095,z0*1.42,.145,.145,.041,10);
    s.pipe(0x657e87,0,5.43,z0*1.42,.051,.051,.5,10);
  }
  for(const j of [-1,1])beam(THREE,s,steel,[j*.26,6,0],[0,6.72,0],.11);
  beam(THREE,s,steel,[0,6.72,0],[0,6.98,0],.09);
  for(let i=0;i<5;i++)s.pipe(0xd3e0df,0,6.35-i*.095,0,.135,.135,.041,10);
  s.pipe(0x657e87,0,6.12,0,.045,.045,.49,10);
  return {object};
}

export function makePole(THREE,parent,kit,x,z=Z){
  const object=addGroup(THREE,parent,'Local distribution pole',x,0,z),s=kit.shapes(object);
  s.pipe(0x8c927d,0,1.9,0,.095,.165,3.8,12);
  s.box(0x82969a,0,3.48,0,.16,.14,1.58);
  for(const lane of [-.62,.62]){
    s.pipe(0xdce6df,0,3.63,lane,.092,.096,.22,10);
    s.ball(0x7997a0,0,3.75,lane,.066,.06,.067);
  }
  return object;
}

function fence(s,x,z,w,d){
  for(const side of [-1,1]){
    for(let i=0;i<=Math.round(w/.7);i++)s.box(0x738d90,x-w/2+i*w/Math.round(w/.7),.55,z+side*d/2,.075,1.1,.075);
    for(const y of [.26,.90])s.box(0x9aafaf,x,y,z+side*d/2,w,.06,.065);
    for(let i=0;i<=Math.round(d/.7);i++)s.box(0x738d90,x+side*w/2,.55,z-d/2+i*d/Math.round(d/.7),.075,1.1,.075);
    for(const y of [.26,.90])s.box(0x9aafaf,x+side*w/2,y,z,.065,.06,d);
  }
}
export function transformer(THREE,parent,kit,{x,z,name,highSide=1}){
  const object=addGroup(THREE,parent,name,x,0,z),s=kit.shapes(object);
  s.box(0xa3b4b3,0,.12,0,3.6,.24,4.45);
  s.box(0x80a1a8,0,1.03,0,1.75,1.55,2.02);
  s.box(0x567681,0,1.87,0,1.98,.19,2.22);
  for(const side of [-1,1])for(let i=0;i<8;i++)
    s.box(0x66858c,side*.97,1.0,-.88+i*.25,.23,1.23,.13);
  for(const dz of [-.66,0,.66]){
    s.pipe(0x7d9299,highSide*.52,2.26,dz,.10,.12,.65,12);
    for(let k=0;k<6;k++)s.pipe(0xd7e2de,highSide*.52,2.02+k*.10,dz,.17,.17,.044,12);
    s.ball(0x80989e,highSide*.52,2.62,dz,.11,.11,.11);
    s.pipe(0x77939b,-highSide*.50,2.12,dz,.09,.1,.42,10);
    for(let k=0;k<3;k++)s.pipe(0xc8dbd9,-highSide*.50,2+k*.11,dz,.13,.13,.038,10);
  }
  // Metal frame that carries overhead conductors, separated from the fenced visitor route.
  const gantryX=highSide*1.45;
  for(const dz of [-1.66,1.66]){
    s.box(0x67848e,gantryX,2.17,dz,.14,4.34,.18);
    s.box(0x96aaaf,gantryX,.15,dz,.36,.30,.36);
  }
  s.box(0x7b969e,gantryX,4.30,0,.16,.17,3.5);
  for(const lane of LANES){
    const y=lane===0?4.55:4.24;
    if(lane===0)s.box(0x72939a,gantryX,4.50,lane,.13,.40,.13);
    for(let i=0;i<4;i++)s.pipe(0xd9e3e0,gantryX,y-.09*i,lane,.12,.12,.045,10);
  }
  if(highSide<0){
    const outgoing=-highSide*1.45;
    for(const dz of [-.94,.94])s.box(0x7b969e,outgoing,1.11,dz,.13,2.22,.14);
    s.box(0x7b969e,outgoing,2.22,0,.13,.12,2.04);
    for(const dz of [-.62,.62])s.pipe(0xd4e1de,outgoing,2.32,dz,.105,.105,.18,10);
  }
  const mat=new THREE.MeshLambertMaterial({color:0xffd784,emissive:0xffc24e,emissiveIntensity:0});
  const lamp=kit.mesh(kit.round,mat,0,1.45,1.055,.13,.13,.075,object);lamp.name=name+' indicator';
  fence(s,0,0,3.76,4.62);
  return {object,mat};
}

function createCable(THREE,kit,root,name,points,sag,radius=.041){
  const [a,b]=points;
  // Every cable and energy marker uses the same sag curve.
  const get=(t,target=new THREE.Vector3())=>target.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*Math.sin(Math.PI*t),a[2]+(b[2]-a[2])*t);
  const vertices=Array.from({length:17},(_,i)=>get(i/16));
  const curve=new THREE.CatmullRomCurve3(vertices,false,'centripetal');
  const wire=kit.mesh(new THREE.TubeGeometry(curve,24,radius,6,false),kit.matte(0x465c65),0,0,0,1,1,1,root);
  wire.name=name;wire.raycast=()=>{};
  return curve;
}

export function createGridModel(THREE,parent,kit,{hitAreas=true,square=false}={}){
  const L=square?SQUARE_GRID_LAYOUT:GRID_LAYOUT;
  const towerNodes=square?SQUARE_GRID_TOWERS:GRID_TOWERS.map(x=>({x,z:Z}));
  const poleNodes=square?SQUARE_GRID_POLES:GRID_POLES.map(x=>({x,z:Z}));
  const root=addGroup(THREE,parent,'Electricity transmission and distribution exhibit'),s=kit.shapes(root);
  const source=addGroup(THREE,root,'Power station',L.source.x,0,L.source.z),a=kit.shapes(source);
  a.box(0xb3c4bf,0,1.26,0,3.7,2.52,3.4);
  a.box(0x63838e,0,2.60,0,4.0,.23,3.68);
  a.box(0x6e9ba7,0,1.40,1.72,3.2,.98,.10);
  for(let i=0;i<5;i++)a.box(0xc1d7d6,-1.3+i*.65,1.4,1.79,.09,1.02,.055);
  a.box(0x7a9198,0,.49,1.73,1.04,.98,.12);
  for(const x of [-1.3,1.3]){
    a.pipe(0x8faab0,x,2.84,-.58,.27,.32,.5,14);
    a.pipe(0xd0d9d4,x,3.18,-.58,.33,.33,.14,14);
  }
  const sourceMat=new THREE.MeshLambertMaterial({color:0xffdc89,emissive:0xffbc55,emissiveIntensity:0});
  for(const x of [-1.1,0,1.1]){
    const indicator=kit.mesh(kit.round,sourceMat,x,2.14,1.77,.15,.15,.075,source);indicator.name='Power station supply indicator';
  }
  const up=transformer(THREE,root,kit,{...L.stepUp,name:'Step-up transformer',highSide:1});
  const down=transformer(THREE,root,kit,{...L.stepDown,name:'Step-down transformer',highSide:-1});
  const towers=towerNodes.map(({x,z})=>createGridTower(THREE,root,kit,x,z));
  towers[1].object.name='Main transmission tower';
  const poles=poleNodes.map(({x,z})=>makePole(THREE,root,kit,x,z));
  const town=addGroup(THREE,root,'Town receiving electricity',L.town.x,0,L.town.z),t=kit.shapes(town);
  const highNodes=[up.object,...towers.map(t=>t.object),down.object];
  const lowNodes=[down.object,...poles,town];
  if(square){
    orient(source,yawBetween(L.source,L.stepUp));
    orient(up.object,yawBetween(L.stepUp,towerNodes[0]));
    orient(down.object,yawBetween(towerNodes.at(-1),L.stepDown));
    for(let i=0;i<towers.length;i++)orient(towers[i].object,yawBetween(i?towerNodes[i-1]:L.stepUp,towerNodes[i+1]??L.stepDown));
    for(let i=0;i<poles.length;i++)orient(poles[i],yawBetween(i?poleNodes[i-1]:L.stepDown,poleNodes[i+1]??L.town));
    orient(town,yawBetween(poleNodes.at(-1),L.town));
  }
  // Connect at the actual rotated attachment points, not a global straight-line lane.
  if(square)beam(THREE,s,0x82999f,attachment(source,0,.18,0),attachment(up.object,0,.18,0),.35);
  else s.box(0x82999f,-11.20,.18,Z,3.55,.28,.35);
  const transmission=[];
  for(let lane=0;lane<3;lane++){
    for(let i=0;i<highNodes.length-1;i++){
      const a=highNodes[i],b=highNodes[i+1],dz=LANES[lane],mid=lane===1;
      const start=attachment(a,i===0?1.45:0,i===0?(mid?4.28:3.97):(mid?5.89:5.22),dz);
      const end=attachment(b,i===highNodes.length-2?-1.45:0,i===highNodes.length-2?(mid?4.28:3.97):(mid?5.89:5.22),dz);
      transmission.push(createCable(THREE,kit,root,'High-voltage transmission cable',[start,end],.36+.055*Math.hypot(end[0]-start[0],end[2]-start[2])));
    }
  }
  const distribution=[];
  for(const lane of [-.62,.62])for(let i=0;i<lowNodes.length-1;i++){
    const start=attachment(lowNodes[i],i===0?1.45:0,i===0?2.30:3.72,lane);
    const end=attachment(lowNodes[i+1],i===lowNodes.length-2?-.1:0,i===lowNodes.length-2?2.57:3.72,lane);
    distribution.push(createCable(THREE,kit,root,'Local distribution cable',[start,end],.23,.036));
  }
  const windowMat=new THREE.MeshLambertMaterial({color:0xf1dca7,emissive:0xffbb55,emissiveIntensity:0});
  // Three small buildings preview the next scene, not a fully modelled city.
  for(const [x,z,w,h,d,color] of [[0,0,2.7,2.1,2.6,0xe8cdaa],[3.25,-.5,2.5,3.0,2.5,0xc4ddd5],[.6,-3.55,2.6,2.2,2.3,0xe6dcca]]){
    t.box(color,x,h/2,z,w,h,d);
    for(const side of [-1,1])t.box(0x9c6f5b,x,h+.30,z+side*d*.25,w+.24,.15,d*.64).rotation.x=side*.44;
    t.box(0x927c65,x,.61,z+d/2+.04,.69,1.22,.06);
    for(const dx of [-w*.29,w*.29])for(let y=1.35;y<h-.18;y+=.9){
      t.box(0xe8ede6,x+dx,y,z+d/2+.06,.56,.62,.095);
      const win=kit.mesh(kit.box,windowMat,x+dx,y,z+d/2+.12,.45,.50,.045,town);win.name='Grid town window';
    }
  }
  t.pipe(0x81989c,-.1,2.43,0,.065,.075,.38,10);
  t.box(0x839da0,-.1,2.5,0,.10,.09,1.47);
  for(const dz of [-.62,.62])t.ball(0xdce8e6,-.1,2.57,dz,.08,.08,.08);
  const sourcePath=createCable(THREE,kit,root,'Enclosed source supply',[attachment(source,.2,.34,0),attachment(up.object,-.2,.34,0)],0,.035);
  // Moving golden markers illustrate energy transfer, not the movement of individual electrons.
  const glowGeo=new THREE.IcosahedronGeometry(1,1),glowMat=new THREE.MeshBasicMaterial({color:0xffd35d});
  function pulses(name,paths,per){
    const mesh=new THREE.InstancedMesh(glowGeo,glowMat,paths.length*per);
    mesh.name=name;mesh.frustumCulled=false;mesh.raycast=()=>{};root.add(mesh);
    // Cache arc-length samples once; the frame loop allocates no curve objects.
    const samples=paths.map(path=>({
      points:Array.from({length:97},(_,i)=>path.getPointAt(i/96)),
      tangents:Array.from({length:97},(_,i)=>path.getTangentAt(i/96)),
    }));
    return {mesh,paths:samples,per};
  }
  const initial=pulses('Source energy transfer',[sourcePath],7);
  const high=pulses('Transmission energy markers',transmission,5);
  const low=pulses('Distribution energy markers',distribution,4);
  const dummy=new THREE.Object3D(),pos=new THREE.Vector3(),dir=new THREE.Vector3(),axis=new THREE.Vector3(0,1,0);
  let phase=0,shown=0,upShown=0,downShown=0,townShown=0;
  function animate(set,power,extra=0){
    const {mesh,paths,per}=set;
    for(let i=0;i<paths.length;i++)for(let j=0;j<per;j++){
      const p=((phase+j/per-i*.18+extra)%1+1)%1;
      const sample=paths[i],q=p*96,k=Math.floor(q),f=q-k;
      pos.lerpVectors(sample.points[k],sample.points[k+1],f);
      dir.lerpVectors(sample.tangents[k],sample.tangents[k+1],f).normalize();
      dummy.position.copy(pos);dummy.quaternion.setFromUnitVectors(axis,dir);
      dummy.scale.set(.085+.035*power,.20+.16*power,.085+.035*power);dummy.updateMatrix();mesh.setMatrixAt(i*per+j,dummy.matrix);
    }
    mesh.visible=power>.025;mesh.instanceMatrix.needsUpdate=true;
  }
  function update(dt,{supply=1,transmit=supply,reduce=transmit,deliver=reduce,boost=0,immediate=false}={}){
    supply=clamp(supply);transmit=Math.min(supply,clamp(transmit));reduce=Math.min(transmit,clamp(reduce));deliver=Math.min(reduce,clamp(deliver));
    const ease=(from,to)=>immediate?to:from+Math.max(-dt*2.5,Math.min(dt*2.5,to-from));
    shown=ease(shown,supply);upShown=ease(upShown,transmit);downShown=ease(downShown,reduce);townShown=ease(townShown,deliver);
    phase=(phase+dt*(.21+.18*clamp(boost)))%1;
    sourceMat.emissiveIntensity=2.5*shown;up.mat.emissiveIntensity=2.5*upShown;down.mat.emissiveIntensity=2.5*downShown;windowMat.emissiveIntensity=2.7*townShown;
    animate(initial,shown);animate(high,upShown);animate(low,downShown,.35);
  }
  function reset(){phase=shown=upShown=downShown=townShown=0;update(0,{supply:0,transmit:0,reduce:0,deliver:0,immediate:true});}
  const targets=hitAreas?[
    {id:'grid-source',object:source,hit:createHitBox(THREE,source,{radius:1.5,y:1.4})},
    {id:'grid-stepup',object:up.object,hit:createHitBox(THREE,up.object,{radius:1.4,y:1.6})},
    {id:'grid-transmission',object:towers[1].object,hit:createHitBox(THREE,towers[1].object,{radius:1.2,y:4.6})},
    {id:'grid-stepdown',object:down.object,hit:createHitBox(THREE,down.object,{radius:1.4,y:1.6})},
    {id:'grid-distribution',object:poles[1],hit:createHitBox(THREE,poles[1],{radius:.75,y:2.6})},
    {id:'grid-town',object:town,hit:createHitBox(THREE,town,{radius:1.3,y:1.6})},
  ]:[];
  reset();return {object:root,targets,update,reset};
}
