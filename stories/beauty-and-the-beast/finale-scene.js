import {between} from '../../core/story-watch.js';
import {smooth} from '../../core/story-timeline.js';
import {court,follow} from './court.js';
import {garden} from './garden.js';
import {forestGround} from './forest.js';
import {spell} from './spell.js';

function sunrise(THREE,scene,kit,sound,{beast}){
  const set=garden(THREE,scene,kit,sound),magic=spell(THREE,scene,kit,beast);
  const sun=new THREE.DirectionalLight(0xffdf9e,0);
  sun.position.set(3,7,-4);scene.add(sun);
  const sky=scene.background.clone(),dawn=new THREE.Color(0x79799c);
  const {reset,update,react}=set;
  let age=9;
  set.react=()=>{age=0;react();};
  set.reset=()=>{age=9;magic.reset();reset.call(set);};
  set.update=(dt,t,playing)=>{
    update.call(set,dt);
    age+=dt;
    const power=playing?between(t,9,25,7):Math.max(between(age,0,2.7,1.3),between(age,3.1,5.9,1.35));
    const changed=playing?t>=18:age>=1.35&&age<4.5;
    magic.update(dt,changed,power,t);
    const day=playing?smooth((t-46)/10):+changed;
    scene.background.copy(dawn).lerp(sky,day);sun.intensity=day*1.63;
  };
  return set;
}
const reader=[[0,.68,.53,-1.1],[10,1.45,.56,-1.3],[21,1.45,.56,-1.3],[30,.86,.47,-1.51],
  [43,.86,.47,-1.51],[53,1.76,-.8,-2.81],[58,1.1,0,-.24],[64,.81,2,.05],[70,.81,2,.05]];
const host=[[0,-.49,-.29,1.1],[12,-.12,-.54,.82],[21,-.12,-.54,.82],[29,-.68,.02,1.24],
  [48,-.68,.02,1.24],[54,-.49,-1.9,2.93],[58,-.78,-1.17,.4],[64,-.76,2,.1],[70,-.76,2,.1]];
export const FINALE_FRAMES=[[0,1.43,.14,.17,5.4],[-.1,1.56,-.4,-.23,5],[.31,1.56,-.21,.2,5.2],[.1,1.48,.19,-.33,4.8],
  [0,1.44,0,.32,4.9],[.48,2.1,-2.2,.14,8],[0,1.26,1,.21,6.4]];
export const createFinaleScene=context=>court(context,{index:9,homes:{belle:{x:.86,z:.37,yaw:-.68},beast:{x:-.39,z:-.35,yaw:.64}},
  build:sunrise,ground:forestGround,frames:FINALE_FRAMES,direct(t,passed,{belle,beast},set,sound){
    follow(belle,t,reader,{wave:between(t,32,37)+between(t,64,69),talk:between(t,31,38),bow:between(t,4,9)});
    follow(beast,t,host,{bow:2.1*(1-smooth((t-5)/9))+between(t,24,29),talk:between(t,41,48),wave:between(t,64,69)});
    if(passed(10)||passed(18)||passed(33))sound('hello');
    if(passed(42)||passed(63))sound('greet');
    if(passed(51))set.targets[1].onTap();
  }});
