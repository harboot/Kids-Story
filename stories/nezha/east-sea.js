import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction,pulse } from '../../core/tap-reactions.js';
import { createChineseHall } from './chentang.js';
import { createSplash } from '../../core/effects/splash.js';

const TAU=Math.PI*2;
export const VORTEX=Object.freeze({x:.2,z:-6.8,r:3.9});
export const COAST_HOUSES=Object.freeze([[-8,8,2.7,4.7,3.6],[-13,5,2.2,5,4],[-13,12,2.9,5,4],[8,8,-2.7,5,4],[13,5,-2.2,5,4],[13,12,-2.9,5,4]]);
/** The two fishing junks out on the water, about thirteen units long. */
export const BOATS=Object.freeze([{id:'boat-west',x:-6.8,z:-17,yaw:.85,size:3.2},{id:'boat-east',x:8.6,z:-20.5,yaw:-.75,size:3.2}]);
export const shoreZ=x=>-1.8+.45*Math.sin(x*.19)+.25*Math.sin(x*.42);
export const WATER_LEVEL=-.32;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const sandHeight=(x,z)=>WATER_LEVEL+.32*clamp((z-shoreZ(x))/1.7,0,1);
export function coastGround(x,z){
  let h=sandHeight(x,z);
  for(const [hx,hz,yaw,w,d] of COAST_HOUSES){
    const dx=x-hx,dz=z-hz,c=Math.cos(yaw),s=Math.sin(yaw);
    if(Math.abs(c*dx-s*dz)<w/2+.7&&Math.abs(s*dx+c*dz)<d/2+.7)h=Math.max(h,4.7);
  }
  if(BOATS.some(b=>Math.hypot(x-b.x,z-b.z)<b.size*2.1))h=Math.max(h,9);
  if(Math.hypot(x-5.8,z-4.8)<1.7||Math.hypot(x+6.0,z-4.6)<1.7)h=Math.max(h,3.2);
  return h;
}

// One connected ocean surface, with curved shoreline and actual animated
// displacement. The local surface deepens and darkens into a whirlpool.
export function createEasternSea(THREE,kit,scene){
  const nx=84,nz=60,verts=[],cols=[],indices=[],coeff=[],seaColor=new THREE.Color();
  const pale=new THREE.Color(0x83c9c5),deep=new THREE.Color(0x286d9c),dark=new THREE.Color(0x225078);
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=-40+80*i/nx,z=shoreZ(x)-j*46/nz;
    verts.push(x,WATER_LEVEL,z);
    seaColor.copy(pale).lerp(deep,Math.min(1,(shoreZ(x)-z)/25));cols.push(seaColor.r,seaColor.g,seaColor.b);
    const r=Math.hypot(x-VORTEX.x,z-VORTEX.z)/VORTEX.r,angle=Math.atan2(z-VORTEX.z,x-VORTEX.x)*4;
    const shore=Math.min(1,Math.max(0,(shoreZ(x)-z)/2.7)),ph1=x*.37+z*.63,ph2=z*1.12-x*.46;
    coeff.push([Math.sin(ph1)*.07*shore,Math.cos(ph1)*.07*shore,Math.sin(ph2)*.04*shore,Math.cos(ph2)*.04*shore,
      -.92*Math.max(0,1-r)**1.7,.16*Math.exp(-((r-.78)**2)/.06)*Math.sin(angle),.16*Math.exp(-((r-.78)**2)/.06)*Math.cos(angle),Math.max(0,1-r)*.85]);
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;indices.push(a,b,c,b,d,c);}
  const geo=new THREE.BufferGeometry(),position=new THREE.Float32BufferAttribute(verts,3),color=new THREE.Float32BufferAttribute(cols,3);
  position.setUsage(THREE.DynamicDrawUsage);color.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',position);geo.setAttribute('color',color);geo.setIndex(indices);geo.computeVertexNormals();
  const ocean=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}));
  ocean.name='Eastern Sea water surface';ocean.frustumCulled=false;scene.add(ocean);
  const foamMat=new THREE.MeshLambertMaterial({color:0xe0f4e9,side:THREE.DoubleSide,flatShading:true});
  const shoreStrips=[];
  for(let k=0;k<3;k++){
    const g=new THREE.BufferGeometry(),p=new THREE.Float32BufferAttribute(new Float32Array((nx+1)*6),3);p.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',p);
    const ix=[];for(let i=0;i<nx;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}g.setIndex(ix);
    const m=new THREE.Mesh(g,foamMat);m.name='Surf foam band '+k;m.frustumCulled=false;scene.add(m);shoreStrips.push({m,p});
  }
  // Reusable, curved spiral foam ribbons track the deformed water exactly.
  const whirl=addGroup(THREE,scene,'Magic whirlpool',VORTEX.x,WATER_LEVEL,VORTEX.z),arms=[];
  for(let k=0;k<5;k++){
    const segments=64,g=new THREE.BufferGeometry(),p=new THREE.Float32BufferAttribute(new Float32Array((segments+1)*6),3);p.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',p);
    const ix=[];for(let i=0;i<segments;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}g.setIndex(ix);
    const material=new THREE.MeshLambertMaterial({color:k%2?0x7cc6d3:0xbbece4,side:THREE.DoubleSide,flatShading:true});
    const mesh=new THREE.Mesh(g,material);mesh.name='Whirlpool foam spiral '+k;mesh.frustumCulled=false;whirl.add(mesh);arms.push({p,segments});
  }
  const glow=kit.mesh(kit.round,new THREE.MeshBasicMaterial({color:0x76e1ec}),0,0,0,.37,.10,.37,whirl);glow.name='Mysterious sea glow';
  const spray=createSplash(THREE,scene,{count:45,name:'Whirlpool spray'});
  let t=0,q=0,requested=0,spin=0,lastSpray=0,meshTime=1;
  function elevation(x,z){
    const d=Math.hypot(x-VORTEX.x,z-VORTEX.z),r=d/VORTEX.r;
    const shore=Math.min(1,Math.max(0,(shoreZ(x)-z)/2.7));
    const wave=(.07*Math.sin(x*.37+z*.63-t*1.55)+.04*Math.sin(z*1.12-x*.46+t*1.8))*shore;
    if(q<.001||r>1.5)return WATER_LEVEL+wave;
    return WATER_LEVEL+wave-q*.92*Math.max(0,1-r)**1.7+q*.16*Math.exp(-((r-.78)**2)/.06)*Math.sin(Math.atan2(z-VORTEX.z,x-VORTEX.x)*4-spin);
  }
  function update(dt){
    t+=dt;q+=(requested-q)*Math.min(1,dt*5);spin+=dt*(.28+q*1.7);
    meshTime+=dt;
    if(meshTime>=1/30||dt===0){
    meshTime%=1/30;
    const ca=Math.cos(t*1.55),sa=Math.sin(t*1.55),cb=Math.cos(t*1.8),sb=Math.sin(t*1.8),cs=Math.cos(spin),ss=Math.sin(spin);
    for(let i=0;i<position.count;i++){
      const c=coeff[i];
      position.array[i*3+1]=WATER_LEVEL+c[0]*ca-c[1]*sa+c[2]*cb+c[3]*sb+q*(c[4]+c[5]*cs-c[6]*ss);
      const blend=q*c[7],o=i*3;
      color.array[o]=cols[o]+(dark.r-cols[o])*blend;
      color.array[o+1]=cols[o+1]+(dark.g-cols[o+1])*blend;
      color.array[o+2]=cols[o+2]+(dark.b-cols[o+2])*blend;
    }
    position.needsUpdate=true;color.needsUpdate=true;geo.computeVertexNormals();
    }
    shoreStrips.forEach(({m,p},k)=>{
      const shift=.55+k*.89+.37*Math.sin(t*1.15-k*.8);
      for(let i=0;i<=nx;i++){
        const x=-40+i*80/nx,z=shoreZ(x)-shift+.12*Math.sin(i*.46+t*.8+k),w=.07+.07*(.5+.5*Math.sin(i*.35+k));
        p.setXYZ(i*2,x,elevation(x,z)+.025,z);p.setXYZ(i*2+1,x,elevation(x,z-w)+.028,z-w);
      }
      p.needsUpdate=true;m.geometry.computeVertexNormals();
    });
    whirl.visible=q>.025;
    if(whirl.visible){
      arms.forEach(({p,segments},k)=>{
        for(let i=0;i<=segments;i++){
          const u=i/segments,r=.18+(VORTEX.r-.18)*u*q,a=k*TAU/arms.length+spin+u*4.95;
          const width=(.05+.13*u)*q;
          for(let s=0;s<2;s++){
            const rr=r+(s?width:0),x=Math.cos(a)*rr,z=Math.sin(a)*rr;
            p.setXYZ(i*2+s,x,elevation(x+VORTEX.x,z+VORTEX.z)-WATER_LEVEL+.045,z);
          }
        }
        p.needsUpdate=true;
      });
      glow.position.y=elevation(VORTEX.x,VORTEX.z)-WATER_LEVEL+.07;
      glow.scale.set(.25+q*.35,.09,.25+q*.35);
      if(q>.65&&t-lastSpray>.32){
        lastSpray=t;const a=spin*2;const x=VORTEX.x+Math.cos(a)*2.65,z=VORTEX.z+Math.sin(a)*2.65;
        spray.emit({x,y:elevation(x,z),z},{amount:4,speed:1.45,spread:.45,size:.055});
      }
    }
    spray.update(dt);
  }
  return {object:whirl,get intensity(){return q;},setIntensity(value){requested=clamp(value,0,1);},height:elevation,
    update,reset(){t=q=requested=spin=lastSpray=0;meshTime=1;spray.clear();update(0);}};
}

function beachMesh(THREE,kit,scene){
  const nx=64,nz=18,pts=[],cols=[],ix=[],sand=new THREE.Color(0xe7cca0),wet=new THREE.Color(0xa99e87),grass=new THREE.Color(0x83a775),color=new THREE.Color();
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=-36+i*72/nx,z=shoreZ(x)+(j/nz)*26;
    pts.push(x,sandHeight(x,z),z);
    color.copy(wet).lerp(sand,Math.min(1,j/2)).lerp(grass,clamp((j-5)/5,0,1));
    cols.push(color.r,color.g,color.b);
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;ix.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.setIndex(ix);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide}));mesh.name='Curving sandy coastline';scene.add(mesh);
}
function tree(THREE,kit,parent,x,z,i){
  const {mesh,round,matte}=kit;
  mesh(new THREE.CylinderGeometry(.11,.24,2.5,7),matte(0x72583d),x,1.25,z,1,1,1,parent).rotation.z=.10*Math.sin(i);
  for(let j=0;j<5;j++){
    const a=j*TAU/5+i;
    mesh(round,matte(j%2?0x6d9960:0x477c58),x+Math.cos(a)*.69,2.45+(j%2)*.43,z+Math.sin(a)*.69,.95,.84,.95,parent);
  }
}
export function createCoast(THREE,kit,scene){
  beachMesh(THREE,kit,scene);
  const land=addGroup(THREE,scene,'Eastern Sea fishing village'),{mesh,box,round,matte}=kit;
  for(const [i,[x,z,yaw,w,d]] of COAST_HOUSES.entries())createChineseHall(THREE,kit,land,{x,z,yaw,w,d,index:i});
  for(let i=0;i<24;i++){
    const x=-26+i*2.3,z=16+3.0*Math.sin(i*.82);
    tree(THREE,kit,land,x,z,i);
  }
  for(const [i,[x,z]] of [[-6,4.6],[5.8,4.8],[-14,1],[14,1],[-9,15],[9,15]].entries())tree(THREE,kit,land,x,z,i);
  for(let i=0;i<14;i++){
    const x=-37+i*5.5,z=30+4*Math.cos(i*1.4),h=7+6*(.5+.5*Math.sin(i*2.3));
    mesh(new THREE.ConeGeometry(4.2+Math.sin(i),h,7),matte(i%2?0x91ada0:0x71938c),x,h/2,z,1,1,1,land).rotation.y=i*.7;
  }
  // Low granite clusters, grasses, reeds, starfish and shells on both sides.
  for(let i=0;i<30;i++){
    const x=(i%2?1:-1)*(4.5+(i%9)*1.82),z=.40+(i%5)*.55,scale=.18+.23*(i%4);
    mesh(kit.facet,matte(i%2?0x8b968e:0xb3b4a0),x,scale*.30,z,scale,scale*.65,scale*.75,land).rotation.y=i*.47;
  }
  for(let i=0;i<50;i++){
    const x=(i%2?1:-1)*(4+(i%14)*1.65),z=3.2+(i%6)*1.12;
    for(let j=0;j<3;j++)mesh(kit.facet,matte(j%2?0x6f9b55:0x99b46f),x+(j-1)*.11,.20,z,.035,.24,.04,land).rotation.z=(j-1)*.38;
  }
  for(let i=0;i<22;i++){
    const x=-10+i*.94,z=shoreZ(x)+1.2+.20*Math.sin(i*3);
    if(i%3===0){
      for(let j=0;j<5;j++){const a=j*TAU/5;mesh(round,matte(0xdc8764),x+Math.cos(a)*.11,-.06,z+Math.sin(a)*.11,.07,.035,.12,land).rotation.y=-a;}
    }else mesh(round,matte(i%2?0xf4d9bb:0xdba899),x,-.08,z,.18,.07,.12,land).rotation.y=i*.8;
  }
  // Wooden fishing pier, open water under it. Nets and baskets define its purpose.
  const pier=addGroup(THREE,land,'Wooden fishing pier',-9.0,0,-2.3);
  for(let i=0;i<12;i++){
    mesh(box,matte(i%2?0x99734e:0xb38b5e),0,.18,-i*.40,2.1,.15,.37,pier);
    if(i%3===0)for(const s of [-1,1]){
      mesh(new THREE.CylinderGeometry(.10,.135,1.25,7),matte(0x795c42),s*.79,-.30,-i*.40,1,1,1,pier);
      mesh(box,matte(0x795c42),s*.91,.57,-i*.40,.09,.75,.10,pier);
    }
  }
  for(const s of [-1,1])mesh(box,matte(0xa98a60),s*.91,.88,-2,.085,.10,4.5,pier);
  for(let i=0;i<4;i++){
    mesh(new THREE.CylinderGeometry(.37,.28,.43,12),matte(0x9c764a),-4.5+i*.70,.23,4.3,1,1,1,land);
    mesh(new THREE.TorusGeometry(.35,.035,6,16),matte(0xd6b37a),-4.5+i*.70,.45,4.3,1,1,1,land).rotation.x=Math.PI/2;
  }
  // Fishing net drying on A-frame with diamond lattice.
  const net=addGroup(THREE,land,'Drying fishing net',6.6,0,2.7,.35);
  for(const s of [-1,1])mesh(box,matte(0x886343),s*1.06,.98,0,.13,1.96,.14,net).rotation.z=-s*.09;
  mesh(box,matte(0x886343),0,1.88,0,2.35,.13,.13,net);
  for(let i=0;i<11;i++)for(const s of [-1,1])mesh(box,matte(0xc6ae82),-1+i*.20,.96,s*.016,.022,1.50,.022,net).rotation.z=s*.28;
  // Static architecture and decor share materials for CORE merging.
  land.updateMatrixWorld(true);const parts=[];land.traverse(n=>{if(n.isMesh&&n.parent!==land)parts.push(n);});for(const part of parts)land.attach(part);
  for(const child of [...land.children])if(child.isGroup)child.removeFromParent();
  return land;
}

function animated({id,object,hit,sound,cue,pose,duration=2.3}){
  let t=0,a=0,target=0;const reaction=createTapReaction({duration,apply(u){target=pulse(u);},rest(){target=0;}});
  return {id,object,hit,get busy(){return reaction.active||a>.02;},onTap(){reaction.trigger();sound(cue);},
    update(dt){t+=dt;reaction.update(dt);a+=(target-a)*Math.min(1,dt*8);pose(t,a);},reset(){t=a=target=0;reaction.reset();pose(0,0);}};
}

export function createFishingBoat(THREE,kit,parent,{id,x,z,yaw=0,size=1,sea,sound}){
  // `size` 1 is a rowing boat (4 units); the junks at sea are three times as long and rock more slowly.
  const calm=1/Math.sqrt(size),object=addGroup(THREE,parent,'Chinese fishing boat '+id,x,WATER_LEVEL,z,yaw),hull=addGroup(THREE,object,'Wooden hull');
  object.scale.setScalar(size);
  const {mesh,box,round,matte}=kit,wood=matte(0x95633a),dark=matte(0x62432e),trim=matte(0xd3a977);
  // Seven transverse ribs give the hull a curved keel, raised bow and stern.
  const rings=[[-2.0,.12,.49],[-1.6,.44,.25],[-.9,.68,.07],[0,.76,.0],[.9,.67,.08],[1.5,.40,.27],[2.0,.11,.52]],pts=[],ix=[];
  for(const [zz,w,y] of rings)pts.push(-w,y+.44,zz,-w*.68,y+.05,zz,0,y-.10,zz,w*.68,y+.05,zz,w,y+.44,zz);
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<4;i++){const a=j*5+i,b=a+1,c=a+5,d=c+1;ix.push(a,c,b,b,c,d);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));geo.setIndex(ix);geo.computeVertexNormals();wood.side=THREE.DoubleSide;
  mesh(geo,wood,0,0,0,1,1,1,hull);
  // Deck planks above the waterline, as wide as the hull is there.
  for(let i=-6;i<=6;i++){const zz=i*.235,at=rings.findIndex(r=>r[0]>zz),[z1,w1,y1]=rings[at-1],[z2,w2,y2]=rings[at],u=(zz-z1)/(z2-z1);mesh(box,i%2?trim:matte(0xb98a58),0,y1+(y2-y1)*u+.22,zz,(w1+(w2-w1)*u)*1.55,.045,.225,hull);}
  for(const [zz,w,y] of rings)mesh(box,dark,0,y+.43,zz,w*1.92,.065,.32,hull);
  for(const s of [-1,1]){
    for(let j=0;j<rings.length-1;j++){
      const [z1,w1,y1]=rings[j],[z2,w2,y2]=rings[j+1];
      const a=new THREE.Vector3(s*w1,y1+.43,z1),b=new THREE.Vector3(s*w2,y2+.43,z2),v=b.clone().sub(a);
      const m=mesh(new THREE.CylinderGeometry(.043,.043,v.length(),6),trim,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,1,1,1,hull);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
    }
    mesh(box,trim,s*.42,.51,0,.12,.12,2.25,hull);
  }
  for(let j=-1;j<=1;j++)mesh(box,trim,0,.54,j*.65,1.10,.10,.13,hull);
  mesh(new THREE.CylinderGeometry(.035,.07,2.45,8),dark,0,1.69,-.32,1,1,1,hull);
  const sail=addGroup(THREE,hull,'Battened junk sail',0,.88,-.30);
  const fabric=matte(id==='boat-east'?0xe8c88c:0xc67b55);
  // Curved trapezoidal panels rather than a flat rectangle.
  for(let i=0;i<5;i++){
    const w=.92+i*.09,y=i*.33;
    mesh(round,fabric,w*.36,y+.10,.03,w*.58,.20,.08,sail);
    mesh(box,dark,w*.37,y+.23,.08,w*1.15,.037,.045,sail).rotation.z=.07;
  }
  mesh(box,dark,.44,1.8,.04,.97,.05,.05,sail).rotation.z=.12;
  mesh(box,matte(0xb63d37),.20,2.0,.02,.40,.16,.035,sail);
  for(let i=0;i<3;i++)mesh(new THREE.CylinderGeometry(.18,.15,.24,10),matte(0xc59b62),.29,.64,.60+i*.30,1,1,1,hull);
  const oar=addGroup(THREE,hull,'Wooden oar',-.70,.48,0);
  mesh(box,dark,-.38,0,0,.83,.05,.07,oar);mesh(box,trim,-.84,0,0,.28,.065,.18,oar);
  return animated({id,object,hit:createHitBox(THREE,object,{radius:1.65,y:1.05}),sound,cue:'boat',pose(t,a){
    object.position.y=sea.height(x,z)-.10*(size-1)*.5+.045*size*calm*Math.sin(t*1.5*calm);object.rotation.set(.045*calm*Math.sin(t*1.8*calm),yaw+.12*calm*a*Math.sin(t*2),.05*Math.sin(t*1.3*calm)+.17*calm*a*Math.sin(t*(size>1?2.6:4.1)));
    sail.rotation.y=.07*Math.sin(t*1.7)+.32*a*Math.sin(t*3);oar.rotation.z=.20*Math.sin(t*2)+.25*a*Math.sin(t*5);
  }});
}

export function createBeachCrab(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Red shore crab',x,0,z),body=addGroup(THREE,object,'Crab body',0,.28,0),legs=[],claws=[];
  const {mesh,round,matte}=kit,red=matte(0xc84f39),orange=matte(0xf0985d),dark=matte(0x553830);
  mesh(round,red,0,0,0,.41,.24,.36,body);
  for(const s of [-1,1]){
    mesh(kit.box,red,s*.19,.20,.21,.07,.19,.07,body);
    mesh(round,orange,s*.19,.31,.22,.10,.11,.09,body);mesh(round,dark,s*.19,.32,.29,.045,.045,.038,body);
    for(let i=0;i<4;i++){
      const l=addGroup(THREE,body,'Crab leg',s*.30,-.07,.23-i*.14);
      mesh(round,red,s*.16,-.04,0,.22,.047,.07,l);mesh(round,red,s*.29,-.10,0,.12,.065,.055,l);legs.push({l,s,i});
    }
    const c=addGroup(THREE,body,'Crab pincer',s*.37,.07,.24);
    mesh(round,red,s*.19,0,.08,.25,.14,.20,c);
    const jaw=addGroup(THREE,c,'Opening claw',s*.29,.02,.10);
    mesh(round,orange,s*.11,0,.11,.18,.11,.09,jaw);mesh(round,red,s*.15,0,-.07,.17,.10,.085,c);
    claws.push({c,jaw,s});
  }
  return animated({id:'crab',object,hit:createHitBox(THREE,object,{radius:.83,y:.35}),sound,cue:'crab',pose(t,a){
    object.position.x=x+.28*Math.sin(t*1.1)+.55*a*Math.sin(t*4);object.position.z=z;object.position.y=sandHeight(object.position.x,z);
    legs.forEach(({l,s,i})=>l.rotation.y=s*.24*Math.sin(t*5+i));claws.forEach(({c,jaw,s})=>{c.rotation.z=s*a*.35*Math.sin(t*6);jaw.rotation.y=s*(.14+a*.35*Math.sin(t*7));});
  }});
}

export function createFlyingFish(THREE,kit,parent,{x,z,sound,sea}){
  const object=addGroup(THREE,parent,'School of flying fish',x,WATER_LEVEL,z),fish=[];object.scale.setScalar(.94);
  const {mesh,round,matte}=kit;
  for(let i=0;i<4;i++){
    const root=addGroup(THREE,object,'Silver fish '+i,(i-1.5)*.50,0,.15*(i%2));fish.push(root);
    mesh(round,matte(i%2?0x7daebd:0xaacfd0),0,0,0,.15,.17,.36,root);
    mesh(round,matte(0xe4e8d4),0,-.10,.02,.13,.075,.28,root);
    mesh(kit.facet,matte(0x6b93a4),0,.05,-.38,.19,.16,.15,root);
    for(const s of [-1,1]){
      mesh(round,matte(0x263f42),s*.11,.06,.25,.033,.033,.033,root);
      mesh(kit.facet,matte(0x94cbd1),s*.15,-.015,-.02,.23,.045,.14,root);
    }
  }
  const splash=createSplash(THREE,parent,{count:35,name:'Fish splash'});
  let previous=0;
  const value=animated({id:'fish-school',object,hit:createHitBox(THREE,object,{radius:1.05,y:.15}),sound,cue:'fish',pose(t,a){
    const px=x+.45*Math.sin(t*.6),pz=z+.25*Math.cos(t*.7);object.position.set(px,sea.height(px,pz),pz);
    fish.forEach((root,i)=>{
      const leap=a*Math.max(0,Math.sin(t*4-i*.85));root.position.y=-.04+leap*.90+.055*Math.sin(t*3+i);
      root.rotation.x=-.32*a*Math.cos(t*4-i*.85);root.rotation.y=.32*Math.sin(t*1.5+i);
    });
    if(a>.25&&previous<=.25)splash.emit({x:px,y:sea.height(px,pz),z:pz},{amount:14,speed:1.55,spread:.65});previous=a;
  }});
  return {...value,update(dt){value.update(dt);splash.update(dt);},reset(){previous=0;splash.clear();value.reset();}};
}

export function createTurtle(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Sea turtle',x,0,z),body=addGroup(THREE,object,'Turtle body',0,.23,0),shell=kit.matte(0x587e50),skin=kit.matte(0x91a77b),rim=kit.matte(0xb3a16a),flippers=[];
  kit.mesh(kit.round,shell,0,.10,0,.54,.32,.70,body);
  kit.mesh(kit.round,rim,0,-.03,0,.56,.16,.68,body);
  for(let i=0;i<6;i++){const a=i*TAU/6;kit.mesh(kit.facet,kit.matte(0x729660),Math.cos(a)*.29,.30,Math.sin(a)*.37,.17,.065,.18,body).rotation.y=a;}
  const head=addGroup(THREE,body,'Turtle head',0,.01,.62);
  kit.mesh(kit.round,skin,0,0,.11,.21,.19,.25,head);
  for(const s of [-1,1]){
    kit.mesh(kit.round,kit.matte(0x394a38),s*.15,.07,.19,.035,.035,.035,head);
    for(const zz of [-.35,.33]){
      const f=addGroup(THREE,body,'Turtle flipper',s*.37,-.04,zz);
      kit.mesh(kit.round,skin,s*.24,0,0,.32,.07,.16,f).rotation.y=s*(zz>0?.25:-.55);flippers.push({f,s,zz});
    }
  }
  return animated({id:'turtle',object,hit:createHitBox(THREE,object,{radius:.9,y:.35}),sound,cue:'turtle',pose(t,a){
    object.position.x=x+.22*Math.sin(t*.66);object.position.y=sandHeight(object.position.x,z);head.position.z=.62-.31*a;
    flippers.forEach(({f,s,zz})=>f.rotation.y=s*(.12+.30*a)*Math.sin(t*3+zz*4));
  }});
}

export function createFishStall(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Fresh fish table',x,0,z),fish=[];
  const {mesh,box,round,matte}=kit,wood=matte(0x936747),blue=matte(0x7ea7b4);
  for(const s of [-1,1])for(const q of [-1,1])mesh(box,wood,s*.79,.50,q*.39,.12,1,.12,object);
  mesh(box,wood,0,1.04,0,1.85,.12,1.06,object);
  mesh(box,matte(0xb99662),0,1.13,0,1.58,.06,.77,object);
  for(let i=0;i<5;i++){
    const f=addGroup(THREE,object,'Fish on tray '+i,(i-2)*.28,1.21,0,.14*(i%2?1:-1));fish.push(f);
    mesh(round,blue,0,0,0,.10,.08,.23,f);
    mesh(kit.facet,matte(0x5d8999),0,0,-.24,.13,.06,.10,f);
    mesh(round,matte(0xe1e9de),0,.045,.02,.075,.028,.17,f);
    mesh(round,matte(0x2f4146),.045,.05,.15,.025,.025,.025,f);
  }
  return animated({id:'fish-stall',object,hit:createHitBox(THREE,object,{radius:1.05,y:1.05}),sound,cue:'fish',pose(t,a){
    fish.forEach((f,i)=>{f.position.y=1.21+a*.23*Math.sin(t*6+i)**2;f.rotation.x=a*.36*Math.sin(t*5+i);});
  }});
}
export function createSeagull(THREE,kit,parent,{x,z,sound}){
  const object=addGroup(THREE,parent,'Sea gull',x,2.8,z),body=addGroup(THREE,object,'Gull body');
  const {mesh,round,matte}=kit,white=matte(0xf5f1df),gray=matte(0x9eb0ac),black=matte(0x405654),gold=matte(0xe3ad58);
  mesh(round,white,0,0,0,.20,.19,.39,body);mesh(round,white,0,.11,.32,.16,.16,.17,body);
  mesh(new THREE.ConeGeometry(.065,.23,6),gold,0,.09,.50,1,1,1,body).rotation.x=Math.PI/2;
  for(const s of [-1,1])mesh(round,black,s*.12,.16,.39,.027,.027,.027,body);
  const wings=[];
  for(const s of [-1,1]){
    const w=addGroup(THREE,body,'Gull wing',s*.15,0,0);wings.push(w);
    mesh(round,gray,s*.30,0,-.04,.35,.06,.20,w);
    mesh(round,white,s*.54,-.01,-.12,.29,.047,.16,w);
    for(let i=0;i<3;i++)mesh(round,black,s*(.66+i*.055),0,-.18-i*.03,.15,.028,.085,w);
  }
  mesh(kit.facet,white,0,-.015,-.38,.20,.05,.19,body);
  return animated({id:'seagull',object,hit:createHitBox(THREE,object,{radius:.8,y:0}),sound,cue:'gull',pose(t,a){
    const phase=t*.53;object.position.set(x+1.05*Math.cos(phase),2.9+.16*Math.sin(t*1.8)-.75*a*Math.sin(t*4)**2,z+.80*Math.sin(phase));
    object.rotation.y=-phase;wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.33+.42*a)*Math.sin(t*5));
  }});
}
