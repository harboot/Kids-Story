import {addGroup} from '../../core/geometry.js';
import {between} from '../../core/story-watch.js';
import {court,follow} from './court.js';
import {room,roomGround,ornaments} from './room.js';

function gallery(THREE,scene,kit,sound){
  room(THREE,scene,kit);
  const {mesh,box,round,matte}=kit,gold=matte(0xe3ad59),oak=matte(0x7c4b38);
  const [port,root]=[-3,3].map(x=>{
    const stand=addGroup(THREE,scene,x<0?'Sky harbour':'Brass garden',x,0,-.5);
    for(const y of [.1,.95])mesh(new THREE.CylinderGeometry(.59,.63,.15,12),gold,0,y,0,1,1,1,stand);
    mesh(new THREE.CylinderGeometry(.28,.38,.83,12),oak,0,.5,0,1,1,1,stand);
    return stand;
  });
  const ship=addGroup(THREE,port,'Cloud skiff',0,1.24,0);
  mesh(round,oak,0,0,0,.71,.21,.29,ship);
  mesh(box,gold,0,.49,0,.05,1,.06,ship);
  for(const side of [-1,1]){
    const sail=matte(side<0?0xffebbf:0x62bbb7);
    for(let i=0;i<10;i++){
      const width=.48-i*.043;
      mesh(box,sail,side*(.04+width/2),.25+i*.067,.08*Math.sin(i*.33),width,.071,.044,ship);
    }
    for(let i=-2;i<=2;i++)mesh(round,gold,i*.2,.015,side*.25,.048,.048,.048,ship);
  }
  mesh(box,matte(0xb73558),.15,1,0,.3,.15,.03,ship);
  mesh(new THREE.CylinderGeometry(.053,.067,.75,8),gold,0,1.41,0,1,1,1,root);
  mesh(round,matte(0xffce5a),0,1.85,0,.2,.2,.2,root);
  const petals=Array.from({length:10},(_,i)=>{
    const pivot=addGroup(THREE,root,'Brass petal '+i,0,1.76,0,i*Math.PI/5);
    mesh(round,i%2?gold:matte(0xf4c581),0,.39,.11,.19,.47,.072,pivot);
    return pivot;
  });
  return ornaments(THREE,sound,[
    ['skiff',port,(k,t,film)=>{
      const lift=Math.max(k,film?between(t,20,39,3):0);
      ship.position.y=1.28+lift*(1.33+.14*Math.sin(t*1.6));
      ship.rotation.z=.08*Math.sin(t*2)-.45*(film?between(t,32,36):0);
      ship.position.x=lift*.43*Math.sin(t*.65);
    }],
    ['brass-bloom',root,(k,t,film)=>petals.forEach((p,i)=>{
      p.rotation.x=.22+1.19*Math.max(k,film?between(t,45+i*.8,61,2):0);
    })],
  ]);
}
const path=[[0,0,3,3.6],[9,-1.3,.42,4],[16,-1.91,-.45,4.7],[24,-1.91,-.45,4.7],
  [33,-1.6,.1,4.3],[39,-1.6,.1,6.9],[46,1.65,.22,8.1],[55,1.86,-.32,7.9],[61,.87,.23,9.6],[70,-.43,0,9.1]];
const guide=[[0,1,-3,0],[16,.35,-2,-.71],[32,.35,-2,-.71],[48,-1.31,-2,.84],[61,-1.31,-2,.84],[70,-1.58,-.7,1.1]];
export const GALLERY_FRAMES=[[-.5,1.3,1,.5,6],[-2.41,1.42,-.43,.38,4.6],[-2.4,2.08,-.4,-.2,5.5],[-2.25,1.9,0,.4,5.3],
  [.8,1.4,0,-.12,7],[2.48,1.64,-.35,-.4,4.4],[-.4,1.42,-.64,.36,6]];
export const createEnchantedScene=context=>court(context,{index:4,homes:{belle:{x:-.86,z:.5,yaw:-.37},beast:{x:1.05,z:-.24,yaw:-.42}},
  build:gallery,ground:roomGround,turnLimit:.61,frames:GALLERY_FRAMES,direct(t,passed,{belle,beast},set,sound){
    follow(belle,t,path,{bow:between(t,14,19),wave:between(t,30,36),talk:between(t,54,59)});
    follow(beast,t,guide,{wave:between(t,10,14),bow:between(t,63,68,2),talk:between(t,60,67)});
    if(passed(20)||passed(49))sound('hello');
    if(passed(33)||passed(62))sound('greet');
  }});
