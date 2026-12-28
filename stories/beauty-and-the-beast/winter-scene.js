import {addGroup} from '../../core/geometry.js';
import {createHitBox} from '../../core/story-scene.js';
import {between} from '../../core/story-watch.js';
import {court,follow} from './court.js';
import {forestGround,woodland} from './forest.js';
import {castle} from './castle.js';

function winter(THREE,scene,kit,sound){
  woodland(THREE,scene,kit,true);
  const keep=castle(THREE,scene,kit,-14);
  const {mesh,box,round,matte}=kit,wood=matte(0x795148),white=matte(0xf8f9ff);
  const yard=addGroup(THREE,scene,'Winter orchard');
  for(let i=0;i<16;i++){
    if(i%4===0)continue;
    const a=i*Math.PI/8,x=6*Math.sin(a),z=6*Math.cos(a);
    mesh(box,wood,x,1,z,.21,2,.21,yard);
    for(let j=0;j<3;j++){
      const h=2+j*.67,r=1.32-j*.24;
      mesh(new THREE.ConeGeometry(r,1.8,10),matte(0x44776e),x,h,z,1,1,1,yard);
      mesh(new THREE.ConeGeometry(r*.88,1.62,10),white,x,h+.19,z,1,1,1,yard);
    }
  }
  const stand=addGroup(THREE,scene,'Seed tray',-.12,0,-.65);
  mesh(box,wood,0,.65,0,.14,1.3,.14,stand);
  mesh(box,wood,0,1.23,0,1.75,.12,.75,stand);
  for(let i=0;i<28;i++)mesh(round,matte(0xe7b968),.69*Math.sin(i),1.31,.23*Math.cos(1.37*i),.032,.024,.045,stand);
  const tree=addGroup(THREE,scene,'Rowan',-3.7,0,-2);
  mesh(new THREE.CylinderGeometry(.1,.24,3.5,8),wood,0,1.75,0,1,1,1,tree);
  for(const s of [-1,1]){
    mesh(box,wood,s*.74,2.44,0,1.63,.13,.17,tree);
    mesh(box,white,s*.74,2.54,0,1.63,.074,.18,tree);
    const branch=addGroup(THREE,tree,'Berry branch '+s,s*.69,2.57,-.16);
    const twig=mesh(new THREE.CylinderGeometry(.029,.055,1.04,7),wood,s*.26,.45,-.084,1,1,1,branch);
    twig.rotation.z=-s*.55;
    const berries=matte(0xa63e51),dry=matte(0x876653);
    for(let j=0;j<3;j++){
      const x=s*(.19+j*.14),y=.27+j*.235,z=-.105-j*.021;
      const stem=mesh(new THREE.CylinderGeometry(.010,.019,.34,6),wood,x+s*.10,y+.035,z,1,1,1,branch);
      stem.rotation.z=-s*.94;
      const bunch=addGroup(THREE,branch,'Rowan berry cluster',x+s*.239,y-.062,z+.041);
      for(let k=0;k<5;k++){
        const a=k*2.4,dy=k*.035,dx=.086*Math.cos(a),dz=.069*Math.sin(a);
        const berryStem=mesh(new THREE.CylinderGeometry(.005,.008,.175,5),dry,dx*.5,.10-dy*.5,dz*.5,1,1,1,bunch);
        berryStem.rotation.z=-dx*4;
        mesh(round,berries,dx,-dy,dz,.043,.048,.043,bunch);
        mesh(kit.facet,dry,dx,-dy-.042,dz,.016,.012,.016,bunch);
      }
    }
  }
  const flock=addGroup(THREE,scene,'Winter robins');
  const birds=[-1,0,1].map(i=>{
    const body=addGroup(THREE,flock,'Robin '+i),brown=matte(0x6b4a41);
    mesh(round,brown,0,0,0,.175,.175,.24,body);
    mesh(round,matte(0xc56b43),0,-.016,.132,.133,.123,.127,body);
    mesh(round,brown,0,.16,.13,.14,.13,.14,body);
    mesh(new THREE.ConeGeometry(.047,.12,6),matte(0xfac361),0,.14,.31,1,1,1,body).rotation.x=Math.PI/2;
    mesh(box,brown,0,.04,-.27,.13,.055,.26,body).rotation.x=.27;
    const wings=[-1,1].map(s=>{
      mesh(round,matte(0x241c2a),s*.092,.19,.219,.026,.026,.026,body);
      for(const offset of [-.025,.019])mesh(kit.facet,matte(0x765645),s*.074+offset,-.166,.059,.019,.018,.061,body);
      const wing=addGroup(THREE,body,'Wing '+s,s*.14,.04,0);
      mesh(round,brown,s*.17,0,-.02,.2,.04,.118,wing);return wing;
    });
    return {body,wings,i};
  });
  const snow=new THREE.InstancedMesh(kit.facet,white,420),dummy=new THREE.Object3D();
  snow.name='Falling snow';snow.frustumCulled=false;scene.add(snow);
  let age=5,light=5,lift=0;
  function react(){age=0;sound('greet');}
  return {react,targets:[{id:'robins',object:flock,hit:createHitBox(THREE,flock,{radius:.83,y:0}),onTap:react},
    {id:'seeds',object:stand,hit:createHitBox(THREE,stand,{radius:.77,y:1.16}),onTap:react},
    {id:'castle',object:keep.object,onTap(){light=0;sound('hello');}}],
    reset(){lift=0;age=light=5;},update(dt,t,film){
      const visit=film?between(t,29,68,5):1,want=between(age+=dt,0,2.5,.95);
      lift+=Math.max(-1.6*dt,Math.min(1.6*dt,want-lift));
      keep.light(between(light+=dt,0,2.4));
      flock.position.set(-3.7+3.58*visit,2.76-1.27*visit+1.25*Math.sin(Math.PI*visit)+lift,-2+1.35*visit);
      for(const {body,wings,i} of birds){
        const fly=Math.max(lift,Math.sin(Math.PI*visit),film&&i===1?between(t,40,49,2):0);
        body.position.set(i*.58+fly*.36,fly*(.8+.1*Math.sin(t*4+i)),fly*.45);
        body.rotation.y=.42*Math.sin(t+i);body.rotation.x=.25*(1-fly)*Math.sin(3*t+i);
        wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(-1.29*(1-fly)+fly*.45*Math.sin(t*8+i)));
      }
      for(let i=0;i<snow.count;i++){
        dummy.position.set(11*Math.sin(i*31)+.4*Math.sin(t+i),9-(i*1.56+t*.7)%9,10*Math.cos(i*13));
        dummy.scale.setScalar(.018+.009*(i%3));dummy.updateMatrix();snow.setMatrixAt(i,dummy.matrix);
      }
      snow.instanceMatrix.needsUpdate=true;
    }};
}
const reader=[[0,-.95,3,3.4],[11,-1.94,-.69,4.16],[20,-1.94,-.69,4.16],[27,-1.5,.35,2.14],[39,-1.5,.35,2.14],
  [49,-1.26,.8,1.44],[55,-1.26,.8,7.72],[61,-1.5,.49,8.2],[70,-1.5,.49,10.1]];
const host=[[0,1.3,3,3.3],[13,.95,.27,4.35],[24,1.62,.22,4.3],[36,1.62,.22,4.3],[44,1.36,-.24,4.9],[53,1.39,.77,5.1],[59,1.39,.77,11.38],[62,.98,.7,10.5],[70,.98,.7,10.5]];
export const WINTER_FRAMES=[[0,1.4,1,.18,6],[-2.83,2,-1.2,.3,5],[-.2,1.33,0,.42,6],[-1,1.7,-.9,.12,6],[.9,1.92,-.38,-.12,4.7],[0,1.35,.7,.15,6],[-.94,1.6,-.53,.46,7]];
export const createWinterScene=context=>court(context,{index:6,homes:{belle:{x:-1.36,z:.41,yaw:.79},beast:{x:1.45,z:.14,yaw:-.96}},
  build:winter,ground:forestGround,frames:WINTER_FRAMES,direct(t,passed,{belle,beast},set,sound){
    follow(belle,t,reader,{talk:between(t,21,26),wave:between(t,11,16)+between(t,62,69)});
    follow(beast,t,host,{bow:between(t,42,48,2),wave:between(t,62,69)});
    if(passed(12)||passed(31)||passed(43)||passed(63))sound('greet');
    if(passed(52))sound('hello');
  }});
