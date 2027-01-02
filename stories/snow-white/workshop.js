import { addGroup } from '../../core/geometry.js';
import { wallWithHoles } from '../../core/outside.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createPainter } from '../../core/painter.js';
import { createAppleBasket,createMagicApple } from './disguised-queen.js';

const TAU=Math.PI*2;
export const WORKSHOP={halfWidth:5.0,back:-4.65,front:4.65,height:5.7};
export const workshopGround=()=>.10;
export const POT={x:.68,z:-.20,y:1.02};
export const BASKET={x:2.74,z:.48,y:1.08};

// Hidden stone chamber with a real ceiling, high window and complete cutaway
// outline. The castle towers visible through the window are original geometry.
export function createWorkshopRoom(THREE,scene,kit,sound){
  const {mesh,box,round,matte}=kit,{halfWidth:X,back:B,front:F,height:H}=WORKSHOP;
  const root=addGroup(THREE,scene,'Queen secret workshop',.0013,.0008,.0017);
  const b=(t,x,y,z,sx,sy,sz,p=root)=>mesh(box,matte(t),x,y,z,sx,sy,sz,p);
  const stone=0x737785,trim=0x93929a,wood=0x765d48,edge=0x9c7a54,iron=0x4e505a;
  b(0x686b72,0,-.12,0,2*X,.24,F-B);
  for(let i=0;i<12;i++)for(let j=0;j<12;j++)b([0x999698,0xa4a19e,0x8d9196][(i*7+j*5)%3],-X+(i+.5)*X/6,.012,B+(j+.5)*(F-B)/12,X/6-.024,.027,(F-B)/12-.024);
  const own={box:(...args)=>b(...args)};
  wallWithHoles(own,stone,'x',{at:B,from:-X,to:X,height:H,holes:[{c:-.15,y:3.75,w:1.70,h:2.05}]});
  for(const s of [-1,1])b(stone,s*X,H/2,0,.32,H,F-B);
  b(0x8b8792,0,H+.13,0,2*X+.20,.26,F-B+.2);
  for(const y of [.20,1.12,5.36]){
    b(trim,0,y,B+.24,2*X,.14,.17);
    for(const s of [-1,1])b(trim,s*(X-.22),y,0,.16,.14,F-B);
  }
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
    const x=-4.4+i*1.46+(j%2)*.22,y=1.5+j*.78;
    if(Math.abs(x+.15)<1.25&&y>2.4)continue;
    b(0x85858e,x,y,B+.20,1.05,.045,.026);
  }
  for(const x of [-4.35,-1.58,1.28,4.35]){
    b(0x71727b,x,H/2,B+.23,.25,H,.22);b(trim,x,.30,B+.25,.43,.28,.35);b(trim,x,H-.30,B+.25,.43,.28,.35);
  }
  for(const x of [-1.05,-.15,.75])b(trim,x,3.75,B+.25,.105,2.22,.15);
  for(const y of [2.62,3.75,4.85])b(trim,-.15,y,B+.25,1.90,.105,.15);
  b(trim,-.15,2.60,B+.42,2.12,.16,.51);
  // Silhouettes beyond the window, lit by a late-evening sky.
  for(const [x,z,h] of [[-2,-8,4.4],[.72,-10,5.6],[3,-9,3.7]]){
    b(0x667689,x,h/2,z,1.3,h,1.25);
    b(0x7c8794,x,h,z,1.55,.22,1.48);
    for(const s of [-1,1])b(0x7c8794,x+s*.57,h+.24,z,.32,.40,1.45);
    b(0x394b68,x,h-.80,z+.64,.26,.52,.035);
  }
  const moon=mesh(round,new THREE.MeshBasicMaterial({color:0xe8dfbf}),.42,6.4,-13,.60,.60,.10,root);moon.name='Moon beyond the workshop';
  const lines=[];
  for(const [x,y,w,h] of [[0,H/2,2*X,H],[0,1.5,1.7,3.0],[-3.4,3.2,1.3,1.7],[3.4,3.2,1.3,1.7]]){
    const a=[x-w/2,y-h/2,F],c=[x+w/2,y-h/2,F],d=[x+w/2,y+h/2,F],e=[x-w/2,y+h/2,F];
    lines.push(...a,...c,...c,...d,...d,...e,...e,...a);
  }
  const wire=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(lines,3)),new THREE.LineBasicMaterial({color:0x9a9dac,transparent:true,opacity:.28}));
  wire.name='Workshop front wall wireframe';root.add(wire);
  // Back shelf, rolled scrolls and mysterious decorative glass vessels.
  for(const x of [-3.45,3.25]){
    for(const s of [-1,1])b(wood,x+s*1.02,1.72,B+.55,.16,3.44,.72);
    for(const y of [.32,1.35,2.38,3.45])b(edge,x,y,B+.54,2.20,.13,.76);
    for(let row=0;row<3;row++)for(let j=0;j<5;j++){
      const xx=x-.78+j*.39,yy=.49+row*1.03,zz=B+.61,t=[0x86abb0,0xb9a479,0x7f80a6,0x94ac89][(j+row)%4];
      if((j+row)%3===0){b([0x7b5360,0x526e71,0x8b785b][j%3],xx,yy+.18,zz,.20,.36,.28);b(0xc0a375,xx,yy+.27,zz+.145,.19,.025,.017);}
      else{mesh(round,matte(t),xx,yy+.14,zz,.12,.17,.115,root);mesh(new THREE.CylinderGeometry(.045,.057,.13,9),matte(t),xx,yy+.32,zz,1,1,1,root);b(wood,xx,yy+.405,zz,.09,.075,.085);}
    }
  }
  const desk=addGroup(THREE,root,'Workshop study desk',-3.12,0,-1.26);
  b(wood,0,.91,0,2.07,.18,.99,desk);
  for(const s of [-1,1])for(const t of [-1,1])b(wood,s*.87,.45,t*.40,.13,.90,.13,desk);
  b(iron,0,.58,0,1.75,.13,.11,desk);
  const book=addGroup(THREE,desk,'Magic storybook',-.22,1.05,.13);
  for(const s of [-1,1]){
    b(0x77576e,s*.21,0,0,.43,.055,.52,book);
    b(0xe3ccaa,s*.21,.055,0,.40,.064,.48,book).rotation.z=s*.08;
    for(let j=0;j<4;j++)b(0x928976,s*.21,.096,-.14+j*.075,.29,.006,.014,book).rotation.z=s*.08;
  }
  b(edge,0,.045,0,.035,.10,.51,book);
  const bookHit=createHitBox(THREE,book,{radius:.55,y:.1});
  let age=4,amount=0,time=0;
  const bookTarget={id:'workshop-book',object:book,hit:bookHit,onTap(){age=0;sound('mirror');},reset(){age=4;amount=time=0;book.rotation.y=0;},update(dt){age+=dt;time+=dt;const k=hold(age,[0,1.5],.7);amount+=Math.max(-dt*1.8,Math.min(dt*1.8,k-amount));book.rotation.y=.18*amount*Math.sin(time*3);}};
  for(const x of [-.80,.85]){
    b(edge,x,1.05,-.25,.19,.09,.19,desk);
    b(0xe1d0ab,x,1.22,-.25,.08,.33,.08,desk);
    mesh(round,new THREE.MeshBasicMaterial({color:0xffce76}),x,1.43,-.25,.04,.085,.04,desk);
  }
  // Side table for the woven basket and the final magical apple.
  const stand=addGroup(THREE,root,'Apple basket stand',BASKET.x,0,BASKET.z);
  b(wood,0,.88,0,1.26,.18,1.28,stand);for(const s of [-1,1])for(const t of [-1,1])b(wood,s*.49,.43,t*.50,.15,.86,.15,stand);
  b(edge,0,.42,0,1.10,.11,.16,stand);
  const basket=createAppleBasket(THREE,kit,stand,{y:1.0});
  // A round rug with a star, a chart of the night sky, herbs on a rail, crystals: one painted mesh.
  const paint=createPainter(THREE),disc=new THREE.CylinderGeometry(1,1,1,40),gem=new THREE.OctahedronGeometry(1,0),rod=new THREE.CylinderGeometry(.5,.5,1,7),spike=new THREE.ConeGeometry(1,1,7);
  for(const [r,c,y] of [[1.62,0x4a3560,.03],[1.52,0xc9a25a,.034],[1.44,0x6a4a80,.038],[.95,0xc9a25a,.042],[.9,0x59406e,.046]])paint.add(disc,c,{at:[-.86,y,-.1],scale:[r,.012,r]});
  for(let i=0;i<16;i++){const a=i*TAU/16;paint.add(gem,i%2?0xe5c47a:0xb58fce,{at:[-.86+1.2*Math.sin(a),.05,-.1+1.2*Math.cos(a)],turn:[0,a,0],scale:[.05,.008,i%2?.13:.08]});}
  paint.add(disc,0xc9a25a,{at:[-X+.19,3.3,.4],turn:[0,0,Math.PI/2],scale:[.86,.05,.86]});paint.add(disc,0x2c3660,{at:[-X+.22,3.3,.4],turn:[0,0,Math.PI/2],scale:[.79,.05,.79]});
  for(let i=0;i<22;i++){const a=i*2.4,r=.13*Math.sqrt(i)*1.15;paint.add(gem,i%4?0xf4e6b4:0x9cc7e8,{at:[-X+.26,3.3+r*Math.cos(a),.4+r*Math.sin(a)],scale:[.02,.03+.02*(i%3),.03+.02*(i%3)]});}
  paint.add(rod,0x5d4a3c,{at:[X-.5,3.75,1.1],turn:[Math.PI/2,0,0],scale:[.06,2.6,.06]});
  for(let i=0;i<8;i++){const z=.0+i*.31;paint.add(rod,0xc7ad7b,{at:[X-.5,3.62,z],scale:[.02,.24,.02]});for(let j=0;j<7;j++)paint.add(spike,[0x7f9a5d,0xa590c4,0xb8864f][i%3],{at:[X-.5+.06*Math.cos(j),3.36,z+.06*Math.sin(j)],turn:[.25*Math.sin(j),0,.25*Math.cos(j)],scale:[.04,.36,.04]});}
  for(let i=0;i<9;i++){const a=i*2.4;paint.add(gem,[0x8fc8d4,0xb58fd6,0xe0b4c8][i%3],{at:[3.9+.3*Math.sin(a)*(i%3)/2,.2+.05*(i%4),-2.6+.3*Math.cos(a)*(i%3)/2],turn:[.3*Math.sin(a),a,.3*Math.cos(a)],scale:[.1,.3+.07*(i%4),.1]});}
  paint.mesh('Workshop treasures',root,{flatShading:true});
  return {root,book:bookTarget,basket};
}

/** A little talking hand mirror on a stand; while it speaks (`show` 0..1) a small painted Snow White appears in the glass. */
export const MIRROR_SPOT={x:-2.75,z:.95};
export function createHandMirror(THREE,scene,kit,sound){
  const {mesh,matte,round}=kit,object=addGroup(THREE,scene,'Talking hand mirror',MIRROR_SPOT.x,0,MIRROR_SPOT.z,.75),brass=matte(0xd3a552);
  mesh(new THREE.LatheGeometry([[.34,0],[.34,.06],[.14,.14],[.06,.3],[.1,.55],[.05,.8],[.07,1.02],[.2,1.1],[.2,1.15],[0,1.15]].map(p=>new THREE.Vector2(...p)),18),matte(0x6a4a5c),0,0,0,1,1,1,object);
  const glass=addGroup(THREE,object,'Hand mirror glass',0,1.66,0);glass.rotation.x=-.08;
  mesh(new THREE.CylinderGeometry(.035,.05,.34,10),brass,0,-.42,0,1,1,1,glass);mesh(new THREE.TorusGeometry(.33,.05,8,30),brass,0,0,0,.85,1,1,glass);for(let i=0;i<7;i++){const a=(i-3)*.42;mesh(round,matte(i%2?0x3f9a88:0xd3a552),Math.sin(a)*.33,Math.cos(a)*.38,0,.04,.05,.035,glass);}
  const light=new THREE.MeshBasicMaterial({color:0x9fb9cc}),face=mesh(new THREE.CircleGeometry(.31,28),light,0,0,.012,.85,1,1,glass);face.name='Hand mirror light';
  const paint=createPainter(THREE),ball=new THREE.IcosahedronGeometry(1,2),dot=(c,x,y,z,sx,sy=sx)=>paint.add(ball,c,{at:[x,y,z],scale:[sx,sy,.008]});
  dot(0x2b2329,0,.01,0,.15,.17);for(const s of [-1,1])dot(0x2b2329,s*.1,-.09,0,.06,.13);dot(0x982f4e,0,-.22,.002,.16,.08);dot(0xf8e2d0,0,-.01,.006,.105,.125);dot(0x2b2329,0,.1,.01,.1,.045);for(const s of [-1,1]){dot(0x4a342c,s*.042,.0,.014,.014,.02);}dot(0xc23644,0,-.065,.014,.03,.011);for(let i=0;i<5;i++)dot(0xe9b94e,(i-2)*.045,.15-.008*(i-2)**2,.014,.014,.026);
  const portrait=paint.mesh('Snow White in the hand mirror',glass);portrait.position.z=.02;
  const hit=createHitBox(THREE,object,{radius:.6,y:1.5}),cold=new THREE.Color(0x9fb9cc),warm=new THREE.Color(0xfff0c4);let time=0,tap=4,blend=0;
  return{id:'hand-mirror',object,hit,onTap(){tap=0;sound('oracle');},reset(){time=blend=0;tap=4;portrait.visible=false;},update(dt,show=0){
    time+=dt;tap+=dt;const want=Math.max(show,hold(tap,[0,2],.6));blend+=Math.max(-dt*1.6,Math.min(dt*1.6,want-blend));
    light.color.copy(cold).lerp(warm,blend*(.85+.15*Math.sin(time*5)));portrait.visible=blend>.12;portrait.scale.setScalar(Math.max(.01,blend));glass.rotation.z=.05*blend*Math.sin(time*3);
  }};
}

export function createWorkshopCauldron(THREE,scene,kit,sound){
  const {mesh,matte,round,box}=kit,object=addGroup(THREE,scene,'Magic cauldron',POT.x,0,POT.z);
  const dark=matte(0x46565f),metal=matte(0x6e7d83),copper=matte(0xb28a60);
  mesh(new THREE.CylinderGeometry(.75,.80,.10,20),matte(0x8c8179),0,.075,0,1,1,1,object);
  for(let i=0;i<3;i++){const a=i*TAU/3;mesh(box,dark,.42*Math.sin(a),.24,.42*Math.cos(a),.16,.36,.16,object);}
  const potGeo=new THREE.LatheGeometry([[0,.29],[.31,.29],[.57,.45],[.65,.67],[.59,.87],[.52,1.03],[.45,1.03],[.50,.84],[.54,.66],[.43,.44],[0,.37]].map(p=>new THREE.Vector2(...p)),24);
  mesh(potGeo,dark,0,0,0,1,1,1,object);
  mesh(new THREE.TorusGeometry(.53,.067,8,28),metal,0,1.04,0,1,1,1,object).rotation.x=Math.PI/2;
  for(const s of [-1,1])mesh(new THREE.TorusGeometry(.18,.043,7,18),copper,s*.64,.83,0,1,1,1,object).rotation.y=Math.PI/2;
  const liquidMat=new THREE.MeshBasicMaterial({color:0x82cbb6}),liquid=mesh(new THREE.CylinderGeometry(.485,.485,.026,28),liquidMat,0,.998,0,1,1,1,object);liquid.name='Cauldron magic surface';
  const ladle=addGroup(THREE,object,'Cauldron ladle',0,1,0),pole=addGroup(THREE,ladle,'Ladle pole',.2,0,0);pole.rotation.z=-.42;mesh(new THREE.CylinderGeometry(.024,.03,1.05,8),matte(0x9a744e),0,.5,0,1,1,1,pole);mesh(round,matte(0xb28a60),0,1.03,0,.045,.045,.045,pole);
  const fire=addGroup(THREE,object,'Cauldron flames',0,.12,0),flames=[];
  for(let i=0;i<6;i++){const a=i*TAU/6;const f=mesh(new THREE.ConeGeometry(.13,.26,6),new THREE.MeshBasicMaterial({color:i%2?0xffcd79:0xd99166}),.31*Math.sin(a),.15,.31*Math.cos(a),1,1,1,fire);f.name='Cauldron flame '+i;flames.push(f);}
  const light=new THREE.PointLight(0x8edbc4,1.65,5);light.position.set(0,1.28,0);object.add(light);
  const bubbles=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.075,1),new THREE.MeshBasicMaterial({color:0xa5e4d4,transparent:true,opacity:.70,depthWrite:false}),24);
  bubbles.name='Cauldron rising bubbles';bubbles.frustumCulled=false;object.add(bubbles);
  const sparks=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.052,0),new THREE.MeshBasicMaterial({color:0xe1c3ff}),22);sparks.name='Cauldron magic sparks';sparks.frustumCulled=false;object.add(sparks);
  const dummy=new THREE.Object3D(),hit=createHitBox(THREE,object,{radius:.80,y:.73});let time=0,tap=4,blend=0;
  return{id:'magic-cauldron',object,hit,onTap(){tap=0;sound('mirror');},reset(){time=blend=0;tap=4;ladle.rotation.y=2.4;},update(dt,magic=0,stir=0){
    time+=dt;tap+=dt;ladle.rotation.y-=dt*2.2*Math.max(stir,.6*blend);const want=Math.max(magic,hold(tap,[0,1.5],.7));blend+=Math.max(-dt*1.9,Math.min(dt*1.9,want-blend));
    liquidMat.color.setRGB(.28+.31*blend,.60+.15*blend,.49+.35*blend);
    light.intensity=1.3+2.4*blend;
    flames.forEach((m,i)=>{m.scale.y=.85+.18*Math.sin(time*5+i)+.15*blend;m.rotation.z=.07*Math.sin(time*3+i);});
    for(let i=0;i<24;i++){const u=(time*.55+i/24)%1,a=i*2.4+time*.4,r=.12+.27*(i%5)/4;dummy.position.set(Math.cos(a)*r,1.015+u*(.32+1.05*blend),Math.sin(a)*r);dummy.scale.setScalar((.45+.6*blend)*Math.sin(Math.PI*u));dummy.updateMatrix();bubbles.setMatrixAt(i,dummy.matrix);}
    sparks.visible=blend>.025;
    for(let i=0;i<22;i++){const u=(time*.46+i/22)%1,a=i*2.4+time*1.4,r=.23+.54*u;dummy.position.set(Math.sin(a)*r,1.05+u*1.35,Math.cos(a)*r);dummy.scale.setScalar(blend*(1-u));dummy.updateMatrix();sparks.setMatrixAt(i,dummy.matrix);}
    bubbles.instanceMatrix.needsUpdate=sparks.instanceMatrix.needsUpdate=true;
  }};
}

export function createWorkshopApple(THREE,scene,kit,sound){
  const object=addGroup(THREE,scene,'Magic apple stage',POT.x,1.28,POT.z),fruit=createMagicApple(THREE,kit,object);
  const halo=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.035),new THREE.MeshBasicMaterial({color:0xf8dca3}),12);halo.name='Apple magic halo';halo.frustumCulled=false;object.add(halo);
  const dummy=new THREE.Object3D(),hit=createHitBox(THREE,object,{radius:.36,y:.04});let time=0,tap=4,blend=0;
  return{id:'enchanted-apple',object,hit,onTap(){tap=0;sound('gem');},reset(){time=blend=0;tap=4;fruit.rotation.y=0;},update(dt,{x,y,z,magic=0}){
    time+=dt;tap+=dt;const want=Math.max(magic,hold(tap,[0,1.5],.65));blend+=Math.max(-dt*2,Math.min(dt*2,want-blend));
    object.position.set(x,y+.13*blend*Math.sin(time*3),z);fruit.rotation.y=.36*blend*Math.sin(time*1.8);
    halo.visible=blend>.03;
    for(let i=0;i<12;i++){const a=i*TAU/12+time*.9;dummy.position.set(.29*Math.sin(a),.08*Math.sin(2*a+time),.29*Math.cos(a));dummy.scale.setScalar(blend*(.55+.45*Math.sin(a+time)));dummy.updateMatrix();halo.setMatrixAt(i,dummy.matrix);}
    halo.instanceMatrix.needsUpdate=true;
  }};
}
