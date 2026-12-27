import { addGroup } from '../../core/geometry.js';
import { wallWithHoles } from '../../core/outside.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createSnowWhite } from './characters.js';

export const ROOM={halfWidth:5.8,back:-5.6,front:6.3,height:7.2};
const TAU=Math.PI*2;

// A closed royal chamber with an open-front outline. The camera never needs a wide exterior map.
export function createMirrorRoom(THREE, scene, kit, sound){
  const {mesh,matte,box,round}=kit,room=addGroup(THREE,scene,'Queen royal chamber',.0013,.0008,.0017);
  const own={box:(t,x,y,z,sx,sy,sz)=>mesh(box,matte(t),x,y,z,sx,sy,sz,room)};
  const b=own.box,{halfWidth:X,back:B,front:F,height:H}=ROOM,D=F-B,Z=(F+B)/2;
  b(0xd1b4a0,0,-.12,Z,X*2,.24,D);
  // Individual marble tiles, offset joints and a burgundy runner with gold embroidery.
  for(let i=0;i<12;i++)for(let j=0;j<12;j++)b((i+j)%2?0xe6d4ba:0xc8b7a6,-X+(i+.5)*X/6,.012,B+(j+.5)*D/12,X/6-.025,.025,D/12-.025);
  b(0x74324f,-.3,.048,.25,5.3,.035,6.05);b(0xe4bc73,-.3,.07,.25,5.00,.012,5.76);b(0x8c3e5e,-.3,.083,.25,4.77,.014,5.52);
  for(let i=0;i<8;i++)for(const s of [-1,1])mesh(new THREE.OctahedronGeometry(.12),matte(0xe4bc73),-.3+s*2.12,.095,-2.1+i*.67,1,.05,1,room);
  const wall=0x9a787e,trim=0xd4b188,panel=0x73566c;
  wallWithHoles(own,wall,'x',{at:B,from:-X,to:X,height:H,holes:[{c:-3.7,y:3.65,w:1.9,h:2.7}]});
  for(const s of [-1,1])b(wall,s*X,H/2,Z,.34,H,D);
  b(0xf0ddc6,0,H+.12,Z,X*2+.3,.25,D);
  for(const y of [.22,1.18,6.72]){
    b(trim,0,y,B+.23,X*2,.13,.13);
    for(const s of [-1,1])b(trim,s*(X-.22),y,Z,.13,.13,D);
  }
  for(const x of [-5.3,-2.1,1.8,5.1]){
    b(panel,x,3.65,B+.25,.32,6.5,.19);b(trim,x,6.72,B+.36,.52,.28,.35);b(trim,x,.25,B+.36,.55,.35,.35);
  }
  for(const side of [-1,1])for(const z of [-3.5,-.4,2.65]){
    b(panel,side*(X-.19),3.1,z,.07,3.5,2.35);
    for(const dz of [-1.09,1.09])b(trim,side*(X-.145),3.1,z+dz,.09,3.5,.07);
    for(const dy of [-1.72,1.72])b(trim,side*(X-.145),3.1+dy,z,.09,.07,2.2);
  }
  // Window opening with real depth: garden greenery and sky only behind it.
  for(let i=0;i<4;i++)mesh(round,matte(i%2?0x88a96d:0x729662),-4.6+i*.57,2.44,B-.92,.56,.65,.25,room);
  for(const x of [-4.68,-3.7,-2.72])b(trim,x,3.65,B+.25,.09,2.85,.12);
  for(const y of [2.28,3.5,5.02])b(trim,-3.7,y,B+.25,2.05,.10,.12);
  const curtainMat=matte(0x79394f);
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const x=-3.7+s*(.88+i*.083);
    mesh(box,curtainMat,x,3.8,B+.46+(i%2)*.045,.12,3.0,.16,room).rotation.z=s*.06;
  }
  b(trim,-3.7,5.3,B+.49,2.7,.10,.18);
  // Delicate wire outline for the missing front wall, including its double door.
  const lines=[];const line=(a,c)=>lines.push(...a,...c);
  for(const [x,y,w,h] of [[0,H/2,X*2,H],[0,1.65,2.3,3.3],[-3.7,3.6,1.7,2.5],[3.7,3.6,1.7,2.5]]){
    const a=[x-w/2,y-h/2,F],c=[x+w/2,y-h/2,F],d=[x+w/2,y+h/2,F],e=[x-w/2,y+h/2,F];line(a,c);line(c,d);line(d,e);line(e,a);
  }
  line([0,0,F],[0,3.3,F]);
  const wire=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(lines,3)),new THREE.LineBasicMaterial({color:0xb99c9b,transparent:true,opacity:.24}));
  wire.name='Front wall and door wireframe';room.add(wire);
  // Gilded furniture, upholstered throne, a vanity with bottles and a carved fireplace.
  const wood=0x674653,brass=0xc99a54;
  b(wood,-3.95,.66,-1.6,1.9,1.24,.85);b(brass,-3.95,1.31,-1.6,2.07,.13,.95);
  for(const y of [.34,.7,1.06]){b(0x926478,-3.95,y,-1.145,1.74,.27,.07);b(brass,-3.95,y,-1.08,.19,.065,.09);}
  for(let i=0;i<5;i++){const m=matte([0x93b9ae,0xb7859a,0x91a6cf][i%3]);mesh(round,m,-4.63+i*.32,1.48+(i%2)*.04,-1.56,.11,.17,.12,room);b(brass,-4.63+i*.32,1.68+(i%2)*.04,-1.56,.075,.10,.075);}
  b(wood,3.95,.48,-2.75,1.65,.26,1.4);b(0x763c53,3.95,.72,-2.75,1.39,.28,1.23);
  b(wood,3.95,1.53,-3.34,1.65,1.73,.23);b(0x763c53,3.95,1.55,-3.16,1.35,1.45,.17);
  for(const s of [-1,1]){b(brass,3.95+s*.78,.93,-2.67,.12,.13,1.13);b(wood,3.95+s*.78,.70,-2.28,.13,.43,.13);}
  b(brass,3.95,2.48,-3.34,1.66,.17,.25);
  const fire=addGroup(THREE,room,'Royal fireplace',3.75,0,B+.38);
  const f=(t,x,y,z,sx,sy,sz)=>mesh(box,matte(t),x,y,z,sx,sy,sz,fire);
  f(0x42333f,0,.77,0,1.55,1.5,.20);for(const s of [-1,1])f(trim,s*.96,1.04,.19,.34,2.08,.51);
  f(trim,0,1.99,.19,2.24,.3,.55);f(trim,0,.14,.35,2.31,.24,.98);
  f(0x65442f,0,.35,.49,.96,.19,.37);
  const flames=Array.from({length:5},(_,i)=>{const m=mesh(new THREE.ConeGeometry(.25,.75,7),new THREE.MeshBasicMaterial({color:i%2?0xffcd65:0xf88f4c}),-.45+i*.22,.68,.37,.8,1,.7,fire);m.name='Fire flame '+i;return m;});
  const light=new THREE.PointLight(0xffae65,3.2,5);light.position.set(0,1.05,.8);fire.add(light);
  const hit=createHitBox(THREE,fire,{radius:.95,y:1});
  let time=0,flare=4;
  const fireplace={id:'fireplace',object:fire,hit,onTap(){flare=0;sound('fire');},reset(){time=0;flare=4;},update(dt){time+=dt;flare+=dt;const k=hold(flare,[0,1.55],.5);flames.forEach((m,i)=>{m.scale.y=.75+.15*Math.sin(time*5+i*1.8)+.35*k;m.rotation.z=.07*Math.sin(time*3+i);});light.intensity=2.6+.25*Math.sin(time*5)+1.2*k;}};
  // Brass chandelier above the camera's working height.
  const chandelier=addGroup(THREE,room,'Royal chandelier',0,5.75,-.3);
  mesh(new THREE.CylinderGeometry(.055,.055,1.1,8),matte(brass),0,.86,0,1,1,1,chandelier);
  mesh(new THREE.TorusGeometry(.84,.045,6,24),matte(brass),0,0,0,1,1,1,chandelier).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){const a=i*TAU/8,x=Math.sin(a)*.84,z=Math.cos(a)*.84;mesh(new THREE.CylinderGeometry(.055,.075,.30,8),matte(0xffe1a9),x,.16,z,1,1,1,chandelier);mesh(round,new THREE.MeshBasicMaterial({color:0xffd78c}),x,.37,z,.052,.10,.052,chandelier);}
  return fireplace;
}

// A gold sunburst oval with an indigo surface. A tiny vision of the original princess
// appears in its own shallow layer in front of the glass, never a new tappable NPC.
export function createMagicMirror(THREE,scene,kit,sound){
  const {mesh,matte,box,round}=kit,object=addGroup(THREE,scene,'Magic Mirror',.95,0,-2.75,-.08);
  const gold=matte(0xe4b865),dark=matte(0x534263),shine=matte(0xf2d28b);
  mesh(box,dark,0,.23,-.14,1.70,.46,.75,object);
  mesh(box,gold,0,.46,-.13,1.9,.12,.83,object);
  mesh(round,dark,0,2.04,-.06,1.30,1.57,.15,object);
  const glassMat=new THREE.MeshBasicMaterial({color:0x34476d});
  mesh(new THREE.CircleGeometry(1,48),glassMat,0,2.04,.115,1.11,1.38,1,object).name='Mirror glass';
  for(const [r,t,sz] of [[1.19,.065,.145],[1.30,.04,.145]])mesh(new THREE.TorusGeometry(1,t,7,48),gold,0,2.04,sz,r,r*1.23,1,object);
  for(let i=0;i<20;i++){const a=i*TAU/20;
    mesh(new THREE.OctahedronGeometry(.12),shine,Math.sin(a)*1.31,2.04+Math.cos(a)*1.61,.14,.85,1.4,.46,object).rotation.z=-a;
  }
  mesh(new THREE.OctahedronGeometry(.18),matte(0x5ab6af),0,3.7,.18,1,1.48,.5,object);
  const aura=addGroup(THREE,object,'Mirror magic stars',0,2.04,.19),starMat=new THREE.MeshBasicMaterial({color:0xb7efff});
  const stars=Array.from({length:18},(_,i)=>{const m=mesh(new THREE.OctahedronGeometry(.055),starMat,0,0,0,1,1,1,aura);m.name='Mirror star '+i;return m;});
  const face=addGroup(THREE,object,'Mirror oracle',0,2.04,.20);
  const ethereal=new THREE.MeshBasicMaterial({color:0xbcdfe6});
  for(const s of [-1,1]){mesh(round,ethereal,s*.32,.11,0,.15,.038,.025,face);mesh(box,ethereal,s*.32,.29,0,.26,.025,.025,face).rotation.z=s*.12;}
  mesh(new THREE.TorusGeometry(.20,.025,6,18,Math.PI),ethereal,0,-.15,0,1,.52,1,face).rotation.z=Math.PI;
  const vision=addGroup(THREE,object,'Snow White mirror vision',0,.99,.24);
  const princess=createSnowWhite(THREE,vision,kit,{yaw:0});princess.hit.removeFromParent();princess.hit.geometry.dispose();princess.hit.material.dispose();
  vision.scale.setScalar(.75);princess.update(0);
  const hit=createHitBox(THREE,object,{radius:1.50,y:2.04});
  let time=0,flash=4,show=0;
  const mirror={id:'magic-mirror',object,hit,onTap(){flash=0;sound('mirror');},reset(){time=show=0;flash=4;princess.reset();},
    update(dt,{magic=0,reveal=0}={}){
      time+=dt;flash+=dt;const k=Math.max(magic,hold(flash,[0,1.5],.55));const want=Math.max(reveal,.8*hold(flash,[.65,1.65],.45));
      show+=Math.max(-dt*2,Math.min(dt*2,want-show));
      glassMat.color.setRGB(.19+.10*k,.27+.27*k,.42+.35*k);
      aura.visible=k>.025;face.visible=k>.08&&show<.37;face.scale.setScalar(.86+.14*k);
      vision.visible=show>.03;vision.scale.setScalar(.75*Math.max(.08,show));princess.update(dt);
      for(let i=0;i<stars.length;i++){const a=i*TAU/stars.length+time*.55,r=.91+.045*Math.sin(time*2+i);stars[i].position.set(Math.cos(a)*r,Math.sin(a)*r*1.28,.02);stars[i].scale.setScalar(k*(.75+.25*Math.sin(time*3+i)));}
    }};
  mirror.update(0);return mirror;
}
