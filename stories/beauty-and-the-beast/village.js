import { addGroup } from '../../core/geometry.js';
import { createPatternGround,hash2 } from '../../core/terrain.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';

const TAU=Math.PI*2;
export const BUILDINGS=Object.freeze([
  {name:'Bookshop',x:-7.8,z:-6.6,yaw:.55,wall:0xf0d9b5,roof:0x567c81},
  {name:'Bakery',x:7.6,z:-6.8,yaw:-.58,wall:0xf0d8a6,roof:0xb77353},
  {name:'Belle’s home',x:.5,z:-11.5,yaw:0,wall:0xe5c6a2,roof:0x955e4d},
  {name:'Flower shop',x:10.5,z:2.8,yaw:-Math.PI/2,wall:0xd8cbb4,roof:0x7a718a},
  {name:'Village inn',x:-10.7,z:2.7,yaw:Math.PI/2,wall:0xf0d6b5,roof:0x89594c},
  {name:'Village cottage',x:-7.3,z:11.5,yaw:2.55,wall:0xd5d8b4,roof:0x638087},
  {name:'Village cottage east',x:7.2,z:11.7,yaw:-2.55,wall:0xe7cbb0,roof:0xaf7252},
]);
export function villageGround(x,z){
  if(BUILDINGS.some(b=>Math.hypot(x-b.x,z-b.z)<2.6))return 5.15;
  return 0;
}
function house(THREE,scene,kit,b,{simple=false}={}){
  const {mesh,box,matte}=kit,g=addGroup(THREE,scene,b.name,b.x,0,b.z,b.yaw),wood=matte(0x785341),wall=matte(b.wall),roof=matte(b.roof),glass=matte(0x739aa7),stone=matte(0xb4a28a);
  if(simple)g.scale.setScalar(.82);
  mesh(box,stone,0,.19,0,4.05,.38,3.65,g);
  mesh(box,wall,0,1.88,0,3.9,3.1,3.5,g);
  // Roof ridge runs front-to-back. Closed gables, deep eaves and regular timberwork.
  const shape=new THREE.Shape();shape.moveTo(-1.95,0);shape.lineTo(1.95,0);shape.lineTo(0,1.38);shape.closePath();
  mesh(new THREE.ExtrudeGeometry(shape,{depth:3.5,bevelEnabled:false}),wall,0,3.43,-1.75,1,1,1,g);
  for(const s of [-1,1]){
    const angle=-s*Math.atan2(1.45,2.14);
    mesh(box,roof,s*1.07,4.12,0,2.64,.18,4.0,g).rotation.z=angle;
    if(!simple)for(let i=0;i<6;i++)mesh(box,matte(b.roof===0x567c81?0x46696c:0x80554a),s*(.19+i*.34),4.86-i*.226,0,.045,.075,3.98,g).rotation.z=angle;
    mesh(box,wood,s*1.91,1.95,1.78,.15,3.0,.13,g);
  }
  mesh(box,wood,0,3.39,1.78,3.95,.16,.12,g);
  mesh(box,wood,0,2.08,1.78,3.94,.13,.12,g);
  mesh(box,wood,0,1.06,1.78,.78,1.95,.18,g);
  mesh(box,matte(0xc5a16b),.23,1.02,1.885,.065,.065,.055,g);
  for(const x of [-1.19,1.19])for(const y of simple?[2.67]:[1.35,2.72]){
    mesh(box,wood,x,y,1.78,.85,.81,.12,g);
    mesh(box,glass,x,y,1.86,.67,.64,.055,g);
    mesh(box,wood,x,y,1.90,.05,.64,.045,g);
    mesh(box,wood,x,y,1.90,.67,.05,.045,g);
    mesh(box,stone,x,y-.43,1.91,.95,.12,.30,g);
  }
  if(!simple){
    mesh(box,wood,0,3.98,1.77,.13,1.16,.1,g);
    mesh(box,matte(0x9a715b),1.12,4.54,-.65,.53,1.0,.58,g);
    mesh(box,stone,1.12,5.06,-.65,.68,.14,.72,g);
    for(const s of [-1,1]){
      mesh(box,wood,s*1.20,2.23,1.79,.13,1.18,.13,g).rotation.z=s*.72;
      mesh(box,wood,s*1.1,1.15,-1.77,.11,2.5,.12,g);
      mesh(box,wood,s*1.96,1.92,0,.13,3,.12,g);
      mesh(box,glass,s*1.96,2.62,0,.054,.65,.75,g);
    }
    const sign=addGroup(THREE,g,b.name+' hanging sign',.67,2.17,2.10);
    mesh(box,wood,0,.15,0,.46,.075,.075,sign);
    mesh(box,matte(0x74564c),0,-.12,0,.56,.45,.10,sign);
    // Shop symbols rather than text baked into the model.
    if(b.name==='Bookshop'){for(const s of [-1,1])mesh(box,matte(0xe9dcc0),s*.10,-.12,.065,.18,.22,.035,sign).rotation.z=s*.12;}
    else if(b.name==='Bakery')mesh(kit.round,matte(0xe5b86a),0,-.12,.07,.19,.10,.065,sign);
    else mesh(kit.facet,matte(0xdb9b91),0,-.12,.07,.12,.12,.065,sign);
  }
  return g;
}
function batch(THREE,scene,geometry,name,items){
  const out=new THREE.InstancedMesh(geometry,new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),items.length),o=new THREE.Object3D(),c=new THREE.Color();
  out.name=name;items.forEach((a,i)=>{o.position.set(...a.p);o.rotation.set(...(a.r??[0,0,0]));o.scale.set(...a.s);o.updateMatrix();out.setMatrixAt(i,o.matrix);out.setColorAt(i,c.setHex(a.c));});out.instanceMatrix.needsUpdate=true;out.instanceColor.needsUpdate=true;out.computeBoundingSphere();scene.add(out);return out;
}
export function createVillage(THREE,scene,kit,sound){
  const {mesh,box,round,facet,matte}=kit;
  scene.add(createPatternGround(THREE,{size:224,segments:116,tint(x,z,h){
    const square=Math.hypot(x,z)<8.6||Math.abs(x)<1.6||Math.abs(z)<1.6;
    const colors=square?[0xc9b596,0xd4c3a5,0xcbb89d,0xd8c9ab]:[0x95b678,0x8ead70,0x9cb981,0x8bab74];return colors[Math.floor(h*4)];
  }}));
  const architecture=addGroup(THREE,scene,'Village architecture');
  BUILDINGS.forEach(b=>house(THREE,architecture,kit,b));
  for(let i=0;i<18;i++){
    const a=i*TAU/18,r=19+(i%3)*4.3;
    house(THREE,architecture,kit,{name:'Distant cottage '+i,x:Math.sin(a)*r,z:Math.cos(a)*r,yaw:a+Math.PI,wall:[0xd6c6a2,0xe3cbaa,0xd2d4ba][i%3],roof:[0xa86852,0x5e8182,0x8c695f][i%3]},{simple:true});
  }
  const stone=[],stems=[],leaves=[],blossoms=[],trunks=[],crowns=[],hills=[],clouds=[];
  for(let x=-15;x<=15;x++)for(let z=-15;z<=15;z++){
    const xx=(x+.5*(z%2))*.52,zz=z*.52;if(Math.hypot(xx,zz)>7.7)continue;
    const h=hash2(x,z);stone.push({p:[xx,.025,zz],s:[.47,.045,.46],r:[0,(h-.5)*.12,0],c:[0xc2b39f,0xd8c6a8,0xe2d0b3,0xcdb898][Math.floor(h*4)]});
  }
  for(let i=0;i<170;i++){
    const a=i*2.39996,r=i<22?12.3+(i%4)*.6:21+(i%43)*1.19,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(BUILDINGS.some(b=>Math.hypot(b.x-x,b.z-z)<3.7))continue;
    const h=2.2+hash2(i,3)*2.8;
    trunks.push({p:[x,h*.46,z],s:[.15*h,.92*h,.15*h],c:0x8b6c4c});
    for(let j=0;j<4;j++)crowns.push({p:[x+Math.sin(j*2.4)*h*.24,h*(.86+j*.105),z+Math.cos(j*2.4)*h*.24],s:[h*.46,h*.53,h*.44],c:[0x548c5e,0x70a36a,0x85b577][(i+j)%3]});
  }
  for(let i=0;i<29;i++){
    const a=i*TAU/29,r=73+i%3*7;hills.push({p:[Math.sin(a)*r,1,Math.cos(a)*r],s:[14+i%5*2,9+i%4*2,13+i%3*3],c:[0x86a99b,0x98b8a3,0x7fa79b][i%3]});
  }
  for(let i=0;i<10;i++)for(let j=0;j<4;j++){
    const a=i*TAU/10;clouds.push({p:[Math.sin(a)*47+(j-1.5)*1.65,17+i%3*2+Math.sin(j)*.45,Math.cos(a)*47],s:[2.2,1,1.3],c:0xfff5e7});
  }
  for(let i=0;i<420;i++){
    const a=i*2.39996,r=8.2+(i%5)*.43,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.abs(x)<1.9||Math.abs(z)<1.9||BUILDINGS.some(b=>Math.hypot(b.x-x,b.z-z)<2.9))continue;
    const h=.18+.26*hash2(i,9);
    stems.push({p:[x,h/2,z],s:[.025,h,.025],c:0x5e9c57});
    leaves.push({p:[x+.06,h*.5,z],s:[.12,.035,.05],r:[0,a,.3],c:0x62964e});
    for(let j=0;j<4;j++)blossoms.push({p:[x+.06*Math.sin(j*TAU/4),h,z+.06*Math.cos(j*TAU/4)],s:[.065,.045,.065],c:[0xe9a2aa,0xf7db8d,0xe9e0f1,0xf3f0d3][i%4]});
  }
  batch(THREE,scene,box,'Market plaza cobblestones',stone);
  batch(THREE,scene,new THREE.CylinderGeometry(1,1,1,7),'Village tree trunks',trunks);
  batch(THREE,scene,round,'Village broadleaf crowns',crowns);
  batch(THREE,scene,round,'Distant hills',hills);batch(THREE,scene,round,'Village clouds',clouds);
  batch(THREE,scene,new THREE.CylinderGeometry(1,1,1,5),'Flower stems',stems);
  batch(THREE,scene,facet,'Flower leaves',leaves);batch(THREE,scene,facet,'Village flowers',blossoms);
  // Individual stalls, with low open counters and retractable striped canopies.
  const targets=[],animations=[];
  for(const [id,name,x,z,color] of [['book-stall','Book stall',-3.65,-2.35,0x9c637f],['bread-stall','Bread stall',3.6,-2.3,0xb5784b],['flower-stall','Flower stall',-3.85,2.4,0x528c81]]){
    const g=addGroup(THREE,scene,name,x,0,z),wood=matte(0x986d4b),trim=matte(0xd5b38a);
    mesh(box,wood,0,.49,0,2.06,.91,.74,g);
    mesh(box,trim,0,1.00,0,2.20,.12,.92,g);
    for(let i=0;i<9;i++)mesh(box,matte(i%2?0x8a6044:0x9f7050),-.91+i*.23,.47,.39,.19,.76,.055,g);
    // A small fabric awning at the back leaves the shopper and books visible.
    for(const s of [-1,1])mesh(box,wood,s*1.01,1.37,-.38,.07,1.84,.07,g);
    const canopy=addGroup(THREE,g,name+' awning',0,2.30,-.30);
    for(let i=0;i<7;i++)mesh(box,matte(i%2?0xf6e3c4:color),-.90+i*.30,0,0,.30,.065,.86,canopy).rotation.x=-.13;
    const goods=addGroup(THREE,g,name+' goods',0,1.08,0);
    if(id==='book-stall'){
      for(let i=0;i<6;i++){const xx=-.81+i*.30;mesh(box,matte([0x7b9e93,0xb67f69,0x807599,0xa4a065][i%4]),xx,.13,-.12,.22,.27,.15,goods).rotation.z=(i%3-1)*.08;mesh(box,matte(0xeaddbd),xx,.13,-.031,.174,.22,.04,goods);}
      for(const s of [-1,1])mesh(box,matte(0xf2e1bc),s*.14,.045,.23,.27,.045,.27,goods).rotation.z=s*.12;
    } else if(id==='bread-stall'){
      for(let i=0;i<9;i++){const row=Math.floor(i/3),xx=(i%3-1)*.53;mesh(round,matte(0xc99354),xx,.105,-.24+row*.25,.23,.13,.11,goods).rotation.y=.15*row;for(let j=-1;j<=1;j++)mesh(box,matte(0xf2c689),xx+j*.08,.205,-.24+row*.25,.027,.022,.09,goods).rotation.z=.35;}
    } else {
      for(let i=0;i<5;i++){const xx=-.78+i*.39;mesh(new THREE.CylinderGeometry(.13,.09,.22,9),matte(0xb47854),xx,.11,0,1,1,1,goods);for(let j=0;j<4;j++){const a=j*TAU/4;mesh(new THREE.CylinderGeometry(.014,.014,.22,5),matte(0x5d9657),xx+.05*Math.sin(a),.29,.05*Math.cos(a),1,1,1,goods);mesh(round,matte([0xc95c83,0xf2ca77,0xc2a3d7,0xf3e7d2][i%4]),xx+.06*Math.sin(a),.43,.06*Math.cos(a),.09,.07,.085,goods);}}
    }
    let t=4;
    targets.push({id,object:g,hit:createHitBox(THREE,g,{radius:1,y:1.2}),onTap(){t=0;sound(id==='book-stall'?'book':'market');}});
    animations.push({update(dt){t+=dt;goods.position.y=1.08+.11*hold(t,[0,1.6],.6)*Math.abs(Math.sin(t*4));canopy.rotation.z=.038*Math.sin(t*3)*hold(t,[0,1.8],.6);},reset(){t=4;goods.position.y=1.08;canopy.rotation.z=0;}});
  }
  const fountain=addGroup(THREE,scene,'Village fountain',3.5,0,2.7),cyl=new THREE.CylinderGeometry(1,1,1,24),stoneMat=matte(0xc6b4a0),water=matte(0x71beca);
  mesh(cyl,stoneMat,0,.18,0,1.08,.36,1.08,fountain);
  mesh(cyl,water,0,.37,0,.94,.035,.94,fountain);
  mesh(new THREE.TorusGeometry(1,.075,7,32),stoneMat,0,.40,0,1,1,1,fountain).rotation.x=Math.PI/2;
  mesh(cyl,stoneMat,0,.76,0,.17,.83,.17,fountain);
  mesh(round,stoneMat,0,1.25,0,.25,.16,.25,fountain);
  const droplets=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.045,0),matte(0xb1ebed),48);
  droplets.name='Fountain moving droplets';droplets.frustumCulled=false;droplets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);fountain.add(droplets);
  const dummy=new THREE.Object3D();let waterTime=0,splash=4;
  targets.push({id:'fountain',object:fountain,hit:createHitBox(THREE,fountain,{radius:1.1,y:.6}),onTap(){splash=0;sound('water');}});
  animations.push({update(dt){waterTime+=dt;splash+=dt;const k=hold(splash,[0,1.6],.6);for(let i=0;i<48;i++){const a=Math.floor(i/6)*TAU/8,u=(waterTime*.8+i%6/6)%1,r=.08+u*.84;dummy.position.set(Math.sin(a)*r,1.27+(.38+.3*k)*Math.sin(Math.PI*u)-.90*u,Math.cos(a)*r);dummy.updateMatrix();droplets.setMatrixAt(i,dummy.matrix);}droplets.instanceMatrix.needsUpdate=true;},reset(){waterTime=0;splash=4;this.update(0);}});
  // Small birds peck around the fountain without becoming tiny tap targets.
  const pigeons=[];
  for(let i=0;i<4;i++){
    const x=1.9+i*.48,z=4.15+.28*Math.sin(i*2.4),bird=addGroup(THREE,scene,'Village pigeon '+(i+1),x,0,z,i*.8);
    const body=addGroup(THREE,bird,'Pigeon body',0,.24,0);
    mesh(round,matte(i%2?0x8b929f:0xa1a4ad),0,0,0,.16,.13,.22,body);
    mesh(round,matte(0x687d89),0,.10,.13,.085,.095,.085,body);
    mesh(facet,matte(0xc58f60),0,.085,.23,.035,.025,.075,body);
    for(const side of [-1,1]){
      mesh(round,matte(0x687680),side*.11,-.015,-.04,.08,.085,.19,body);
      mesh(box,matte(0x9d745d),side*.045,.09,0,.025,.17,.025,bird);
      mesh(round,matte(0x302e32),side*.072,.13,.16,.012,.015,.012,body);
    }
    const tail=mesh(facet,matte(0x6d7a86),0,-.02,-.21,.105,.03,.12,body);tail.rotation.x=-.17;
    pigeons.push({bird,body,x,z});
  }
  let birdTime=0;
  animations.push({update(dt){birdTime+=dt;pigeons.forEach(({bird,body,x,z},i)=>{const a=birdTime*.45+i*.9;bird.position.set(x+.18*Math.sin(a),.055,z+.12*Math.cos(a));bird.rotation.y=i*.8+.3*Math.sin(a);body.rotation.x=.20+.26*Math.sin(birdTime*3.2+i*1.5);});},reset(){birdTime=0;this.update(0);}});
  return{architecture,targets,update(dt){animations.forEach(a=>a.update(dt));},reset(){animations.forEach(a=>a.reset());}};
}
