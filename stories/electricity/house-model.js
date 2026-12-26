import { addGroup } from '../../core/geometry.js';
import { wallWithHoles } from '../../core/outside.js';
import { createHitBox } from '../../core/story-scene.js';
import { lamp, fan, tv } from './home-scene.js';

export const HOUSE_LAYOUT=Object.freeze({niko:{x:-1.8,z:2.3},lumi:{x:.1,z:2.4}});
const FRONT=3.55,BACK=-4.3,W=9.8,H=3.65;
function shell(THREE,root,kit){
  const room=addGroup(THREE,root,'Four room dollhouse'),s=kit.shapes(room);
  s.box(0x9c806b,0,-.18,-.375,20,.36,8.15);
  for(let i=0;i<4;i++){
    const x=-7.35+i*4.9;
    s.box([0xd9b68d,0xe5c39d,0xe5e5d3,0xb9cfce][i],x,.015,-.375,4.88,.03,7.82);
    for(let j=0;j<7;j++){
      s.box(i<2?0xbd976d:0xa0b1ac,x,.033,BACK+.55+j*1.1,4.85,.008,.018);
      if(i>=2)for(let k=0;k<4;k++)s.box(0xa0b1ac,x-1.83+k*1.22,.033,-.375,.018,.008,7.8);
    }
    wallWithHoles(s,[0xf2d5b7,0xf5dfc4,0xd4e6dd,0xc8dada][i],'x',{at:BACK,from:x-2.45,to:x+2.45,height:H,holes:[{c:x,y:2.47,w:2.0,h:1.32}]});
    for(const a of [-1,0,1])s.box(0x719191,x+a,2.47,BACK,.075,1.42,.43);
    for(const y of [1.8,2.47,3.14])s.box(0x719191,x,y,BACK,2.12,.075,.43);
    s.box(0x799b96,x,.19,BACK+.23,4.8,.3,.08);
  }
  for(const x of [-W,W]){
    wallWithHoles(s,0xf2dfc6,'z',{at:x,from:BACK,to:FRONT,height:H,holes:[{c:-.5,y:2.25,w:2.1,h:1.6}]});
    for(const z of [-1.55,-.5,.55])s.box(0x719191,x,2.25,z,.43,1.69,.075);
    for(const y of [1.45,2.25,3.05])s.box(0x719191,x,y,-.5,.43,.075,2.20);
  }
  for(const x of [-4.9,0,4.9]){
    s.box(0xdfc9af,x,1.825,-3.4,.15,H,1.65);
    s.box(0x9daaa0,x,.13,-.38,.10,.21,7.8);
  }
  const lines=[],edge=(a,b)=>lines.push(...a,...b);
  const rect=(a,b,c,d)=>{edge(a,b);edge(b,c);edge(c,d);edge(d,a);};
  rect([-W,0,FRONT],[W,0,FRONT],[W,H,FRONT],[-W,H,FRONT]);
  for(let i=0;i<4;i++){
    const x=-7.35+i*4.9;
    if(i!==1){
      rect([x-1.25,1.15,FRONT],[x+1.25,1.15,FRONT],[x+1.25,2.85,FRONT],[x-1.25,2.85,FRONT]);
      edge([x,1.15,FRONT],[x,2.85,FRONT]);
      edge([x-1.25,2,FRONT],[x+1.25,2,FRONT]);
    }else{
      rect([x-.75,0,FRONT],[x+.75,0,FRONT],[x+.75,2.75,FRONT],[x-.75,2.75,FRONT]);
      edge([x+.48,1.25,FRONT],[x+.63,1.25,FRONT]);
    }
  }
  for(const x of [-4.9,0,4.9]){
    rect([x,0,BACK],[x,0,FRONT],[x,H,FRONT],[x,H,BACK]);
    rect([x,0,1],[x,0,2.45],[x,2.65,2.45],[x,2.65,1]);
  }
  const ridge=5.65,mid=(BACK+FRONT)/2;
  for(const x of [-10.05,-7.35,-4.9,-2.45,0,2.45,4.9,7.35,10.05]){
    edge([x,H,BACK-.2],[x,ridge,mid]);edge([x,ridge,mid],[x,H,FRONT+.2]);
  }
  for(const [y,z] of [[H,BACK-.2],[H,FRONT+.2],[ridge,mid],[(H+ridge)/2,(BACK-.2+mid)/2],[(H+ridge)/2,(FRONT+.2+mid)/2]])edge([-10.05,y,z],[10.05,y,z]);
  const wire=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(lines,3)),new THREE.LineBasicMaterial({color:0x806f5d,transparent:true,opacity:.65,depthWrite:false}));
  wire.name='Home roof, walls and doors wireframe';wire.raycast=()=>{};room.add(wire);
  // Bedroom: bed, blanket, pillows, rug, desk and chair.
  s.box(0x98745c,-8.45,.34,-1.75,1.95,.65,3.25);
  s.box(0xf5ead8,-8.45,.75,-1.75,1.88,.27,3.12);
  s.box(0x7db6b5,-8.45,.91,-1.02,1.92,.18,1.66);
  s.box(0xecd4a5,-8.45,.98,-2.85,1.38,.29,.58);
  s.box(0x98745c,-8.45,1.02,-3.4,2.0,1.5,.15);
  s.box(0xd78f78,-7.95,.045,1.65,2.25,.025,1.55);
  s.box(0x9c7659,-5.95,1.07,-2.67,1.6,.13,1.45);
  for(const x of [-6.61,-5.29])for(const z of [-3.26,-2.08])s.box(0x9c7659,x,.53,z,.13,1.05,.13);
  s.box(0x6e9295,-5.95,.65,-.94,.86,.15,.86);s.box(0x6e9295,-5.95,1.1,-.53,.86,.8,.12);
  for(const x of [-6.25,-5.65])for(const z of [-1.24,-.64])s.box(0x9b775b,x,.31,z,.09,.61,.09);
  // Living room furniture, plants and patterned rug.
  s.box(0x659e9e,-2.8,.4,-.15,2.58,.67,1.25);
  s.box(0x659e9e,-2.8,.96,-.72,2.58,.8,.22);
  for(const x of [-4.0,-1.6])s.box(0x659e9e,x,.76,-.15,.24,.62,1.27);
  for(const x of [-3.45,-2.15])s.box(0xa7cbc0,x,.79,-.08,1.0,.18,.84);
  s.box(0xe6bd84,-2.65,.052,1.60,3.55,.04,2.2);
  for(let i=0;i<5;i++)s.box(0xc78e70,-4+i*.68,.079,1.6,.11,.012,2.03);
  // Kitchen: counter, cupboard, sink and table; enclosed appliances elsewhere.
  s.box(0x83a69e,1.5,.61,-3.48,2.65,1.22,1.25);
  s.box(0xece4d1,1.5,1.28,-3.48,2.77,.14,1.35);
  for(const x of [.75,1.65,2.5]){
    s.box(0xb8cdc3,x,.63,-2.83,.74,.98,.045);s.box(0x687b76,x+.22,.7,-2.78,.07,.23,.07);
  }
  s.box(0x849b9a,.65,1.365,-3.48,.72,.045,.68);
  s.pipe(0x8eaaaa,.65,1.55,-3.85,.045,.045,.35);s.box(0x8eaaaa,.65,1.72,-3.69,.09,.09,.35);
  s.box(0x8b745d,2.5,.94,.75,2.1,.14,1.38);
  for(const x of [1.58,3.42])for(const z of [.18,1.32])s.box(0x8b745d,x,.47,z,.13,.9,.13);
  s.ball(0xd6b66b,2.5,1.09,.75,.38,.11,.28);
  for(let i=0;i<3;i++)s.ball([0xe9a050,0xb4c96e,0xc96f59][i],2.25+i*.24,1.24,.75,.13);
  // Utility: linen cabinet, laundry basket, folded towels.
  s.box(0xb0c5bf,8.85,1.42,-3.36,1.45,2.8,1.1);
  for(const x of [8.49,9.21]){s.box(0xe0e6d8,x,1.42,-2.78,.66,2.53,.04);s.box(0x78948e,x+(x<8.8?.21:-.21),1.4,-2.73,.07,.26,.07);}
  s.pipe(0xbca88b,8.85,.46,.8,.57,.45,.88,12);
  for(let i=0;i<3;i++)s.box([0x75aeb9,0xe6a477,0xe7d0a2][i],8.85,.92+i*.11,.8,.82,.12,.68);
}
function appliance(THREE,root,kit,id,name,x,z,radius,y,hitAreas){
  const object=addGroup(THREE,root,name,x,0,z);
  return {id,object,hit:hitAreas?createHitBox(THREE,object,{radius,y}):null,s:kit.shapes(object)};
}
export function createHouseModel(THREE,parent,kit,{hitAreas=true,miniature=false}={}){
  const root=addGroup(THREE,parent,'Electricity at Home exhibit');shell(THREE,root,kit);
  const light=lamp(THREE,root,kit,{x:-4.15,z:-2.35}),wind=fan(THREE,root,kit,{x:-.65,z:1.25}),television=tv(THREE,root,kit,{x:-2.5,z:-3.30});
  const make=(id,name,x,z,r,y)=>appliance(THREE,root,kit,id,name,x,z,r,y,hitAreas);
  const meter=make('home-meter','Closed electricity meter',9.2,2.7,.58,1.38);
  meter.s.box(0x82999a,0,.7,0,.24,1.4,.24);
  meter.s.box(0x647b80,0,1.43,0,.88,.86,.36);
  const glow=(a,name,color,x,y,z,w,h,d)=>{
    const mat=new THREE.MeshLambertMaterial({color,emissive:color,emissiveIntensity:0});
    kit.mesh(kit.box,mat,x,y,z,w,h,d,a.object).name=name;return mat;
  };
  const meterGlow=glow(meter,'Home meter display',0x80e5ad,0,1.54,.19,.64,.32,.035);
  meter.s.box(0xd8e4db,0,1.23,.2,.42,.09,.03);
  const desk=make('home-computer','Laptop computer',-5.95,-2.6,.58,1.5);
  desk.s.box(0x626f79,0,1.18,0,1.10,.08,.78);
  desk.s.box(0x495a64,0,1.62,-.35,1.10,.84,.10);
  const laptop=glow(desk,'Laptop screen',0x78bcdc,0,1.62,-.286,.95,.68,.018);
  const desktop=addGroup(THREE,desk.object,'Laptop screen icons',0,1.62,-.27),icons=kit.shapes(desktop);
  icons.box(0x416680,0,-.29,.009,.92,.09,.012);
  for(let i=0;i<3;i++){
    icons.box([0xf9d68a,0xa2dbb9,0xeadbc2][i],-.30+i*.30,.06,.009,.19,.22,.012);
    icons.box(0xe8e6cf,-.30+i*.30,-.10,.009,.17,.035,.012);
  }
  for(let row=0;row<3;row++)for(let i=0;i<7;i++)desk.s.box(0xb5c6cd,-.41+i*.135,1.23,-.10+row*.13,.105,.014,.085);
  const deskLamp=make('home-desk-lamp','Desk lamp',-6.48,-3.13,.30,1.8);
  deskLamp.s.pipe(0x617d88,0,1.17,0,.19,.22,.07);
  deskLamp.s.pipe(0x617d88,0,1.55,0,.035,.035,.72);
  deskLamp.s.cone(0xe5b86a,0,1.92,.13,.27,.35,12);
  const desktopGlow=glow(deskLamp,'Desk lamp glow',0xffdf8b,0,1.78,.13,.31,.06,.31);
  const fridge=make('home-fridge','Refrigerator',3.92,-3.30,.84,1.5),f=fridge.s;
  f.box(0xcadbd9,0,1.44,-.45,1.63,2.82,.20);
  for(const x of [-.76,.76])f.box(0xcadbd9,x,1.44,0,.14,2.82,.88);
  for(const y of [.10,1.13,2.78])f.box(0xd8e3dd,0,y,0,1.63,.14,.92);
  for(const y of [.65,1.65,2.18])f.box(0xe8ede6,0,y,.0,1.44,.07,.83);
  for(let i=0;i<5;i++)f.ball([0xd78156,0xb5d086,0xe2c66a][i%3],-.50+i*.25,.81,.08,.13);
  for(let i=0;i<3;i++){f.box(0xe7dbc3,-.45+i*.45,1.91,-.08,.26,.44,.25);f.box(0x75a7b5,-.45+i*.45,2.08,.06,.16,.09,.015);}
  const door=addGroup(THREE,fridge.object,'Refrigerator door',.81,0,.53),fs=kit.shapes(door);
  fs.box(0x9ebec3,-.81,1.44,0,1.65,2.8,.13);
  fs.box(0xd9e3df,-1.42,1.65,.13,.11,.66,.12);
  fs.box(0x73989e,-.81,1.13,.074,1.58,.035,.015);
  const cooling=glow(fridge,'Refrigerator cooling indicator',0x7edfea,0,2.86,.23,.43,.08,.12);
  const micro=make('home-microwave','Microwave oven',1.98,-3.48,.65,1.65),m=micro.s;
  m.box(0x93a3a6,0,1.69,-.34,1.48,.70,.12);
  for(const y of [1.35,2.03])m.box(0x93a3a6,0,y,0,1.48,.12,.75);
  m.box(0x93a3a6,-.70,1.69,0,.12,.70,.75);
  m.box(0x93a3a6,.52,1.69,0,.44,.70,.75);
  m.box(0x465963,-.17,1.69,-.25,1.08,.55,.045);
  const windowMat=new THREE.MeshBasicMaterial({color:0x2b3c49,transparent:true,opacity:.20,depthWrite:false});
  // The cutaway window depicts an enclosed demonstration chamber.
  m.box(0x354d57,-.17,1.51,.425,1.03,.08,.07);
  const chamber=addGroup(THREE,micro.object,'Microwave turntable',-.17,1.49,.04),cs=kit.shapes(chamber);
  cs.pipe(0xe2e2d2,0,0,0,.29,.29,.055,18);
  cs.ball(0xd9a469,.15,.11,0,.15,.095,.12);
  const glass=kit.mesh(kit.box,windowMat,-.17,1.69,.435,1.08,.55,.02,micro.object);glass.name='Microwave transparent door';
  for(const y of [1.55,1.67,1.79])m.box(0xd9e4df,.57,y,.41,.17,.065,.05);
  const microwaveGlow=glow(micro,'Microwave display',0x83e2b6,.57,1.94,.41,.21,.09,.035);
  const washer=make('home-washer','Washing machine',6.48,-3.0,.92,1.0),w=washer.s;
  w.box(0xdbe7e4,0,1.05,0,1.90,2.10,1.48);
  w.box(0x819b9e,0,1.02,.75,1.65,1.45,.04);
  const drum=addGroup(THREE,washer.object,'Washing drum',0,1.02,.80),d=kit.shapes(drum);
  const disc=d.pipe(0x3d5967,0,0,.015,.65,.65,.06,24);disc.rotation.x=Math.PI/2;
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7;d.ball([0xe6ac77,0x8dbfba,0xe3dbc1,0xb083a8][i%4],Math.sin(a)*.35,Math.cos(a)*.35,.08,.21,.15,.055);}
  kit.mesh(new THREE.TorusGeometry(.69,.115,8,32),kit.matte(0xa0bbc0),0,1.02,.90,1,1,1,washer.object);
  const washerGlass=new THREE.MeshLambertMaterial({color:0xa5deeb,transparent:true,opacity:.22,depthWrite:false});
  kit.mesh(new THREE.CircleGeometry(.64,32),washerGlass,0,1.02,.94,1,1,1,washer.object).name='Washing machine closed glass';
  w.ball(0x657d86,.63,1.79,.76,.15,.15,.075);
  const washerGlow=glow(washer,'Washing machine display',0x8ce6bd,-.37,1.79,.76,.47,.16,.04);
  const targets=[meter,desk,deskLamp,light,wind,television,fridge,micro,washer];
  if(!hitAreas)for(const a of targets){if(a.hit)a.hit.removeFromParent();}
  if(miniature)light.object.getObjectByName('Room lamp light').visible=false;
  let time=0,spin=0,plate=0,doorAngle=0,washerSpeed=0;
  function update(dt,{meterPower=1,bedroom=1,living=1,kitchen=1,laundry=1,dim={},open=0,immediate=false}={}){
    time+=dt;
    const power=(id,p)=>p*(1-.93*(dim[id]||0));
    meterGlow.emissiveIntensity=2.1*meterPower*(1-.55*(dim['home-meter']||0));
    laptop.emissiveIntensity=1.3*power('home-computer',bedroom);laptop.color.setHex(power('home-computer',bedroom)>.3?0x78bcdc:0x263d48);
    desktop.visible=power('home-computer',bedroom)>.3;
    desktopGlow.emissiveIntensity=2.4*power('home-desk-lamp',bedroom);
    light.set(power('lamp',living));wind.update(dt,power('fan',living));television.update(time,power('tv',living));
    cooling.emissiveIntensity=2*kitchen;
    const desired=1.3*open;doorAngle=immediate?desired:doorAngle+Math.max(-dt*1.8,Math.min(dt*1.8,desired-doorAngle));door.rotation.y=doorAngle;
    const mw=power('home-microwave',kitchen);
    plate=(plate+dt*2.1*mw)%(Math.PI*2);chamber.rotation.y=plate;microwaveGlow.emissiveIntensity=2*mw;
    const wp=power('home-washer',laundry);
    washerSpeed+=Math.max(-dt*4,Math.min(dt*4,3.8*wp-washerSpeed));spin=(spin+dt*washerSpeed)%(Math.PI*2);drum.rotation.z=spin;washerGlow.emissiveIntensity=2*wp;
  }
  function reset(){time=spin=plate=doorAngle=washerSpeed=0;wind.reset();drum.rotation.z=chamber.rotation.y=door.rotation.y=0;}
  return {object:root,targets,update,reset};
}
