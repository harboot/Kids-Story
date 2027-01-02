import {addGroup} from '../../core/geometry.js';
import {smooth} from '../../core/story-timeline.js';
import {between} from '../../core/story-watch.js';
import {court,follow} from './court.js';
import {garden} from './old-garden.js';
import {forestGround} from './forest.js';

function twilight(THREE,scene,kit,sound,{beast}){
  const set=garden(THREE,scene,kit,sound,{fading:true,sideView:true,entry:true});
  set.gate.open(.35);
  const petal=addGroup(THREE,scene,'Last crimson petal');
  kit.mesh(kit.round,kit.matte(0xe82d53),0,0,0,.17,.24,.052,petal);
  const stars=addGroup(THREE,scene,'First glimmer',-.52,1.44,.15);
  const light=new THREE.MeshBasicMaterial({color:0xffdc7e});
  for(let i=0;i<36;i++){
    const a=i*2.4;
    kit.mesh(kit.facet,light,.89*Math.sin(a),1.25*Math.sin(a*.6),.89*Math.cos(a),.04,.11,.04,stars);
  }
  const dizzy=addGroup(THREE,scene,'Beast dizzy stars');
  const head=beast.rig.joints.get('head');
  const gold=new THREE.MeshBasicMaterial({color:0xffcf62});
  const starShape=new THREE.Shape();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,r=i%2?.057:.123;
    const x=r*Math.sin(a),y=r*Math.cos(a);
    if(i)starShape.lineTo(x,y);else starShape.moveTo(x,y);
  }
  starShape.closePath();
  const star=new THREE.ExtrudeGeometry(starShape,{depth:.035,bevelEnabled:false});
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    kit.mesh(star,gold,.48*Math.sin(a),.059*Math.sin(a),.48*Math.cos(a),1,1,1,dizzy).rotation.y=a;
  }
  const update=set.update,reset=set.reset,onTap=set.react;
  let age=5;
  set.reset=function(){age=5;beast.object.visible=true;reset.call(set);};
  set.react=set.targets[0].onTap=()=>{age=0;onTap();};
  set.update=function(dt,t,playing){
    update.call(set,dt);
    const k=playing?smooth((t-51)/7):0,u=between(age+=dt,0,2.5,.95);
    petal.position.set(-1.65+1.19*k,1.58-1.51*k*k+.42*u,.25+1.17*k+.23*Math.sin(k*9));
    petal.rotation.set(1.5*k,Math.sin(t*1.8)*.32,6.28*k+.25*Math.sin(t));
    const wobble=playing?between(t,30,57,1.15):u;
    dizzy.visible=beast.object.visible&&wobble>.001;
    if(dizzy.visible){
      head.getWorldPosition(dizzy.position);
      dizzy.position.y+=.98;
      dizzy.rotation.set(.16,t*1.36,0);
      dizzy.scale.setScalar(.64+.36*wobble);
    }
    const shine=playing?smooth((t-62)/6):u;
    stars.visible=shine>0;stars.scale.setScalar(shine);stars.rotation.y=t*.94;
  };
  return set;
}
const path=[[0,.55,6,3],[10,2.51,1,3.4],[16,3,-.38,4.52],[23,3,-.38,2.85],[32,2.75,-1,4.72],[39,2.75,-1,4.72],
  [44,.94,.14,4.45],[59,.94,.14,4.45],[60,.94,.14,4.37],[70,.63,.53,4.37]];
const fading=[[0,-1.84,-1.6,.77],[30,-1.84,-1.6,.77],
  [36,-.5,-.29,.17],[42,-.5,-.29,1.11],[57,-.5,-.29,1.11],[70,-.5,-.29,1.11]];
export const PETAL_FRAMES=[[1.57,1.27,3,.44,6],[2.6,1.33,0,-.35,5],[1.55,1.46,-.49,.35,5.9],
  [-.98,1.83,-.36,-.15,5.5],[.57,1.42,.18,.32,6.1],[-.82,1,.59,.24,4.8],[0,1.59,.23,.1,5]];
export const createPetalScene=context=>court(context,{index:8,homes:{belle:{x:.96,z:.46,yaw:-.68},beast:{x:-.46,z:-.33,yaw:.52}},
  build:twilight,ground:forestGround,frames:PETAL_FRAMES,direct(t,passed,{belle,beast},set,sound){
    follow(belle,t,path,{talk:between(t,16,21)+between(t,44,49)+between(t,60,66),wave:between(t,12,17),bow:between(t,51,59,2)});
    beast.object.visible=t>=30;
    follow(beast,t,fading,{bow:between(t,30,67,2)*2.3,talk:between(t,32,36)});
    if(passed(14)||passed(45))sound('hello');
    if(passed(32))sound('father');
    if(passed(52))sound('water');
    if(passed(64))set.targets[1].onTap();
  }});
