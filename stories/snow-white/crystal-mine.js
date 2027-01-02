import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2 } from '../../core/terrain.js';
import { createDome } from '../../core/outside.js';
import { createPainter } from '../../core/painter.js';
import { scatter, treeGeometry } from '../../core/greenery.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';

const TAU=Math.PI*2;
export const MINE_PATH=[[-5,-80],[-4.4,-15],[-4.4,-6],[-4.4,7],[-2.5,17],[3,45],[7,80]];
export const mineGround=(x,z)=>Math.hypot(x,z)<13?0:Math.max(0,.4*Math.sin(x*.16)*Math.cos(z*.14));
const CRYSTALS=[0x88d5dc,0xbf9be2,0xebc782,0x83c0a0,0x9caedb];

// One six-sided crystal with a pointed termination; its proportions and colors
// are varied as instances in the valley, mine face and ore piles.
export function crystalGeometry(THREE){
  const pos=[],n=6;
  const at=(i,y,r)=>[Math.sin(i/n*TAU)*r,y,Math.cos(i/n*TAU)*r];
  for(let i=0;i<n;i++){
    const a=at(i,0,.88),b=at(i+1,0,.88),c=at(i,.72,1),d=at(i+1,.72,1);
    pos.push(...a,...b,...c,...b,...d,...c,...c,...d,0,1,0,0,0,0,...b,...a);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();return geo;
}

export function createMineValley(THREE,scene,kit){
  const {mesh,matte,box,round,facet}=kit;
  const root=addGroup(THREE,scene,'Crystal mine valley');
  createDome(THREE,scene,{above:0x83b9df,horizon:0xdbe5d5,below:0x9caf9c});
  root.add(createPatternGround(THREE,{name:'Mine valley ground',size:220,segments:130,height:mineGround,tint(x,z,h){
    const r=Math.hypot(x,z),path=distanceToPath(MINE_PATH,x,z)<1.55,quarry=r<6.8||Math.abs(x)<5&&z<0&&z>-13;
    return(path?[0xc6ac86,0xb79e7e,0xc8b191,0xb59a7c]:quarry?[0xb7ad97,0xc3b79d,0xb1a691,0xc9bfa7]:[0x819b69,0x8aa56c,0x759460,0x92a976])[Math.floor(h*4)];
  }}));
  const groups=new Map(),dummy=new THREE.Object3D(),color=new THREE.Color();
  function put(name,geo,t,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
    let g=groups.get(name);if(!g){g={geo,items:[]};groups.set(name,g);}
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
    g.items.push({matrix:dummy.matrix.clone(),t});
  }
  const cone=new THREE.ConeGeometry(1,1,8),crystal=crystalGeometry(THREE);
  const pines=[];
  for(let i=0;i<190;i++){
    const a=i*2.39996,r=14+(i*13%47),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(distanceToPath(MINE_PATH,x,z)<2.5||Math.abs(x)<9&&z<-9&&z>-22)continue;
    const h=5.2+(i%6)*.75;pines.push([x,mineGround(x,z)-.05,z,h*.95,h,h*.95,i*.5,[0xffffff,0xe6efd6,0xd3e2cf][i%3]]);
  }
  scatter(THREE,root,treeGeometry(THREE,'pine',{greens:[0x3f6a4a,0x568259,0x74a067]}),'Valley pines',pines,{painted:true});
  mineYard(THREE,root,kit);
  // Distant rocky mountains with pale ridge caps instead of a flat backing image.
  for(let i=0;i<25;i++){
    const a=i*TAU/25,r=65+i%3*7,h=12+i%6*2.6,x=Math.cos(a)*r,z=Math.sin(a)*r;
    put('Mountain slopes',facet,[0x8fa9ab,0x859da3,0xa1b6b1][i%3],x,3,z,15+i%4*3,h,15+i%3*3,0,a,0);
    if(i%3!==1)put('Mountain pale summits',facet,0xcdd9d2,x,3+h*.66,z,5.0,h*.36,5.2,0,a,0);
  }
  for(let i=0;i<12;i++){const a=i*TAU/12;for(let j=0;j<4;j++)put('Valley clouds',round,0xf5eee0,Math.cos(a)*54+(j-1.5)*2.1,22+i%4*3+Math.sin(j)*.6,Math.sin(a)*54,2.6,1.05,1.65);}
  for(let i=0;i<220;i++){
    const a=i*2.39996,r=7.0+i%40*.23,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(distanceToPath(MINE_PATH,x,z)<1.7||Math.abs(x)<6&&z<-7)continue;
    const k=.5+hash2(x,z)*.6,y=mineGround(x,z);
    put('Valley stones',facet,[0xa5a69a,0x8d9b94,0xaaa393][i%3],x,y+.12,z,.3*k,.24*k,.38*k,0,a,0);
    for(let j=0;j<3;j++){const b=a+j*2.3;put('Valley meadow grass',cone,[0x73945b,0x88ab66,0x63865c][j],x+.16*Math.sin(b),y+.17*k,z+.16*Math.cos(b),.048*k,.35*k,.048*k,.12,b,.17);}
  }
  // Tall mine cliff well beyond the 360-degree play camera. An opening is left
  // between the side rock masses so the timber entrance has true depth.
  const rock=[0x8e9290,0xa3a39a,0x747f81,0xb0ada0];
  for(const s of [-1,1]){
    for(let i=0;i<12;i++){const x=s*(4.0+i%4*1.65),z=-14.3-(i%3)*2.1,y=1.55+(i%4)*.43;
      put('Mine cliff rocks',facet,rock[i%4],x,y,z,2.15+(i%3)*.43,3.2+(i%4)*.8,2.6,0,i*.83,s*.12);}
    for(let j=0;j<7;j++){const x=s*(2.2+j*.36),z=-12.0-j*.36;
      put('Mine entrance stones',facet,rock[j%4],x,.52+j*.41,z,.82,.76,.82,0,j*.7,s*.2);}
  }
  for(let i=0;i<10;i++)put('Mine roof rocks',facet,rock[i%4],-5.5+i*1.22,4.65+(i%3)*.45,-15,2.1,2.25,2.9,0,i*.70,0);
  const mine=addGroup(THREE,root,'Crystal mine entrance',0,0,-13.2);
  // Inside surfaces are three-dimensional and the black tunnel recedes beyond the frames.
  const b=(t,x,y,z,sx,sy,sz,p=mine)=>mesh(box,matte(t),x,y,z,sx,sy,sz,p);
  b(0x4e5a62,0,1.65,-4.1,4.0,3.30,.25);b(0x626b6d,-2.03,1.65,-2.2,.32,3.3,4.4);b(0x626b6d,2.03,1.65,-2.2,.32,3.3,4.4);
  b(0x687278,0,3.35,-2.2,4.42,.35,4.4);
  const beam=0x76563e,trim=0xa48158;
  for(const z of [.05,-1.60,-3.25]){
    for(const s of [-1,1]){b(beam,s*1.90,1.68,z,.37,3.36,.44);b(trim,s*1.90,.19,z,.46,.33,.48);b(0x594b43,s*1.90,3.10,z,.46,.12,.50);}
    b(beam,0,3.35,z,4.25,.38,.46);
    for(const s of [-1,1])b(trim,s*1.57,2.91,z,.19,.85,.30).rotation.z=-s*.72;
  }
  for(const s of [-1,1]){
    const lamp=addGroup(THREE,mine,'Mine entrance lantern',s*1.52,2.28,.35);
    b(0x765f4b,0,-.22,0,.31,.07,.31,lamp);b(0x765f4b,0,.15,0,.31,.07,.31,lamp);
    mesh(box,new THREE.MeshBasicMaterial({color:0xffd68e}),0,-.03,0,.21,.28,.21,lamp);
    for(const x of [-.13,.13])for(const z of [-.13,.13])b(0x765f4b,x,-.03,z,.036,.38,.036,lamp);
  }
  const light=new THREE.PointLight(0xffcf85,4,12);light.position.set(0,2.2,-.8);mine.add(light);
  for(let i=0;i<36;i++){const s=i%2?1:-1,x=s*(1.28+hash2(i,1)*.37),z=-13.7-(i%7)*.45,y=.10+(i%3)*.30;
    put('Tunnel crystal veins',crystal,CRYSTALS[i%5],x,y,z,.16+(i%3)*.06,.40+(i%5)*.09,.16+(i%3)*.06,0,i*.7,s*.24);}
  for(let i=0;i<8;i++){const a=i*TAU/8+.25,x=Math.cos(a)*8.6,z=Math.sin(a)*8.6;if(Math.abs(x+4.4)<1.2)continue;
    put('Surface ore boulders',facet,rock[i%4],x,.31,z,.85,.61,.70,0,a,0);
    for(let j=0;j<5;j++)put('Surface ore crystals',crystal,CRYSTALS[(i+j)%5],x+.22*Math.sin(j*2.4),.47,z+.22*Math.cos(j*2.4),.15+.025*j,.38+.05*j,.15+.025*j,.18,j*.7,.12);}
  for(const [name,{geo,items}] of groups){const inst=new THREE.InstancedMesh(geo,matte(0xffffff),items.length);inst.name=name;items.forEach(({matrix,t},i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,color.set(t));});root.add(inst);}
  return root;
}

/** The yard: barrels, crates of crystals, a winch over a well, a signboard, lantern posts, flowers. One painted mesh. */
function mineYard(THREE,root,kit){
  const paint=createPainter(THREE),block=new THREE.BoxGeometry(1,1,1),rod=new THREE.CylinderGeometry(.5,.5,1,10),barrel=new THREE.LatheGeometry([[0,0],[.3,0],[.37,.25],[.39,.45],[.37,.65],[.3,.9],[0,.9]].map(p=>new THREE.Vector2(...p)),14),gem=crystalGeometry(THREE),ball=new THREE.IcosahedronGeometry(1,0),wood=[0x9a7450,0x8a6646,0xab845c];
  for(const [x,z,s] of [[6.1,-5.2,1],[6.9,-4.6,1.05],[6.55,-5.7,.9],[-8.6,3.9,1],[-8.9,2.9,.95]]){paint.add(barrel,wood[Math.round(x*3)&1],{at:[x,0,z],scale:[s,s,s]});for(const y of [.2,.68])paint.add(rod,0x5d6669,{at:[x,y*s,z],scale:[.77*s,.05,.77*s]});}
  for(const [x,z,turn,n] of [[7.9,-2.2,.3,0],[8.1,-.9,-.2,2],[-8.3,-3.4,.5,1],[7.6,4.6,.8,3],[-7.9,6.1,-.4,4]]){
    for(const q of [-1,1]){for(const y of [.14,.36,.58]){paint.add(block,wood[(n+y*10)%3|0],{at:[x+q*.42*Math.sin(turn),y,z+q*.42*Math.cos(turn)],turn:[0,turn,0],scale:[1.1,.18,.07]});paint.add(block,wood[(n+1)%3],{at:[x+q*.53*Math.cos(turn),y,z-q*.53*Math.sin(turn)],turn:[0,turn,0],scale:[.07,.18,.86]});}}
    for(let i=0;i<9;i++)paint.add(gem,CRYSTALS[(i+n)%5],{at:[x+.33*Math.sin(i*2.4)*(i%3)/2,.35,z+.28*Math.cos(i*2.4)*(i%3)/2],turn:[.3*Math.sin(i),i,.3*Math.cos(i)],scale:[.13,.42+.06*(i%4),.13]});
  }
  // A winch with a bucket, and the mine's signboard: a pickaxe and a crystal.
  for(const q of [-1,1])paint.add(block,wood[1],{at:[-9.4+q*.8,1,-.6],scale:[.16,2,.16]});paint.add(rod,wood[2],{at:[-9.4,1.9,-.6],turn:[0,0,Math.PI/2],scale:[.2,1.9,.2]});paint.add(rod,0xd9c393,{at:[-9.4,1.4,-.6],scale:[.04,1,.04]});paint.add(rod,wood[0],{at:[-9.4,.75,-.6],scale:[.5,.45,.5]});for(let i=0;i<12;i++)paint.add(ball,[0xa5a69a,0x8d9b94][i%2],{at:[-9.4+.95*Math.sin(i*TAU/12),.2,-.6+.95*Math.cos(i*TAU/12)],turn:[i,i,0],scale:[.28,.24,.28]});
  for(const q of [-1,1])paint.add(block,wood[1],{at:[4.9+q*.7,1.1,-9.4],scale:[.14,2.2,.14]});paint.add(block,wood[2],{at:[4.9,1.75,-9.32],scale:[1.8,.85,.1]});paint.add(rod,0x6f5136,{at:[4.65,1.72,-9.24],turn:[0,0,-.6],scale:[.07,.62,.05]});paint.add(block,0x8b989b,{at:[4.85,1.98,-9.23],turn:[0,0,-.6],scale:[.5,.09,.06]});paint.add(gem,0x8ad4dc,{at:[5.35,1.48,-9.26],scale:[.13,.5,.05]});
  // Mountain flowers in drifts between the stones.
  for(let i=0;i<110;i++){const a=i*2.39996,r=7.6+(i*7%30)*.16,x=Math.cos(a)*r,z=Math.sin(a)*r;if(distanceToPath(MINE_PATH,x,z)<1.9||Math.abs(x)<5.5&&z<-6)continue;const h=.24+.1*hash2(x,z),c=[0xf3c9dc,0xf7e7a8,0xb9b6ea,0xf3f0e6][i%4];paint.add(rod,0x6f9a52,{at:[x,h/2,z],scale:[.02,h,.02]});for(let j=0;j<4;j++)paint.add(ball,c,{at:[x+.05*Math.cos(j*TAU/4),h,z+.05*Math.sin(j*TAU/4)],scale:[.045,.022,.045]});paint.add(ball,0xe9b94e,{at:[x,h+.018,z],scale:[.026,.02,.026]});}
  return paint.mesh('Mine yard props',root,{flatShading:true});
}

export function createOreStation(THREE,scene,kit,{id,x,z,color=0x8ad4dc,yaw=0,sound}){
  const {mesh,matte,facet}=kit,object=addGroup(THREE,scene,id,x,0,z,yaw);
  mesh(facet,matte(0x8d9896),0,.28,0,.72,.57,.59,object);
  mesh(facet,matte(0xadb3a9),-.24,.27,.30,.35,.32,.36,object);
  const gems=addGroup(THREE,object,id+' gems',0,.43,0),geo=crystalGeometry(THREE);
  for(let i=0;i<8;i++){const a=i*2.39,r=.10+(i%3)*.13;mesh(geo,matte(i%3===0?CRYSTALS[(i+1)%5]:color),r*Math.sin(a),0,r*Math.cos(a),.12+(i%3)*.045,.29+(i%4)*.10,.12+(i%3)*.045,gems).rotation.set(.12*Math.sin(a),a,.21*Math.cos(a));}
  const sparkles=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.047,0),new THREE.MeshBasicMaterial({color:0xffe3a1}),14);sparkles.name=id+' sparks';sparkles.frustumCulled=false;object.add(sparkles);
  const hit=createHitBox(THREE,object,{radius:.69,y:.55}),dummy=new THREE.Object3D();
  let time=0,react=4,amount=0;
  return{id,object,hit,onTap(){react=0;sound('gem');},reset(){time=amount=0;react=4;},update(dt,work=0){
    time+=dt;react+=dt;const k=Math.max(work*.65,hold(react,[0,1.55],.6));amount+=Math.max(-dt*2,Math.min(dt*2,k-amount));
    sparkles.visible=amount>.04;
    for(let i=0;i<14;i++){const u=(time*.83+i/14)%1,a=i*2.4;dummy.position.set(Math.cos(a)*u*.76,.60+Math.sin(u*Math.PI)*.66,Math.sin(a)*u*.65);dummy.scale.setScalar(amount*(1-u));dummy.updateMatrix();sparkles.setMatrixAt(i,dummy.matrix);}sparkles.instanceMatrix.needsUpdate=true;
  }};
}

export function createMineCart(THREE,scene,kit,sound){
  const {mesh,matte,box}=kit,root=addGroup(THREE,scene,'Mining railway',-4.85,0,-.7);
  const wood=matte(0x86674b),iron=matte(0x78858b),rail=matte(0xa8b5b5),dark=matte(0x4d5a61);
  for(let i=0;i<32;i++)mesh(box,wood,0,.045,-7.2+i*.47,1.32,.10,.20,root);
  for(const s of [-1,1])mesh(box,rail,s*.46,.111,0,.075,.10,14.8,root);
  // Continue the track from the loading area into the actual tunnel.
  const route=[[0,-7.4],[.28,-8.4],[1.3,-9.65],[3.1,-11.15],[4.5,-12.1],[4.85,-13.0],[4.85,-16.1]];
  for(let i=1;i<route.length;i++){
    const [ax,az]=route[i-1],[bx,bz]=route[i],dx=bx-ax,dz=bz-az;
    const length=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
    const steps=Math.ceil(length/.46);
    for(let k=0;k<steps;k++){
      const t=(k+.5)/steps;
      mesh(box,wood,ax+dx*t,.045,az+dz*t,1.32,.10,.20,root).rotation.y=yaw;
    }
    for(const side of [-1,1])mesh(box,rail,(ax+bx)/2+side*.46*Math.cos(yaw),.111,(az+bz)/2-side*.46*Math.sin(yaw),.075,.10,length-.008,root).rotation.y=yaw;
  }
  const cart=addGroup(THREE,root,'Crystal mine cart',0,0,-.9),body=addGroup(THREE,cart,'Ore cart body',0,.48,0);
  mesh(box,iron,0,-.18,0,1.14,.17,1.53,body);
  for(const s of [-1,1]){
    mesh(box,dark,s*.51,.18,0,.13,.65,1.44,body).rotation.z=-s*.14;
    mesh(box,dark,0,.18,s*.70,1.15,.65,.12,body).rotation.x=s*.12;
    mesh(box,rail,s*.56,.48,0,.11,.10,1.53,body);
  }
  for(const s of [-1,1]){mesh(box,rail,0,.48,s*.74,1.18,.10,.10,body);for(const z of [-.49,.49])mesh(box,rail,s*.58,.15,z,.09,.54,.085,body);}
  const wheels=[];
  for(const x of [-.49,.49])for(const z of [-.50,.50]){
    const wheel=addGroup(THREE,cart,'Cart wheel',x,.22,z);wheels.push(wheel);
    mesh(new THREE.CylinderGeometry(.22,.22,.105,14),dark,0,0,0,1,1,1,wheel).rotation.z=Math.PI/2;
    mesh(new THREE.CylinderGeometry(.11,.11,.115,12),rail,0,0,0,1,1,1,wheel).rotation.z=Math.PI/2;
  }
  const geo=crystalGeometry(THREE);
  for(let i=0;i<12;i++){const a=i*2.4;mesh(geo,matte(CRYSTALS[i%5]),Math.sin(a)*.31,.15+((i%3)*.055),Math.cos(a)*.47,.13+(i%3)*.045,.31+(i%4)*.11,.13+(i%3)*.045,body).rotation.set(.28*Math.sin(a),a,.24*Math.cos(a));}
  const hit=createHitBox(THREE,cart,{radius:.9,y:.6});let time=4,travel=0,roll=0;
  return{id:'mine-cart',object:cart,hit,onTap(){time=0;sound('cart');},reset(){time=4;travel=roll=0;cart.position.z=-.9;wheels.forEach(w=>w.rotation.x=0);},update(dt,story=0){
    time+=dt;const want=Math.max(story,hold(time,[0,1.65],.65)),prior=travel;travel+=Math.max(-dt*.55,Math.min(dt*.55,want-travel));
    cart.position.z=-.9+3.0*travel;roll+=(travel-prior)*3.0/.22;wheels.forEach(w=>w.rotation.x=roll);
  }};
}

export function createSortingBench(THREE,scene,kit,sound){
  const {mesh,box,matte}=kit,object=addGroup(THREE,scene,'Crystal sorting bench',1.05,0,1.35,.08),wood=matte(0x987956),dark=matte(0x745c48);
  mesh(box,wood,0,.69,0,1.65,.14,.85,object);for(const s of [-1,1])for(const t of [-1,1])mesh(box,dark,s*.69,.31,t*.32,.14,.62,.14,object);
  for(const s of [-1,1])mesh(box,dark,s*.49,.81,0,.70,.07,.68,object);
  const geo=crystalGeometry(THREE),gems=[];
  for(let i=0;i<8;i++){const m=mesh(geo,matte(CRYSTALS[i%5]),-.55+i%4*.35,.85,-.19+Math.floor(i/4)*.36,.10,.24+(i%3)*.08,.10,object);m.name='Sorted gem '+i;gems.push(m);}
  const hit=createHitBox(THREE,object,{radius:.88,y:.7});let time=0,react=4,amount=0;
  return{id:'sorting-bench',object,hit,onTap(){react=0;sound('gem');},reset(){time=amount=0;react=4;},update(dt,work=0){time+=dt;react+=dt;const want=Math.max(.55*work,hold(react,[0,1.5],.6));amount+=Math.max(-dt*2,Math.min(dt*2,want-amount));gems.forEach((m,i)=>{m.position.y=.85+.18*amount*Math.max(0,Math.sin(time*5+i*.7));m.rotation.y=.35*amount*Math.sin(time*2+i);});}};
}
