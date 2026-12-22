import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createCurvedRoof } from './chentang.js';
import { lively } from './lively.js';
import { createLotus,petalGeometry } from './lotus.js';
import { aimUp,flattenStatic,joinColored,leafGeometry,loftZ } from './shapes.js';

// The heavenly lake of scene 8: a round lake in the sky that spills over its rim into a
// sea of clouds, with blossom islets, floating islands, waterfalls, koi and butterflies.
const TAU=Math.PI*2;
export const LAKE_LAYOUT=Object.freeze({water:-.22,rim:23.5,taiyi:[-5.1,1.9],crane:[5.0,-2.9],koi:[4.9,4.0],buds:[[-3.6,6.1],[6.9,.7]],rainbow:[-15,-31],
  islets:[[-12.5,-6.5,2.3],[12.8,-7.5,2.5],[-15.5,4.5,2.1],[15,5.5,2.2],[-5.5,-15.5,2.4],[6.5,-17,2.2],[-13.5,14,2.0],[14,14.5,2.1]]});
const L=LAKE_LAYOUT,near=(x,z,[px,pz],r)=>Math.hypot(x-px,z-pz)<r;
export function lakeGround(x,z){
  let h=Math.hypot(x,z)<4.7?1.9:.2;
  for(const [px,pz,r] of L.islets)if(near(x,z,[px,pz],r+.9))h=Math.max(h,4.9);
  if(near(x,z,L.taiyi,1.3))h=Math.max(h,2.9);
  if(near(x,z,L.crane,1.2))h=Math.max(h,2.1);
  for(const bud of L.buds)if(near(x,z,bud,1.5))h=Math.max(h,1.7);
  if(Math.hypot(x,z)>L.rim-1.6)h=Math.max(h,1.7);
  return h;
}

export function createSkyDome(THREE,scene){
  const radius=96,dome=new THREE.SphereGeometry(radius,32,20),paint=[],ink=new THREE.Color(),mix=new THREE.Color();
  for(let i=0;i<dome.attributes.position.count;i++){
    const x=dome.attributes.position.getX(i)/radius,y=dome.attributes.position.getY(i)/radius,z=dome.attributes.position.getZ(i)/radius;
    ink.set(0xffe3c4).lerp(mix.set(0xf6b9c4),smooth((y-.02)/.22)).lerp(mix.set(0x9cc4ea),smooth((y-.16)/.34)).lerp(mix.set(0x5f96d8),smooth((y-.5)/.5));
    ink.lerp(mix.set(0xfff4cf),.75*smooth((-z*.9+x*.35-.55)/.45)*(1-smooth((y-.05)/.5)));paint.push(ink.r,ink.g,ink.b);
  }
  dome.setAttribute('color',new THREE.Float32BufferAttribute(paint,3));
  const sky=new THREE.Mesh(dome,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));sky.name='Dawn sky dome';sky.renderOrder=-2;scene.add(sky);return sky;
}

/** The coloured geometry of one floating rock with a grassy top; join them with `joinRocks`. */
export function rockGeometry(THREE,x,y,z,r,deep,seed,{cap=0x86b96c,stone=[0x8d9aa0,0x7a8a92,0xa3aaa6]}={}){
  const n=14,levels=[[-deep,.08],[-deep*.72,.34],[-deep*.40,.66],[-deep*.14,.94],[0,1.0],[.10*r**.5,.90],[.14*r**.5,0]],parts=[],colors=[],ink=new THREE.Color();
  const at=(j,i)=>{const [yy,k]=levels[j],a=i*TAU/n,q=k&&j<5?1+.15*Math.sin(a*3+seed+j)+.08*Math.sin(a*5-seed*2+j*2):1+(k?.15*Math.sin(a*3+seed+4)+.08*Math.sin(a*5-seed*2+8):0);return [x+Math.sin(a)*r*k*q,y+yy+(j&&j<4?.10*deep*Math.sin(a*2+j*1.7+seed)*.5:0),z+Math.cos(a)*r*k*q];};
  for(let j=0;j<levels.length-1;j++)for(let i=0;i<n;i++){const a=at(j,i),b=at(j,(i+1)%n),c=at(j+1,i),d=at(j+1,(i+1)%n);ink.set(j>=4?cap:stone[(i*3+j)%3]).multiplyScalar(.92+.14*((i*5+j*3)%4)/3);for(const t of [[a,b,c],[b,d,c]]){parts.push(...t.flat());for(let m=0;m<3;m++)colors.push(ink.r,ink.g,ink.b);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(parts,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  return g;
}
/** One mesh for many rocks, each keeping its layered stone colours. */
export function joinRocks(THREE,parent,rocks){
  const position=[],color=[];
  for(const g of rocks){position.push(...g.attributes.position.array);color.push(...g.attributes.color.array);g.dispose();}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));geometry.computeVertexNormals();
  const stones=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));stones.name='Islet and island rocks';parent.add(stones);return stones;
}
export function createSkyPavilion(THREE,kit,parent,x,y,z,yaw,index=0){
  const {mesh,box,matte}=kit,h=addGroup(THREE,parent,'Sky pavilion',x,y,z,yaw);mesh(box,matte(0xe6dcc6),0,.12,0,3.0,.30,2.6,h);
  for(const a of [-1,1])for(const b of [-1,1])mesh(new THREE.CylinderGeometry(.11,.13,1.9,8),matte(0xb8463f),a*1.12,1.2,b*.92,1,1,1,h);
  createCurvedRoof(THREE,kit,h,2.9,2.5,2.2,index%2?0x3e7f86:0x4a6fa0,.7);
}
export function blossomTree(THREE,kit,parent,x,y,z,size,seed){
  const {mesh,facet,matte}=kit,trunk=matte(0x7a5644),tones=[0xf6b5c2,0xef93a9,0xffd5d8].map(matte);
  const root=addGroup(THREE,parent,'Blossom tree',x,y,z,seed);root.scale.setScalar(size);
  mesh(new THREE.CylinderGeometry(.13,.26,1.5,7),trunk,0,.72,0,1,1,1,root).rotation.z=.10;
  for(let i=0;i<3;i++){const a=i*TAU/3+seed;aimUp(THREE,mesh(new THREE.CylinderGeometry(.05,.10,1.3,6),trunk,Math.sin(a)*.36,1.75,Math.cos(a)*.36,1,1,1,root),[Math.sin(a)*.75,1,Math.cos(a)*.75]);}
  for(let i=0;i<8;i++){const a=i*2.4+seed,r=i<5?.95:.38;mesh(facet,tones[i%3],Math.sin(a)*r,2.25+(i%3)*.30+(i>4?.45:0),Math.cos(a)*r,.80-.05*(i%3),.56,.76,root).rotation.set(i,i*.7,0);}
}

/** The still world: lake, rim, islets, clouds, floating islands and distant peaks. */
export function createLotusLake(THREE,kit,scene){
  const random=seededRandom(88),root=addGroup(THREE,scene,'Heavenly islands'),{mesh,facet,matte}=kit,leaf=leafGeometry(THREE,4),rocks=[];
  createSkyDome(THREE,scene);
  const add=(...a)=>rocks.push(rockGeometry(THREE,...a));
  // The bowl under the lake, its rim stones and flowering banks.
  const rimGaps=[.62,1.75,2.75,3.65,4.6,5.75],open=a=>rimGaps.some(g=>Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))<.085);
  mesh(new THREE.CylinderGeometry(L.rim+.5,9,9,40,3,true),matte(0x8494a0),0,L.water-4.75,0,1,1,1,root);
  for(let i=0;i<66;i++){const a=i*TAU/66;if(open(a))continue;const s=.75+.55*random(),r=L.rim+.25*random();
    mesh(facet,matte([0x8d9aa0,0xa9b0a9,0x78888f][i%3]),Math.sin(a)*r,L.water+.12,Math.cos(a)*r,s,s*.75,s,root).rotation.set(i,i*.7,i*.3);
    if(i%2)mesh(facet,matte(i%4===1?0x7fb56b:0xf3a8b8),Math.sin(a)*(r+.3),L.water+.62,Math.cos(a)*(r+.3),s*.62,s*.42,s*.62,root);}
  L.islets.forEach(([x,z,r],i)=>{add(x,.12,z,r,1.6,i*1.9);blossomTree(THREE,kit,root,x-.2,.2,z,1.12+.12*(i%3),i*1.3);
    for(let k=0;k<5;k++){const a=k*1.35+i,q=r*.72;mesh(facet,matte(k%2?0x9aa5a6:0x7fb56b),x+Math.sin(a)*q,.30,z+Math.cos(a)*q,.26,.22,.26,root).rotation.set(k,i,0);aimUp(THREE,mesh(leaf,matte(0x6ba35d),x+Math.sin(a+.4)*q*.9,.22,z+Math.cos(a+.4)*q*.9,.10,.55,.06,root),[Math.sin(a)*.4,1,Math.cos(a)*.4]);}});
  // Taiyi's stone and the crane's stone.
  add(L.taiyi[0],-.15,L.taiyi[1],1.15,1.0,2.2);add(L.crane[0],-.137,L.crane[1],.95,1.0,5.1);
  // Floating islands: [x, y, z, radius, depth, pavilion?, fall?].
  const isles=[[-27,4,-22,5.4,9,1,1],[24,7,-27,4.8,8,1,1],[-36,10,6,4.6,8,0,1],[37,5,-3,5.2,9,0,1],[2,11,-43,6.0,10,1,1],[-20,14,-42,3.6,6,0,0],[22,-1,26,4.4,8,0,1],[-25,1,27,4.8,8,1,1],[4,8,42,5.0,9,0,1],[44,13,-24,4.0,7,0,0]],falls=[];
  isles.forEach(([x,y,z,r,deep,hall,fall],i)=>{
    add(x,y,z,r,deep,i*2.3,{cap:i%2?0x8fbf74:0x7ab07c});
    const toward=Math.atan2(-x,-z);
    if(hall)createSkyPavilion(THREE,kit,root,x,y+.3,z,toward,i);
    for(let k=0;k<(hall?2:3);k++){const a=toward+(k-1)*2.0+(hall?1.1:.5);blossomTree(THREE,kit,root,x+Math.sin(a)*r*.60,y+.2,z+Math.cos(a)*r*.60,1.05+.2*(k%2),k+i);}
    if(fall)falls.push({x:x+Math.sin(toward)*r*.98,y:y+.12,z:z+Math.cos(toward)*r*.98,yaw:toward,wide:1.3+.2*(i%2),tall:deep+7});
  });
  for(const a of rimGaps)falls.push({x:Math.sin(a)*(L.rim+.55),y:L.water+.02,z:Math.cos(a)*(L.rim+.55),yaw:a,wide:3.1,tall:9});
  joinRocks(THREE,scene,rocks);
  // Distant peaks above a sea of clouds.
  for(let i=0;i<17;i++){const a=i*TAU/17+.2,r=62+9*Math.sin(i*2.3),h=26+12*Math.sin(i*1.7)**2;mesh(new THREE.ConeGeometry(6.5+2.5*Math.sin(i*1.1),h,7),matte([0xa9bfd6,0xbccbdd,0x97b1cc][i%3]),Math.sin(a)*r,h/2-15,Math.cos(a)*r,1,1,1,root).rotation.y=i;}
  flattenStatic(root);
  const cloud=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:0xffffff,emissive:0xffd9d0,emissiveIntensity:.20,flatShading:true}),190),matrix=new THREE.Matrix4(),tint=new THREE.Color();cloud.name='Sea of clouds';cloud.raycast=()=>{};
  for(let i=0;i<190;i++){const a=random()*TAU,r=25+random()**.8*52,s=3.2+3.8*random();cloud.setMatrixAt(i,matrix.makeScale(s*1.35,s*.55,s).setPosition(Math.sin(a)*r,-9.5+2.6*random(),Math.cos(a)*r));cloud.setColorAt(i,tint.set([0xffffff,0xfde6e6,0xe9f0fb][i%3]));}
  const drift=addGroup(THREE,scene,'Drifting clouds');drift.add(cloud);
  return {falls,update(time){drift.rotation.y=time*.006;}};
}

/** Falling water: a curved sheet each, and bright streaks that run down all of them. Returns `flow(time)`. */
export function createFalls(THREE,scene,falls){
  const sheets=[],streaks=[];
  for(const f of falls){
    const s=Math.sin(f.yaw),c=Math.cos(f.yaw),out=u=>.75*Math.sqrt(u)*(1-.15*u),p=[],ix=[];
    for(let j=0;j<=9;j++)for(let i=0;i<=4;i++){const u=j/9,w=(i/4-.5)*f.wide*(1-.12*u),o=out(u)+.05*Math.sin(i*2.1);p.push(f.x+s*o+c*w,f.y-u*f.tall,f.z+c*o-s*w);}
    for(let j=0;j<9;j++)for(let i=0;i<4;i++){const a=j*5+i;ix.push(a,a+5,a+1,a+1,a+5,a+6);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();sheets.push([g,0x9fdfe6]);
    for(let k=0;k<9;k++)streaks.push({f,s,c,out,w:((k*.37)%1-.5)*f.wide*.86,phase:(k*.618)%1});
  }
  const sheet=new THREE.Mesh(joinColored(THREE,sheets),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}));sheet.name='Waterfall sheets';sheet.raycast=()=>{};scene.add(sheet);
  const run=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0xf2fdfc,emissive:0x9fd8dc,emissiveIntensity:.25}),streaks.length);run.name='Falling water streaks';run.frustumCulled=false;run.raycast=()=>{};scene.add(run);
  const matrix=new THREE.Matrix4();
  return time=>{streaks.forEach(({f,s,c,out,w,phase},i)=>{const u=(phase+time*3.4/f.tall)%1,o=out(u)+.07,long=.5+.9*u;run.setMatrixAt(i,matrix.makeScale(.07+.05*(i%2),long*Math.min(1,u*8,(1-u)*8)+.001,.05).setPosition(f.x+s*o+c*w,f.y-u*f.tall,f.z+c*o-s*w));});run.instanceMatrix.needsUpdate=true;};
}

/** Water that moves: the lake, the falls, lily pads and small open lotuses. */
export function createLakeWater(THREE,kit,scene,{falls}){
  const rows=22,columns=64,position=[],base=[],index=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){const r=(L.rim+.7)*(j/rows)**.9,a=i*TAU/columns,x=Math.sin(a)*r,z=Math.cos(a)*r;position.push(x,L.water,z);base.push([x,z,r]);}
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){const a=j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;index.push(a,c,b,b,c,d);}
  const geometry=new THREE.BufferGeometry(),at=new THREE.Float32BufferAttribute(position,3),shade=new THREE.Float32BufferAttribute(new Float32Array(position.length),3);at.setUsage(THREE.DynamicDrawUsage);shade.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',at);geometry.setAttribute('color',shade);geometry.setIndex(index);geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),L.rim+2);geometry.boundingBox=new THREE.Box3(new THREE.Vector3(-25,-1,-25),new THREE.Vector3(25,1,25));
  const lake=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));lake.name='Heavenly lake';lake.raycast=()=>{};scene.add(lake);
  const deep=new THREE.Color(0x3f9fb8),bright=new THREE.Color(0x8fdcd8),rose=new THREE.Color(0xf9cdd0),ink=new THREE.Color();
  const height=(x,z,t)=>L.water+.030*Math.sin(x*.7+t*1.1)+.026*Math.sin(z*.9-t*1.3+x*.3);
  const flow=createFalls(THREE,scene,falls);
  // Pads and flowers, kept clear of the grand lotus, the figures and the leaping koi.
  const random=seededRandom(12),pads=[],flowers=[],busy=[[0,0,5.3],[...L.taiyi,2.0],[...L.crane,1.7],[...L.koi,2.5],...L.buds.map(b=>[...b,1.6]),...L.islets.map(([x,z,r])=>[x,z,r+.9])];
  for(let i=0;pads.length<58&&i<600;i++){const a=random()*TAU,r=5+17*Math.sqrt(random()),x=Math.sin(a)*r,z=Math.cos(a)*r,s=.42+.45*random();if(r>21.5||busy.some(([bx,bz,br])=>Math.hypot(x-bx,z-bz)<br+s)||pads.some(p=>Math.hypot(p.x-x,p.z-z)<p.s+s))continue;const pad={x,z,s,turn:random()*TAU};pads.push(pad);if(pads.length%4===0)flowers.push({...pad,size:.42+.22*random()});}
  const padMesh=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,.94,.09,14,1,false,.28,TAU-.56),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),pads.length);padMesh.name='Lily pads';padMesh.frustumCulled=false;padMesh.raycast=()=>{};scene.add(padMesh);
  pads.forEach((_,i)=>padMesh.setColorAt(i,ink.set([0x5fa364,0x4c9159,0x79b56d][i%3])));
  const PETALS=13,bloom=new THREE.InstancedMesh(petalGeometry(THREE,{rows:4,columns:2}),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}),flowers.length*PETALS);bloom.name='Small open lotuses';bloom.frustumCulled=false;bloom.raycast=()=>{};scene.add(bloom);
  const matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),tilt=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),right=new THREE.Vector3(1,0,0),p=new THREE.Vector3(),size=new THREE.Vector3();
  let time=0,wait=1;
  function pose(){
    base.forEach(([x,z,r],i)=>{const h=height(x,z,time);at.array[i*3+1]=h;const g=.5+.5*Math.sin(x*1.1+time*.9)*Math.sin(z*1.3-time*.7);ink.copy(deep).lerp(bright,.25+.6*g).lerp(rose,.45*smooth((r-9)/14)*(1-g*.5));shade.array[i*3]=ink.r;shade.array[i*3+1]=ink.g;shade.array[i*3+2]=ink.b;});
    at.needsUpdate=shade.needsUpdate=true;
    pads.forEach(({x,z,s,turn},i)=>padMesh.setMatrixAt(i,matrix.compose(p.set(x,height(x,z,time)+.05,z),q.setFromAxisAngle(up,turn+.08*Math.sin(time*.5+i)),size.set(s,1,s))));padMesh.instanceMatrix.needsUpdate=true;
    flowers.forEach(({x,z,size:s},f)=>{const h=height(x,z,time)+.10;for(let k=0;k<PETALS;k++){const inner=k>7,a=(inner?(k-8)*TAU/5+.4:k*TAU/8);q.setFromAxisAngle(up,a).multiply(tilt.setFromAxisAngle(right,(inner?.62:1.12)+.04*Math.sin(time*1.1+f+k)));bloom.setMatrixAt(f*PETALS+k,matrix.compose(p.set(x+Math.sin(a)*s*.16,h,z+Math.cos(a)*s*.16),q,size.set(s*.62,s*(inner?.85:1.1),s)));}});bloom.instanceMatrix.needsUpdate=true;
  }
  pose();flow(time);
  return {height:(x,z)=>height(x,z,time),update(dt){time+=dt;wait+=dt;if(wait>=1/30){wait%=1/30;pose();flow(time);}},reset(){time=0;wait=1;pose();flow(time);}};
}

/** Three golden koi that leap over the lake in turn. */
export function createLeapingKoi(THREE,kit,parent,{surface,sound}){
  const [x,z]=L.koi,object=addGroup(THREE,parent,'Leaping koi',x,0,z),{mesh,round,matte}=kit,leaf=leafGeometry(THREE,5);
  const koi=[0,1,2].map(i=>{
    const root=addGroup(THREE,object,'Koi '+i),body=addGroup(THREE,root,'Koi body'),skin=matte([0xf4813f,0xfdf3e4,0xf2b13e][i]),spot=matte([0xfdf0dd,0xe85c3c,0xfff0c8][i]),dark=matte(0x26282e);
    mesh(loftZ([[-.52,.04,.06],[-.28,.12,.15],[.02,.19,.22],[.30,.17,.19],[.50,.09,.10],[.56,.03,.04]],10),skin,0,0,0,1,1,1,body);
    for(const [a,b,c] of [[0,.17,.02],[.08,.12,.30],[-.07,.13,-.22]])mesh(round,spot,a,b,c,.11,.06,.14,body);
    aimUp(THREE,mesh(leaf,spot,0,.16,-.02,.22,.26,.05,body),[0,1,-.7]);
    for(const s of [-1,1]){aimUp(THREE,mesh(leaf,spot,s*.15,-.08,.20,.15,.30,.05,body),[s*1,-.4,-.6]);mesh(round,dark,s*.115,.05,.41,.028,.030,.028,body);}
    const tail=addGroup(THREE,body,'Koi tail',0,0,-.48);for(const s of [-1,1])aimUp(THREE,mesh(leaf,skin,0,0,.02,.18,.42,.05,tail),[0,s*.62,-1]);
    return {root,body,tail,offset:i/3};
  });
  let swim=0;
  const school=lively({id:'koi',object,hit:createHitBox(THREE,object,{radius:1.35,y:.4}),sound,cue:'fish',duration:2.6,pose(t,a,dt){
    swim+=dt*(.22+.10*a);
    for(const {root,body,tail,offset} of koi){const u=(swim+offset)%1,air=Math.sin(u*TAU),run=Math.cos(u*TAU),dx=-1.25*run,side=-.6*air;
      root.position.set(dx,surface(x+dx,z+side)+(air>0?air*(1.05+.6*a)-.16:air*.9-.16),side);root.rotation.set(0,Math.atan2(1.25*air,-.6*run),0);body.rotation.set(-.85*run,0,0);tail.rotation.y=.42*Math.sin(t*5+offset*6);}
  }});
  return {...school,reset(){swim=0;school.reset();}};
}

/** A cloud of butterflies between the flowers; a tap sends them up in a spiral. */
export function createButterflies(THREE,parent,{sound,count=16}){
  const object=addGroup(THREE,parent,'Butterflies',2.9,0,-.2),shape=(x,y)=>[x,0,y];
  const wing=new THREE.BufferGeometry(),pts=[[0,0,.10],[.30,.02,.34],[.44,.03,.16],[.30,.01,-.02],[.33,.02,-.24],[.14,.01,-.32],[0,0,-.12]],tri=[];for(let i=1;i<pts.length-1;i++)tri.push(...pts[0],...pts[i],...pts[i+1]);
  wing.setAttribute('position',new THREE.Float32BufferAttribute(tri,3));wing.computeVertexNormals();
  const wings=new THREE.InstancedMesh(wing,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide,emissive:0xffffff,emissiveIntensity:.12}),count*2),bodies=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0).scale(.022,.022,.13),new THREE.MeshLambertMaterial({color:0x4a3a44}),count);
  wings.name='Butterfly wings';bodies.name='Butterfly bodies';for(const m of [wings,bodies]){m.frustumCulled=false;m.raycast=()=>{};object.add(m);}
  const ink=new THREE.Color(),tones=[0xffa53d,0x6fb7f2,0xff86b0,0xffe066,0xb794f0];for(let i=0;i<count*2;i++)wings.setColorAt(i,ink.set(tones[(i>>1)%5]));
  const matrix=new THREE.Matrix4(),turn=new THREE.Quaternion(),flap=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),along=new THREE.Vector3(0,0,1),p=new THREE.Vector3(),one=new THREE.Vector3();
  return lively({id:'butterflies',object,hit:createHitBox(THREE,object,{radius:.95,y:2.5}),sound,cue:'butterfly',duration:2.6,pose(t,a){
    for(let i=0;i<count;i++){
      const w=t*(.34+.05*(i%4))+i*2.39,r=(.65+1.5*((i*.618)%1))*(1-.45*a),x=Math.cos(w)*r,z=Math.sin(w*1.0)*r,y=2.1+.9*((i*.37)%1)+.24*Math.sin(t*1.6+i*1.3)+a*1.2*((i*.29)%1),s=.62+.22*(i%3);
      p.set(x,y,z);turn.setFromAxisAngle(up,-w);bodies.setMatrixAt(i,matrix.compose(p,turn,one.setScalar(s)));
      const beat=.35+.75*(.5+.5*Math.sin(t*9+i*1.9));
      for(const m of [0,1]){flap.setFromAxisAngle(along,m?-beat:beat).premultiply(turn);wings.setMatrixAt(i*2+m,matrix.compose(p,flap,one.set(m?-s:s,s,s)));}
    }
    wings.instanceMatrix.needsUpdate=bodies.instanceMatrix.needsUpdate=true;
  }});
}

/** A bud on the lake that opens when it is tapped, and closes again. */
export function createSmallBud(THREE,kit,parent,{id,index,sound,sparkle}){
  const [x,z]=L.buds[index],gold=index===1,lotus=createLotus(THREE,kit,parent,{x,y:L.water+.02,z,scale:.40,name:gold?'Golden bud':'Pink bud',rings:[[8,2.7,1.75,.78,.30,1.42,0],[7,2.3,1.5,.62,.45,1.05,.22]],podRadius:.8,podTop:.8,...(gold?{tint:[0xfffbe0,0xffe28a,0xf0a93a]}:{})});
  const light=new THREE.Vector3(x,1.1,z);let life;
  life=lively({id,object:lotus.object,hit:createHitBox(THREE,lotus.object,{radius:1.9,y:1.6}),sound,cue:'bloom',duration:2.6,onStart(){sparkle(light,gold);},pose(t,a,dt){lotus.set(.10+.05*Math.sin(t*.8+index)+.85*a,.35*a);lotus.update(dt);}});
  return {...life,reset(){lotus.reset();life.reset();}};
}

/** The floating island with the rainbow: tap it and the bow shines out over the lake. */
export function createRainbow(THREE,parent,{sound}){
  const [x,z]=L.rainbow,object=addGroup(THREE,parent,'Lake rainbow',x+15,-7,z-2),tones=[0xf26d6d,0xf7a452,0xf9e06b,0x7fd08a,0x6fb5ee,0xa98be0];
  const arc=new THREE.Mesh(joinColored(THREE,tones.map((tone,i)=>[new THREE.TorusGeometry(27-i*.62,.32,5,56,Math.PI),tone])),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.35,depthWrite:false,fog:false}));arc.name='Rainbow arc';arc.raycast=()=>{};object.add(arc);
  let glow=0,time=0,want=.30;
  return {show(k){want=k;},update(dt){time+=dt;glow+=(want-glow)*Math.min(1,dt*1.4);arc.material.opacity=glow*(.92+.08*Math.sin(time));arc.visible=glow>.02;},reset(){glow=time=0;want=.30;this.update(0);}};
}
