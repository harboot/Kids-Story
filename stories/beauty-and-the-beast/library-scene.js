import {addGroup} from '../../core/geometry.js';
import {between} from '../../core/story-watch.js';
import {court,follow} from './court.js';
import {room,roomGround,ornaments} from './room.js';

function library(THREE,scene,kit,sound){
  room(THREE,scene,kit,{wall:0x566952,floor:0xe5bc90,height:11.6});
  const {mesh,box,round,matte}=kit,oak=matte(0x67403a),gold=matte(0xd9ae68);
  const colors=[0x924553,0x396672,0x849258,0xb87938,0x725983].map(c=>matte(c));
  const paper=matte(0xf1d9ac),dark=matte(0x492d35);
  function shelves(name,x,z,yaw, ladder=false){
    const rack=addGroup(THREE,scene,name,x+.00137,0,z+.00153,yaw);
    mesh(box,dark,0,4.78,-.244,2.34,9.56,.25,rack);
    for(const side of [-1,1]){
      mesh(box,oak,side*1.12,4.81,.055,.167,9.62,.66,rack);
      mesh(box,gold,side*1.12,4.81,.401,.048,9.5,.041,rack);
    }
    for(let row=0;row<12;row++){
      const y=.27089+row*.78;
      mesh(box,oak,0,y,.006,2.27,.092,.74,rack);
      mesh(box,gold,0,y+.011,.382,2.22,.037,.022,rack);
      for(let i=0;i<12;i++){
        if((i+row*3)%13===11)continue;
        const x=-.94+i*.171,h=.43+.065*((i*3+row)%4);
        mesh(box,colors[(row+i*2)%colors.length],x,y+.05+h/2,.052,.144,h,.43,rack);
        const accent=i%4===0?paper:gold;
        const trimY=y+.095+h*.67;
        mesh(box,accent,x,trimY,.276,.118,.025,.019,rack);
        if(i%3===1)mesh(box,gold,x,trimY-.072,.275,.072,.018,.018,rack);
      }
    }
    mesh(box,oak,0,9.59,-.025,2.51,.27,.86,rack);
    mesh(box,gold,0,9.75,.007,2.42,.077,.80,rack);
    mesh(box,oak,0,.137,.016,2.43,.23,.84,rack);
    if(ladder){
      const steps=addGroup(THREE,rack,'Brass book ladder',.58,.00037,.93);
      const height=8.64,run=.57;
      for(const side of [-1,1]){
        const rail=mesh(box,oak,side*.255,height/2,-run/2,.086,height,.095,steps);
        rail.rotation.x=-Math.atan2(run,height);
        mesh(box,gold,side*.255,.115,.006,.112,.18,.122,steps);
        mesh(round,gold,side*.255,height,-run,.099,.084,.087,steps);
      }
      for(let i=0;i<23;i++){
        const y=.31+i*.365;
        mesh(box,oak,0,y,-run*y/height,.494,.051,.109,steps);
        mesh(box,gold,0,y+.021,-run*y/height+.052,.44,.022,.031,steps);
      }
    }
  }
  for(const x of [-6,-3.66,3.66,6])shelves('Rear bookcase',x,-5.31,0,x===-6);
  for(const side of [-1,1])for(let i=0;i<5;i++){
    shelves(side<0?'Left bookcase':'Right bookcase',side*7.27,-4.09+i*2.67,-side*Math.PI/2,i===1);
  }
  const chandelier=addGroup(THREE,scene,'Reading hall chandelier',0,8.45,-1.4);
  mesh(new THREE.CylinderGeometry(.044,.044,3.1,8),gold,0,1.58,0,1,1,1,chandelier);
  mesh(new THREE.TorusGeometry(1.34,.068,8,28),oak,0,0,0,1,1,1,chandelier).rotation.x=Math.PI/2;
  const glow=new THREE.MeshLambertMaterial({color:0xffe4ad,emissive:0xd48447,emissiveIntensity:.62});
  for(let i=0;i<10;i++){
    const a=i*2*Math.PI/10,x=1.34*Math.sin(a),z=1.34*Math.cos(a);
    mesh(round,gold,x,.02,z,.132,.10,.132,chandelier);
    mesh(kit.facet,glow,x,.18,z,.09,.20,.09,chandelier);
  }
  const globe=addGroup(THREE,scene,'Navigator globe',-3,0,0);
  mesh(new THREE.CylinderGeometry(.12,.33,1.05,10),oak,0,.525,0,1,1,1,globe);
  const world=addGroup(THREE,globe,'Atlas seas',0,1.59,0);
  mesh(round,matte(0x3984a4),0,0,0,.62,.62,.62,world);
  for(let i=0;i<19;i++){
    const a=i*2.4,y=.46*Math.sin(i*.7),r=Math.sqrt(.35-y*y);
    mesh(round,matte(0x8fad68),r*Math.sin(a),y,r*Math.cos(a),.14,.13,.085,world).rotation.y=a;
  }
  mesh(new THREE.TorusGeometry(.71,.038,8,32),gold,0,1.59,0,1,1,1,globe);
  const table=addGroup(THREE,scene,'Map table',2.9,0,-.55);
  mesh(box,oak,0,1.1,0,1.85,.16,1.02,table);
  for(const x of [-.72,.72])for(const z of [-.35,.35])mesh(box,oak,x,.52,z,.14,1.05,.14,table);
  mesh(box,matte(0xf6e3b7),.39,1.26,0,.78,.14,.88,table);
  const lid=addGroup(THREE,table,'Island cover',0,1.35,0);
  mesh(box,colors[0],.4,0,0,.8,.06,.93,lid);
  mesh(box,gold,.4,.04,0,.35,.016,.38,lid);
  mesh(round,colors[2],.37,1.33,0,.23,.015,.27,table);
  return ornaments(THREE,sound,[
    ['globe',globe,(k,t,film)=>world.rotation.y=.16*t+3*Math.max(k,film?between(t,21,30,4):0)],
    ['atlas',table,(k,t,film)=>lid.rotation.z=2.97*Math.max(k,film?between(t,33,54,2):0)],
  ]);
}
const reader=[[0,-.5,3,3],[9,-.9,-1,3.4],[17,-2,-2,3.8],[23,-2,0,4.7],[27,-2,0,4.7],[33,-.35,.5,7.6],
  [39,.55,.46,7.87],[46,.55,.46,6.68],[55,.55,.46,7.8],[63,-.3,.85,8],[70,-.3,.85,7.3]];
const host=[[0,1,1,-.64],[10,1.6,-2.66,-1.48],[19,.8,-2.1,-.9],[29,.25,-1.6,-1.2],
  [31,1.99,-1.37,.67],[38,1.99,-1.37,.67],[45,1.59,.18,-1.2],[69,1.59,.18,-1.1],[70,1.59,.18,-1.15]];
export const LIBRARY_FRAMES=[[0,3.20,-.32,-.22,9.1,.76],[-1.18,3.79,-2.38,.13,9.2,.78],[-2.36,1.45,0,.47,4.9],
  [1.55,1.56,-.65,.24,5.9,2.4],[.8,1.51,.16,.37,4.6],[1.12,1.75,.3,-.15,4.9],[.4,1.52,.6,.32,5.4]];
export const createLibraryScene=context=>court(context,{index:5,homes:{belle:{x:-.72,z:.31,yaw:.31},beast:{x:1.01,z:0,yaw:-.51}},
  actorOptions:{belle:{carryBook:true}},build:library,ground:roomGround,turnLimit:.6,frames:LIBRARY_FRAMES,direct(t,passed,{belle,beast},set,sound){
    follow(belle,t,reader,{talk:between(t,21,26)+between(t,41,49)+between(t,60,65),read:between(t,39,54,2),bow:between(t,55,58),wave:between(t,65,69)});
    follow(beast,t,host,{talk:between(t,2,7)+between(t,32,37)+between(t,50,56)+between(t,65,69),bow:between(t,33,38)+between(t,55,59),wave:between(t,11,17)});
    if(passed(22)||passed(34)||passed(41))sound('book');
    if(passed(53)||passed(65))sound('hello');
  }});
