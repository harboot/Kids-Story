import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

/** Closed ring with a second raised rim and eight ruby settings. */
export function createUniverseRing(THREE,kit,parent,{x=0,y=0,z=0,scale=1}={}){
  const object=addGroup(THREE,parent,'Universe Ring',x,y,z);
  object.scale.setScalar(scale);
  const {mesh,matte,round}=kit;
  const gold=matte(0xe6a638),light=matte(0xffdb79),ruby=matte(0xb72d39);
  mesh(new THREE.TorusGeometry(.43,.07,8,32),gold,0,0,0,1,1,1,object);
  for(const s of [-1,1]) mesh(new THREE.TorusGeometry(.43,.018,6,32),light,0,0,s*.057,1,1,1,object);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    mesh(round,light,Math.sin(a)*.43,Math.cos(a)*.43,.065,.05,.05,.023,object);
    mesh(round,ruby,Math.sin(a)*.43,Math.cos(a)*.43,.083,.028,.028,.018,object);
  }
  let phase=0;
  return {object,update(dt,amount=0){phase+=dt*(.35+amount*2);object.rotation.set(.22*Math.sin(phase),phase,0);},reset(){phase=0;object.rotation.set(0,0,0);}};
}

/** A ribbon made of jointed curved sections; geometry only created at build time. */
export function createRedSash(THREE,kit,parent,{scale=1}={}){
  const object=addGroup(THREE,parent,'Red Armillary Sash',0,.12*scale,-.10*scale);
  object.scale.setScalar(scale);
  const red=kit.matte(0xc72938),gold=kit.matte(0xf7bd56);
  const tails=[];
  for(const s of [-1,1]){
    let pivot=addGroup(THREE,object,'Sash shoulder',s*.18,.03,0);
    pivot.rotation.y=s*.55; pivot.rotation.x=.35;
    const links=[];
    for(let i=0;i<6;i++){
      const link=addGroup(THREE,pivot,'Sash segment '+i,0,0,i?-.17:0);
      const w=.10-i*.009;
      kit.mesh(kit.box,red,0,0,-.085,w,.025,.18,link);
      for(const side of [-1,1]) kit.mesh(kit.box,gold,side*w*.45,.015,-.085,.008,.006,.18,link);
      links.push(link);pivot=link;
    }
    tails.push(links);
  }
  let phase=0;
  function update(dt,amount=0){phase+=dt*(1.6+amount);tails.forEach((links,k)=>links.forEach((link,i)=>{
    link.rotation.x=.10+(.14+.12*amount)*Math.sin(phase-i*.7+k*1.9);
    link.rotation.y=(k?1:-1)*(.08+.075*Math.sin(phase-i*.58));
  }));}
  return {object,update,reset(){phase=0;update(0);}};
}

/** Magical birth pearl: layered shell, rotating cloud bands and golden flecks. */
export function createBirthOrb(THREE,parent,kit,{x=0,z=0,y=.95,sound=()=>{}}={}){
  const object=addGroup(THREE,parent,'Magic birth orb',x,0,z);
  const orb=addGroup(THREE,object,'Floating pearl',0,y,0);
  const {mesh,round,matte}=kit;
  const ruby=matte(0xc93742),gold=matte(0xeab454),pink=matte(0xf68b79);
  const core=mesh(round,ruby,0,0,0,.50,.52,.50,orb);core.name='Pearl core';
  for(let i=0;i<3;i++){
    const band=addGroup(THREE,orb,'Cloud band '+i);
    band.rotation.set(i*.67,i*1.1,i*.68);
    mesh(new THREE.TorusGeometry(.51,.025,6,30),gold,0,0,0,1,1,1,band);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4+i*.24;
      mesh(round,pink,Math.cos(a)*.50,Math.sin(a)*.50,0,.043,.043,.032,band);
    }
  }
  const halo=addGroup(THREE,orb,'Orb flecks');
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const fleck=mesh(kit.facet,gold,.7*Math.cos(a),.12*Math.sin(a*3),.7*Math.sin(a),.04,.09,.04,halo);
    fleck.rotation.z=a;
  }
  const hit=createHitBox(THREE,object,{radius:.72,y});
  let time=0,target=0,amount=0;
  const reaction=createTapReaction({duration:2.2,apply(t){target=pulse(t);},rest(){target=0;}});
  function update(dt){time+=dt;reaction.update(dt);amount+=(target-amount)*Math.min(1,dt*9);
    orb.position.y=y+.065*Math.sin(time*2)+.48*amount;
    orb.rotation.y=.35*time; core.scale.set(.50*(1+.12*amount),.52*(1+.12*amount),.50*(1+.12*amount));
    halo.rotation.y=-.45*time;halo.scale.setScalar(1+.45*amount);
  }
  return {id:'birth-orb',object,hit,get busy(){return reaction.active||amount>.02;},onTap(){reaction.trigger();sound('magic');},update,
    reset(){time=target=amount=0;reaction.reset();update(0);}};
}
