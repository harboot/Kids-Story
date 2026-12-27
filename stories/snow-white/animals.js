import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';

export function createRabbit(THREE,scene,kit,{id,x,z,yaw=0,color=0xd5c4ac,sound}){
  const {mesh,round,matte}=kit,object=addGroup(THREE,scene,id,x,0,z,yaw);
  const body=addGroup(THREE,object,'Rabbit body'),fur=matte(color),white=matte(0xffeedb),pink=matte(0xdba4a6),eye=matte(0x352a2e);
  mesh(round,fur,0,.35,-.18,.39,.38,.53,body);mesh(round,white,0,.37,.11,.27,.29,.26,body);
  mesh(round,fur,0,.76,.22,.30,.32,.31,body);
  mesh(round,white,0,.66,.43,.20,.16,.15,body);mesh(round,pink,0,.72,.56,.055,.04,.035,body);
  const ears=[];
  for(const s of [-1,1]){
    const ear=addGroup(THREE,body,'Rabbit ear',s*.15,.96,.16);ears.push(ear);
    mesh(round,fur,0,.29,0,.13,.37,.10,ear);mesh(round,pink,0,.29,.077,.07,.29,.026,ear);
    mesh(round,eye,s*.20,.81,.43,.042,.055,.034,body);mesh(round,white,s*.20,.83,.454,.015,.018,.01,body);
    mesh(round,fur,s*.24,.17,.24,.18,.12,.24,body);
  }
  mesh(round,white,0,.32,-.63,.20,.20,.20,body);
  const hit=createHitBox(THREE,object,{radius:.75,y:.65});
  let t=0,r=3,phase=0,a=0;
  return{id,object,hit,onTap(){r=0;sound('rabbit');},update(dt){t+=dt;r+=dt;phase+=dt*5;const target=hold(r,[0,2.4],.65);a+=Math.max(-dt*2,Math.min(dt*2,target-a));body.position.y=.34*a*Math.abs(Math.sin(phase));body.rotation.x=.07*a*Math.sin(phase);ears.forEach((e,i)=>e.rotation.z=(i?1:-1)*(.11+.07*Math.sin(t*2+i)+.12*a*Math.sin(phase)));},reset(){t=phase=a=0;r=3;body.position.y=body.rotation.x=0;ears.forEach((e,i)=>e.rotation.z=(i?1:-1)*.11);}};
}

export function createSongbird(THREE,scene,kit,{id,x,z,yaw=.2,color=0x598faf,sound}){
  const {mesh,round,matte}=kit,object=addGroup(THREE,scene,id,x,0,z,yaw),bird=addGroup(THREE,object,'Songbird flight',0,.45,0);
  const plume=matte(color),cream=matte(0xf4d5a2),beak=matte(0xe5a445),eye=matte(0x303139);
  // A low stone perch is part of the target; wings are independent animated groups.
  mesh(new THREE.CylinderGeometry(.4,.53,.48,10),matte(0xc9c5ad),0,.24,0,1,1,1,object);
  mesh(round,plume,0,.32,0,.26,.31,.39,bird);mesh(round,cream,0,.35,.22,.22,.25,.18,bird);mesh(round,plume,0,.61,.19,.23,.22,.23,bird);
  mesh(new THREE.ConeGeometry(.085,.20,7),beak,0,.58,.46,1,1,1,bird).rotation.x=Math.PI/2;
  mesh(round,plume,0,.35,-.42,.13,.09,.40,bird).rotation.x=-.25;
  const wings=[];
  for(const s of [-1,1]){mesh(round,eye,s*.17,.66,.34,.038,.045,.028,bird);mesh(round,cream,s*.17,.67,.36,.012,.014,.012,bird);
    mesh(round,beak,s*.1,.025,.12,.045,.045,.13,bird);
    const wing=addGroup(THREE,bird,'Bird wing',s*.21,.34,-.04);wings.push(wing);
    mesh(round,plume,s*.32,0,-.06,.43,.085,.21,wing);for(let i=0;i<3;i++)mesh(round,plume,s*(.35+i*.09),-.012,-.13-i*.12,.35-i*.07,.055,.11,wing);
  }
  const hit=createHitBox(THREE,object,{radius:.78,y:.95});
  let time=0,r=3,a=0,phase=0;
  return{id,object,hit,onTap(){r=0;sound('bird');},update(dt){time+=dt;r+=dt;phase+=dt*7;const target=hold(r,[0,2.4],.7);a+=Math.max(-dt*2,Math.min(dt*2,target-a));bird.position.set(.18*a*Math.sin(time*1.7),.45+1.0*a,0);bird.rotation.y=.15*Math.sin(time*1.4);wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.45*(1-a)+.63*a*Math.sin(phase)));},reset(){time=a=phase=0;r=3;bird.position.set(0,.45,0);bird.rotation.y=0;wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.45);}};
}
