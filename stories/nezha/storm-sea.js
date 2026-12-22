import { addGroup } from '../../core/geometry.js';
import { createSplash } from '../../core/effects/splash.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createTapReaction,pulse } from '../../core/tap-reactions.js';
import { createCurvedRoof } from './chentang.js';
import { aimUp,flattenStatic,leafGeometry,loftZ,taperTube } from './shapes.js';

// The open Eastern Sea in a storm: high rolling waves all round, rocky islands and sea
// stacks, heavy clouds with soft lightning, a pagoda lighthouse, a waterspout and dolphins.
// Rock tops are level at y = 0. Scene 7 may reuse the clouds, the lightning and the sea.
const TAU=Math.PI*2;
export const STORM_LAYOUT=Object.freeze({
  water:-1.15,island:[-.8,.6,3.7],rock:[4.5,-1.7,1.55],lighthouse:[13.5,-12.5,3.4],spout:[-14.5,-13],cloud:[-7.6,7.0,-9.5],
  stacks:[[-13,4,1.7,5.2],[-16,8,2.3,7.6],[12.5,8.5,1.8,5.6],[17,4,2.3,8.4],[3,-18,2.4,7.4],[-6,-21,2.9,10],[7.5,-24,2.7,9],[15,14.5,2.0,6.2],[8,19,2.4,7.2],[-24,-5,3.3,11],[24,-3,3.4,12],[-20,19,3.1,10],[20,20,3.2,10.5]],
});
const L=STORM_LAYOUT;
const near=(x,z,[px,pz],r)=>Math.hypot(x-px,z-pz)<r;
/** The height the camera must clear at (x, z). */
export function stormGround(x,z){
  let h=.15;
  for(const [sx,sz,r,tall] of L.stacks)if(near(x,z,[sx,sz],r+1))h=Math.max(h,tall+.4);
  if(near(x,z,L.lighthouse,4.6))h=Math.max(h,11);
  if(near(x,z,L.spout,3.4))h=Math.max(h,12);
  return h;
}

/** A weathered rock with a level top: stacked, uneven rings in layered stone colours. */
function rockMass(THREE,parent,{x,z,r,top=0,foot=-3.6,seed=0,tones=[0x5d666e,0x737c80,0x8b918e],cap=0x98a08f,flat=.80}){
  const sides=18,levels=[[foot,1.42],[foot*.55-.1,1.24],[-.95,1.13],[-.42,1.08],[-.10,1.0],[0,flat],[0,0]].map(([y,k])=>[y>=-.95?top+y:y,k]);
  if(top>1.5)levels.splice(3,0,[top*.35,1.02],[top*.68,.93]);
  const position=[],color=[],ink=new THREE.Color(),paint=new THREE.Color();
  const at=(j,i)=>{const [y,k]=levels[j],a=i*TAU/sides,rough=k&&j<levels.length-2?1+.10*Math.sin(a*3+seed+j*.6)+.07*Math.sin(a*5-seed*2+j*1.9):k?1+.07*Math.sin(a*3+seed):0;
    return [x+Math.sin(a)*r*k*rough,y+(j<levels.length-3?.12*Math.sin(a*4+j*2+seed):0),z+Math.cos(a)*r*k*rough];};
  for(let j=0;j<levels.length-1;j++)for(let i=0;i<sides;i++){
    const a=at(j,i),b=at(j,(i+1)%sides),c=at(j+1,i),d=at(j+1,(i+1)%sides);
    ink.set(j>=levels.length-3?cap:tones[(j+(i%5===0?1:0))%tones.length]).multiplyScalar(.90+.16*(((i*7+j*5)%6)/5));
    if(levels[j][0]<L.water+.35)ink.lerp(paint.set(0x2f4a50),.45);
    for(const tri of [[a,b,c],[b,d,c]]){position.push(...tri.flat());for(let n=0;n<3;n++)color.push(ink.r,ink.g,ink.b);}
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));geometry.computeVertexNormals();
  const rock=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));rock.name='Weathered sea rock';parent.add(rock);
  return rock;
}

const WAVES=[[.21,.10,.52,.95],[-.13,.30,.37,1.22],[.46,-.37,.20,1.65],[-.80,-.60,.10,2.2]];
/** One connected ocean, displaced and coloured in place; `height(x, z)` matches its surface. */
export function createStormSea(THREE,scene){
  const rows=60,columns=100,radius=78,position=[],base=[],index=[];
  // Waves are lower round the two fighting rocks, so the stone tops stay clear.
  const reach=(x,z)=>{const r=Math.min(Math.hypot(x-L.island[0],z-L.island[1])-L.island[2],Math.hypot(x-L.rock[0],z-L.rock[1])-L.rock[2]);return (.34+.66*smooth((r-.5)/8))*(1-.45*smooth((Math.hypot(x,z)-42)/30));};
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const r=radius*(j/rows)**1.55,a=i*TAU/columns,x=Math.sin(a)*r,z=Math.cos(a)*r;
    position.push(x,L.water,z);
    base.push({k:reach(x,z),c:WAVES.flatMap(([kx,kz,amp])=>[Math.sin(x*kx+z*kz)*amp,Math.cos(x*kx+z*kz)*amp])});
  }
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){const a=j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;index.push(a,c,b,b,c,d);}
  const geometry=new THREE.BufferGeometry(),at=new THREE.Float32BufferAttribute(position,3),shade=new THREE.Float32BufferAttribute(new Float32Array(position.length),3);
  at.setUsage(THREE.DynamicDrawUsage);shade.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',at);geometry.setAttribute('color',shade);geometry.setIndex(index);
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,L.water,0),radius+3);geometry.boundingBox=new THREE.Box3(new THREE.Vector3(-radius,-4,-radius),new THREE.Vector3(radius,2,radius));
  const ocean=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));ocean.name='Stormy sea surface';ocean.frustumCulled=false;scene.add(ocean);
  const deep=new THREE.Color(0x1d4a63),middle=new THREE.Color(0x2f7f8f),foam=new THREE.Color(0xe4f3ee),ink=new THREE.Color();
  // Surf that hugs every rock, following the same surface.
  const rings=[[...L.island],[...L.rock],...L.stacks.filter(([x,z])=>Math.hypot(x,z)<24).map(([x,z,r])=>[x,z,r]),L.lighthouse],steps=36;
  const surf=new THREE.BufferGeometry(),edge=new THREE.BufferAttribute(new Float32Array(rings.length*(steps+1)*6),3),strip=[];edge.setUsage(THREE.DynamicDrawUsage);surf.setAttribute('position',edge);
  rings.forEach((_,n)=>{for(let i=0;i<steps;i++){const a=(n*(steps+1)+i)*2;strip.push(a,a+1,a+2,a+1,a+3,a+2);}});surf.setIndex(strip);
  const surfMesh=new THREE.Mesh(surf,new THREE.MeshLambertMaterial({color:0xe8f5f0,side:THREE.DoubleSide,flatShading:true}));surfMesh.name='Surf round the rocks';surfMesh.frustumCulled=false;surfMesh.raycast=()=>{};scene.add(surfMesh);
  let time=0,wait=0,level=1,wanted=1;
  const height=(x,z)=>{let h=0;for(const [kx,kz,amp,w] of WAVES)h+=amp*Math.sin(x*kx+z*kz-time*w);return L.water+h*reach(x,z)*level;};
  function pose(){
    const turn=WAVES.map(([,,,w])=>[Math.cos(time*w),Math.sin(time*w)]);
    for(let i=0;i<base.length;i++){
      const {k,c}=base[i];let h=0;
      for(let n=0;n<4;n++)h+=c[n*2]*turn[n][0]-c[n*2+1]*turn[n][1];
      h*=k*level;at.array[i*3+1]=L.water+h;
      ink.copy(deep).lerp(middle,smooth((h+.65)/1.1)).lerp(foam,.9*smooth((h-.50)/.45));
      shade.array[i*3]=ink.r;shade.array[i*3+1]=ink.g;shade.array[i*3+2]=ink.b;
    }
    at.needsUpdate=shade.needsUpdate=true;
    let o=0;
    rings.forEach(([x,z,r],n)=>{for(let i=0;i<=steps;i++){
      const a=i*TAU/steps,wash=.10*Math.sin(time*1.3+n*2+Math.sin(a*3)),inner=r*1.12+.02,outer=r*1.24+.16+wash+.09*Math.sin(a*7+time*.6);
      for(const q of [inner,outer]){const px=x+Math.sin(a)*q,pz=z+Math.cos(a)*q;edge.array[o++]=px;edge.array[o++]=height(px,pz)+.055;edge.array[o++]=pz;}
    }});
    edge.needsUpdate=true;
  }
  pose();
  return {height,setLevel(value){wanted=value;},update(dt){time+=dt;wait+=dt;level+=(wanted-level)*Math.min(1,dt*1.2);if(wait>=1/30){wait%=1/30;pose();}},reset(){time=wait=0;level=wanted=1;pose();}};
}

/** Storm sky: gradient dome with a pale gap at the horizon, drifting cloud banks, soft lightning. */
export function createStormSky(THREE,scene,lights,{sound=()=>{}}={}){
  const radius=92,dome=new THREE.SphereGeometry(radius,28,16),paint=[],ink=new THREE.Color(),top=new THREE.Color(0x2a3950),horizon=new THREE.Color(0x7d929c),gap=new THREE.Color(0xe2c394);
  for(let i=0;i<dome.attributes.position.count;i++){
    const x=dome.attributes.position.getX(i)/radius,y=dome.attributes.position.getY(i)/radius,z=dome.attributes.position.getZ(i)/radius;
    ink.copy(horizon).lerp(top,smooth(y/.55)).lerp(gap,.75*Math.max(0,1-Math.abs(y-.07)/.17)*smooth((-z+.35*x-.25)/.7));paint.push(ink.r,ink.g,ink.b);
  }
  dome.setAttribute('color',new THREE.Float32BufferAttribute(paint,3));
  const sky=new THREE.Mesh(dome,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));sky.name='Storm sky dome';sky.renderOrder=-2;scene.add(sky);
  const tones=[0x3b4759,0x4d5a6c,0x69778a].map(color=>new THREE.MeshLambertMaterial({color,emissive:0xaebfe6,emissiveIntensity:0,flatShading:true}));
  const puff=new THREE.IcosahedronGeometry(1,1),bank=(name,count,near,far,low,high,size,seed)=>{
    const root=addGroup(THREE,scene,name),hash=n=>{const v=Math.sin(n*73.1+seed)*43758.5453;return v-Math.floor(v);};
    for(let i=0;i<count;i++){
      const a=(i+hash(i)*.7)*TAU/count,r=near+(far-near)*hash(i+40),y=low+(high-low)*hash(i+80),s=size*(.7+.6*hash(i+120));
      for(let k=0;k<6;k++){
        const part=new THREE.Mesh(puff,tones[k<2?2:k<4?1:0]),b=k*1.05;
        part.position.set(Math.sin(a)*r+Math.cos(a)*(k-2.5)*s*.62,y+(k<2?.40:k<4?.05:-.30)*s+.2*Math.sin(b*3),Math.cos(a)*r-Math.sin(a)*(k-2.5)*s*.62+Math.sin(b)*s*.4);
        part.scale.set(s*(1.0+.25*Math.sin(b*2)),s*.58,s*.85);root.add(part);
      }
    }
    return root;
  };
  const banks=[bank('High storm clouds',11,8,24,16.5,20,4.6,3),bank('Outer storm clouds',16,30,52,12,20,7.0,9)];
  // Three far bolts, each a branching ribbon of light. They glow up and fade, never flicker.
  const bolts=[[-9,-34,18],[19,-30,17],[-30,-14,18]].map(([x,z,tall],n)=>{
    const bolt=addGroup(THREE,scene,'Distant lightning',x,L.water,z),light=new THREE.MeshBasicMaterial({color:0xeaf2ff,transparent:true,opacity:0,fog:false,depthWrite:false});
    lightning(THREE,bolt,light,tall,n+1);bolt.visible=false;return {bolt,light};
  });
  const {hemisphere,sun}=lights,calm={sky:hemisphere.intensity,sun:sun.intensity};
  // Calm weather (scene 7): the same sky, brighter and warmer.
  const dark=tones.map(tone=>tone.color.clone()),light=new THREE.Color(0xcfd6da),fair=new THREE.Color(1.85,1.75,1.55);let calmness=0;
  let time=0,next=3.2,flash=-1,turn=0;
  const strike=()=>{flash=0;turn=(turn+1)%bolts.length;sound('thunder');};
  function pose(){
    const glow=flash<0?0:smooth(flash/.16)*(1-smooth((flash-.16)/.75));
    for(const tone of tones)tone.emissiveIntensity=.30*glow;
    hemisphere.intensity=calm.sky*(1+.22*glow+.18*calmness);sun.intensity=calm.sun*(1+.12*glow+.45*calmness);
    sky.material.color.setScalar(1).lerp(fair,calmness);tones.forEach((tone,i)=>tone.color.copy(dark[i]).lerp(light,.62*calmness));
    bolts.forEach(({bolt,light},i)=>{bolt.visible=i===turn&&glow>.02;light.opacity=glow;});
    banks[0].rotation.y=time*.010;banks[1].rotation.y=-time*.006;
  }
  return {strike,/** 0 storm .. 1 fair; no lightning strikes by itself above one half. */ setCalm(value){calmness=value;},update(dt){time+=dt;next-=dt;if(next<=0&&calmness>.5)next=2;if(next<=0){strike();next=8.5+3*Math.abs(Math.sin(time));}if(flash>=0){flash+=dt;if(flash>.95)flash=-1;}pose();},
    reset(){time=turn=calmness=0;next=3.2;flash=-1;pose();}};
}
/** A jagged bolt from `tall` down to 0, with two side branches. */
function lightning(THREE,parent,material,tall,seed,thick=.16){
  const points=[];for(let i=0;i<=9;i++)points.push([(i%2?1:-1)*(.35+.25*Math.sin(i*seed*2.3))*tall*.06+i*.10*Math.sin(seed),tall*(1-i/9),.25*Math.cos(i*seed)]);
  const add=(line,r)=>{const m=new THREE.Mesh(taperTube(THREE,line,u=>r*(1-.72*u)+.012,{smooth:false,sides:5}),material);m.name='Lightning branch';parent.add(m);};
  add(points,thick);
  for(const [i,s] of [[3,1],[5,-1]]){const [x,y,z]=points[i];add([[x,y,z],[x+s*tall*.07,y-tall*.07,z+.2],[x+s*tall*.09,y-tall*.15,z],[x+s*tall*.16,y-tall*.22,z+.2]],thick*.6);}
}

export function createStormIslands(THREE,kit,scene){
  const root=addGroup(THREE,scene,'Rocky islands'),{mesh,facet,round,matte}=kit,leaf=leafGeometry(THREE,3),[ix,iz,ir]=L.island,[rx,rz,rr]=L.rock;
  rockMass(THREE,scene,{x:ix,z:iz,r:ir,seed:1.3,flat:.86});rockMass(THREE,scene,{x:rx,z:rz,r:rr,seed:4.1,flat:.88,cap:0x8fa3a3});
  L.stacks.forEach(([x,z,r,tall],i)=>{
    rockMass(THREE,scene,{x,z,r,top:tall,seed:i*1.7,flat:.62,cap:i%2?0x6f8a68:0x8c958c});
    const a=i*2.1,sx=x+Math.sin(a)*r*1.55,sz=z+Math.cos(a)*r*1.55;
    mesh(facet,matte(0x5d666e),sx,L.water+.15,sz,r*.5,r*.75,r*.45,root).rotation.set(i,i*.6,.2);
    for(let k=0;k<5;k++)aimUp(THREE,mesh(leaf,matte(k%2?0x7d9a62:0x5f8258),x+Math.sin(k*1.3)*r*.35,tall-.05,z+Math.cos(k*1.3)*r*.35,.22,.75,.12,root),[Math.sin(k*1.3)*.4,1,.2]);
  });
  // The island's rim: boulders, grass, driftwood, shells and a tide pool.
  for(let i=0;i<17;i++){
    const a=i*TAU/17+.2,r=ir*(.90+.05*Math.sin(i*2.2));if(Math.sin(a)*.93-Math.cos(a)*.37>.72)continue; // open toward the prince
    const s=.24+.20*((i*5)%4)/3;mesh(facet,matte([0x6b747a,0x858c89,0x59636b][i%3]),ix+Math.sin(a)*r,s*.35,iz+Math.cos(a)*r,s,s*.8,s*.9,root).rotation.set(i,i*.8,i*.3);
    if(i%2)for(let k=-1;k<=1;k++)aimUp(THREE,mesh(leaf,matte(k?0x7f9d5e:0x5e8356),ix+Math.sin(a)*(r-.45)+k*.07,-.02,iz+Math.cos(a)*(r-.45),.08,.40+.08*k,.05,root),[k*.45,1,.2]);
  }
  mesh(new THREE.CylinderGeometry(.62,.55,.05,14),matte(0x4b93a0),-2.9,.012,2.2,1,1,.75,root);
  for(let i=0;i<10;i++){const a=i*TAU/10;mesh(facet,matte(i%2?0x737c80:0x8b918e),-2.9+Math.sin(a)*.66,.04,2.2+Math.cos(a)*.50,.16,.12,.14,root).rotation.y=i;}
  mesh(taperTube(THREE,[[-3.5,.12,-.6],[-2.9,.17,-1.0],[-2.2,.13,-1.2]],u=>.11-.04*u,{segments:8,sides:7}),matte(0x9a7d5e),0,0,0,1,1,1,root);
  mesh(taperTube(THREE,[[-2.9,.17,-1.0],[-2.75,.50,-1.15],[-2.5,.72,-1.10]],u=>.06-.035*u,{segments:6,sides:6}),matte(0x9a7d5e),0,0,0,1,1,1,root);
  for(let k=0;k<5;k++){const a=k*TAU/5;mesh(round,matte(0xe2855a),1.2+Math.sin(a)*.14,.04,3.0+Math.cos(a)*.14,.07,.04,.15,root).rotation.y=a;}
  // Dragon-palace corals and crystals mark the prince's rock.
  for(let i=0;i<7;i++){const a=2.2+i*.55,r=rr*.80,tall=.42+.22*(i%3);aimUp(THREE,mesh(new THREE.ConeGeometry(.13,tall,5),matte(i%2?0x7fd3e0:0x4fa6c8),rx+Math.sin(a)*r,tall*.40,rz+Math.cos(a)*r,1,1,1,root),[Math.sin(a)*.4,1,Math.cos(a)*.4]);}
  flattenStatic(root);
}

// Reaction weight that eases in and out; `pose(time, amount, dt)` drives everything.
function lively({id,object,hit,sound,cue,duration=2.4,onStart=()=>{},pose}){
  let time=0,amount=0,target=0;
  const reaction=createTapReaction({duration,apply(t){target=pulse(t)**.7;},rest(){target=0;}});
  return {id,object,hit,onTap(){reaction.trigger();sound(cue);onStart();},update(dt){time+=dt;reaction.update(dt);amount+=(target-amount)*Math.min(1,dt*7);pose(time,amount,dt);},
    reset(){time=amount=target=0;reaction.reset();pose(0,0,0);}};
}

/** A low thundercloud over the sea: tapped, it swells and sends one soft bolt down. */
export function createThunderCloud(THREE,kit,parent,{sound,onStrike=()=>{},at=L.cloud}){
  const [x,y,z]=at,object=addGroup(THREE,parent,'Thundercloud',x,y,z),body=addGroup(THREE,object,'Thundercloud body');
  const tones=[0x7c8aa0,0x5b687c,0x45516a].map(color=>new THREE.MeshLambertMaterial({color,emissive:0xb9c8ee,emissiveIntensity:0,flatShading:true}));
  const lobes=[[0,.30,0,1.45,.95,1.1,0],[-1.25,.05,.1,1.05,.75,.9,0],[1.30,.10,-.1,1.10,.80,.95,0],[-.55,-.30,.35,1.15,.60,.85,1],[.70,-.28,.30,1.20,.62,.85,1],[-1.75,-.30,-.1,.85,.50,.75,1],[1.85,-.25,0,.85,.50,.75,1],[0,-.55,-.1,1.50,.45,.95,2]]
    .map(([a,b,c,d,e,f,tone],i)=>{const lobe=addGroup(THREE,body,'Cloud lobe',a,b,c);kit.mesh(new THREE.IcosahedronGeometry(1,2),tones[tone],0,0,0,d,e,f,lobe);return {lobe,i};});
  const light=new THREE.MeshBasicMaterial({color:0xfff3bd,transparent:true,opacity:0,depthWrite:false}),bolt=addGroup(THREE,object,'Thundercloud bolt',0,-(y-L.water),0);
  lightning(THREE,bolt,light,y-L.water-.7,2,.13);
  return lively({id:'thundercloud',object,hit:createHitBox(THREE,object,{radius:1.9}),sound,cue:'thunder',duration:2.4,onStart:onStrike,pose(t,a){
    object.position.set(x+.35*Math.sin(t*.35),y+.16*Math.sin(t*.7),z);body.scale.setScalar(1+.10*a);
    for(const {lobe,i} of lobes)lobe.scale.setScalar(1+.035*Math.sin(t*1.1+i)+.05*a*Math.sin(t*2.4+i));
    for(const tone of tones)tone.emissiveIntensity=.38*a;light.opacity=smooth((a-.25)/.5);bolt.visible=light.opacity>.02;
  }});
}

/** A turning waterspout between sea and cloud. */
export function createWaterspout(THREE,kit,parent,{sound}){
  const [x,z]=L.spout,object=addGroup(THREE,parent,'Waterspout',x,L.water,z),funnel=addGroup(THREE,object,'Turning funnel'),width=u=>.42+1.9*u**2.2+.55*(1-u)**6;
  const water=new THREE.MeshLambertMaterial({color:0x7fb2bf,flatShading:true}),light=new THREE.MeshLambertMaterial({color:0xc7e2e3,flatShading:true}),tall=12.5;
  const core=new THREE.Mesh(new THREE.LatheGeometry(Array.from({length:15},(_,i)=>new THREE.Vector2(width(i/14)*.80,i/14*tall)),14),water);core.name='Waterspout core';funnel.add(core);
  for(let k=0;k<5;k++)kit.mesh(taperTube(THREE,Array.from({length:30},(_,i)=>{const u=i/29,a=k*TAU/5+u*TAU*1.7;return [Math.cos(a)*width(u)*.88,u*tall,Math.sin(a)*width(u)*.88];}),u=>.10+.16*u,{segments:58,sides:5}),k%2?light:water,0,0,0,1,1,1,funnel);
  for(let i=0;i<14;i++){const a=i*TAU/14;kit.mesh(kit.facet,light,Math.sin(a)*(1.35+.2*(i%2)),.25+.2*(i%3),Math.cos(a)*(1.35+.2*(i%2)),.42,.36,.42,funnel);}
  let spin=0;
  const spout=lively({id:'waterspout',object,hit:createHitBox(THREE,object,{radius:2.4,y:4.5}),sound,cue:'whirl',duration:2.6,pose(t,a,dt){spin=(spin+dt*(1.7+2.2*a))%TAU;funnel.rotation.y=-spin;object.rotation.set(.035*Math.sin(t*.7),0,.045*Math.sin(t*.55)+.05*a*Math.sin(t*2));funnel.scale.set(1+.20*a,1,1+.20*a);}});
  return {...spout,reset(){spin=0;spout.reset();}};
}

/** A stone pagoda lighthouse on its own islet; a tap turns its lamp up and sweeps the beams. */
export function createLighthouse(THREE,kit,parent,{sound}){
  const [x,z,r]=L.lighthouse,object=addGroup(THREE,parent,'Pagoda lighthouse',x,0,z),tower=addGroup(THREE,object,'Lighthouse masonry'),{mesh,box,round,facet,matte}=kit;
  const islet=rockMass(THREE,object,{x:0,z:0,r,top:.4,seed:7.3,flat:.8});islet.name='Lighthouse islet';
  const stone=matte(0xc9c3b2),shade=matte(0xa7a294),red=matte(0xa8403a),gold=matte(0xe6ae4a),dark=matte(0x3f4a55),lamp=new THREE.MeshLambertMaterial({color:0xffe9b0,emissive:0xffb347,emissiveIntensity:.6,flatShading:true});
  let y=.4;
  [[1.75,2.3],[1.45,2.0],[1.15,1.7]].forEach(([w,h],i)=>{
    mesh(new THREE.CylinderGeometry(w*.90,w,h,8),i%2?shade:stone,0,y+h/2,0,1,1,1,tower);
    for(let k=0;k<8;k++){const a=k*TAU/8+TAU/16;mesh(box,red,Math.sin(a)*w*.96,y+h/2,Math.cos(a)*w*.96,.13,h,.13,tower).rotation.y=a;}
    for(let k=0;k<4;k++){const a=k*TAU/4+TAU/8*(i%2),q=w*.93;const frame=addGroup(THREE,tower,'Tower window',Math.sin(a)*q,y+h*.55,Math.cos(a)*q,a);mesh(box,dark,0,0,-.05,.46,.72,.14,frame);mesh(box,lamp,0,0,.03,.30,.54,.06,frame);mesh(box,red,0,0,.07,.05,.56,.04,frame);}
    const eave=addGroup(THREE,tower,'Tower eave',0,y+h,0);eave.scale.setScalar(.52-.06*i);createCurvedRoof(THREE,kit,eave,w*2.5/(.52-.06*i),w*2.5/(.52-.06*i),0,0x365c60,.62);
    y+=h+.42-.05*i;
  });
  mesh(new THREE.CylinderGeometry(.62,.70,.16,8),gold,0,y+.10,0,1,1,1,tower);for(let k=0;k<6;k++){const a=k*TAU/6;mesh(box,red,Math.sin(a)*.58,y+.66,Math.cos(a)*.58,.09,1.0,.09,tower);}
  mesh(new THREE.ConeGeometry(.98,.75,8),matte(0x365c60),0,y+1.52,0,1,1,1,tower);mesh(round,gold,0,y+1.98,0,.14,.20,.14,tower);
  mesh(box,red,0,.98,1.72,.72,1.2,.10,tower);mesh(facet,gold,.20,.98,1.80,.07,.07,.05,tower);
  flattenStatic(tower);
  const flame=addGroup(THREE,object,'Lighthouse lamp',0,y+.68,0);mesh(new THREE.IcosahedronGeometry(1,1),lamp,0,0,0,.36,.42,.36,flame);
  const beams=addGroup(THREE,object,'Lighthouse beams',0,y+.68,0),glow=new THREE.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  for(const s of [-1,1]){const beam=new THREE.Mesh(new THREE.CylinderGeometry(.18,1.5,11,10,1,true).rotateZ(Math.PI/2).translate(-5.7,0,0),glow);beam.name='Light beam';beam.raycast=()=>{};if(s>0)beam.rotation.y=Math.PI;beams.add(beam);}
  let sweep=0;
  const house=lively({id:'lighthouse',object,hit:createHitBox(THREE,object,{radius:2.2,y:4.5}),sound,cue:'lantern',duration:2.6,pose(t,a,dt){sweep=(sweep+dt*(.35+1.5*a))%TAU;beams.rotation.y=sweep;lamp.emissiveIntensity=.6+.14*Math.sin(t*1.7)+.9*a;glow.opacity=.11+.15*a;flame.scale.setScalar(1+.25*a);}});
  return {...house,reset(){sweep=0;house.reset();}};
}

/** Three dolphins leaping through the waves in turn; a tap makes them jump higher and roll. */
export function createDolphins(THREE,kit,parent,{x,z,sea,sound}){
  const object=addGroup(THREE,parent,'Leaping dolphins',x,0,z),{mesh,round,matte}=kit,leaf=leafGeometry(THREE,5);
  const back=matte(0x5f8fae),belly=matte(0xe3eef0),dark=matte(0x20303c),tuft=(target,at,dir,long,wide)=>aimUp(THREE,mesh(leaf,back,...at,wide,long,wide*.30,target),dir);
  const pod=[0,1,2].map(i=>{
    const root=addGroup(THREE,object,'Dolphin '+i),body=addGroup(THREE,root,'Dolphin body');root.scale.setScalar(i?.86:1.05);
    mesh(loftZ([[-.72,.05,.06,.02],[-.42,.13,.15,.02],[0,.23,.25],[.36,.21,.22],[.60,.15,.15,-.02],[.74,.07,.06,-.05],[.95,.035,.03,-.06]],10),back,0,0,0,1,1,1,body);
    mesh(loftZ([[-.40,.09,.09],[0,.19,.16],[.36,.17,.14],[.60,.11,.09],[.90,.03,.02]],10),belly,0,-.095,.02,1,1,1,body);
    tuft(body,[0,.20,-.02],[0,1,-.75],.34,.22);for(const s of [-1,1]){tuft(body,[s*.17,-.08,.24],[s*1,-.45,-.55],.36,.17);mesh(round,dark,s*.150,.045,.55,.030,.032,.030,body);}
    const tail=addGroup(THREE,body,'Dolphin tail',0,.02,-.68);mesh(round,back,0,0,0,.07,.07,.10,tail);for(const s of [-1,1])aimUp(THREE,mesh(leaf,back,0,0,-.02,.20,.38,.05,tail),[s*1,0,-.75]);
    return {root,body,tail,offset:i/3,down:true};
  });
  const splash=createSplash(THREE,parent,{count:42,name:'Dolphin splash'}),drop={x:0,y:0,z:0};
  let swim=0;
  const herd=lively({id:'dolphins',object,hit:createHitBox(THREE,object,{radius:1.6,y:0}),sound,cue:'fish',duration:2.6,pose(t,a,dt){
    swim+=dt*(.26+.10*a);
    for(const dolphin of pod){
      const {root,body,tail,offset}=dolphin,u=(swim+offset)%1,air=Math.sin(u*TAU),run=Math.cos(u*TAU),dx=-1.4*run,side=-.65*air;
      // Each round is an oval: one leap over the waves, then back below them.
      root.position.set(dx,sea.height(x+dx,z+side)+(air>0?air*(1.15+.65*a)-.15:air*1.9-.15),side);
      root.rotation.set(0,Math.atan2(1.4*air,-.65*run),0);body.rotation.set(-.85*run,0,a*(air>0?1.1*Math.sin(u*TAU*2):0));tail.rotation.x=.32*Math.sin(t*5+offset*6);
      const down=air<=.05;
      if(down!==dolphin.down&&dt>0){dolphin.down=down;drop.x=x+dx;drop.z=z+side;drop.y=sea.height(drop.x,drop.z);splash.emit(drop,{amount:8,speed:1.9,spread:.5,size:.075});}
    }
  }});
  return {...herd,update(dt){herd.update(dt);splash.update(dt);},reset(){swim=0;splash.clear();for(const d of pod)d.down=true;herd.reset();}};
}
