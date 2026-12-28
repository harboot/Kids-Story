import {court,follow} from './court.js';
import {estateGate,gateGround} from './estate-gate.js';
import {between} from '../../core/story-watch.js';
import {smooth} from '../../core/story-timeline.js';

export {gateGround};
const strideSpeed=.88;
const bellePath=[
  [0,-.36,6.0,3.13],[16,-.45,.56,2.33],[20,-.45,.56,1.91],[50,-.45,.56,1.91],
  [53,-.45,.56,5.02],[58,-.45,.56,6.16],[61,-.45,.56,3.22],[70,-.44,-6.55,3.14],
];
const fatherPath=[
  [0,-1.42,6.2,3.14],[16,-1.65,1.45,2.54],[20,-1.65,1.45,2.17],[50,-1.65,1.45,2.17],
  [53,-1.65,1.45,.19],[66,-.28,8.6,.19],[70,-.28,8.6,.19],
];
const beastPath=[
  [0,.18,-8.4,0],[10,.18,-8.4,0],[16,.42,-3.93,.19],[20,1.22,-.05,-1.22],
  [57,1.22,-.05,-1.22],[61,1.22,-.05,-2.98],[70,.55,-7.65,-3.08],
];
export const MEETING_FRAMES=[
  [0,3.25,-.5,.13,9.25,.87],[.45,1.79,-2.14,.25,7.4,1.5],
  [-.35,1.46,.53,-.21,5.4],[.13,1.45,.38,.28,4.58],[.51,1.63,.30,-.38,4.79],
  [-.59,1.45,1.58,.78,6.25],[0,3.18,-2.3,.10,9.2,1.03],
];
function direct(t,passed,{father,belle,beast},set,sound){
  follow(father,t,fatherPath,{bow:between(t,25,31),wave:between(t,49,52)},strideSpeed);
  follow(belle,t,bellePath,{talk:between(t,21,28)+between(t,31,38)+between(t,50,52),
    bow:between(t,22,26),wave:between(t,53,59)},strideSpeed);
  follow(beast,t,beastPath,{bow:between(t,41,47,2)+between(t,57,61),talk:between(t,42,49)},strideSpeed);
  set.opening=smooth((t-9)/3);
  if(passed(10)||passed(42))sound('greet');
  if(passed(21)||passed(52))sound('hello');
  if(passed(54))sound('father');
  if(passed(63))set.targets[1].onTap();
}
export const createMeetingScene=context=>court(context,{
  index:3,
  homes:{father:{x:-1.65,z:1.45,yaw:2.17},belle:{x:-.45,z:.56,yaw:1.91},beast:{x:1.22,z:-.05,yaw:-1.22}},
  actorOptions:{belle:{carryBook:false}},
  build:estateGate,ground:gateGround,frames:MEETING_FRAMES,direct,
  lighting:{sky:0xc0dde9,fog:[41,131],fogColor:0xd4e2e5,
    hemisphere:[0xffefd8,0x86958a,1.95],sun:{color:0xffdfb0,intensity:1.94,position:[-12,15,8]}},
});
