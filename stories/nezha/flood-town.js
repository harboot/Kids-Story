import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createTapReaction,pulse } from '../../core/tap-reactions.js';
import { createCurvedRoof,townGround } from './chentang.js';
import { flattenStatic } from './shapes.js';

// Chentang under the Dragon King's storm (scene 7): the rising water, slanting rain, the
// raised refuge, Nezha's stone dais, the warning gong and a duck family.
const TAU=Math.PI*2;
export const FLOOD_LAYOUT=Object.freeze({refuge:[-7.4,-7.8],half:[2.7,2.5],deck:1.3,dais:.55,gong:[-4.5,-1.5],boat:[7.9,2.6],ducks:[4.3,3.7],stall:[5.8,-2.7]});
const L=FLOOD_LAYOUT,[RX,RZ]=L.refuge,[HW,HD]=L.half;
export const inRefuge=(x,z,edge=0)=>Math.abs(x-RX)<HW+edge&&Math.abs(z-RZ)<HD+edge;
/** The town pieces that make room for the refuge. */
export const refugeSpot=(x,z)=>inRefuge(x,z,.9)||(x===-13&&z===-8);
export function floodGround(x,z){
  let h=Math.max(townGround(x,z),Math.hypot(x,z)<2?L.dais:0);
  if(inRefuge(x,z,1.6))h=Math.max(h,5.9);
  if(Math.hypot(x-L.gong[0],z-L.gong[1])<1.1)h=Math.max(h,2.4);
  if(Math.hypot(x-L.boat[0],z-L.boat[1])<2.2)h=Math.max(h,3.1);
  return h;
}

const LOW=-.34,HIGH=.30;
/** The sea round the town. `setTide(0..1)` lifts it over the streets; `height(x, z)` is its surface. */
export function createFlood(THREE,scene){
  const rows=44,columns=84,radius=80,base=[],position=[],index=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){const r=radius*(j/rows)**1.5,a=i*TAU/columns,x=Math.sin(a)*r,z=Math.cos(a)*r;position.push(x,LOW,z);base.push([x,z]);}
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){const a=j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;index.push(a,c,b,b,c,d);}
  const geometry=new THREE.BufferGeometry(),at=new THREE.Float32BufferAttribute(position,3),shade=new THREE.Float32BufferAttribute(new Float32Array(position.length),3);
  at.setUsage(THREE.DynamicDrawUsage);shade.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('position',at);geometry.setAttribute('color',shade);geometry.setIndex(index);
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),radius+2);geometry.boundingBox=new THREE.Box3(new THREE.Vector3(-radius,-2,-radius),new THREE.Vector3(radius,2,radius));
  const water=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,transparent:true,opacity:.86}));water.name='Rising flood water';water.frustumCulled=false;water.raycast=()=>{};scene.add(water);
  const deep=new THREE.Color(0x28576c),bright=new THREE.Color(0x5b9dab),foam=new THREE.Color(0xe3f0ee),ink=new THREE.Color();
  let time=0,wait=0,level=LOW;
  // Calm between the houses, high outside the town.
  const wave=(x,z)=>{const reach=.026+.42*smooth((Math.hypot(x,z)-27)/14);return reach*(.6*Math.sin(x*.34+z*.21-time*1.2)+.4*Math.sin(-x*.52+z*.61-time*1.7));};
  const height=(x,z)=>level+wave(x,z);
  function pose(){
    for(let i=0;i<base.length;i++){const [x,z]=base[i],h=wave(x,z);at.array[i*3+1]=level+h;
      ink.copy(deep).lerp(bright,.5+.5*Math.sin(x*.9+z*1.3-time*1.4)*Math.sin(x*.7-z*.8+time)).lerp(foam,smooth((h-.24)/.2));shade.array[i*3]=ink.r;shade.array[i*3+1]=ink.g;shade.array[i*3+2]=ink.b;}
    at.needsUpdate=shade.needsUpdate=true;
  }
  pose();
  return {height,get level(){return level;},setTide(k){level=LOW+(HIGH-LOW)*k;},
    update(dt){time+=dt;wait+=dt;if(wait>=1/30){wait%=1/30;pose();}},reset(){time=wait=0;level=LOW;pose();}};
}

/** Slanting rain that scrolls and wraps, and rings where drops land. It stays off the refuge. */
export function createTownRain(THREE,scene,{surface}){
  const random=seededRandom(71),tall=15,slant=.10,points=[],spots=[];
  while(points.length<1300*12){
    const x=(random()-.5)*36,z=(random()-.5)*36,y=random()*tall,long=.42+.35*random();
    if(inRefuge(x,z,.7))continue;
    for(const lift of [0,tall])points.push(x+(y+lift)*slant,y+lift,z,x+(y+lift+long)*slant,y+lift+long,z);
  }
  while(spots.length<40){const x=(random()-.5)*20,z=(random()-.5)*20;if(!inRefuge(x,z,.6)&&Math.hypot(x,z)>2.1)spots.push([x,z,random()]);}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const lines=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0xcfe3ee,transparent:true,opacity:.55,depthWrite:false}));lines.name='Storm rain';lines.frustumCulled=false;lines.raycast=()=>{};scene.add(lines);
  const rings=new THREE.InstancedMesh(new THREE.RingGeometry(.72,1,14).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xd9ecf1,transparent:true,opacity:.5,depthWrite:false}),spots.length);rings.name='Rain rings';rings.frustumCulled=false;rings.raycast=()=>{};scene.add(rings);
  const matrix=new THREE.Matrix4(),total=points.length/3;let time=0;
  return {update(dt,amount){
    time+=dt;const fall=time*15%tall;lines.position.set(-fall*slant,-fall,0);
    geometry.setDrawRange(0,Math.floor(total*amount/4)*4);lines.visible=rings.visible=amount>.02;
    if(rings.visible)spots.forEach(([x,z,phase],i)=>{const u=(time*1.1+phase)%1,s=i<spots.length*amount?.05+.26*u:0;rings.setMatrixAt(i,matrix.makeScale(s*(u>.92?0:1),1,s*(u>.92?0:1)).setPosition(x,Math.max(.025,surface(x,z))+.022,z));});
    rings.instanceMatrix.needsUpdate=true;
  },reset(){time=0;}};
}

/** The raised refuge: a stone terrace with two stairways and an open pavilion. */
export function createRefuge(THREE,kit,parent){
  const object=addGroup(THREE,parent,'Hilltop refuge',RX,0,RZ),{mesh,box,round,matte}=kit,D=L.deck;
  const stone=matte(0xa9a896),pale=matte(0xcfcab6),red=matte(0x9c3a33),gold=matte(0xe0ab4b),wood=matte(0x6b4032),lamp=new THREE.MeshLambertMaterial({color:0xffb45e,emissive:0xff8a2a,emissiveIntensity:.75,flatShading:true});
  mesh(box,stone,0,D/2-.2,0,HW*2,D+.2,HD*2,object);mesh(box,pale,0,D-.06,0,HW*2+.16,.12,HD*2+.16,object);
  for(let i=0;i<9;i++)for(const s of [-1,1])mesh(box,i%2?pale:matte(0x8f9184),(i-4)*.6,.32+.38*(i%2),s*(HD+.01),.52,.30,.06,object);
  // Stairs toward the square: +Z and +X, 1.4 deep.
  for(let i=0;i<5;i++){const h=D*(5-i)/6;mesh(box,i%2?stone:pale,0,h/2,HD+.14+i*.28,2.7,h,.28,object);mesh(box,i%2?stone:pale,HW+.14+i*.28,h/2,0,.28,h,2.7,object);}
  const rail=(x1,z1,x2,z2)=>{const n=Math.max(1,Math.round(Math.hypot(x2-x1,z2-z1)/.62));for(let i=0;i<=n;i++){const u=i/n;mesh(box,pale,x1+(x2-x1)*u,D+.30,z1+(z2-z1)*u,.13,.62,.13,object);mesh(round,gold,x1+(x2-x1)*u,D+.66,z1+(z2-z1)*u,.075,.075,.075,object);}
    mesh(box,red,(x1+x2)/2,D+.46,(z1+z2)/2,Math.abs(x2-x1)+.06,.08,Math.abs(z2-z1)+.06,object);};
  const e=HW-.1,f=HD-.1;rail(-e,-f,e,-f);rail(-e,-f,-e,f);rail(-e,f,-1.45,f);rail(1.45,f,e,f);rail(e,-f,e,-1.45);rail(e,1.45,e,f);
  for(const x of [-1,1])for(const z of [-1,1]){
    const px=x*(HW-.42),pz=z*(HD-.42);mesh(new THREE.CylinderGeometry(.13,.15,2.7,10),red,px,D+1.35,pz,1,1,1,object);mesh(new THREE.CylinderGeometry(.22,.25,.18,10),pale,px,D+.09,pz,1,1,1,object);mesh(new THREE.TorusGeometry(.15,.035,6,14),gold,px,D+2.45,pz,1,1,1,object).rotation.x=Math.PI/2;
    mesh(round,lamp,px*.80,D+2.15,pz*.80,.20,.26,.20,object);mesh(box,wood,px*.80,D+2.50,pz*.80,.03,.34,.03,object);mesh(box,gold,px*.80,D+1.84,pz*.80,.035,.16,.035,object);
  }
  for(const s of [-1,1]){mesh(box,wood,0,D+2.66,s*(HD-.42),HW*2-.5,.20,.20,object);mesh(box,wood,s*(HW-.42),D+2.66,0,.20,.20,HD*2-.5,object);}
  createCurvedRoof(THREE,kit,object,HW*2+.1,HD*2+.1,D+2.78,0x365c60);
  // Supplies for the night: sacks, a jar and rolled blankets.
  for(let i=0;i<3;i++)mesh(round,matte(i%2?0xc9ad7c:0xb99a68),-1.75+i*.42,D+.20,-1.95,.26,.24,.22,object);
  mesh(new THREE.LatheGeometry([[.05,0],[.20,.02],[.27,.22],[.20,.42],[.13,.48],[.17,.54]].map(p=>new THREE.Vector2(...p)),12),matte(0x4f7f86),1.75,D,-1.9,1,1,1,object);
  for(let i=0;i<3;i++)mesh(new THREE.CylinderGeometry(.13,.13,.7,10),matte([0xb5524b,0x5e8c86,0xd2a45a][i]),1.0-(i%2)*.14,D+.13+(i===2?.22:0),-1.95+(i===1?.25:0),1,1,1,object).rotation.z=Math.PI/2;
  flattenStatic(object);
  return object;
}

/** The marble dais in the middle of the square, dry above the flood. */
export function createDais(THREE,kit,parent){
  const object=addGroup(THREE,parent,'Marble dais'),{mesh,round,matte}=kit,pale=matte(0xded8c6),stone=matte(0xb3b0a0),gold=matte(0xdcab52);
  mesh(new THREE.CylinderGeometry(1.95,2.05,.30,24),stone,0,.13,0,1,1,1,object);mesh(new THREE.CylinderGeometry(1.62,1.70,.29,24),pale,0,.405,0,1,1,1,object);
  mesh(new THREE.TorusGeometry(1.60,.035,6,36),gold,0,.545,0,1,1,1,object).rotation.x=Math.PI/2;
  for(let i=0;i<16;i++){const a=i*TAU/16;mesh(round,i%2?pale:gold,Math.sin(a)*1.80,.31,Math.cos(a)*1.80,.13,.06,.17,object).rotation.y=a;}
  flattenStatic(object);return object;
}

function lively({id,object,hit,sound,cue,duration=2.4,onStart=()=>{},pose}){
  let time=0,amount=0,target=0;
  const reaction=createTapReaction({duration,apply(t){target=pulse(t)**.7;},rest(){target=0;}});
  return {id,object,hit,onTap(){reaction.trigger();sound(cue);onStart();},update(dt){time+=dt;reaction.update(dt);amount+=(target-amount)*Math.min(1,dt*7);pose(time,amount,dt);},
    reset(){time=amount=target=0;reaction.reset();pose(0,0,0);}};
}

export function createWarningGong(THREE,kit,parent,{sound,onRing}){
  const [x,z]=L.gong,object=addGroup(THREE,parent,'Warning gong',x,0,z,.75),{mesh,box,round,matte}=kit,wood=matte(0x7a3a30),stone=matte(0x8f9184),bronze=matte(0xc8923c),light=matte(0xf0c469);
  for(const s of [-1,1]){mesh(box,stone,s*.82,.16,0,.42,.32,.62,object);mesh(box,wood,s*.82,1.22,0,.15,2.0,.17,object);mesh(round,light,s*1.02,2.31,0,.10,.12,.10,object);}
  mesh(box,wood,0,2.20,0,2.05,.16,.22,object);mesh(box,matte(0x365c60),0,2.33,0,1.6,.10,.42,object);
  const swing=addGroup(THREE,object,'Swinging gong',0,2.14,0);
  for(const s of [-1,1])mesh(box,matte(0xd9c18a),s*.34,-.22,0,.035,.46,.035,swing);
  mesh(new THREE.CylinderGeometry(.62,.62,.09,24),bronze,0,-.92,0,1,1,1,swing).rotation.x=Math.PI/2;mesh(new THREE.TorusGeometry(.61,.06,7,26),light,0,-.92,0,1,1,1,swing);
  for(const s of [-1,1])mesh(round,light,0,-.92,s*.06,.20,.20,.07,swing);
  const mallet=addGroup(THREE,object,'Gong mallet',.98,1.75,.30);mesh(box,wood,0,-.36,0,.06,.80,.06,mallet);mesh(round,matte(0xb4433b),0,-.80,0,.14,.14,.14,mallet);
  return lively({id:'warning-gong',object,hit:createHitBox(THREE,object,{radius:1.0,y:1.35}),sound,cue:'gong',onStart:onRing,pose(t,a){swing.rotation.x=.30*a*Math.sin(t*5.5)+.02*Math.sin(t*1.4);mallet.rotation.set(.05*Math.sin(t*1.2),0,-.55*a*(.5-.5*Math.cos(t*5.5)));}});
}

/** Ducks love the flood: a mother and three ducklings paddle a small round, dry or wet. */
export function createDucks(THREE,kit,parent,{surface,sound}){
  const [x,z]=L.ducks,object=addGroup(THREE,parent,'Duck family',x,0,z),{mesh,round,facet,matte}=kit;
  const flock=[0,1,2,3].map(i=>{
    const big=!i,bird=addGroup(THREE,object,big?'Mother duck':'Duckling '+i),body=addGroup(THREE,bird,'Duck body',0,.20,0);bird.scale.setScalar(big?1.55:.85);
    const main=matte(big?0xf3efe2:0xf4d467),wing=matte(big?0xd7d2c2:0xe5bd4b),orange=matte(0xe88f35),dark=matte(0x2b2b30);
    mesh(round,main,0,0,0,.21,.17,.30,body);mesh(facet,main,0,.09,-.30,.10,.09,.14,body).rotation.x=-.5;
    const head=addGroup(THREE,body,'Duck head',0,.10,.20);mesh(round,main,0,.09,.02,.09,.16,.09,head);mesh(round,main,0,.24,.05,.125,.12,.13,head);mesh(round,orange,0,.215,.20,.07,.028,.10,head);
    for(const s of [-1,1])mesh(round,dark,s*.095,.27,.11,.022,.026,.022,head);
    const wings=[-1,1].map(s=>{const w=addGroup(THREE,body,'Duck wing',s*.17,.07,.05);mesh(round,wing,s*.035,-.03,-.06,.055,.11,.20,w);return w;});
    for(const s of [-1,1])mesh(round,orange,s*.08,-.18,.04,.05,.025,.08,body);
    return {bird,head,wings};
  });
  return lively({id:'ducks',object,hit:createHitBox(THREE,object,{radius:1.15,y:.45}),sound,cue:'duck',pose(t,a){
    flock.forEach(({bird,head,wings},i)=>{
      const p=t*.42-i*.62,r=1.02,px=Math.cos(p)*r,pz=-Math.sin(p)*r;
      bird.position.set(px,Math.max(.02,surface(x+px,z+pz)-.06)+.018*Math.sin(t*2.2+i)+a*.30*Math.sin(t*3.4+i*.7)**2,pz);bird.rotation.set(0,p+Math.PI,.05*Math.sin(t*2.4+i));
      head.rotation.set(.12*Math.sin(t*1.7+i)-.25*a,.18*Math.sin(t*1.1+i),0);wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*(.05+a*(.55+.45*Math.sin(t*7+i))));
    });
  }});
}
