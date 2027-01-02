import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2 } from '../../core/terrain.js';
import { createDome } from '../../core/outside.js';
import { addSunbeams } from '../../core/sky-dome.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';

const TAU=Math.PI*2;
export const FOREST_PATH=[[-8,-80],[-4,-35],[-2,-16],[-.8,-7],[0,0],[1.8,6],[5,14],[9,32],[17,80]];
export const forestGround=(x,z)=>Math.hypot(x,z)<13?0:Math.max(0,.32*Math.sin(x*.13)*Math.cos(z*.12));
// A forest ring well outside the free camera orbit, with low plants and rocks near the path.
// Batched per geometry: individual colors and scales, only a handful of draw calls.
export function createSnowForest(THREE,scene,kit,{dense=false,dusk=false,clear=()=>false,beams=false}={}){
  const {round,facet,matte,mesh}=kit,root=addGroup(THREE,scene,'Snow White woodland');
  createDome(THREE,scene,dusk?{above:0x647da8,horizon:0xefb894,below:0x9b9eac}:{above:0x82b5ca,horizon:0xd8e5c9,below:0x9bb9a0});
  const greens=[0x76965a,0x719155,0x829d5e,0x8ca76c],earth=[0xc5a27b,0xc7aa80,0xb99a75,0xd0b68c];
  root.add(createPatternGround(THREE,{size:220,segments:150,name:'Woodland ground',height:forestGround,tint(x,z,h){
    const distance=distanceToPath(FOREST_PATH,x,z),isPath=distance<1.55+.28*Math.sin(z*.25);
    return(isPath?earth:greens)[Math.floor(h*4)];
  }}));
  const parts=new Map(),dummy=new THREE.Object3D(),axis=new THREE.Vector3(0,1,0),vec=new THREE.Vector3(),paint=new THREE.Color();
  function put(name,geometry,color,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
    let group=parts.get(name);if(!group){group={geometry,items:[]};parts.set(name,group);}
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
    group.items.push({matrix:dummy.matrix.clone(),color});
  }
  // Leaves are darker underneath and lighter in the sun: a shade painted into the shared shapes.
  const shaded = (geometry, low, high, rough = 0) => { const g = geometry.index ? geometry.toNonIndexed() : geometry, at = g.attributes.position, list = []; for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), n = 1 + rough * Math.sin(x * 9 + z * 7) * Math.cos(y * 8); at.setXYZ(i, x * n, y * n, z * n); const v = low + (1.12 - low) * Math.max(0, Math.min(1, (y - high) + .5)); list.push(v, v * (.97 + .03 * v), v * .96); } g.setAttribute('color', new THREE.Float32BufferAttribute(list, 3)); g.computeVertexNormals(); return g; };
  const crown = shaded(new THREE.IcosahedronGeometry(1, 1), .58, .12, .07), painted = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), leafy = new Set(['Broadleaf crowns', 'Pine canopy', 'Woodland shrubs', 'Forest grass', 'Fern fronds']);
  const trunk=new THREE.CylinderGeometry(.55,1,1,8),cone=shaded(new THREE.ConeGeometry(1,1,10,2),.55,0,.05),branch=new THREE.CylinderGeometry(.58,1,1,6),grass=shaded(new THREE.ConeGeometry(1,1,3),.6,0),frond=shaded(new THREE.IcosahedronGeometry(1,0),.8,0);
  function limb(x,y,z,dx,dy,dz,r,color){
    let g=parts.get('Tree branches');if(!g){g={geometry:branch,items:[]};parts.set('Tree branches',g);}
    dummy.position.set(x+dx/2,y+dy/2,z+dz/2);vec.set(dx,dy,dz);const length=vec.length();dummy.quaternion.setFromUnitVectors(axis,vec.normalize());dummy.scale.set(r,length,r);dummy.updateMatrix();
    g.items.push({matrix:dummy.matrix.clone(),color});
  }
  const leaf=[0x3d7654,0x508a55,0x65945a,0x80aa65,0x437960],bark=[0x775b43,0x8c6c4d,0x6a533f];
  function tree(x,z,h,i){
    const y=forestGround(x,z),br=bark[i%3],pine=i%4===0,r=.21+h*.029;
    put('Tree trunks',trunk,br,x,y+h*.40,z,r,h*.80,r);
    for(let j=0;j<4;j++){const a=j*TAU/4+i*.6;limb(x,y+.2,z,Math.sin(a)*.85,-.12,Math.cos(a)*.85,r*.60,br);}
    if(pine){
      for(let k=0;k<4;k++){const size=h*(.30-.039*k);put('Pine canopy',cone,leaf[(i+k)%leaf.length],x,y+h*(.43+k*.175),z,size,h*.43,size,0,k*.28,0);}
    }else{
      for(let j=0;j<4;j++){const a=j*2.4+i,dx=Math.sin(a)*h*.23,dz=Math.cos(a)*h*.23;limb(x,y+h*.50,z,dx,h*.28,dz,r*.62,br);
        put('Broadleaf crowns',crown,leaf[(i+j)%leaf.length],x+dx,y+h*(.79+j*.045),z+dz,h*.27,h*.24,h*.25,0,a,0);}
      put('Broadleaf crowns',crown,leaf[(i+2)%leaf.length],x,y+h*.99,z,h*.30,h*.26,h*.28);
    }
  }
  for(let i=0;i<126;i++){
    const a=i*2.399963,r=i<34?11.8+(i%5)*1.0:17+(i*13%44),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(clear(x,z)||distanceToPath(FOREST_PATH,x,z)<2.65)continue;
    tree(x,z,6.3+(i%7)*.72,i);
  }
  for(let i=0;i<22;i++){const a=i*TAU/22,r=71+i%3*8;put('Distant wooded hills',round,[0x8bb1a3,0x7ba79a,0x98b7a4][i%3],Math.cos(a)*r,2,Math.sin(a)*r,15+(i%4)*2,8+(i%6)*1.3,13+(i%3)*3);}
  for(let i=0;i<9;i++){const a=i*TAU/9;for(let j=0;j<4;j++)put('Clouds',round,dusk?0xd8b8b1:0xf3efe0,Math.cos(a)*53+(j-1.5)*2.0,20+i%3*3+Math.sin(j)*.6,Math.sin(a)*53,2.8,1.1,1.65);}
  // Ferns, grass, wildflowers and mushrooms cluster in the foreground but leave the trail clear.
  const blossom=[0xf3d477,0xe8b0c6,0xf4eee0,0x95acd9];
  for(let i=0;i<430;i++){
    const a=i*2.399963,r=2.4+(i*7%100)*.155,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(clear(x,z)||distanceToPath(FOREST_PATH,x,z)<1.75||Math.hypot(x+1.3,z+.65)<1.5||Math.hypot(x-1.25,z-1.6)<1.35)continue;
    const y=forestGround(x,z),k=.65+hash2(x,z)*.55;
    for(let j=0;j<3;j++){const b=j*2.4+i;put('Forest grass',grass,leaf[(i+j)%leaf.length],x+.18*Math.cos(b),y+.18*k,z+.18*Math.sin(b),.055*k,.38*k,.065*k,.18*Math.sin(b),b,.23*Math.cos(b));}
    if(i%3===0)for(let j=0;j<5;j++){const b=j*TAU/5+i;put('Fern fronds',frond,leaf[(j+2)%leaf.length],x+.25*k*Math.sin(b),y+.17*k,z+.25*k*Math.cos(b),.09*k,.055*k,.37*k,.25,b,0);}
    if(i%5===0){const c=blossom[i%4];put('Wildflower stems',branch,0x58844b,x,y+.18,z,.025,.36,.025);for(let j=0;j<5;j++){const b=j*TAU/5;put('Woodland petals',round,c,x+.065*Math.cos(b),y+.36,z+.065*Math.sin(b),.052,.033,.052);}put('Flower centers',facet,0xe8b44f,x,y+.39,z,.042,.035,.042);}
    if(i%12===0&&r>4){put('Mushroom stems',branch,0xe8d5b5,x,y+.12,z,.075,.24,.075);put('Mushroom caps',round,i%24?0xc36e50:0xe4c38b,x,y+.26,z,.18,.095,.18);}
  }
  for(let i=0;i<26;i++){const a=i*2.4,r=4.0+i%5*1.1,x=Math.sin(a)*r,z=Math.cos(a)*r;if(clear(x,z)||distanceToPath(FOREST_PATH,x,z)<1.8)continue;
    put('Mossy woodland stones',facet,i%3?0x9faaa0:0x788f75,x,.13,z,.28+i%3*.10,.25+i%2*.10,.35,0,a,0);
  }
  for(const [x,z,s] of [[-4.4,-3.4,1],[4.5,-3.0,1.1],[-5.7,4.0,.85],[5.8,5,.95]]){
    if(clear(x,z))continue;
    for(let i=0;i<5;i++)put('Woodland shrubs',crown,leaf[i%5],x+Math.cos(i*2.4)*.5*s,.43*s,z+Math.sin(i*2.4)*.5*s,.59*s,.49*s,.60*s);
  }
  if(dense)for(let i=0;i<16;i++){const a=i*TAU/16;const x=Math.cos(a)*13.6,z=Math.sin(a)*13.6;if(!clear(x,z))tree(x,z,7.2+i%4,i);}
  for(const [name,{geometry,items}] of parts){
    const inst=new THREE.InstancedMesh(geometry,leafy.has(name)?painted:matte(0xffffff),items.length);inst.name=name;items.forEach(({matrix,color},i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,paint.set(color));});root.add(inst);
  }
  // Sunlight falls between the trees.
  if (beams) addSunbeams(THREE, scene, [[-5.2, -5.5, .5, 1.5], [-8.5, -1.5, 1.1, 1.9], [3.6, -8.5, .1, 1.7], [7.8, -4, -.9, 1.5], [6.8, 6.5, -2.2, 1.6]], { color: 0xfff0c0, opacity: .1, lean: -.34, tall: 15, y: 6 });
  return root;
}

// Low, tappable fallen log with shelf fungi and a family of butterflies.
export function createForestLog(THREE,scene,kit,sound){
  const {mesh,matte,round}=kit,object=addGroup(THREE,scene,'Fallen woodland log',-3.8,0,1.1,.52);
  const bark=matte(0x78583f),wood=matte(0xc3a477),cyl=new THREE.CylinderGeometry(.29,.35,2.0,10);
  mesh(cyl,bark,0,.31,0,1,1,1,object).rotation.z=Math.PI/2;
  for(const s of [-1,1]){mesh(new THREE.CylinderGeometry(.27,.27,.035,12),wood,s*1.01,.31,0,1,1,1,object).rotation.z=Math.PI/2;
    for(const r of [.10,.20])mesh(new THREE.TorusGeometry(r,.009,5,14),bark,s*1.035,.31,0,1,1,1,object).rotation.y=Math.PI/2;}
  for(let i=0;i<6;i++)mesh(round,matte(i%2?0x91a95e:0x6c8d51),-.82+i*.32,.58,.02,.27,.085,.19,object);
  const flies=[];
  for(let i=0;i<4;i++){const body=addGroup(THREE,object,'Forest butterfly '+i,-.7+i*.45,.87,.1),wings=[];
    mesh(round,matte(0x66533f),0,0,0,.035,.04,.11,body);
    for(const s of [-1,1]){const wing=addGroup(THREE,body,'Butterfly wing',s*.03,0,0);mesh(round,matte([0xeec16d,0xaf9bd4,0xe99db0][i%3]),s*.09,0,.035,.11,.026,.13,wing);mesh(round,matte(0xf9e6ac),s*.075,0,-.08,.08,.025,.09,wing);wings.push(wing);}
    flies.push({body,wings});}
  const hit=createHitBox(THREE,object,{radius:1.05,y:.5});let time=0,react=4,amount=0;
  return{id:'forest-log',object,hit,onTap(){react=0;sound('forest');},reset(){time=amount=0;react=4;},update(dt){time+=dt;react+=dt;const k=hold(react,[0,1.7],.65);amount+=Math.max(-dt*2,Math.min(dt*2,k-amount));flies.forEach(({body,wings},i)=>{body.position.y=.87+.10*Math.sin(time*1.6+i)+amount*(.65+.12*Math.sin(time*2+i));body.position.z=.1+.25*amount*Math.sin(time*2+i);wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.40+.40*Math.sin(time*7+i)));});}};
}
