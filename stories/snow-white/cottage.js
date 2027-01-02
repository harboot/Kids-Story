import { addGroup } from '../../core/geometry.js';
import { wallWithHoles,sideFrame } from '../../core/outside.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { carvedBed,DWARF_COLORS,hanging,hatPegs,roses,shingles,stones } from './cottage-details.js';

export const COTTAGE={halfWidth:5.55,back:-4.6,front:3.45,wallHeight:4.85,floor:.16};
const TAU=Math.PI*2;
/** The seventh bed is the long one: just right for Snow White. `deck` is the top of its quilt. */
export const LONG_BED=Object.freeze({x:-2.08,z:-.40,width:1.16,length:2.92,deck:.16+.63});
export const cottageClear=(x,z)=>Math.abs(x)<6.6&&z>-5.6&&z<4.45;
export function cottageGround(x,z){return cottageClear(x,z)?COTTAGE.floor:0;}

// The seven dwarfs' shared cottage (scenes 4, 6 and 8): an open front, real walls and windows, a
// ceiling and a roof. `exterior` closes the front for the garden; `facade` adds the front as a group
// of its own (`front`), which a film shows while the camera is outside; `lit` lights its windows.
export const DINNER_TABLE={x:2.52,z:.19,settings:[[-1.02,-1.14,0],[0,-1.14,0],[1.02,-1.14,0],[-1.02,1.14,Math.PI],[0,1.14,Math.PI],[1.02,1.14,Math.PI],[1.96,0,-Math.PI/2]]};
export function createCottage(THREE,scene,kit,sound,{dinner=false,exterior=false,facade=false,lit=false,x=0,z=0}={}){
  const {mesh,matte,box,round,facet}=kit,{halfWidth:X,back:B,front:F,wallHeight:H,floor:Y}=COTTAGE;
  const root=addGroup(THREE,scene,'Seven Dwarfs cottage',x,0,z),room=addGroup(THREE,root,'Cottage interior',0,Y,0);
  const b=(t,x,y,z,sx,sy,sz,parent=room)=>mesh(box,matte(t),x,y,z,sx,sy,sz,parent);
  const wood=0x916243,oak=0xb58b5f,dark=0x654a3e,wall=0xe6d2a8,beam=0x886047,stone=0xaa9c88,roof=0x83564d;
  const D=F-B,Z=(F+B)/2;
  b(stone,0,-.095,Z,X*2+.35,.19,D+.35);
  for(let i=0;i<20;i++)b(i%3===0?0xc59e70:0xd2b082,-X+(i+.5)*X/10,-.006,Z,X/10-.024,.025,D-.06);
  // A patterned rug at the dining table and a woven runner leading to the beds.
  b(0x8e705c,2.72,.021,.18,4.28,.026,3.4);
  b(0xc4a26d,2.72,.037,.18,4.04,.009,3.18);
  b(0x976759,2.72,.044,.18,3.84,.008,2.98);
  b(0xbca074,-.22,.019,1.62,.96,.023,2.90);
  const own={box:(...args)=>b(...args)};
  wallWithHoles(own,wall,'x',{at:B,from:-X,to:X,height:H,holes:[{c:-3.3,y:2.65,w:1.55,h:1.55},{c:2.75,y:2.6,w:1.55,h:1.55}]});
  for(const s of [-1,1]){
    const hole={c:.8,y:2.55,w:1.5,h:1.5};wallWithHoles(own,wall,'z',{at:s*X,from:B,to:F,height:H,holes:[hole]});
    sideFrame(own,beam,s*X,hole,1);
    for(const z of [B+.2,-1.55,2.95])b(beam,s*(X-.2),H/2,z,.13,H,.24);
  }
  for(const x of [-4.8,-.4,4.75])b(beam,x,H/2,B+.23,.22,H,.13);
  for(const x of [-3.3,2.75]){
    for(const dx of [-.79,0,.79])b(beam,x+dx,2.63,B+.23,.10,1.62,.12);
    for(const dy of [-.78,0,.78])b(beam,x,2.62+dy,B+.23,1.66,.10,.12);
    b(oak,x,1.81,B+.36,1.93,.12,.42);
    for(const s of [-1,1]){const panel=b(0xa96557,x+s*1.06,2.62,B+.25,.44,1.54,.12);panel.rotation.y=s*.12;}
  }
  for(const y of [.14,4.57]){
    b(beam,0,y,B+.25,X*2,.16,.20);
    for(const s of [-1,1])b(beam,s*(X-.24),y,Z,.20,.16,D);
  }
  // Ceiling and gabled roof are well above the close gameplay camera.
  b(0xb9946d,0,H+.04,Z,X*2+.20,.15,D+.10);
  for(const x of [-3.65,-.05,3.65])b(beam,x,H-.10,Z,.16,.25,D);
  const ridge=2.05,half=X+.28,angle=Math.atan2(ridge,half);
  for(const s of [-1,1]){
    const slab=b(roof,s*half/2,H+ridge/2+.10,Z,Math.hypot(half,ridge),.22,D+.62);slab.rotation.z=-s*angle;
  }
  shingles(THREE,room,{half,ridge,low:H+.1,depth:D+.62,z:Z});
  for(const side of [B-.08,F+.08]){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-X,H,side,X,H,side,0,H+ridge,side],3));g.computeVertexNormals();
    mesh(g,new THREE.MeshLambertMaterial({color:0xc59b78,side:THREE.DoubleSide,flatShading:true}),0,0,0,1,1,1,room);
  }
  b(stone,4.08,H+1.0,B+1.1,.76,2.45,.76);b(0x867568,4.08,H+2.26,B+1.1,.98,.19,.98);
  // The finished front: windows with boxes of flowers, timber, roses round the door, a lantern.
  const front=exterior||facade?addGroup(THREE,room,'Cottage facade'):null,puffs=[];
  if(front){
    const f=(t,x,y,z,sx,sy,sz)=>b(t,x,y,z,sx,sy,sz,front);
    wallWithHoles({box:f},wall,'x',{at:F,from:-X,to:X,height:H,holes:[{c:-.05,y:1.32,w:1.40,h:2.64},{c:-3.55,y:2.40,w:1.65,h:1.5},{c:3.50,y:2.40,w:1.65,h:1.5}]});
    for(const xx of [-3.55,3.50]){
      if(lit)mesh(box,new THREE.MeshBasicMaterial({color:0xffd488}),xx,2.40,F+.02,1.63,1.48,.055,front);else f(0x83aab8,xx,2.40,F+.02,1.63,1.48,.055);
      for(const dx of [-.84,0,.84])f(beam,xx+dx,2.4,F+.23,.10,1.62,.13);
      for(const dy of [-.78,0,.78])f(beam,xx,2.4+dy,F+.23,1.76,.10,.13);
      f(oak,xx,1.57,F+.36,1.95,.14,.42);
      for(const side of [-1,1])f(0xa96557,xx+side*1.06,2.40,F+.24,.44,1.52,.13);
      f(wood,xx,1.48,F+.48,1.38,.24,.36);
      for(let j=0;j<7;j++){
        const xx2=xx-.54+j*.18;
        mesh(round,matte(0x71964f),xx2,1.65,F+.52,.11,.13,.11,front);
        mesh(round,matte([0xe4a8af,0xf0cc7b,0xf5e5c4][j%3]),xx2,1.78,F+.53,.10,.075,.09,front);
      }
    }
    for(const xx of [-5.30,-1.18,1.18,5.30])f(beam,xx,H/2,F+.19,.20,H,.15);
    for(const y of [.18,4.55])f(beam,0,y,F+.20,X*2,.17,.15);
    for(const xx of [-.82,.72])f(beam,xx,1.35,F+.21,.15,2.73,.15);
    f(beam,-.05,2.68,F+.22,1.78,.17,.16);
    for(const xx of [-3.55,3.5])for(const q of [-1,1])f(beam,xx+q*1.72,.75,F+.19,.12,1.45,.1);
    stones(THREE,front,'Cottage footing stones',Array.from({length:34},(_,i)=>{const row=i%2,xx=-5.5+(i+.3)*11/34;return [xx,.06+.17*row,F+.27,.42,.24,.26];}).filter(([xx])=>Math.abs(xx+.05)>1));
    roses(THREE,front,'Climbing roses',[[[-1.35,0,F+.34],[-1.3,1.2,F+.3],[-1.2,2.3,F+.3],[-.7,3,F+.3],[0,3.15,F+.3],[.75,2.95,F+.3]],[[2.1,0,F+.34],[2.1,1.5,F+.3],[1.8,2.75,F+.3],[.75,2.98,F+.3]],[[-5.3,0,F+.34],[-5.25,1.6,F+.34],[-5.1,3.2,F+.3],[-4.5,3.9,F+.3]]]);
    const lamp=addGroup(THREE,front,'Door lantern',-1.78,2.1,F+.55);f(dark,-1.78,2.42,F+.42,.06,.06,.4);b(dark,0,.2,0,.24,.05,.24,lamp);b(dark,0,-.18,0,.22,.05,.22,lamp);mesh(box,new THREE.MeshBasicMaterial({color:0xffd27e}),0,0,0,.16,.32,.16,lamp);
    for(let i=0;i<5;i++){const m=mesh(round,new THREE.MeshBasicMaterial({color:0xf2ece2,transparent:true,opacity:.5,depthWrite:false}),4.08,H+2.5,B+1.1,.2,.2,.2,front);m.name='Chimney smoke '+i;puffs.push(m);}
  }
  let smokeTime=0;
  const smoke={update(dt){smokeTime+=dt;puffs.forEach((m,i)=>{const u=(smokeTime*.16+i/5)%1;m.position.set(4.08+.5*u+.16*Math.sin(smokeTime*.7+i),H+2.45+2.6*u,B+1.1);m.scale.setScalar(.16+.42*u);m.material.opacity=.5*Math.sin(Math.PI*Math.min(1,u*1.05));});}};
  if(!exterior){
  // The missing front is drawn as lines, not a half-finished wall.
  const lines=[];const line=(a,c)=>lines.push(...a,...c);
  for(const [x,y,w,h] of [[0,H/2,X*2,H],[-.05,1.32,1.40,2.64],[-3.55,2.40,1.65,1.5],[3.50,2.40,1.65,1.50]]){
    const a=[x-w/2,y-h/2,F],c=[x+w/2,y-h/2,F],d=[x+w/2,y+h/2,F],e=[x-w/2,y+h/2,F];line(a,c);line(c,d);line(d,e);line(e,a);
  }
  const wire=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(lines,3)),new THREE.LineBasicMaterial({color:0xc2ad91,transparent:true,opacity:.36}));wire.name='Cottage front wall wireframe';room.add(wire);
  }
  // Real swinging wooden door, opening outward away from the walking route.
  const doorRoot=addGroup(THREE,room,'Cottage entrance',.70,0,F+.035),door=addGroup(THREE,doorRoot,'Cottage door hinge');
  for(let i=0;i<6;i++)b(i%2?oak:wood,-(i+.5)*.233,1.32,0,.225,2.62,.11,door);
  for(const y of [.25,2.40])b(dark,-.70,y,.08,1.40,.16,.08,door);
  mesh(round,matte(0xd4ac6b),-1.19,1.18,.14,.065,.065,.065,door);
  const doorHit=createHitBox(THREE,doorRoot,{radius:.97,y:1.27});
  let doorTime=4,open=0;
  const entrance={id:'cottage-door',object:doorRoot,hit:doorHit,onTap(){doorTime=0;sound('door');},reset(){doorTime=4;open=0;door.rotation.y=0;},update(dt,{storyOpen=0}={}){doorTime+=dt;const want=Math.max(storyOpen,hold(doorTime,[0,1.6],.6));open+=Math.max(-dt*2.1,Math.min(dt*2.1,want-open));door.rotation.y=2.65*open;}};
  b(stone,-.05,-.038,F+.40,1.75,.14,.80);
  if(exterior)return {root,entrance,front,smoke};
  // Seven distinct beds; each blanket and pillow lifts gently when touched.
  const colors=DWARF_COLORS;
  const beds=[];
  for(let i=0;i<7;i++){
    const spot=i===6?LONG_BED:{x:-4.72+(i<4?i:i-4)*1.32,z:i<4?-3.35:-.95};
    const {object:g,quilt,pillow}=carvedBed(THREE,kit,room,i,spot);
    const hit=createHitBox(THREE,g,{radius:.65,y:.55});let age=4,amount=0;
    beds.push({id:'bed-'+(i+1),object:g,hit,onTap(){age=0;sound('bed');},reset(){age=4;amount=0;quilt.position.y=.56;pillow.position.y=.61;},
      update(dt){age+=dt;const want=hold(age,[0,1.4],.55);amount+=Math.max(-dt*2,Math.min(dt*2,want-amount));quilt.position.y=.56+.13*amount;pillow.position.y=.61+.09*amount;}});
  }
  // Seven dwarf chairs, bowls and mugs around a long dining table.
  const table=addGroup(THREE,room,'Seven place dining table',dinner?DINNER_TABLE.x:2.75,0,dinner?DINNER_TABLE.z:.15);
  b(wood,0,.79,0,dinner?3.12:2.20,.16,1.27,table);
  for(const x of (dinner?[-1.30,1.30]:[-.88,.88]))for(const z of [-.48,.48])b(dark,x,.36,z,.15,.72,.15,table);
  b(oak,0,.53,0,dinner?2.60:1.80,.10,.15,table);
  const settings=dinner?DINNER_TABLE.settings:[[-.72,-.82,0],[0,-.82,0],[.72,-.82,0],[-.72,.82,Math.PI],[0,.82,Math.PI],[.72,.82,Math.PI],[1.39,0,-Math.PI/2]];
  const mugs=[],chairs=[];
  settings.forEach(([x,z,yaw],i)=>{
    const chair=addGroup(THREE,table,'Dwarf chair '+(i+1),x,0,z,yaw),seat=matte(colors[i]);chairs.push(chair);
    b(wood,0,.42,0,dinner?.66:.52,.13,dinner?.58:.50,chair);mesh(box,seat,0,.498,0,dinner?.60:.46,.055,dinner?.53:.45,chair);
    for(const s of [-1,1])for(const t of [-1,1])b(dark,s*(dinner?.265:.19),.22,t*(dinner?.235:.18),.08,.44,.08,chair);
    for(const s of [-1,1])b(wood,s*(dinner?.265:.19),.76,dinner?-.265:-.20,.075,.65,.08,chair);
    b(wood,0,1.00,dinner?-.265:-.20,dinner?.62:.48,.16,.08,chair);
    if(dinner)b(dark,0,.25,.30,.59,.07,.17,chair);
    const mx=x*(dinner?.72:.69),mz=z*(dinner?.46:.60);
    mesh(new THREE.CylinderGeometry(.15,.095,.075,12),matte(0xd3b287),mx,.92,mz,1,1,1,table);
    if(dinner){
      const soup=mesh(new THREE.CylinderGeometry(.133,.113,.018,14),matte(0xd7a65b),mx,.968,mz,1,1,1,table);soup.name='Soup bowl '+(i+1);
      for(let j=0;j<3;j++)mesh(box,matte([0xf2c078,0x86a16d,0xd98c61][j]),mx+(j-1)*.047,.982,mz+.028*Math.sin(j*2.4),.043,.017,.045,table).rotation.y=j*.8;
    }
    const cup=addGroup(THREE,table,'Dwarf mug '+(i+1),mx+.18,1.00,mz);
    mesh(new THREE.CylinderGeometry(.075,.065,.17,10),matte(colors[i]),0,0,0,1,1,1,cup);
    mesh(new THREE.TorusGeometry(.058,.015,6,12),matte(colors[i]),.075,0,0,1,1,1,cup);mugs.push(cup);
  });
  const tableHit=createHitBox(THREE,table,{radius:1.28,y:.83});let tableTime=4,tableA=0,phase=0;
  const dining={id:'dining-table',object:table,hit:tableHit,onTap(){tableTime=0;sound('dishes');},reset(){tableTime=4;phase=tableA=0;mugs.forEach(m=>m.position.y=1);},
    update(dt){tableTime+=dt;phase+=dt*7;const target=hold(tableTime,[0,1.6],.6);tableA+=Math.max(-dt*2,Math.min(dt*2,target-tableA));mugs.forEach((m,i)=>m.position.y=1+.14*tableA*Math.max(0,Math.sin(phase+i*.8)));}};
  // Hearth, iron pot, timber cupboards, bread, jars and lantern.
  const fire=addGroup(THREE,room,'Cottage hearth',3.75,0,-3.57);
  b(0x635248,0,.82,0,1.72,1.61,.24,fire);
  for(const s of [-1,1])b(stone,s*.96,1.04,.17,.34,2.08,.51,fire);
  b(stone,0,2.04,.17,2.26,.28,.60,fire);b(stone,0,.11,.50,2.22,.21,1.02,fire);
  for(let i=0;i<4;i++)b(wood,-.4+i*.25,.26,.51,.22,.15,.45,fire).rotation.z=(i%2?.1:-.1);
  const flames=Array.from({length:5},(_,i)=>{const m=mesh(new THREE.ConeGeometry(.22,.63,7),new THREE.MeshBasicMaterial({color:i%2?0xffcd69:0xf68d42}),-.45+i*.22,.59,.49,.9,1,.8,fire);m.name='Cottage flame '+i;return m;});
  stones(THREE,fire,'Hearth stones',Array.from({length:22},(_,i)=>i<14?[(i%2?1:-1)*(.96+.05*Math.sin(i*3)),.2+Math.floor(i/2)*.28,.33,.42,.32,.34]:[-.98+(i-14)*.28,2.02+.03*(i%2),.42,.34,.3,.34]));
  const light=new THREE.PointLight(0xffb66d,3.4,7);light.position.set(0,1.15,.85);fire.add(light);
  mesh(new THREE.CylinderGeometry(.39,.30,.41,16),matte(0x4a4849),0,.89,.64,1,1,1,fire);
  mesh(new THREE.TorusGeometry(.40,.036,6,18,Math.PI),matte(0x514a43),0,1.09,.64,1,1,1,fire);
  const steam=Array.from({length:6},(_,i)=>{const m=mesh(round,new THREE.MeshBasicMaterial({color:0xf3e0bf,transparent:true,opacity:.38,depthWrite:false}),0,1.3,.64,.075,.10,.07,fire);m.name='Cottage steam '+i;return m;});
  const fireHit=createHitBox(THREE,fire,{radius:1.02,y:1.05});let fireTime=0,fireTap=4,a=0;
  const hearth={id:'cottage-hearth',object:fire,hit:fireHit,onTap(){fireTap=0;sound('fire');},reset(){fireTime=0;fireTap=4;a=0;},
    update(dt){fireTime+=dt;fireTap+=dt;const k=hold(fireTap,[0,1.55],.6);a+=Math.max(-dt*2,Math.min(dt*2,k-a));flames.forEach((m,i)=>{m.scale.y=.84+.13*Math.sin(fireTime*5+i)+.28*a;m.rotation.z=.07*Math.sin(fireTime*3+i);});light.intensity=3.1+.22*Math.sin(fireTime*4)+a;steam.forEach((m,i)=>{const u=(fireTime*.45+i/steam.length)%1;m.position.set(.16*Math.sin(u*4+i),1.24+u*.88,.64);m.scale.setScalar(.075*(.55+u*.65));m.material.opacity=.34*(1-u);});}};
  for(const x of [.75,1.72]){
    b(wood,x,1.0,B+.38,.85,1.85,.60);b(oak,x,1.95,B+.38,.98,.12,.70);
    for(const y of [.55,1.08,1.60])b(dark,x,y,B+.72,.76,.07,.12);
    for(let j=0;j<3;j++)mesh(round,matte(colors[j]),x-.25+j*.25,2.13,B+.35,.10,.16,.10,room);
  }
  b(oak,2.05,2.80,B+.38,1.1,.11,.55);
  for(let j=0;j<4;j++)mesh(round,matte([0xe2b679,0xc9a47a][j%2]),1.64+j*.25,2.94,B+.36,.12,.08,.13,room);
  hanging(THREE,kit,room,[.3,2.1],3.95,B+.75);hatPegs(THREE,room,-X+.24,2.05,1.9,.2);
  if(!dinner){b(0xe9dcc0,0,.882,0,2.24,.012,.5,table);for(const s of [-1,1])b(0xb0575c,0,.89,s*.19,2.24,.008,.04,table);mesh(round,matte(0xc98a4e),0,.99,0,.3,.12,.17,table);for(const q of [-1,0,1])b(0xe8c088,q*.13,1.09,0,.03,.03,.2,table);}
  // Curtains gathered at the back windows.
  for(const x of [-3.3,2.75])for(const s of [-1,1])for(let j=0;j<4;j++)mesh(new THREE.CylinderGeometry(.075,.11,1.7,7),matte(j%2?0xb85d5f:0xcf7a72),x+s*(.5+j*.11),2.62,B+.44,1,1,.7,room);
  // Warm lamp hung above the dining area.
  const lamp=addGroup(THREE,room,'Cottage lantern',2.5,3.80,.15);
  b(dark,0,.45,0,.065,.90,.065,lamp);b(dark,0,-.34,0,.36,.065,.36,lamp);b(dark,0,.03,0,.41,.07,.41,lamp);
  mesh(box,new THREE.MeshBasicMaterial({color:0xffcf86}),0,-.15,0,.27,.32,.27,lamp);
  for(const s of [-1,1])for(const t of [-1,1])b(dark,s*.16,-.16,t*.16,.034,.36,.034,lamp);
  const glow=new THREE.PointLight(0xffd79e,3.1,9);glow.position.set(0,-.12,0);lamp.add(glow);
  return {root,entrance,beds,dining,hearth,table,chairs,front,smoke};
}

// Broom handle tracks the actual hand socket. Its brush remains just above the floor.
export function createCottageBroom(THREE,scene,kit,hero,sound){
  const {mesh,matte,box}=kit,object=addGroup(THREE,scene,'Cottage broom'),pivot=addGroup(THREE,object,'Broom shaft');
  mesh(new THREE.CylinderGeometry(.029,.034,1,9),matte(0x96754b),0,.50,0,1,1,1,pivot);
  const brush=addGroup(THREE,object,'Broom bristles');
  mesh(new THREE.CylinderGeometry(.07,.21,.27,12),matte(0xd1ad67),0,.13,0,1,1,.65,brush);
  mesh(box,matte(0x9c8250),0,.22,0,.19,.055,.11,brush);
  const hit=createHitBox(THREE,object,{radius:.57,y:.6}),hand=new THREE.Vector3(),base=new THREE.Vector3(),dir=new THREE.Vector3(),sweepBase=new THREE.Vector3(),handDir=new THREE.Vector3(),axis=new THREE.Vector3(0,1,0),desired=new THREE.Quaternion();
  const dust=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.028,0),new THREE.MeshBasicMaterial({color:0xd3b58e}),16);dust.name='Swept dust motes';dust.frustumCulled=false;scene.add(dust);
  const dummy=new THREE.Object3D();let time=0;
  return{id:'broom',object,hit,onTap(){sound('sweep');},reset(){time=0;},update(dt,amount){
    time+=dt;hero.rightHand.getWorldPosition(hand);
    const x=hero.object.position.x+.62+.28*Math.sin(time*4),z=hero.object.position.z+.62+.12*Math.cos(time*4);
    base.set(.87,COTTAGE.floor+.015,-2.39).lerp(sweepBase.set(x,COTTAGE.floor+.015,z),amount);
    object.position.copy(base);dir.set(.16,1.64,.10).lerp(handDir.copy(hand).sub(base).multiplyScalar(1.15),amount);
    pivot.scale.y=dir.length();desired.setFromUnitVectors(axis,dir.normalize());if(dt>0)pivot.quaternion.rotateTowards(desired,dt*5);else pivot.quaternion.copy(desired);
    brush.rotation.y=.25*Math.sin(time*4)*amount;
    dust.visible=amount>.1;
    for(let i=0;i<16;i++){const u=(time*.7+i/16)%1,theta=i*TAU/16;dummy.position.set(base.x+Math.cos(theta)*u*.5,base.y+.04+u*.18,base.z+Math.sin(theta)*u*.45);dummy.scale.setScalar(amount*(1-u));dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix);}dust.instanceMatrix.needsUpdate=true;
  }};
}
