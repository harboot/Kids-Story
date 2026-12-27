import {court,follow} from './court.js';
import {garden} from './garden.js';
import {forestGround} from './forest.js';
import {between} from '../../core/story-watch.js';
import {addGroup} from '../../core/geometry.js';

function entrance(THREE,scene,kit,sound){
  const set=garden(THREE,scene,kit,sound),{mesh,box,matte,round}=kit;
  const arch=addGroup(THREE,scene,'Gate of swallows',0,0,-3.5);
  const brass=matte(0xdab476),stone=matte(0xa8a6bb);
  for(const side of [-1,1]){
    const x=side*3;
    mesh(box,stone,x,2,0,.8,4,.8,arch);
    for(const y of [.2,3.8,4.2])mesh(box,brass,x,y,0,1,.19,1,arch);
    mesh(round,brass,x,4.64,0,.32,.52,.32,arch);
    for(let i=0;i<8;i++){
      const a=i*.19;
      mesh(box,stone,x*Math.cos(a),4+2*Math.sin(a),0,.62,.52,.8,arch).rotation.z=-side*a;
    }
  }
  mesh(box,brass,0,6,0,.73,.8,.92,arch).rotation.z=Math.PI/4;
  return set;
}
export function gateGround(x,z){
  return Math.abs(z+3.5)<.55&&Math.abs(x)<3.6?6.6:forestGround(x,z);
}
const bellePath=[[0,.45,4,3.2],[10,-.36,1,3],[21,-.34,.42,1.9],[32,.04,.33,1.6],[43,.04,.33,1.6],
  [50,-.22,.59,4.2],[57,-.22,.59,5.9],[61,-.22,.59,3.2],[70,-.38,-5.7,3.15]];
const fatherPath=[[0,-1,4,3],[9,-1.65,1.65,2.4],[24,-1.55,1.63,2.25],[42,-1.55,1.63,2.25],[51,-1.05,1.26,1.94],[55,-1.05,1.26,.2],[66,0,8,0],[70,0,8,0]];
const beastPath=[[0,.3,-6,0],[9,.3,-5,0],[19,1.35,-.56,-.89],[29,1.35,-.56,-.89],[40,1.65,.07,-1.38],
  [48,1.4,-.05,-1.36],[57,1.4,-.05,-1.36],[62,.65,-.6,-3.1],[70,.45,-6.6,-3.1]];
export const MEETING_FRAMES=[[-.45,1.3,2,.48,6],[.55,1.5,-1.9,.53,7],[-.25,1.47,.5,-.14,5.8],
  [.6,1.57,.2,.82,4.8],[.95,1.83,.12,-.48,4.65],[-.55,1.38,1.55,.86,6.2],[0,1.65,-2.3,.19,8.4]];
function direct(t,passed,{father,belle,beast},set,sound){
  follow(father,t,fatherPath,{wave:between(t,50,56),bow:between(t,26,31)});
  follow(belle,t,bellePath,{talk:between(t,21,28)+between(t,31,38)+between(t,50,53),bow:between(t,22,26),wave:between(t,53,59)});
  follow(beast,t,beastPath,{bow:between(t,41,47,2)+between(t,57,61),talk:between(t,42,49)});
  if(passed(11)||passed(42))sound('greet');
  if(passed(21)||passed(52))sound('hello');
  if(passed(32))set.react();
  if(passed(55))sound('father');
  if(passed(64))set.targets[1].onTap();
}
export const createMeetingScene=context=>court(context,{index:3,homes:{father:{x:-2.16,z:1.72,yaw:.93},belle:{x:-.4,z:.57,yaw:.63},beast:{x:1.5,z:0,yaw:-.68}},build:entrance,ground:gateGround,frames:MEETING_FRAMES,direct});
