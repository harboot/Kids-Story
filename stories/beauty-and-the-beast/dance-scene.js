import {addGroup} from '../../core/geometry.js';
import {between} from '../../core/story-watch.js';
import {smooth} from '../../core/story-timeline.js';
import {court,follow} from './court.js';
import {walkAmount} from './walking.js';
import {room,roomGround,ornaments} from './room.js';

export function ballroom(THREE,scene,kit,sound,night=true){
  const hall=room(THREE,scene,kit,{wall:night?0x424c75:0x8a98a4,floor:0xf4dbc0,night});
  const {mesh,round,box,matte}=kit,gold=matte(0xd6a354);
  const lights=new THREE.MeshLambertMaterial({color:0xffdf9b,emissive:0xca8524});
  const crown=addGroup(THREE,scene,'Starlight wheel',0,4.8,-1.6);
  mesh(new THREE.CylinderGeometry(.07,.11,2.4,9),gold,0,1.12,0,1,1,1,crown);
  mesh(new THREE.TorusGeometry(1.78,.06,8,36),gold,0,.12,0,1,1,1,crown).rotation.x=Math.PI/2;
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9,x=Math.sin(a),z=Math.cos(a);
    mesh(box,gold,.9*x,.12,.9*z,.034,.06,1.8,crown).rotation.y=a;
    mesh(kit.facet,lights,1.78*x,-.13,1.78*z,.11,.27,.11,crown);
    for(let j=0;j<12;j++)mesh(kit.facet,lights,6*x+j*.07,6.7,6*z+j*.17,.057,.094,.057,hall);
  }
  const stars=addGroup(THREE,scene,'Wishing stars',0,1.8,-2.4);
  for(let i=0;i<54;i++){
    const a=i*2.4;
    mesh(kit.facet,lights,3.71*Math.sin(a),1.29*Math.sin(i*.7),1.31*Math.cos(a),.054,.105,.054,stars);
  }
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const x=s*5.9,z=-4+i*2.15;
    mesh(new THREE.CylinderGeometry(.28,.34,6.8,16),matte(0xf5ddc2),x,3.4,z,1,1,1,hall);
    for(const y of [.3,.62,5.88,6.2])mesh(new THREE.CylinderGeometry(.43,.44,.16,16),gold,x,y,z,1,1,1,hall);
    mesh(round,lights,x-s*.39,2.43,z,.18,.33,.18,hall);
  }
  return ornaments(THREE,sound,[
    ['wheel',crown,(k,t)=>{crown.rotation.y=.14*t+k*.74;crown.position.y=4.8+.45*k;}],
    ['stars',stars,(k,t)=>{stars.rotation.y=.29*Math.sin(t*.6)+.63*k;stars.position.y=1.8+.28*Math.sin(t)+k;}],
  ]);
}
export const DANCE_FRAMES=[[0,2.32,0,.1,8],[0,1.58,.1,-.18,6],[0,1.34,0,.47,5.6],
  [0,1.3,0,-.29,6.6,3.1],[0,1.53,0,.24,5.3],[-.29,1.57,.2,.56,4.8],[0,1.34,1.94,.36,7]];
function dance(actor,t,s){
  const face=s>0?-Math.PI/2:Math.PI/2;
  if(t<24){
    follow(actor,t,[[0,2.25*s,-1.67,-s*.44],[9,1.65*s,0,face],[17,1.65*s,0,face],[24,.89*s,0,face]],
      {bow:between(t,s>0?10:16,s>0?16:21,2),talk:s>0?between(t,12,17):0,wave:0});
  }else if(t<=46){
    const u=(t-24)/22,a=smooth(u)*4*Math.PI,k=between(t,24,46,2);
    Object.assign(actor.travel,{weight:1,x:s*.89*Math.cos(a),z:s*.89*Math.sin(a),yaw:face-a,
      walk:walkAmount(.89*4*Math.PI*6*u*(1-u)/22),talk:.72*k,bow:.29*k*(1+Math.sin(a)),wave:0});
  }else{
    const path=s>0?[[46,.89,0,face],[53,1.25,-.24,-1],[61,1.25,-.24,-1],[70,.41,.74,-.08]]:
      [[46,-.89,0,face],[53,-1.32,.35,.35],[60,-1.32,.35,1.68],[64,-1.32,.35,.26],[70,-.17,5,0]];
    follow(actor,t,path,{talk:s>0?between(t,60,66):between(t,51,59),bow:s<0?between(t,47,54,2):between(t,57,61),wave:between(t,63,69)});
  }
}
export const createDanceScene=context=>court(context,{index:7,homes:{belle:{x:-.89,z:0,yaw:1},beast:{x:.89,z:0,yaw:-1}},
  build:ballroomSet,ground:roomGround,turnLimit:.55,frames:DANCE_FRAMES,direct(t,passed,{belle,beast},set,sound){
    dance(belle,t,-1);dance(beast,t,1);
    if(passed(3)||passed(30))set.react();
    if(passed(12)||passed(61))sound('greet');
    if(passed(24)||passed(39))set.targets[1].onTap();
  }});
function ballroomSet(THREE,scene,kit,sound){return ballroom(THREE,scene,kit,sound);}
