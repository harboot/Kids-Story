import {court,follow} from './court.js';
import {garden} from './garden.js';
import {forestGround} from './forest.js';
import {between} from '../../core/story-watch.js';
import {smooth} from '../../core/story-timeline.js';

const fatherPath=[[0,-.6,-4,.1],[10,-.62,.12,-.9],[17,-.98,.25,-1.6],[24,-.98,.25,-1.6],
  [31,-.46,.34,.7],[39,-.75,.62,1.8],[52,-.75,.62,1.8],[61,-.25,.5,1.6],[70,-.66,1.8,.12]];
const beastPath=[[0,.22,-8,0],[27,.22,-8,0],[34,.18,-4,0],[39,1.4,-.4,-1.1],[49,.96,.08,-1.24],
  [55,1.38,-.81,-1.5],[63,1.1,-.14,-1.15],[70,1.1,-.14,-.76]];
export const ROSE_FRAMES=[[-.5,1,-1.7,.53,6],[-1.27,1.25,.22,-.38,3.6],[-1,1.25,.2,.26,3.65],
  [1,1.45,-2,.32,7.6],[.52,1.72,.1,-.25,5.3],[-.05,1.31,0,.35,5.6],[.1,1.43,.85,.26,6.2]];
function direct(t,passed,{father,beast},set,sound){
  follow(father,t,fatherPath,{bow:between(t,17,26,2)+between(t,48,55,2),talk:between(t,18,29,2)+between(t,51,59),wave:between(t,64,69)});
  follow(beast,t,beastPath,{talk:between(t,40,49)+between(t,60,68),bow:between(t,44,49,2),wave:between(t,61,65)});
  set.holder=father;set.pick=smooth((t-20)/2);
  if(passed(12))set.react();
  if(passed(22))sound('book');
  if(passed(32))set.targets[1].onTap();
  if(passed(41)||passed(61))sound('greet');
  if(passed(52))sound('father');
}
export const createRoseScene=context=>court(context,{index:2,homes:{father:{x:-.54,z:.44,yaw:.8},beast:{x:1.26,z:0,yaw:-.68}},build:garden,ground:forestGround,frames:ROSE_FRAMES,direct});
