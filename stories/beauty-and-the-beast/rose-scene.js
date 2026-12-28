import {court,follow} from './court.js';
import {garden} from './garden.js';
import {forestGround} from './forest.js';
import {createSwallowGate} from './swallow-gate.js';
import {createHitBox} from '../../core/story-scene.js';
import {between} from '../../core/story-watch.js';
import {smooth} from '../../core/story-timeline.js';
import {morningWildlife} from './morning-wildlife.js';

const fatherPath=[
  [0,-.6,-4,.1],[10,-.62,.12,-.9],[17,-.98,.25,-1.6],[24,-.98,.25,-1.6],
  [27,-.98,.25,2.82],[38,-.69,.57,1.86],[66,-.69,.57,1.86],
  [67.5,-.69,.57,.14],[70,-.40,2.22,.14],
];
const beastPath=[
  [0,0,-13.5,0],[27,0,-13.5,0],[32,0,-6.6,0],
  [39,1.14,-.05,-1.25],[70,1.14,-.05,-1.25],
];
export const ROSE_FRAMES=[
  [-.5,1.15,-1.7,.37,6],[-1.27,1.25,.22,-.38,3.6],[-1,1.25,.2,.26,3.65],
  [-.69,2.63,-5,.15,9.3,1.32],[.36,1.65,.25,-.19,5.35],
  [.06,1.43,.22,.29,5.4],[.24,1.55,.73,.26,6.2],
];

function walkTo(actor,t,path,pose){
  let end=path.findIndex(([at])=>at>t);
  if(end===-1)end=path.length-1;
  const [a,x,z]=path[end-1],[b,nextX,nextZ]=path[end];
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  const speed=Math.hypot(nextX-x,nextZ-z)*6*u*(1-u)/(b-a);
  follow(actor,t,path,{...pose,walk:Math.min(1,speed/.94)});
}
function morningGarden(THREE,scene,kit,sound,{beast}){
  const set=garden(THREE,scene,kit,sound,{sideView:true});
  const gate=createSwallowGate(THREE,scene,kit,-10.2);
  gate.object.scale.setScalar(.86);
  set.openGate=gate.open;
  const wildlife=morningWildlife(THREE,scene,kit,sound);
  const {reset,update}=set;
  let gateAge=4;
  set.targets.push(...wildlife.targets,{
    id:'estate-gate',object:gate.object,hit:createHitBox(THREE,gate.object,{radius:1.65,y:1.4}),
    onTap(){if(gateAge>=2.5){gateAge=0;sound('greet');}},
  });
  set.reset=()=>{
    reset.call(set);
    gateAge=4;
    gate.open(0);
    wildlife.reset();
    beast.object.visible=true;
  };
  set.update=(dt,t,playing)=>{
    update.call(set,dt);
    wildlife.update(dt,t,playing);
    if(!playing)gate.open(between(gateAge+=dt,0,2.5,.8));
  };
  return set;
}
function direct(t,passed,{father,beast},set,sound){
  walkTo(father,t,fatherPath,{bow:between(t,17,26,2)+between(t,48,55,2),
    talk:between(t,18,24,2)+between(t,51,59),wave:between(t,63,66)});
  walkTo(beast,t,beastPath,{talk:between(t,40,49)+between(t,60,68),bow:between(t,45,49,2)});
  beast.object.visible=t>=27;
  set.openGate(between(t,25,39,2));
  set.holder=father;
  set.pick=smooth((t-20)/2);
  if(passed(4))sound('bird');
  if(passed(7))sound('cricket');
  if(passed(12))set.react();
  if(passed(22))sound('book');
  if(passed(28))sound('greet');
  if(passed(41)||passed(61))sound('father');
  if(passed(52))sound('father');
}
export const createRoseScene=context=>court(context,{
  index:2,
  homes:{father:{x:-.54,z:.44,yaw:.8},beast:{x:1.26,z:0,yaw:-.68}},
  build:morningGarden,ground:forestGround,frames:ROSE_FRAMES,direct,
  lighting:{sky:0xbedfe8,fog:[32,105],fogColor:0xe1ecde,
    hemisphere:[0xfff6d7,0xa9bb8a,1.96],sun:{color:0xffd395,intensity:2.16,position:[-9,10,6]}},
});
