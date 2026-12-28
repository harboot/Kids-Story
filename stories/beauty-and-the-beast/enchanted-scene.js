import {addGroup} from '../../core/geometry.js';
import {between} from '../../core/story-watch.js';
import {court,follow} from './court.js';
import {room,roomGround,ornaments} from './room.js';

function decorateGallery(THREE,scene,kit){
  const {mesh,box,round,facet,matte}=kit;
  const fittings=addGroup(THREE,scene,'Gallery balcony and furnishings',.0037,.0011,.0061);
  const oak=matte(0x693b41),brass=matte(0xd2a568),stone=matte(0xf5d6aa);
  const light=new THREE.MeshLambertMaterial({color:0xffdc9b,emissive:0xbf742e,emissiveIntensity:.66});
  const teal=matte(0x276f75),wine=matte(0x813c58);
  // The balcony and side furniture frame the gallery's clear central route.
  mesh(box,oak,0,5.95,-4.89,14.8,.31,1.96,fittings);
  mesh(box,brass,0,6.19,-3.96,14.85,.19,.25,fittings);
  mesh(box,oak,0,7.11,-3.96,14.85,.16,.23,fittings);
  for(let i=0;i<31;i++){
    const x=-7.22+i*.48;
    mesh(new THREE.CylinderGeometry(.052,.068,.89,7),brass,x,6.64,-3.96,1,1,1,fittings);
  }
  for(const s of [-1,1]){
    for(const z of [-4.52,-1.36,2.73,6.63]){
      const x=s*7.08;
      mesh(new THREE.CylinderGeometry(.21,.26,9.85,12),stone,x,4.93,z,1,1,1,fittings);
      for(const y of [.2,.66,5.85,9.65])mesh(box,brass,x,y,z,.64,.18,.63,fittings);
    }
    for(const z of [-2.88,1.8,5]){
      mesh(box,wine,s*7.67,6.2,z,.052,3.33,1.53,fittings);
      for(const edge of [-.67,.67])mesh(box,brass,s*7.62,6.2,z+edge,.04,3.15,.048,fittings);
      mesh(facet,brass,s*7.60,6.29,z,.052,.48,.48,fittings);
      mesh(box,brass,s*7.58,7.92,z,.11,.11,1.81,fittings);
      mesh(box,oak,s*7.19,.59,z,.78,1.18,1.6,fittings);
      mesh(box,teal,s*6.783,.61,z,.056,.71,1.26,fittings);
      mesh(box,brass,s*6.73,.64,z,.06,.09,.22,fittings);
      mesh(new THREE.CylinderGeometry(.27,.38,.59,12),teal,s*7.14,1.48,z,1,1,1,fittings);
      for(let i=0;i<5;i++){
        const a=i*2.4;
        mesh(round,matte(i%2?0x719873:0x8eab67),s*7.14+.3*Math.sin(a),1.91+i*.063,z+.28*Math.cos(a),.14,.37,.19,fittings);
      }
    }
  }
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16,r=3.33;
    mesh(box,i%2?teal:brass,Math.sin(a)*r,.017,Math.cos(a)*r*.85,.27,.008,.27,fittings).rotation.y=a+.785;
  }
  const chandelier=addGroup(THREE,scene,'Gallery chandelier',0,7.3,-.38);
  mesh(new THREE.CylinderGeometry(.044,.044,3.12,8),brass,0,1.49,0,1,1,1,chandelier);
  for(const [r,y] of [[1.0,.5],[1.58,0]]){
    mesh(new THREE.TorusGeometry(r,.054,8,36),brass,0,y,0,1,1,1,chandelier).rotation.x=Math.PI/2;
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,x=r*Math.sin(a),z=r*Math.cos(a);
      mesh(round,brass,x,y-.12,z,.11,.09,.11,chandelier);
      mesh(round,light,x,y+.11,z,.071,.18,.071,chandelier);
      mesh(facet,teal,x,y-.28,z,.081,.18,.081,chandelier);
    }
  }
}

function gallery(THREE,scene,kit,sound){
  room(THREE,scene,kit,{height:10.4,wall:0x496979,floor:0xdec4a1});
  decorateGallery(THREE,scene,kit);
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
    // The fixed azimuth aims out of the flower. Only the inner hinge pitches.
    const ring=addGroup(THREE,root,'Petal azimuth '+i,0,1.76+(i%2)*.064,0,i*Math.PI/5);
    const hinge=addGroup(THREE,ring,'Brass petal '+i,0,0,i%2?.153:.211);
    const brass=i%2?matte(0xf4c581):gold;
    const blade=mesh(round,brass,0,.36,.018,i%2?.127:.158,i%2?.39:.48,.057,hinge);
    blade.rotation.x=-.13;
    const tip=mesh(round,brass,0,i%2?.72:.86,-.031,.085,.21,.044,hinge);
    tip.rotation.x=-.42;
    return hinge;
  });
  return ornaments(THREE,sound,[
    ['skiff',port,(k,t,film)=>{
      const lift=Math.max(k,film?between(t,20,39,3):0);
      ship.position.y=1.28+lift*(1.33+.14*Math.sin(t*1.6));
      ship.rotation.z=.08*Math.sin(t*2)-.45*(film?between(t,32,36):0);
      ship.position.x=lift*.43*Math.sin(t*.65);
    }],
    ['brass-bloom',root,(k,t,film)=>petals.forEach((p,i)=>{
      const open=Math.max(k,film?between(t,44+i*.65,61,2.6):0);
      p.rotation.x=-.105+(i%2?1.18:1.49)*open;
    })],
  ]);
}
const path=[[0,0,3,3.6],[9,-1.3,.42,4],[16,-1.91,-.45,4.7],[24,-1.91,-.45,4.7],
  [30,-1.91,-.45,4.7],[39,-1.91,-.45,4.7],[49,1.86,-.32,7.9],[60,1.86,-.32,7.9],[63,1.86,-.32,10.82],[70,1.20,.35,10.4]];
const guide=[[0,1,-3,0],[14,.35,-2,-.71],[39,.35,-2,-.71],[51,-1.31,-2,.84],[70,-1.31,-2,1.0]];
export const GALLERY_FRAMES=[[-.18,3.18,.19,.19,9.1,.71],[-2.41,1.42,-.43,.38,4.6],[-2.4,2.08,-.4,-.2,5.5],[-2.25,1.9,0,.4,5.3],
  [.8,1.4,0,-.12,7],[2.48,1.64,-.35,-.4,4.4],[.20,1.55,-.45,.19,6]];
export const createEnchantedScene=context=>court(context,{index:4,homes:{belle:{x:-.86,z:.5,yaw:-.37},beast:{x:1.05,z:-.24,yaw:-.42}},
  build:gallery,ground:roomGround,turnLimit:.61,frames:GALLERY_FRAMES,direct(t,passed,{belle,beast},set,sound){
    follow(belle,t,path,{bow:between(t,14,19),wave:between(t,30,36),talk:between(t,54,59)});
    follow(beast,t,guide,{wave:between(t,10,14),bow:between(t,63,68,2),talk:between(t,60,67)});
    if(passed(20)||passed(49))sound('hello');
    if(passed(33)||passed(62))sound('greet');
  }});
