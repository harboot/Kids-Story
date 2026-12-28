import {addGroup} from '../../core/geometry.js';
import {wallWithHoles,createOutside} from '../../core/outside.js';
import {createHitBox} from '../../core/story-scene.js';
import {between} from '../../core/story-watch.js';

export const roomGround=(x,z)=>Math.abs(x)>7.7||z<-5.7?7:0;
export function room(THREE,scene,kit,{wall=0x506a7a,floor=0xdcb992,night=false,height=7}={}){
  const {mesh,box,round,matte}=kit,group=addGroup(THREE,scene,'Vaulted gallery',.0031,.0007,.0021);
  const shapes=parent=>({
    box:(c,...args)=>mesh(box,matte(c),...args,parent),
    ball:(c,...args)=>mesh(round,matte(c),...args,parent),
  });
  const rise=height-7;
  const own=shapes(group),gold=0xe2b974,wood=0x633f42;
  const sky=night?{below:0x625779,horizon:0x735c86,above:0x172b54}:{below:0x9eaec6,horizon:0xf6dcc4,above:0x8fc7e1};
  const outside=createOutside(THREE,scene,shapes,{sky,tints:[0x7da07d,0x8fb58e],edge:sky.horizon});
  outside.hills([0x628591,0x678d89],12,8);
  outside.clouds(0xffefde,5);
  for(let i=0;i<18;i++)shapes(group).ball(i%2?0x547974:0x629975,i*2-17,.7,-12-i%3,2.3,2+i%4,2);
  const holes=[-5,0,5].map(c=>({c,y:3.2,w:2.5,h:4.2}));
  wallWithHoles(own,wall,'x',{at:-6,from:-8,to:8,height,holes});
  for(const {c} of holes){
    for(const x of [-1.25,0,1.25])own.box(gold,c+x,3.2,-6,.12,4.4,.48);
    for(const y of [1.1,4,5.3])own.box(gold,c,y,-6,2.8,.15,.52);
    for(const s of [-1,1])for(let i=0;i<4;i++)own.ball(0x853f59,c+s*(1.36+i*.13),3.05,-5.67,.14,2.58,.21);
  }
  for(const s of [-1,1]){
    own.box(wall,s*8,height/2,3,.4,height,18);
    for(let i=0;i<6;i++)own.box(wood,s*7.75,3.4+rise/2,-5+i*3,.3,6.8+rise,.32);
    for(const y of [.3,1,5.7+rise,6.3+rise])own.box(gold,s*7.72,y,3,.28,.13,18);
    own.box(gold,0,s<0?.27:6+rise,-5.7,16,.22,.18);
    for(const x of [1.25,4.5,6.5,8])own.box(wood,s*x,2,12,.035,4,.04);
    own.box(wood,s*5.5,4,12,2,.045,.04);
  }
  own.box(wood,0,4,12,2.5,.045,.04);
  own.box(wood,0,height+.15,3,16,.3,18);
  for(let i=0;i<8;i++)own.box(gold,0,height-.15,-5+i*2.3,16,.16,.24);
  for(let i=0;i<16;i++)for(let j=0;j<18;j++)own.box((i+j)%2?floor:0xb7886c,i-7.5,-.1,j-5.5,1,.2,1);
  for(const r of [4,3.87,3.7])mesh(new THREE.CylinderGeometry(r,r,.004,48),matte(r===3.87?gold:0x914259),0,(4-r)*.03,0,1,1,.85,group);
  return group;
}

// Ornament controls keep the moving node separate from its stationary stand.
export function ornaments(THREE,sound,items){
  const age=items.map(()=>4);
  const targets=items.map(([id,object],i)=>({id,object,hit:createHitBox(THREE,object,{radius:.87,y:1.2}),
    onTap(){age[i]=0;sound(i?'hello':'book');}}));
  return {targets,react:()=>targets[0].onTap(),reset(){age.fill(4);},update(dt,t,playing){
    items.forEach(([,object,move],i)=>move(between(age[i]+=dt,0,2.55,.95),t,playing));
  }};
}
