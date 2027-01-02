import {addGroup} from '../../core/geometry.js';
import {createSoftShadow} from '../../core/ar/ar-shadow.js';
import {createVillagePerson} from './characters.js';
import {between} from '../../core/story-watch.js';
import {smooth} from '../../core/story-timeline.js';
import {court,follow} from './court.js';
import {garden} from './old-garden.js';
import {forestGround} from './forest.js';
import {spell} from './spell.js';

const GATES_OPEN=60;
const visits=[
  ['father',-2.05,2.95],['bookseller',2.75,2.98],['florist',-3.82,1.36],
  ['baker',3.98,1.34],['walker',-4.42,4.14],['florist',5.04,3.66],
  ['bookseller',-5.64,5.74],['baker',5.72,5.96],['walker',-2.1,6.53],
  ['florist',2.58,6.74],
];

function celebration(THREE,scene,kit,sound){
  const crowd=addGroup(THREE,scene,'Garden visitors');
  const visitors=visits.map(([id,x,z],i)=>{
    const yaw=Math.atan2(-x,.66-z),side=Math.sign(x);
    const person=createVillagePerson(THREE,crowd,kit,id,{x,z,yaw},{sound});
    person.object.name='Garden visitor '+(i+1);
    const shadow=createSoftShadow(THREE,crowd,{radius:[.35,.26],opacity:.38,y:.014});
    return {person,shadow,home:{x,z,yaw},path:[[0,x+side*.82,z+2.1,yaw],[4.8,x,z,yaw],[10,x,z,yaw]]};
  });
  return {
    reset(){visitors.forEach(({person})=>person.reset());},
    update(dt,t,expanded,playing){
      crowd.visible=expanded;
      if(!expanded)return;
      const arrival=playing?Math.max(0,t-GATES_OPEN):10;
      for(const [i,{person,shadow,home,path}] of visitors.entries()){
        const local=playing?Math.max(0,arrival-(i%3)*.51):arrival;
        follow(person,local,path,{wave:playing?between(local,4.6,9.7,.85)*(.6+.1*(i%3)):0});
        if(!playing)Object.assign(person.travel,home);
        person.update(dt);
        shadow.mesh.position.set(person.object.position.x,.014,person.object.position.z);
      }
    },
  };
}
function sunrise(THREE,scene,kit,sound,{beast}){
  const set=garden(THREE,scene,kit,sound,{sideView:true,entry:true,expandable:true});
  const magic=spell(THREE,scene,kit,beast),guests=celebration(THREE,scene,kit,sound);
  const sun=new THREE.DirectionalLight(0xffdf9e,0);
  sun.position.set(3,7,-4);scene.add(sun);
  const sky=scene.background.clone(),dawn=new THREE.Color(0x79799c);
  const {reset,update}=set;
  let age=9;
  set.heroTap=()=>{if(age>=5.7){age=0;sound('hello');}};
  set.reset=()=>{age=9;magic.reset();guests.reset();reset.call(set);};
  set.update=(dt,t,playing)=>{
    update.call(set,dt);
    age+=dt;
    const expanded=!playing||t>=GATES_OPEN;
    set.expand(expanded);
    set.gate.open(expanded?1:between(t,54,61,3));
    guests.update(dt,t,expanded,playing);
    const power=playing?between(t,9,25,7):Math.max(between(age,0,1.9,.83),between(age,3.4,5.7,.92));
    const princeVisible=playing?t>=18:age<.85||age>=4.34;
    magic.update(dt,princeVisible,power,t);
    const day=playing?smooth((t-46)/10):1;
    scene.background.copy(dawn).lerp(sky,day);sun.intensity=day*1.63;
  };
  return set;
}

export function finaleGround(x,z){
  return z>=0&&Math.abs(x)<8.8?0:forestGround(x,z);
}

const reader=[[0,.68,.53,-1.1],[10,1.45,.56,-1.3],[21,1.45,.56,-1.3],[30,.86,.47,-1.51],
  [43,.86,.47,-1.51],[53,1.76,-.8,-2.81],[58,1.1,0,-.24],[64,.81,2,.05],[70,.81,2,.05]];
const host=[[0,-.49,-.29,1.1],[12,-.12,-.54,.82],[21,-.12,-.54,.82],[29,-.68,.02,1.24],
  [48,-.68,.02,1.24],[54,-.49,-1.9,2.93],[58,-.78,-1.17,.4],[64,-.76,2,.1],[70,-.76,2,.1]];
export const FINALE_FRAMES=[[0,1.43,.14,.17,5.4],[-.1,1.56,-.4,-.23,5],[.31,1.56,-.21,.2,5.2],[.1,1.48,.19,-.33,4.8],
  [0,1.44,0,.32,4.9],[.32,1.88,-1.3,.16,7.5],[0,2.18,2.3,.11,12.8,3.1]];
export const createFinaleScene=context=>court(context,{index:9,homes:{belle:{x:.86,z:.37,yaw:-.68},beast:{x:-.39,z:-.35,yaw:.64}},
  build:sunrise,ground:finaleGround,frames:FINALE_FRAMES,direct(t,passed,{belle,beast},set,sound){
    follow(belle,t,reader,{wave:between(t,32,37)+between(t,64,69),talk:between(t,31,38),bow:between(t,4,9)});
    follow(beast,t,host,{bow:2.1*(1-smooth((t-5)/9))+between(t,24,29),talk:between(t,41,48),wave:between(t,64,69)});
    if(passed(10)||passed(18)||passed(33))sound('hello');
    if(passed(42)||passed(63))sound('greet');
    if(passed(55))set.targets[1].onTap();
  }});
