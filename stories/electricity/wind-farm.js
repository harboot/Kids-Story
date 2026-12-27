import { addGroup } from '../../core/geometry.js';
import { createOutside } from '../../core/outside.js';
import { createHitBox } from '../../core/story-scene.js';
import { createWindTurbine,createBladeGeometry } from './wind-model.js';

const PALETTE=[0x649b5f,0x80af6a,0xa4b875,0x94b56d];
export const HERO_SCALE=2.5;
export const VIEW_DECK=Object.freeze({x:4.35,y:19.65,z:-3.7,width:4.9,depth:4.6});
export const FARM_LAYOUT=Object.freeze({niko:{x:4.60,z:-2.65},lumi:{x:4.60,z:-4.55},sock:{x:4.8,z:3.6},station:{x:8.2,z:-2.8}});
export const FARM_TURBINES=Object.freeze([[-22,-19,2.25],[22,-23,2.35],[-44,-39,2.1],[0,-45,2.55],[44,-43,2.3],[-39,15,2.15],[39,22,2.2]]);

export function createWindFarm(THREE,scene,kit){
  const out=createOutside(THREE,scene,kit.shapes,{
    sky:{below:0x759ba0,horizon:0xd4eff6,above:0x5aaddf},
    tints:PALETTE,edge:0x91b59c,land:-.18,
  });
  // The floor spans the horizon. Separate fields and a curved access road sit above it.
  const grounds=addGroup(THREE,scene,'Wind farm meadows'),s=kit.shapes(grounds);
  s.box(0xb9b3a0,0,-.07,10,5.8,.14,32);
  s.box(0xb9b3a0,13,-.065,-4,27,.13,3.6);
  s.box(0xd4ccae,0,-.04,0,7.1,.10,5.6);
  for(let k=0;k<10;k++){
    const side=k%2?1:-1,x=side*(11+Math.floor(k/2)*7.6),z=-12+((k*7)%27);
    s.box(PALETTE[k%4],x,-.065,z,6.8,.11,8.0);
    for(let row=0;row<7;row++)s.box(0x9cbc75,x-2.7+row*.9,.012,z,.10,.04,7.8);
  }
  const bladeGeometry=createBladeGeometry(THREE);
  const turbines=[];
  // Main turbine remains near the centre, taller silhouettes extend beyond the middle ground.
  for(const [x,z,scale] of FARM_TURBINES){
    const one=createWindTurbine(THREE,scene,kit,{x,z,scale,cutaway:false,hitAreas:false,bladeGeometry});
    turbines.push(one);
  }
  const hero=createWindTurbine(THREE,scene,kit,{bladeGeometry,scale:HERO_SCALE,detail:true});hero.object.name='Main wind turbine';
  out.trees(150,15,70,[0x518b56,0x77a95f,0x40805b],(x,z)=>Math.abs(x)>9&&
    FARM_TURBINES.every(([a,b])=>Math.hypot(x-a,z-b)>7));
  out.hills([0x7fa292,0x92b7a1,0x5f958a],26,6.8);
  out.clouds(0xf8fdff,14);
  // Fictional, fenced observation deck beside/above the rear nacelle;
  // separated from the rotor plane (+Z) by the entire nacelle and guardrails.
  const V=VIEW_DECK;
  const deck=addGroup(THREE,scene,'Elevated turbine observation deck',V.x,V.y,V.z),d=kit.shapes(deck);
  const floor=d.box(0xb7c8c6,0,-.19,0,V.width,.38,V.depth);floor.name='Observation deck solid floor';
  for(const x of [-V.width/2+.08,V.width/2-.08])d.box(0x72898e,x,-.24,0,.16,.28,V.depth-.02);
  for(let i=0;i<9;i++)d.box(0x8ba3a7,0,.012,-2.0+i*.50,V.width-.38,.018,.045);
  // Structural brackets connect the transparent viewing area back to the tower.
  for(const z of [-1.5,1.5]){
    d.box(0x677f87,-2.30,-1.18,z,6.0,.32,.34).rotation.z=.40;
    d.box(0x677f87,-2.30,-.45,z,6.0,.24,.28);
  }
  for(const z of [-V.depth/2+.06,V.depth/2-.06]){
    for(let i=0;i<7;i++)d.box(0x4f737e,-2.38+i*.79,.63,z,.11,1.26,.11);
    for(const y of [.36,.78,1.25])d.box(0xdbe8e5,0,y,z,V.width,.09,.09);
  }
  for(const x of [-V.width/2+.06,V.width/2-.06]){
    for(let i=1;i<6;i++)d.box(0x4f737e,x,.63,-2.24+i*.745,.11,1.26,.11);
    for(const y of [.36,.78,1.25])d.box(0xdbe8e5,x,y,0,.09,.09,V.depth);
  }
  // Access hatch and yellow perimeter strip, not an interactive climbing route.
  d.box(0x657d86,-1.48,.03,-1.28,1.15,.06,1.05);
  d.box(0xf4ca68,-1.48,.068,-.77,.8,.015,.09);
  for(const x of [-2.3,2.3])d.box(0xecc46b,x,.034,0,.10,.018,V.depth-.22);
  // A windsock gives a visible indication of wind speed, with its tail pointing downwind (-Z).
  const sock=addGroup(THREE,scene,'Wind sock',FARM_LAYOUT.sock.x,0,FARM_LAYOUT.sock.z),w=kit.shapes(sock);
  w.pipe(0x778f8f,0,1.65,0,.06,.095,3.3,10);
  w.pipe(0xf0ebcf,0,.10,0,.32,.39,.20,12);
  const cloth=addGroup(THREE,sock,'Windsock cloth',0,3.18,0);
  const sections=[];
  for(let i=0;i<6;i++){
    const a=.32-i*.038,b=.32-(i+1)*.038;
    const section=addGroup(THREE,cloth,'Windsock segment',0,0,-i*.25),m=kit.shapes(section);
    const mesh=m.pipe(i%2?0xfff2d9:0xe5794c,0,0,-.125,a,b,.26,14);mesh.rotation.x=Math.PI/2;
    sections.push(section);
  }
  // Low-voltage visual exhibit inside a fenced utility yard; no exposed clickable cables.
  const station=addGroup(THREE,scene,'Wind farm substation',FARM_LAYOUT.station.x,0,FARM_LAYOUT.station.z),u=kit.shapes(station);
  u.box(0xbcc4bd,0,.06,0,4.3,.12,3.3);
  u.box(0x8aa8ac,0,.78,0,2.2,1.42,1.42);
  u.box(0x57747c,0,1.54,0,2.36,.15,1.58);
  for(let i=0;i<7;i++)u.box(0x627e85,-.93+i*.31,.79,.75,.16,1.06,.22);
  for(const x of [-.72,0,.72]){
    u.pipe(0x6f898d,x,1.78,0,.11,.11,.36,10);
    for(let k=0;k<3;k++)u.pipe(0xc4d8da,x,1.68+k*.12,0,.18,.18,.055,12);
  }
  const output=new THREE.MeshLambertMaterial({color:0xdbc67a,emissive:0xffc54d,emissiveIntensity:0});
  for(let i=0;i<3;i++){
    const mesh=kit.mesh(kit.round,output,-.30+i*.3,1.13,.89,.095,.095,.06,station);mesh.name='Substation indicator';
  }
  for(const z of [-1.63,1.63])for(let i=0;i<7;i++)u.box(0x607f82,-2.03+i*.67,.46,z,.075,.9,.075);
  for(const x of [-2.11,2.11])for(let i=0;i<5;i++)u.box(0x607f82,x,.46,-1.55+i*.77,.075,.9,.075);
  for(const y of [.36,.89]){
    for(const z of [-1.63,1.63])u.box(0x607f82,0,y,z,4.25,.07,.07);
    for(const x of [-2.11,2.11])u.box(0x607f82,x,y,0,.07,.07,3.26);
  }
  for(let i=0;i<6;i++){
    const x=-16+(i%3)*6,z=23+Math.floor(i/3)*6;
    out.house(x,z,Math.PI,{wall:[0xd9e5d2,0xf4e1bf,0xe6cdb8][i%3],roof:0xab7160});
  }
  // Wind ribbons are an educational overlay, not particles thrown by the blades.
  const ribbons=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),
    new THREE.MeshBasicMaterial({color:0xe2f9fb,transparent:true,opacity:.52,depthWrite:false}),34);
  ribbons.name='Wind stream ribbons';ribbons.frustumCulled=false;scene.add(ribbons);
  const dummy=new THREE.Object3D();let windPhase=0,shownWind=0;
  function update(dt,wind,power,immediate=false){
    shownWind=immediate?wind:shownWind+Math.max(-dt*2,Math.min(dt*2,wind-shownWind));
    windPhase=(windPhase+dt*(.10+.31*shownWind))%1;
    cloth.rotation.x=-1.17*(1-shownWind);
    for(let i=0;i<sections.length;i++){
      sections[i].position.x=.055*Math.sin(windPhase*6.283-i*.6)*shownWind*(i/5);
      sections[i].rotation.y=.10*Math.sin(windPhase*6.283-i*.6)*shownWind;
    }
    for(let i=0;i<ribbons.count;i++){
      const p=(windPhase+i/ribbons.count)%1,x=-11+(i%7)*3.2,y=12+(i%5)*2.6;
      dummy.position.set(x,y,16-34*p);dummy.rotation.set(0,0,0);
      dummy.scale.set(.025*shownWind,.025*shownWind,(.7+(i%3)*.40)*shownWind);dummy.updateMatrix();ribbons.setMatrixAt(i,dummy.matrix);
    }
    ribbons.visible=shownWind>.03;ribbons.instanceMatrix.needsUpdate=true;
    // Output indication follows the main generator's actual rotation.
    hero.update(dt,{wind,power,immediate});output.emissiveIntensity=2.6*hero.power;
    for(let i=0;i<turbines.length;i++)turbines[i].update(dt,{wind:wind*(.83+(i%3)*.055),power,immediate});
  }
  function reset(){windPhase=shownWind=0;hero.reset();for(const t of turbines)t.reset();update(0,0,0);}
  return {hero,update,reset,targets:[
    {id:'windsock',object:sock,hit:createHitBox(THREE,sock,{radius:.85,y:2.6})},
    {id:'wind-station',object:station,hit:createHitBox(THREE,station,{radius:1.2,y:1.0})},
  ]};
}
