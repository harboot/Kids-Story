import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createCurvedRoof } from './chentang.js';
import { addCoral } from './sea-life.js';
import { aimUp,flattenStatic,leafGeometry,scallopGeometry,taperTube } from './shapes.js';

// The Crystal Palace of the Eastern Sea: a mosaic plaza, the royal gate with doors that
// open, the three-storey dragon hall on its terraces, pagodas, pavilions, golden dragon
// pillars, coral gardens, kelp forests, light from the surface and moving caustics.
// The plaza (radius 7.2) is level at y = 0; scene 6 and later may reuse any part.
const TAU=Math.PI*2;
export const PALACE_LAYOUT=Object.freeze({
  plaza:7.2,gate:[0,-10.2],hall:[0,-26],surface:21,
  pillars:[38,76,113].flatMap(deg=>[-1,1].map(s=>[s*Math.sin(deg*Math.PI/180)*12.6,Math.cos(deg*Math.PI/180)*12.6])),
  lamps:[[-3.0,7.4],[3.0,7.4],[-7.7,2.9],[7.7,2.9],[-6.0,-6.5],[6.0,-6.5]],
  pagodas:[[-17,-20.5],[17,-20.5]],pavilions:[[-17,-5.5,1.25],[17,-5.5,-1.25],[-15,12.5,2.3],[15,12.5,-2.3]],arch:[0,26],
  guards:[[-3.0,-7.8],[3.0,-7.8],[-5.3,1.4],[5.4,1.7]],reef:[-6.1,-2.7],clams:[[6.2,-1.9,-1.15],[-4.2,5.6,1.0]],
});
const L=PALACE_LAYOUT;
const near=(x,z,[px,pz],r)=>Math.hypot(x-px,z-pz)<r;
const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};

/** The sea bed: level round the plaza and under the palace, dunes beyond, then rising reefs. */
export function seaBed(x,z){
  const r=Math.hypot(x,z),built=ease((-8-z)/3)*ease((24-Math.abs(x))/3.5)*ease((z+42)/5);
  const dunes=.10*Math.sin(x*.42+1.3*Math.sin(z*.21))+.07*Math.sin(z*.55-x*.18);
  return -.07+dunes*ease((r-7.5)/6)*(1-built*.8)+(1-built)*4.6*ease((r-22)/20)+.4*ease((r-15)/8)*(1-built)*Math.sin(x*.31)*Math.cos(z*.27);
}
/** The height the camera must clear at (x, z). */
export function palaceGround(x,z){
  let h=Math.max(0,seaBed(x,z));
  if(Math.abs(x)<6.4&&Math.abs(z-L.gate[1])<1.9)h=Math.max(h,Math.abs(x)<3.4?7.5:6.4);
  else if(Math.abs(x)<13&&Math.abs(z-L.gate[1])<.8)h=Math.max(h,2.3);
  if(Math.abs(x)<14&&z<-16.5&&z>-35)h=Math.max(h,z<-19.6?18:4);
  if(L.pillars.some(p=>near(x,z,p,1.0)))h=Math.max(h,7);
  if(L.lamps.some(p=>near(x,z,p,.6)))h=Math.max(h,2.5);
  if(L.pagodas.some(p=>near(x,z,p,3.6)))h=Math.max(h,13);
  if(L.pavilions.some(p=>near(x,z,p,3.0)))h=Math.max(h,5.4);
  if(L.guards.some(p=>near(x,z,p,.9)))h=Math.max(h,2);
  if(near(x,z,L.arch,6.2))h=Math.max(h,8.6);
  return h;
}

const PALETTE={gold:0xf0bd4c,brass:0xc98f35,pearl:0xf4f1e4,marble:0xdfe9e2,jade:0x6fc3b2,deepJade:0x3f9492,teal:0x2b8796,blue:0x2c6f9f,navy:0x26517c,coral:0xd9584f,wine:0xa53a48,sand:0xe4d3a8};

/** A golden column with a dragon in relief winding up round it. */
function dragonPillar(THREE,kit,parent,x,z,tall,radius=.34){
  const root=addGroup(THREE,parent,'Golden dragon pillar',x,0,z,Math.atan2(-x,-z)),{mesh,round,matte}=kit;
  const gold=matte(PALETTE.gold),brass=matte(PALETTE.brass),jade=matte(PALETTE.jade),deep=matte(PALETTE.deepJade),pearl=matte(PALETTE.pearl);
  mesh(new THREE.CylinderGeometry(radius*1.95,radius*2.2,.34,8),matte(PALETTE.marble),0,.12,0,1,1,1,root);
  mesh(new THREE.CylinderGeometry(radius*1.45,radius*1.75,.26,12),deep,0,.40,0,1,1,1,root);
  mesh(new THREE.CylinderGeometry(radius*.90,radius,tall,12),gold,0,tall/2+.3,0,1,1,1,root);
  for(const y of [.62,tall-.05])mesh(new THREE.TorusGeometry(radius*1.05,.065,6,16),brass,0,y,0,1,1,1,root).rotation.x=Math.PI/2;
  mesh(new THREE.CylinderGeometry(radius*1.9,radius*1.1,.36,8),deep,0,tall+.34,0,1,1,1,root);
  mesh(new THREE.CylinderGeometry(radius*2.0,radius*2.0,.10,8),gold,0,tall+.56,0,1,1,1,root);
  const turns=2.25,coil=(u,out=1.14)=>{const a=u*turns*TAU-Math.PI/2;return [Math.cos(a)*radius*out,.85+u*(tall-1.75),Math.sin(a)*radius*out];};
  mesh(taperTube(THREE,Array.from({length:34},(_,i)=>coil(i/33)),u=>.035+.095*Math.sin(Math.PI*(.12+.80*u)),{segments:76,sides:7}),jade,0,0,0,1,1,1,root);
  const leaf=leafGeometry(THREE,4);
  for(let i=1;i<20;i++){const u=i/20,p=coil(u,1.42);aimUp(THREE,mesh(leaf,brass,...p,.09,.17,.05,root),[p[0],.16,p[2]]);}
  for(const u of [.26,.70])for(const s of [-1,1]){const p=coil(u,1.1),q=coil(u+s*.030,1.55);mesh(taperTube(THREE,[p,[q[0],q[1]+s*.17,q[2]]],k=>.060-.030*k),jade,0,0,0,1,1,1,root);mesh(round,brass,q[0],q[1]+s*.19,q[2],.065,.055,.065,root);}
  // The relief's head looks out toward the plaza.
  const [hx,hy,hz]=coil(1,1.34),head=addGroup(THREE,root,'Pillar dragon head',hx,hy+.10,hz,Math.atan2(hx,hz));
  mesh(round,jade,0,0,0,.17,.16,.19,head);mesh(round,jade,0,-.04,.19,.115,.085,.17,head);mesh(round,brass,0,.01,.34,.09,.055,.055,head);
  for(const s of [-1,1]){
    mesh(round,pearl,s*.095,.075,.115,.040,.045,.032,head);
    mesh(taperTube(THREE,[[s*.06,.11,-.05],[s*.12,.27,-.13],[s*.20,.37,-.13]],u=>.030-.022*u,{segments:5,sides:5}),matte(PALETTE.gold),0,0,0,1,1,1,head);
    aimUp(THREE,mesh(leaf,brass,s*.13,0,-.08,.12,.26,.07,head),[s,.2,-.8]);
  }
  return root;
}

/** A roof from the shared Chinese architecture, at any size (`s` scales its whole profile). */
function palaceRoof(THREE,kit,parent,w,d,y,s,color){
  const root=addGroup(THREE,parent,'Tiled palace roof',0,y,0);root.scale.setScalar(s);
  createCurvedRoof(THREE,kit,root,w/s,d/s,0,color,.64);
  // Golden eaves and a pearl on each raised corner.
  const gold=kit.matte(PALETTE.gold),pearl=kit.matte(PALETTE.pearl),a=w/s/2+.50,b=d/s/2+.48;
  for(const q of [-1,1]){
    kit.mesh(kit.box,gold,0,-.03,q*b,a*2-.5,.075,.075,root);kit.mesh(kit.box,gold,q*a,-.03,0,.075,.075,b*2-.5,root);
    for(const p of [-1,1])kit.mesh(kit.round,pearl,q*a,.22,p*b,.105,.12,.105,root);
  }
  return root;
}

/** One storey: walls, round gold columns, glowing lattice windows on every side, cloud brackets. */
function storey(THREE,kit,parent,{w,d,h,y,bays,glow}){
  const root=addGroup(THREE,parent,'Palace storey',0,y,0),{mesh,box,facet,matte}=kit;
  const wall=matte(PALETTE.pearl),red=matte(PALETTE.coral),gold=matte(PALETTE.gold),navy=matte(PALETTE.navy),jade=matte(PALETTE.jade);
  mesh(box,wall,0,h/2,0,w,h,d,root);
  const face=(length,deep,yaw,count)=>{
    const side=addGroup(THREE,root,'Palace wall face',0,0,0,yaw),wide=length/count,front=deep/2;
    mesh(box,navy,0,.12,front+.03,length,.24,.16,side);
    mesh(box,navy,0,h-.17,front+.05,length+.1,.34,.20,side);
    mesh(box,gold,0,h-.38,front+.09,length+.1,.07,.16,side);
    for(let i=0;i<=count;i++){
      const x=-length/2+i*wide;
      mesh(new THREE.CylinderGeometry(.17,.19,h,9),gold,x,h/2,front+.13,1,1,1,side);
      mesh(facet,red,x,h-.24,front+.27,.17,.14,.15,side);
    }
    for(let i=0;i<count;i++){
      const x=-length/2+(i+.5)*wide,ww=wide*.60,wh=h*.50;
      mesh(box,red,x,h*.47,front+.04,ww+.20,wh+.20,.09,side);
      mesh(box,glow,x,h*.47,front+.08,ww,wh,.06,side);
      for(const k of [-1,0,1])mesh(box,red,x+k*ww*.27,h*.47,front+.13,.045,wh,.05,side);
      for(const k of [-1,1])mesh(box,red,x,h*.47+k*wh*.24,front+.13,ww,.045,.05,side);
      mesh(facet,jade,x,h-.17,front+.17,.16,.12,.05,side);
    }
  };
  face(w,d,0,bays[0]);face(w,d,Math.PI,bays[0]);face(d,w,Math.PI/2,bays[1]);face(d,w,-Math.PI/2,bays[1]);
}

function balustrade(THREE,kit,parent,from,to,y){
  const {mesh,box,round,matte}=kit,dx=to[0]-from[0],dz=to[1]-from[1],long=Math.hypot(dx,dz),n=Math.max(1,Math.round(long/1.5)),yaw=Math.atan2(-dz,dx);
  const stone=matte(PALETTE.marble),gold=matte(PALETTE.gold),jade=matte(PALETTE.jade);
  for(let i=0;i<=n;i++){
    const x=from[0]+dx*i/n,z=from[1]+dz*i/n;
    mesh(box,stone,x,y+.36,z,.17,.72,.17,parent);mesh(round,gold,x,y+.80,z,.12,.14,.12,parent);
    if(i<n){const cx=x+dx/n/2,cz=z+dz/n/2;mesh(box,stone,cx,y+.58,cz,long/n,.09,.10,parent).rotation.y=yaw;mesh(box,jade,cx,y+.29,cz,long/n*.72,.30,.06,parent).rotation.y=yaw;}
  }
}

function dragonHall(THREE,kit,parent,glow){
  const [hx,hz]=L.hall,root=addGroup(THREE,parent,'Dragon King hall',hx,0,hz),{mesh,box,round,matte}=kit;
  const marble=matte(PALETTE.marble),pale=matte(0xc4dcd8),gold=matte(PALETTE.gold),jade=matte(PALETTE.jade),pearl=matte(PALETTE.pearl);
  // Three marble terraces with pearl balustrades and a broad stair.
  [[25,14.4],[22.4,12.6],[19.8,10.8]].forEach(([w,d],i)=>{
    const y=i*.62;
    mesh(box,i%2?pale:marble,0,y+.31,0,w,.62,d,root);mesh(box,gold,0,y+.60,0,w+.12,.07,d+.12,root);
    const x=w/2-.18,z=d/2-.18,top=y+.62;
    for(const s of [-1,1]){balustrade(THREE,kit,root,[s*3.5,z],[s*x,z],top);balustrade(THREE,kit,root,[s*x,z],[s*x,-z],top);}
    balustrade(THREE,kit,root,[-x,-z],[x,-z],top);
  });
  for(let i=0;i<9;i++)mesh(box,i%2?pale:marble,0,.10+i*.206,9.6-i*.52,6.2,.21,.56,root);
  mesh(box,jade,0,1.02,7.50,1.7,.10,4.72,root).rotation.x=.38;
  for(const s of [-1,1]){
    // Guardian dolphins beside the stair.
    const statue=addGroup(THREE,root,'Golden dolphin statue',s*4.15,-.06,8.2,-s*.35);
    mesh(box,marble,0,.26,0,.92,.52,.92,statue);
    mesh(taperTube(THREE,[[0,.55,-.42],[0,.92,-.30],[0,1.42,.02],[0,1.52,.46],[0,1.32,.76],[0,1.24,1.02]],u=>.05+.27*Math.sin(Math.PI*Math.min(1,.08+.86*u))**1.1,{segments:18,sides:9}),gold,0,0,0,1,1,1,statue);
    const leaf=leafGeometry(THREE,4);
    for(const [at,dir,long] of [[[0,.60,-.40],[1,.35,-.4],.55],[[0,.60,-.40],[-1,.35,-.4],.55],[[0,1.66,.14],[0,1,-.75],.42],[[.22,1.25,.40],[1,-.55,-.2],.44],[[-.22,1.25,.40],[-1,-.55,-.2],.44]])aimUp(THREE,mesh(leaf,gold,...at,.24,long,.09,statue),dir);
    for(const k of [-1,1])mesh(round,matte(PALETTE.navy),k*.17,1.42,.66,.042,.048,.042,statue);
  }
  storey(THREE,kit,root,{w:16.5,d:7.6,h:4.1,y:1.86,bays:[7,3],glow});palaceRoof(THREE,kit,root,18.6,9.6,5.96,2.0,PALETTE.teal);
  storey(THREE,kit,root,{w:11,d:5.2,h:2.8,y:8.35,bays:[5,2],glow});palaceRoof(THREE,kit,root,12.8,7.0,11.15,1.7,PALETTE.blue);
  storey(THREE,kit,root,{w:6,d:3.6,h:2.0,y:13.1,bays:[3,2],glow});palaceRoof(THREE,kit,root,7.7,5.2,15.1,1.45,PALETTE.teal);
  // Great open entrance with a golden sun-and-wave plaque, seen through the gate.
  mesh(box,matte(PALETTE.wine),0,3.45,4.02,3.5,3.2,.25,root);mesh(box,glow,0,3.30,4.16,2.7,2.75,.10,root);
  for(const s of [-1,1])mesh(new THREE.CylinderGeometry(.27,.31,4.0,12),gold,s*1.95,3.86,4.35,1,1,1,root);
  mesh(box,matte(PALETTE.navy),0,5.30,4.45,3.3,.86,.20,root);mesh(box,gold,0,5.30,4.56,2.9,.58,.06,root);mesh(round,pearl,0,5.30,4.62,.25,.25,.10,root);
  // The palace pearl held by golden waves on the highest ridge.
  mesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x9ee6ee,emissiveIntensity:.8,flatShading:true}),0,18.25,0,.74,.74,.74,root);
  for(let i=0;i<6;i++){const a=i*TAU/6;mesh(taperTube(THREE,[[Math.sin(a)*.30,17.1,Math.cos(a)*.30],[Math.sin(a)*.88,17.75,Math.cos(a)*.88],[Math.sin(a)*.66,18.5,Math.cos(a)*.66]],u=>.13-.10*u,{segments:7,sides:6}),gold,0,0,0,1,1,1,root);}
}

function pagoda(THREE,kit,parent,x,z,glow){
  const root=addGroup(THREE,parent,'Sea pagoda',x,0,z),{mesh,matte}=kit;
  mesh(new THREE.CylinderGeometry(3.0,3.3,.7,8),matte(PALETTE.marble),0,.30,0,1,1,1,root);
  let y=.64;
  [4.0,3.3,2.65,2.05].forEach((w,i)=>{
    const h=1.95-.18*i;
    storey(THREE,kit,root,{w:w-.7,d:w-.7,h,y,bays:i<2?[2,2]:[1,1],glow});
    palaceRoof(THREE,kit,root,w,w,y+h,.84-.09*i,i%2?PALETTE.blue:PALETTE.teal);
    y+=h+.72-.07*i;
  });
  mesh(taperTube(THREE,[[0,y-.1,0],[0,y+1.5,0]],u=>.16*(1-u)+.02),matte(PALETTE.gold),0,0,0,1,1,1,root);
  for(let i=0;i<3;i++)mesh(kit.round,matte(PALETTE.pearl),0,y+.45+i*.38,0,.26-.05*i,.17,.26-.05*i,root);
}

function pavilion(THREE,kit,parent,x,z,yaw,index){
  const root=addGroup(THREE,parent,'Pearl pavilion',x,seaBed(x,z),z,yaw),{mesh,box,round,matte}=kit;
  mesh(box,matte(PALETTE.marble),0,.18,0,4.3,.62,4.0,root);mesh(box,matte(PALETTE.gold),0,.47,0,4.4,.07,4.1,root);
  for(const s of [-1,1])for(const q of [-1,1]){
    mesh(new THREE.CylinderGeometry(.16,.19,2.8,9),matte(PALETTE.coral),s*1.7,1.88,q*1.55,1,1,1,root);
    mesh(round,matte(PALETTE.gold),s*1.7,.62,q*1.55,.28,.16,.28,root);
  }
  for(const q of [-1,1]){mesh(box,matte(PALETTE.navy),0,3.12,q*1.55,3.7,.34,.18,root);mesh(box,matte(PALETTE.navy),q*1.7,3.12,0,.18,.34,3.3,root);mesh(box,matte(PALETTE.gold),0,2.92,q*1.55,3.7,.06,.22,root);}
  palaceRoof(THREE,kit,root,4.6,4.2,3.3,1.05,index%2?PALETTE.blue:PALETTE.teal);
  const stand=addGroup(THREE,root,'Treasure stand',0,.5,0);
  mesh(new THREE.CylinderGeometry(.36,.52,.72,8),matte(PALETTE.deepJade),0,.36,0,1,1,1,stand);
  mesh(scallopGeometry(THREE,{radius:.72,side:-1}),doubleSided(kit,index%2?0xf2b3a4:0xc7aee8),0,.92,-.36,1,1,1,stand);
  mesh(round,matte(0xfdfaf0),0,.98,.02,.27,.27,.27,stand);
}
const doubleSided=(kit,color)=>{const m=kit.matte(color);m.side=2;return m;}; // 2 = THREE.DoubleSide

/** A natural coral arch behind the plaza, so the view is rich from every side. */
function reefArch(THREE,kit,parent,x,z){
  const root=addGroup(THREE,parent,'Coral reef arch',x,seaBed(x,z)-.2,z);root.scale.setScalar(1.25);const {mesh,facet,matte}=kit;
  const points=Array.from({length:15},(_,i)=>{const a=Math.PI*i/14;return [Math.cos(a)*(4.2+.3*Math.sin(i*2)),Math.sin(a)*5.2-.4,.35*Math.sin(i*1.7)];});
  mesh(taperTube(THREE,points,u=>.85+.42*Math.abs(Math.cos(Math.PI*u))+.10*Math.sin(u*31),{segments:34,sides:9}),matte(0x6f8f96),0,0,0,1,1,1,root);
  points.forEach(([px,py,pz],i)=>{
    if(i%2)mesh(facet,matte(0x8aa6a5),px*1.10,py+.45,pz+.35,.75,.55,.7,root).rotation.set(i,i*.7,0);
    if(i>1&&i<13)addCoral(THREE,kit,root,{x:px*1.06,y:py+.55,z:pz+(i%2?.30:-.25),kind:['branch','tube','fan','brain'][i%4],tint:i,size:.72+.18*(i%3),yaw:i});
  });
}

function mosaicPlaza(THREE,parent){
  // Rings of inlaid tiles round a pearl lotus, flat on y = 0 (vertex colours, one mesh).
  const rings=[[0,.75,16,[0xf8edc9,0xf0bd4c]],[.79,1.75,16,[0xf0a9b4,0xfbdcd9]],[1.79,2.15,48,[0xf0bd4c,0xd9a23c]],[2.19,3.35,32,[0x3f9ba6,0x73c7bd]],
    [3.39,3.75,64,[0xf4f1e4,0x2c6f9f]],[3.79,5.15,40,[0xe9efe3,0xc7e0da]],[5.19,5.50,72,[0xf0bd4c,0xd9a23c]],[5.54,6.75,48,[0x5cb3b0,0xd9e9df]],[6.79,7.2,72,[0x2c6f9f,0xf4f1e4]]];
  const position=[],color=[],ink=new THREE.Color();
  rings.forEach(([inner,outer,count,paint],row)=>{
    for(let i=0;i<count;i++){
      const gap=.012/Math.max(.3,outer),a=i*TAU/count+gap,b=(i+1)*TAU/count-gap,m=(a+b)/2;
      const at=(q,r)=>[Math.sin(q)*r,0,Math.cos(q)*r];
      // The lotus ring has pointed petals, the others plain tiles.
      const tiles=row===1?[[at(a,inner),at(b,inner),at(m,outer)]]:[[at(a,inner),at(b,inner),at(a,outer)],[at(b,inner),at(b,outer),at(a,outer)]];
      ink.set(paint[i%2]).multiplyScalar(.94+.06*((i*7+row*3)%4)/3);
      for(const [p,q,r] of tiles){position.push(...p,...r,...q);for(let n=0;n<3;n++)color.push(ink.r,ink.g,ink.b);}
    }
  });
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geometry.computeVertexNormals();
  const mosaic=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide}));
  mosaic.name='Pearl lotus mosaic';parent.add(mosaic);
}

// Polar grid over the sea bed: finer near the plaza, coarse at the reefs.
function bedGeometry(THREE,{radius,rows,columns,height,paint}){
  const position=[],color=[],index=[],ink=new THREE.Color();
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const r=radius*(j/rows)**1.45,a=i*TAU/columns,x=Math.sin(a)*r,z=Math.cos(a)*r;
    position.push(x,height(x,z,r),z);paint(ink,x,z,r);color.push(ink.r,ink.g,ink.b);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){const a=j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;index.push(a,c,b,b,c,d);}
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geometry.setIndex(index);geometry.computeVertexNormals();
  return geometry;
}

/** A tileable web of light lines, drawn once into a small data texture. */
function causticTexture(THREE,size=96){
  const cells=Array.from({length:13},(_,i)=>[(i*.7548777)%1,(i*.5698403+.13)%1]),data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    let first=9,second=9;
    for(const [cx,cy] of cells){
      let dx=Math.abs(x/size-cx),dy=Math.abs(y/size-cy);dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);
      const d=Math.sqrt(dx*dx+dy*dy);
      if(d<first){second=first;first=d;}else if(d<second)second=d;
    }
    const v=Math.round(255*(1-ease((second-first)/.075))**1.5),o=(y*size+x)*4;
    data[o]=data[o+1]=data[o+2]=v;data[o+3]=255;
  }
  const texture=new THREE.DataTexture(data,size,size);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.magFilter=texture.minFilter=THREE.LinearFilter;texture.needsUpdate=true;
  return texture;
}

/** Water light: gradient dome, rippling surface overhead, sun shafts and caustics on the floor. */
function createWaterLight(THREE,scene){
  const dome=new THREE.SphereGeometry(82,24,14),paint=[],ink=new THREE.Color(),high=new THREE.Color(0xa7ecf2),middle=new THREE.Color(0x2f8fb0),low=new THREE.Color(0x1c5f80);
  for(let i=0;i<dome.attributes.position.count;i++){const y=dome.attributes.position.getY(i)/82;ink.copy(middle).lerp(y>0?high:low,y>0?y**.7:Math.min(1,-y*4));paint.push(ink.r,ink.g,ink.b);}
  dome.setAttribute('color',new THREE.Float32BufferAttribute(paint,3));
  const sky=new THREE.Mesh(dome,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));
  sky.name='Deep water dome';sky.renderOrder=-2;scene.add(sky);
  // The surface seen from below: moving facets, brightest where the sun stands.
  const surface=new THREE.PlaneGeometry(116,116,34,34).rotateX(Math.PI/2),at=surface.attributes.position,shade=new THREE.BufferAttribute(new Float32Array(at.count*3),3);
  at.setUsage(THREE.DynamicDrawUsage);shade.setUsage(THREE.DynamicDrawUsage);surface.setAttribute('color',shade);
  const base=Array.from({length:at.count},(_,i)=>{const x=at.getX(i),z=at.getZ(i),r=Math.hypot(x+5,z-7);return {x,z,sun:Math.exp(-r*r/210),edge:ease((Math.hypot(x,z)-26)/30)};});
  const ceiling=new THREE.Mesh(surface,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false}));
  ceiling.name='Sea surface from below';ceiling.position.y=L.surface;ceiling.frustumCulled=false;ceiling.raycast=()=>{};scene.add(ceiling);
  const shaft=new THREE.CylinderGeometry(.55,2.1,1,9,5,true),fade=[];
  for(let i=0;i<shaft.attributes.position.count;i++){const u=shaft.attributes.position.getY(i)+.5;fade.push(.75*u*u,.96*u*u,u*u);}
  shaft.setAttribute('color',new THREE.Float32BufferAttribute(fade,3));
  const beam=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.17,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const beams=[[-6,4,1],[-2.5,-3.5,.8],[4.5,1.5,1.1],[8,-7,.9],[-9.5,-7,1.2],[1,9.5,.9],[-1,-15,1.4]].map(([x,z,s],i)=>{
    const spot=addGroup(THREE,scene,'Sunlight shaft',x,0,z),ray=new THREE.Mesh(shaft,beam);
    ray.name='Sun ray';ray.scale.set(s,L.surface+.5,s);ray.position.y=L.surface/2;ray.renderOrder=3;ray.raycast=()=>{};spot.add(ray);return {spot,i};
  });
  const texture=causticTexture(THREE);
  const net=bedGeometry(THREE,{radius:19,rows:22,columns:48,height:(x,z,r)=>(r<L.plaza?0:Math.max(seaBed(x,z),-.05))+.035,paint(color,x,z,r){const k=1-ease((r-9)/10);color.setRGB(.78*k,.98*k,k);}});
  const uv=new Float32Array(net.attributes.position.count*2);
  for(let i=0;i<uv.length/2;i++){uv[i*2]=net.attributes.position.getX(i)/5.4;uv[i*2+1]=net.attributes.position.getZ(i)/5.4;}
  net.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const caustics=new THREE.Mesh(net,new THREE.MeshBasicMaterial({map:texture,vertexColors:true,transparent:true,opacity:.29,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  caustics.name='Moving caustic light';caustics.renderOrder=1;caustics.raycast=()=>{};scene.add(caustics);
  let time=0,wait=0;
  const deep=new THREE.Color(0x3d9dba),bright=new THREE.Color(0xf6fff4),rim=new THREE.Color(0x4aa9c2);
  function ripple(){
    for(let i=0;i<base.length;i++){
      const {x,z,sun,edge}=base[i],wave=Math.sin(x*.42+time*.9+Math.sin(z*.31))+Math.sin(z*.53-time*.75+x*.17);
      at.setY(i,.42*wave);
      const k=Math.max(0,Math.min(1,sun*.95+.13*wave+.10));
      ink.copy(deep).lerp(bright,k).lerp(rim,edge);shade.setXYZ(i,ink.r,ink.g,ink.b);
    }
    at.needsUpdate=shade.needsUpdate=true;
  }
  function pose(){
    texture.offset.set(time*.022+.05*Math.sin(time*.31),time*.013+.05*Math.cos(time*.27));
    caustics.material.opacity=.255+.035*Math.sin(time*.9);beam.opacity=.165+.035*Math.sin(time*.6);
    for(const {spot,i} of beams)spot.rotation.set(.05*Math.sin(time*.23+i),0,.16+.05*Math.sin(time*.19+i*1.7));
  }
  ripple();pose();
  return {update(dt){time+=dt;wait+=dt;pose();if(wait>=1/20){wait%=1/20;ripple();}},reset(){time=wait=0;ripple();pose();}};
}

/** Kelp forests: every blade bends in one shared, updated ribbon mesh (one draw call). */
function createKelp(THREE,scene,clusters){
  const rows=9,blades=[],hash=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v);};
  clusters.forEach(([x,z,count,tall],c)=>{for(let i=0;i<count;i++){const n=c*31+i,a=hash(n)*TAU,r=.25+hash(n+.3)*1.25,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;
    blades.push({x:px,z:pz,y:seaBed(px,pz)-.12,tall:tall*(.62+.5*hash(n+.7)),yaw:hash(n+.5)*Math.PI,p:hash(n+.9)*TAU,w:.12+.09*hash(n+.2)});}});
  const position=new THREE.BufferAttribute(new Float32Array(blades.length*(rows+1)*6),3),color=[],index=[],ink=new THREE.Color(),tones=[0x2f8a57,0x57a85a,0x8dbb52,0x2c7a69];
  position.setUsage(THREE.DynamicDrawUsage);
  blades.forEach((_,b)=>{for(let j=0;j<=rows;j++){
    ink.set(tones[b%4]).multiplyScalar(.62+.55*j/rows);for(let s=0;s<2;s++)color.push(ink.r,ink.g,ink.b);
    if(j<rows){const o=(b*(rows+1)+j)*2;index.push(o,o+1,o+2,o+1,o+3,o+2);}
  }});
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',position);geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));geometry.setIndex(index);
  const kelp=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}));
  kelp.name='Swaying kelp forest';kelp.frustumCulled=false;kelp.raycast=()=>{};scene.add(kelp);
  let time=0,wait=0;
  function pose(){
    let at=0;const out=position.array;
    for(const {x,z,y,tall,yaw,p,w} of blades){
      const cx=Math.cos(yaw),cz=-Math.sin(yaw);
      for(let j=0;j<=rows;j++){
        const u=j/rows,bend=u*u*tall*.20,sx=bend*Math.sin(time*.8+p-u*1.6)+.10*u*Math.sin(u*9+p),sz=bend*.8*Math.cos(time*.65+p*1.3-u*1.4);
        const wide=w*(j===rows?.05:(.55+.75*Math.sin(Math.PI*Math.min(1,u*.92+.08)))*(j%2?1.18:.86));
        for(const s of [-1,1]){out[at++]=x+sx+cx*wide*s;out[at++]=y+tall*u*(1-.05*u);out[at++]=z+sz+cz*wide*s;}
      }
    }
    position.needsUpdate=true;
  }
  pose();
  return {update(dt){time+=dt;wait+=dt;if(wait>=1/30){wait%=1/30;pose();}},reset(){time=wait=0;pose();}};
}

export function createDragonPalace(THREE,kit,scene){
  const {mesh,box,round,facet,matte}=kit,root=addGroup(THREE,scene,'Dragon Palace');
  const sand=new THREE.Color(PALETTE.sand),shade=new THREE.Color(0xb9b48f),reef=new THREE.Color(0x4f8a92);
  const bed=new THREE.Mesh(bedGeometry(THREE,{radius:62,rows:44,columns:80,height:(x,z,r)=>r<L.plaza-.25?-.12:seaBed(x,z),paint(ink,x,z,r){
    ink.copy(sand).lerp(shade,.5+.5*Math.sin(x*1.25+2*Math.sin(z*.42))).lerp(reef,ease((r-19)/24));
  }}),new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));
  bed.name='Rippled sea bed';scene.add(bed);
  // Plaza base (dark joints), gold curb and the avenues to the gate and to the arch.
  mesh(new THREE.CylinderGeometry(7.2,7.35,.10,72),matte(PALETTE.navy),0,-.062,0,1,1,1,root);
  mesh(new THREE.TorusGeometry(7.28,.085,6,84),matte(PALETTE.gold),0,-.01,0,1,1,1,root).rotation.x=Math.PI/2;
  mosaicPlaza(THREE,scene);
  for(let i=0;i<14;i++)for(let k=-2;k<=2;k++){const z=-7.7-i*.72;mesh(box,matte(Math.abs(k)===2?PALETTE.jade:(i+k)%2?PALETTE.marble:0xc4dcd8),k*.98,-.05,z,.94,.12,.68,root);}
  for(let i=0;i<20;i++)for(let k=-1;k<=1;k++){const z=7.75+i*.80;mesh(box,matte((i+k)%2?PALETTE.marble:0xc4dcd8),k*1.0,seaBed(k,z)+.03,z,.94,.14,.74,root).rotation.y=.04*Math.sin(i*3+k);}

  const glow=new THREE.MeshLambertMaterial({color:0xffe2a0,emissive:0xf0a23c,emissiveIntensity:.62,flatShading:true});
  dragonHall(THREE,kit,root,glow);
  for(const [x,z] of L.pagodas)pagoda(THREE,kit,root,x,z,glow);
  L.pavilions.forEach(([x,z,yaw],i)=>pavilion(THREE,kit,root,x,z,yaw,i));
  for(const [x,z] of L.pillars)dragonPillar(THREE,kit,root,x,z,5.6);
  reefArch(THREE,kit,root,...L.arch);
  // Palace wall to both sides of the gate, with tiled caps and pearls.
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const x=s*(6.6+i*1.75),z=L.gate[1];
    mesh(box,matte(PALETTE.pearl),x,.72,z,1.70,1.50,.36,root);mesh(box,matte(PALETTE.navy),x,.10,z,1.74,.28,.46,root);
    mesh(new THREE.CylinderGeometry(.27,.42,.24,4).rotateY(Math.PI/4),matte(PALETTE.teal),x,1.57,z,2.7,1,1,root);
    mesh(box,matte(PALETTE.gold),x,1.42,z,1.72,.07,.44,root);
    for(const q of [-1,1]){mesh(new THREE.TorusGeometry(.36,.055,6,18),matte(PALETTE.jade),x,.78,z+q*.19,1,1,1,root);mesh(round,matte(PALETTE.gold),x,.78,z+q*.21,.14,.14,.05,root);}
    mesh(round,matte(0xfdfaf0),x+s*.87,1.86,z,.17,.17,.17,root);
  }
  // Pearl lamps: a golden claw holding a glowing pearl.
  const lamp=new THREE.MeshLambertMaterial({color:0xf8fff8,emissive:0x86dbe4,emissiveIntensity:.9,flatShading:true});
  for(const [x,z] of L.lamps){
    mesh(new THREE.CylinderGeometry(.22,.31,.24,8),matte(PALETTE.marble),x,.06,z,1,1,1,root);
    mesh(new THREE.CylinderGeometry(.065,.10,1.5,8),matte(PALETTE.deepJade),x,.90,z,1,1,1,root);mesh(round,matte(PALETTE.gold),x,1.63,z,.15,.10,.15,root);
    mesh(new THREE.IcosahedronGeometry(1,2),lamp,x,1.95,z,.25,.25,.25,root);
    for(let i=0;i<4;i++){const a=i*TAU/4+.5,c=Math.cos(a),q=Math.sin(a);mesh(taperTube(THREE,[[x+c*.08,1.64,z+q*.08],[x+c*.31,1.80,z+q*.31],[x+c*.27,2.12,z+q*.27]],u=>.040-.030*u,{segments:6,sides:5}),matte(PALETTE.gold),0,0,0,1,1,1,root);}
  }
  // Coral gardens outside the plaza, taller toward the reef.
  const kinds=['branch','fan','brain','tube','table'],hash=n=>{const v=Math.sin(n*91.7+3.1)*43758.5453;return v-Math.floor(v);};
  for(let i=0;i<46;i++){
    const a=i*2.39996,r=9.3+Math.sqrt(i/46)*15,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if((Math.abs(x)<4&&z>6)||z<-8.6&&Math.abs(x)<17||palaceGround(x,z)>2.2)continue;
    addCoral(THREE,kit,root,{x,z,y:seaBed(x,z)-.06,kind:kinds[i%5],tint:(i*3)%5,size:.85+.95*(r-9)/15+.35*hash(i),yaw:a});
  }
  const leaf=leafGeometry(THREE,3),stone=[0x6f9298,0x86a5a4,0x5b7f8a];
  for(let i=0;i<40;i++){ // Rounded boulders, half buried.
    const a=i*2.39996+.7,r=9.6+hash(i+50)*15,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.abs(x)<3.4&&z>6||z<-8.6&&Math.abs(x)<17||palaceGround(x,z)>2.2)continue;
    const s=.28+.62*hash(i+80);mesh(facet,matte(stone[i%3]),x,seaBed(x,z)+s*.18,z,s,s*.68,s*.85,root).rotation.set(i,i*.6,0);
  }
  for(let i=0;i<120;i++){ // Sea grass tufts.
    const a=i*2.39996+.3,r=8.0+hash(i+140)*13,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.abs(x)<2.2&&z>6||z<-7&&Math.abs(x)<12)continue;
    for(let k=-1;k<=1;k++)aimUp(THREE,mesh(leaf,matte(i%3?0x4c9f63:0x8dbb52),x+k*.07,seaBed(x,z)-.03,z,.075,.34+.24*hash(i+k),.04,root),[k*.42,1,.2*Math.sin(i)]);
  }
  for(let i=0;i<26;i++){ // Starfish, small shells and loose pearls.
    const a=i*2.39996+1.9,r=7.9+hash(i+210)*6,x=Math.sin(a)*r,z=Math.cos(a)*r,y=seaBed(x,z)+.03;
    if(Math.abs(x)<2.2&&z>6||z<-7&&Math.abs(x)<6)continue;
    if(i%3===0)for(let k=0;k<5;k++){const b=k*TAU/5+i;mesh(round,matte(i%2?0xf08a4a:0xe95f93),x+Math.sin(b)*.15,y,z+Math.cos(b)*.15,.075,.045,.17,root).rotation.y=b;}
    else if(i%3===1)mesh(scallopGeometry(THREE,{radius:.30,ribs:6}),doubleSided(kit,i%2?0xf6cfc0:0xd9c4ee),x,y,z,1,1,1,root).rotation.y=i;
    else mesh(round,matte(0xfdfaf0),x,y+.06,z,.12,.12,.12,root);
  }
  for(let i=0;i<24;i++){ // Far reef towers fading into the blue.
    const a=i*TAU/24+.13,r=36+9*hash(i+300),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(z<-30&&Math.abs(x)<10)continue;
    const h=7+9*hash(i+330);mesh(new THREE.ConeGeometry(3.2+2.4*hash(i+360),h,7),matte(stone[i%3]),x,seaBed(x,z)+h*.42,z,1,1,1,root).rotation.set(0,i,.07*Math.sin(i));
    addCoral(THREE,kit,root,{x:x*.87,z:z*.87,y:seaBed(x*.87,z*.87)-.1,kind:kinds[i%5],tint:i%5,size:2.3+hash(i),yaw:i});
  }
  flattenStatic(root);
  const light=createWaterLight(THREE,scene);
  const kelp=createKelp(THREE,scene,[[-10.4,-3.6,9,3.4],[10.5,-3.2,9,3.6],[-11.2,5.6,10,4.2],[11.4,5.2,10,4.0],[-7.2,12.6,8,3.4],[7.4,12.4,8,3.6],[-18,1.5,12,6.4],[18.5,2.0,12,6.2],[-13,17,11,6],[13,17.5,11,6.4],[-9,23,9,5.6],[9.4,23.5,9,5.4],[-20,-12,10,6.6],[20.5,-12,10,6.8]]);
  return {object:root,update(dt){light.update(dt);kelp.update(dt);},reset(){light.reset();kelp.reset();}};
}

/**
 * The royal gate: four golden columns with dragons, three roofs and two studded doors.
 * A tap opens them, the next one closes them. `setOpen` lets an opening lead them.
 */
export function createPalaceGate(THREE,kit,parent,{sound=()=>{},burst=()=>{}}={}){
  const [gx,gz]=L.gate,object=addGroup(THREE,parent,'Royal palace gate',gx,0,gz),frame=addGroup(THREE,object,'Gate architecture');
  const {mesh,box,round,facet,matte}=kit,gold=matte(PALETTE.gold),brass=matte(PALETTE.brass),navy=matte(PALETTE.navy),jade=matte(PALETTE.jade),red=matte(PALETTE.coral),pearl=matte(0xfdfaf0),wall=matte(PALETTE.pearl);
  mesh(box,matte(PALETTE.marble),0,-.02,0,11.6,.16,2.6,frame);
  for(const s of [-1,1]){
    dragonPillar(THREE,kit,frame,s*2.25,.12,4.9,.29).rotation.y=0;dragonPillar(THREE,kit,frame,s*5.1,.12,3.8,.24).rotation.y=0;
    // Side bays: pearl walls with a round wave window.
    mesh(box,wall,s*3.68,1.95,0,2.35,3.75,.34,frame);mesh(box,navy,s*3.68,.28,0,2.42,.42,.46,frame);
    for(const q of [-1,1]){
      mesh(new THREE.TorusGeometry(.72,.10,7,26),gold,s*3.68,2.25,q*.19,1,1,1,frame);mesh(new THREE.CylinderGeometry(.68,.68,.05,24).rotateX(Math.PI/2),matte(PALETTE.teal),s*3.68,2.25,q*.18,1,1,1,frame);
      for(let i=0;i<3;i++)mesh(new THREE.TorusGeometry(.20,.045,6,14,Math.PI),jade,s*3.68+(i-1)*.40,2.05+(i%2)*.26,q*.22,1,1,1,frame);
      mesh(round,pearl,s*3.68,2.62,q*.22,.10,.10,.06,frame);
    }
    mesh(box,navy,s*3.75,4.05,0,3.2,.46,.55,frame);mesh(box,gold,s*3.75,3.82,0,3.2,.08,.62,frame);
    for(let i=0;i<4;i++)for(const q of [-1,1])mesh(facet,i%2?red:jade,s*(2.75+i*.65),4.05,q*.30,.16,.13,.06,frame);
    const wing=addGroup(THREE,frame,'Side gate roof',s*3.95,0,0);palaceRoof(THREE,kit,wing,3.5,2.5,4.36,.92,PALETTE.blue);
  }
  mesh(box,navy,0,4.22,0,4.5,.62,.60,frame);mesh(box,gold,0,3.90,0,4.4,.09,.68,frame);mesh(box,red,0,5.10,0,5.4,.52,.70,frame);mesh(box,gold,0,4.82,0,5.4,.08,.78,frame);
  for(const q of [-1,1]){
    // The palace plaque: a pearl between two waves.
    mesh(box,navy,0,4.66,q*.42,1.75,.78,.12,frame);mesh(box,gold,0,4.66,q*.49,1.52,.56,.05,frame);mesh(round,pearl,0,4.70,q*.53,.18,.18,.09,frame);
    for(const s of [-1,1]){mesh(new THREE.TorusGeometry(.16,.040,6,14,Math.PI*1.3),matte(PALETTE.blue),s*.44,4.60,q*.53,1,1,1,frame).rotation.y=s>0?0:Math.PI;for(let i=0;i<3;i++)mesh(facet,i%2?gold:jade,s*(1.2+i*.52),5.10,q*.38,.17,.14,.06,frame);}
  }
  palaceRoof(THREE,kit,frame,5.8,2.9,5.36,1.12,PALETTE.teal);
  flattenStatic(frame);
  const doors=[-1,1].map(s=>{
    const door=addGroup(THREE,object,s<0?'Left palace door':'Right palace door',s*1.92,.10,0),x=-s*.95;
    mesh(box,matte(0x1f6f86),x,1.86,0,1.88,3.70,.17,door);
    for(const q of [-1,1]){
      for(const y of [.14,1.86,3.58])mesh(box,gold,x,y,q*.10,1.88,.13,.05,door);
      for(const k of [-1,1])mesh(box,gold,x+k*.89,1.86,q*.10,.10,3.70,.05,door);
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)for(const base of [.52,2.24])mesh(round,brass,x+(i-1.5)*.40,base+j*.38,q*.10,.075,.075,.065,door);
      // Dragon-scale medallion and ring handle near the seam.
      mesh(new THREE.CylinderGeometry(.27,.27,.07,14).rotateX(Math.PI/2),gold,-s*1.55,1.86,q*.13,1,1,1,door);mesh(round,jade,-s*1.55,1.92,q*.17,.12,.11,.08,door);
      mesh(new THREE.TorusGeometry(.17,.032,6,16),brass,-s*1.55,1.74,q*.21,1,1,1,door);
    }
    return {door,s};
  });
  let open=0,target=0,led=null,time=0;
  const pose=()=>{for(const {door,s} of doors)door.rotation.y=-s*(1.72*open+.004*Math.sin(time*1.1));};
  return {id:'palace-gate',object,hit:createHitBox(THREE,object,{radius:1.9,y:2.0}),
    get open(){return open;},
    onTap(){if(led!==null)led=null;target=target?0:1;sound('gate');burst([gx,1.4,gz+.9]);},
    /** 0 closed … 1 open while an opening leads the gate; null hands it back, closed. */
    setOpen(value){if(value===null){if(led!==null){target=0;led=null;}}else led=value;},
    update(dt){
      time+=dt;
      if(led!==null)open+=(led-open)*Math.min(1,dt*6);
      else{const step=dt/1.7;open+=Math.max(-step,Math.min(step,target-open));}
      pose();
    },
    reset(){open=target=time=0;led=null;pose();}};
}
