import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createActionClock,createStoryTap,hold,smooth,span,turnToward } from '../../core/story-timeline.js';
import { createMonkey,PALETTES } from './characters.js';
import { createGrove,groveCameraGround,TREES } from './grove.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { metadata } from './metadata.js';
import { createTreePlayFilm } from './tree-play-watch.js';

export const TREE_PLAY_POSE={position:[.1,4.4,9.1],target:[0,2.2,-.3],orbitGround:groveCameraGround,lookUpLimit:55,framing:{far:180}};
export {groveCameraGround as treePlayGround};
const HOME=[-1.45,0,1.55], LEFT=[-2.95,0,-1.35], RIGHT=[2.95,0,-1.35];
const A=[TREES[0].branchX,TREES[0].branchY,TREES[0].branchZ],B=[TREES[1].branchX,TREES[1].branchY,TREES[1].branchZ];
const TOP_LEFT=[LEFT[0],A[1],LEFT[2]], TOP_RIGHT=[RIGHT[0],B[1],RIGHT[2]];
const END=[1.4,0,1.40];
const mix=(a,b,u)=>a+(b-a)*u;
const place=(s,a,b,u)=>{s.x=mix(a[0],b[0],u);s.y=mix(a[1],b[1],u);s.z=mix(a[2],b[2],u);};
const angleMix=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u;
const look=(a,b)=>Math.atan2(b[0]-a[0],b[2]-a[2]);
export const CLIMB_CINEMATIC=Object.freeze({duration:14.5,fromPose:true,absolute:true,keys:[
  {t:2.4,look:[-2.35,1.9,-.4],angle:.18,distance:5.9,height:.9},
  {t:4.7,look:[-1.7,3.65,-1.15],angle:.13,distance:5.6,height:.75},
  {t:6.4,look:[0,3.8,-1.15],angle:.06,distance:6.4,height:.6},
  {t:8.5,look:[2.3,2.55,-.45],angle:-.20,distance:5.8,height:1},
  {t:12.5,look:[0,1.35,1.2],angle:.0,distance:6.5,height:1.7},
]});

// A reusable climb/jump action uses authored positions and real branch heights;
// direction changes, gait weights and the jump arc are eased at their own pace.
function route(s,t){
  Object.assign(s,{walk:0,climb:0,leap:0,joy:0,look:0});
  const time=Math.max(0,Math.min(10.2,t));
  if(time<1.8){
    const u=smooth(time/1.8);place(s,HOME,LEFT,u);
    s.walk=hold(time,[0,1.35],.45);s.yaw=angleMix(.12,look(HOME,LEFT),smooth(time/.6));
  }else if(time<4.0){
    const u=smooth((time-1.8)/2.2);place(s,LEFT,TOP_LEFT,u);
    s.climb=hold(time,[1.8,3.55],.45);s.yaw=angleMix(look(HOME,LEFT),Math.PI,smooth((time-1.8)/.8));
  }else if(time<4.8){
    const u=smooth((time-4)/.8);place(s,TOP_LEFT,A,u);s.walk=hold(time,[4,4.45],.29);s.yaw=angleMix(Math.PI,Math.PI/2,smooth((time-4)/.8));
  }else if(time<5.5){
    place(s,A,A,0);s.yaw=angleMix(Math.PI/2,1.08,smooth((time-4.8)/.7));s.look=hold(time,[4.8,5.2],.3);
  }else if(time<6.65){
    const p=(time-5.5)/1.15,u=smooth(p);place(s,A,B,u);s.y+=.84*Math.sin(Math.PI*p)**2;
    s.leap=hold(time,[5.5,6.30],.35);s.yaw=angleMix(1.08,Math.PI/2,u);
  }else if(time<7.45){
    const u=smooth((time-6.65)/.8);place(s,B,TOP_RIGHT,u);s.walk=hold(time,[6.65,7.10],.29);s.yaw=angleMix(Math.PI/2,Math.PI,u);
  }else if(time<9.15){
    place(s,TOP_RIGHT,RIGHT,smooth((time-7.45)/1.7));s.climb=hold(time,[7.45,8.80],.35);s.yaw=Math.PI;
  }else{
    place(s,RIGHT,END,smooth((time-9.15)/1.05));s.walk=hold(time,[9.15,9.85],.35);
    s.yaw=angleMix(Math.PI,look(RIGHT,END),smooth((time-9.15)/.65));
  }
}
const watchRoute=t=>{
  const keys=[[0,0],[10,0],[16,0],[20,1.8],[24,1.8],[28.5,4],[30,4],[32.5,4.8],[40,5.0],[42,5.5],[43.15,6.65],[50,6.65],[52,7.45],[55,9.15],[59,10.2],[70,10.2]];
  for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){const [a,v]=keys[i-1],[b,w]=keys[i];return mix(v,w,Math.max(0,(t-a)/(b-a)));}
  return 10.2;
};
export function createTreePlayScene({THREE,scene,audio}){
  const template=createStoryScene({...metadata.scenes[0],...TREE_PLAY_POSE,renderScene:scene});
  const kit=createSceneKit(THREE,scene,{flatShading:true});
  const {sun}=setupSceneLighting(THREE,scene,{sky:0xcce4db,fog:[29,105],fogColor:0xc6dbcf,hemisphere:[0xfff4d9,0x718b59,2.15],sun:{color:0xffedc1,intensity:2.1,position:[6,12,8]}});
  const sound=createStorySound(audio);
  const grove=createGrove(THREE,scene,kit,{sound});
  const hero=createMonkey(THREE,scene,kit,{id:'miko',name:'Miko',x:HOME[0],z:HOME[2],yaw:.12,sound});
  const friends=[
    createMonkey(THREE,scene,kit,{id:'lulu',name:'Lulu',x:-3.6,z:2.65,size:.70,palette:PALETTES.lulu,yaw:.48,phase:.8,sound}),
    createMonkey(THREE,scene,kit,{id:'koko',name:'Koko',x:3.0,z:2.4,size:.73,palette:PALETTES.koko,yaw:-.40,phase:2.1,sound}),
  ];
  const action=createActionClock(13.4);
  const storyTap=createStoryTap({plan:CLIMB_CINEMATIC,ready:()=>!film.playing&&!action.active&&!hero.busy,playing:()=>action.active,
    start(){action.start();sound('climb');},react(){hero.onTap();}});
  function resetPose(){heading=.12;hero.reset();friends.forEach(f=>f.reset());grove.trees.forEach(o=>o.reset());grove.mangoes.reset();action.reset();storyTap.reset();}
  let filmTime=0, cues=()=>false;
  const film=createTreePlayFilm({resetPose,render(t,passed){filmTime=t;cues=passed;}});
  const things=[hero,...friends,...grove.trees,grove.mangoes];
  let heading=.12;
  function update(dt){
    const a=action.update(dt);
    if(film.playing){
      const t=filmTime;
      route(hero.state,watchRoute(t));
      // First and last moments show social play and vary in expression.
      if(t<16){hero.state.joy=hold(t,[2,8],1.4)+hold(t,[11,14],.8);hero.state.look=hold(t,[8,10],.7);}
      if(t>59){hero.state.yaw=angleMix(look(RIGHT,END),.05,smooth((t-59)/2));hero.state.joy=hold(t,[60,67],1);}
      if(cues(19.8)||cues(52))sound('climb');
      if(cues(42))sound('leap');
      if(cues(3)||cues(62))sound('chatter');
      for(const f of friends){f.state.joy=hold(t,[3,8],1.2)+hold(t,[44,48],.8)+hold(t,[60,67],1);f.state.look=hold(t,[20,49],1.2);}
      cues=()=>false;
    }else if(a>=0){
      if(a<=10.2)route(hero.state,a);
      else{
        place(hero.state,END,HOME,smooth((a-10.2)/3.2));
        Object.assign(hero.state,{climb:0,leap:0,walk:hold(a,[10.2,12.95],.45),joy:0,look:0,yaw:angleMix(look(RIGHT,END),look(END,HOME),smooth((a-10.2)/.7))});
        hero.state.yaw=angleMix(hero.state.yaw,.12,smooth((a-12.8)/.6));
      }
      if(action.passed(5.5))sound('leap');
      if(action.passed(7.45))sound('climb');
    }else Object.assign(hero.state,{x:HOME[0],y:0,z:HOME[2],yaw:.12,walk:0,climb:0,leap:0,joy:0,look:0});
    heading=turnToward(heading,hero.state.yaw,dt,3.2);hero.state.yaw=heading;
    for(const thing of things)thing.update(dt);
    shadow.update(dt);
  }
  const tapTargets=[{...hero,cinematic:storyTap.cinematic,onTap:storyTap.onTap},...friends,...grove.trees,grove.mangoes].map(toTapTarget);
  mergeRigidParts(THREE,scene);
  const shadow=createSunShadows({THREE,scene},sun,{center:[0,0],half:9,height:2,intensity:.56});
  return Object.assign(template.complete({tapTargets,music:MUSIC['tree-play'],update,reset(){
    film.reset();heading=.12;filmTime=0;cues=()=>false;shadow.reset();
  }}),{watch:film});
}
