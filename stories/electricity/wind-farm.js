import { addGroup } from '../../core/geometry.js';
import { createOutside } from '../../core/outside.js';
import { createHitBox } from '../../core/story-scene.js';
import { createWindTurbine,createBladeGeometry } from './wind-model.js';

const PALETTE=[0x649b5f,0x80af6a,0xa4b875,0x94b56d];
export const FARM_LAYOUT=Object.freeze({niko:{x:-3.8,z:5.6},lumi:{x:-1.9,z:5.6},sock:{x:4.8,z:3.6},station:{x:8.2,z:-2.8}});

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
  for(const [x,z,scale] of [[-13,-13,.92],[13,-14,1],[-26,-25,1],[1,-31,1.17],[29,-29,1.1],[-32,8,.85],[27,15,.86]]){
    const one=createWindTurbine(THREE,scene,kit,{x,z,scale,cutaway:false,hitAreas:false,bladeGeometry});
    turbines.push(one);
  }
  const hero=createWindTurbine(THREE,scene,kit,{bladeGeometry});hero.object.name='Main wind turbine';
  out.trees(150,15,70,[0x518b56,0x77a95f,0x40805b],(x,z)=>Math.abs(x)>9&&
    [[-13,-13],[13,-14],[-26,-25],[1,-31],[29,-29],[-32,8],[27,15]].every(([a,b])=>Math.hypot(x-a,z-b)>5));
  out.hills([0x7fa292,0x92b7a1,0x5f958a],26,6.8);
  out.clouds(0xf8fdff,14);
  // Visitor viewing area: the characters cannot enter the turbine's service area.
  const deck=addGroup(THREE,scene,'Fenced wind farm viewpoint',-2.85,0,5.85),d=kit.shapes(deck);
  d.box(0xd8c7a4,0,-.06,0,5.2,.12,3.5);
  for(let i=0;i<10;i++)d.box(i%2?0xe4ba7b:0xcca36b,-2.34+i*.52,.016,0,.50,.032,3.4);
  for(const z of [-1.72,1.72]){
    for(let i=0;i<8;i++)d.box(0x5a8586,-2.52+i*.72,.52,z,.10,1.05,.10);
    for(const y of [.39,.99])d.box(0x5a8586,0,y,z,5.13,.075,.085);
  }
  for(const x of [-2.56,2.56]){
    for(let i=0;i<5;i++)d.box(0x5a8586,x,.52,-1.72+i*.85,.10,1.05,.10);
    for(const y of [.39,.99])d.box(0x5a8586,x,y,0,.085,.075,3.50);
  }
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
      const p=(windPhase+i/ribbons.count)%1,x=-6.5+(i%7)*1.9,y=4.9+(i%5)*1.18;
      dummy.position.set(x,y,8-18*p);dummy.rotation.set(0,0,0);
      dummy.scale.set(.025*shownWind,.025*shownWind,(.35+(i%3)*.23)*shownWind);dummy.updateMatrix();ribbons.setMatrixAt(i,dummy.matrix);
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
