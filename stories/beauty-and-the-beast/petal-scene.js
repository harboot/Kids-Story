import {addGroup} from '../../core/geometry.js';
import {smooth} from '../../core/story-timeline.js';
import {between} from '../../core/story-watch.js';
import {court,follow} from './court.js';
import {garden} from './garden.js';
import {forestGround} from './forest.js';

function twilight(THREE,scene,kit,sound){
  const set=garden(THREE,scene,kit,sound,{fading:true});
  const petal=addGroup(THREE,scene,'Last crimson petal');
  kit.mesh(kit.round,kit.matte(0xe82d53),0,0,0,.17,.24,.052,petal);
  const stars=addGroup(THREE,scene,'First glimmer',-.52,1.44,.15);
  const light=new THREE.MeshBasicMaterial({color:0xffdc7e});
  for(let i=0;i<36;i++){
    const a=i*2.4;
    kit.mesh(kit.facet,light,.89*Math.sin(a),1.25*Math.sin(a*.6),.89*Math.cos(a),.04,.11,.04,stars);
  }
  const update=set.update,reset=set.reset,onTap=set.react;
  let age=5;
  set.reset=function(){age=5;reset.call(set);};
  set.react=set.targets[0].onTap=()=>{age=0;onTap();};
  set.update=function(dt,t,playing){
    update.call(set,dt);
    const k=playing?smooth((t-51)/7):0,u=between(age+=dt,0,2.5,.95);
    petal.position.set(-1.65+1.19*k,1.58-1.51*k*k+.42*u,.25+1.17*k+.23*Math.sin(k*9));
    petal.rotation.set(1.5*k,Math.sin(t*1.8)*.32,6.28*k+.25*Math.sin(t));
    const shine=playing?smooth((t-62)/6):u;
    stars.visible=shine>0;stars.scale.setScalar(shine);stars.rotation.y=t*.94;
  };
  return set;
}
const path=[[0,.55,6,3],[10,2.51,1,3.4],[16,3,-.38,4.52],[23,3,-.38,2.85],[32,2.75,-1,4.72],[39,2.75,-1,4.72],
  [44,.94,.14,4.45],[59,.94,.14,4.45],[60,.94,.14,4.37],[70,.63,.53,4.37]];
const fading=[[0,-3.4,-4,.41],[17,-3.4,-3,.47],[23,-2.45,-2,.98],[27,-1.76,-1.71,.88],
  [34,-.5,-.29,.17],[42,-.5,-.29,1.11],[57,-.5,-.29,1.11],[70,-.5,-.29,1.11]];
export const PETAL_FRAMES=[[1.57,1.27,3,.44,6],[2.6,1.33,0,-.35,5],[-2,1.4,-2,.41,6],
  [-1.06,1.51,-.11,-.15,4.8],[.57,1.42,.18,.32,6.1],[-.82,1,.59,.24,4.8],[0,1.59,.23,.1,5]];
export const createPetalScene=context=>court(context,{index:8,homes:{belle:{x:.96,z:.46,yaw:-.68},beast:{x:-.46,z:-.33,yaw:.52}},
  build:twilight,ground:forestGround,frames:PETAL_FRAMES,direct(t,passed,{belle,beast},set,sound){
    follow(belle,t,path,{talk:between(t,16,21)+between(t,44,49)+between(t,60,66),wave:between(t,12,17),bow:between(t,51,59,2)});
    follow(beast,t,fading,{bow:between(t,22,26)+between(t,27,66,4)*2.3,talk:between(t,31,36)});
    if(passed(14)||passed(45))sound('hello');
    if(passed(32))sound('father');
    if(passed(52))sound('water');
    if(passed(64))set.targets[1].onTap();
  }});
