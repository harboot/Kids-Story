// Shared, deterministic dinosaur activity controller. Animals own short
// local territories; the hero remains the diorama's camera anchor.
const TAU=Math.PI*2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const ease=(value,target,dt,rate=4)=>value+(target-value)*(1-Math.exp(-rate*dt));
const task=(type,seconds,yaw)=>({type,seconds,yaw});

export function createDinosaurBehavior(dinosaurs,plans,{ground,explorer,riverCenter}){
  const agents=dinosaurs.map((d,i)=>{
    const root=d.object,home={x:root.position.x,z:root.position.z,yaw:root.rotation.y},scale=root.scale.x;
    const plan=plans[i]??{},alt=plan.point?{x:plan.point[0],z:plan.point[1],yaw:plan.yaw??home.yaw}:null;
    const cycle=alt?[
      task(plan.initial??'look',plan.delay??3.0+i*.55,home.yaw),
      {type:'walk',point:alt},task(plan.activity??'eat',plan.duration??5.8,alt.yaw),
      {type:'walk',point:home},task(plan.initial??'look',4.8+i*.35,home.yaw),
      task('rest',3.5+i*.2,home.yaw)
    ]:[task('look',3.5,home.yaw),task('eat',6.2,home.yaw),task('look',4.1,home.yaw),task('rest',5.6,home.yaw)];
    return {d,root,home,scale,cycle,index:0,elapsed:0,pause:0,speed:0,blocked:0,
      pose:{walk:0,eat:0,drink:0,rest:0,look:1,stride:i*1.3},initialStride:i*1.3};
  });
  const byId=new Map(agents.map(a=>[a.d.id,a]));
  // No root advances through the river channel, explorer, or another animal.
  // Territories are chosen per scene; this guard also handles simultaneous moves.
  function safe(a,x,z){
    if(Math.hypot(x,z)>19||ground(x,z)<-.16)return false;
    if(explorer&&Math.hypot(x-explorer[0],z-explorer[2])<3.1*a.scale+.95)return false;
    for(const other of agents)if(other!==a){
      const gap=(a.scale+other.scale)*2.65;
      const before=Math.hypot(a.root.position.x-other.root.position.x,a.root.position.z-other.root.position.z);
      const after=Math.hypot(x-other.root.position.x,z-other.root.position.z);
      // If authored starting positions are close, allow separation, not approach.
      if(after<gap&&after<before-1e-5)return false;
    }
    return true;
  }
  function next(a){a.index=(a.index+1)%a.cycle.length;a.elapsed=0;a.blocked=0;}
  function advance(a,dt){
    const {root,pose,cycle}=a,step=cycle[a.index];
    let desiredWalk=0,eat=0,drink=0,rest=0,look=0;
    if(a.pause>0){
      a.pause=Math.max(0,a.pause-dt);a.speed=ease(a.speed,0,dt,8);
    }else if(step.type==='walk'){
      const dest=step.point,dx=dest.x-root.position.x,dz=dest.z-root.position.z,d=Math.hypot(dx,dz);
      if(d<.055){
        a.speed=0;
        const turn=angleDelta(root.rotation.y,dest.yaw);
        root.rotation.y+=clamp(turn,-.85*dt,.85*dt);
        desiredWalk=Math.min(.36,Math.abs(turn)*.65);
        pose.stride+=dt*2.1*desiredWalk;
        if(Math.abs(turn)<.045){root.rotation.y=dest.yaw;next(a);}
      }else{
        const yaw=Math.atan2(dx,dz),turn=angleDelta(root.rotation.y,yaw);
        root.rotation.y+=clamp(turn,-.92*dt,.92*dt);
        const maxSpeed=.52+.30*a.scale;
        const targetSpeed=Math.abs(turn)<.22?Math.min(maxSpeed,d*1.6):0;
        a.speed=ease(a.speed,targetSpeed,dt,4.5);
        desiredWalk=Math.max(Math.min(.36,Math.abs(turn)*.65),a.speed/maxSpeed);
        const amount=Math.min(d,a.speed*dt);
        const x=root.position.x+dx/d*amount,z=root.position.z+dz/d*amount;
        if(amount>0&&safe(a,x,z)){
          root.position.x=x;root.position.z=z;root.position.y=ground(x,z);
          pose.stride+=amount*4.6/Math.max(.42,a.scale);a.blocked=0;
        }else if(targetSpeed>0){
          a.blocked+=dt;a.speed=0;desiredWalk=0;
          // A blocked path is skipped without teleporting or digging through
          // scenery; the agent can retry the next route cycle from here.
          if(a.blocked>2.2)next(a);
        }else pose.stride+=dt*2.1*desiredWalk;
      }
    }else{
      a.speed=ease(a.speed,0,dt,5);
      const turn=angleDelta(root.rotation.y,step.yaw);
      root.rotation.y+=clamp(turn,-.8*dt,.8*dt);
      desiredWalk=Math.min(.30,Math.abs(turn)*.5);
      pose.stride+=dt*1.8*desiredWalk;
      if(Math.abs(turn)<.15){
        a.elapsed+=dt;
        // If a route was blocked, don't pretend to drink far from the water.
        const bank=riverCenter?Math.abs(root.position.z-riverCenter(root.position.x)):Infinity;
        eat=+(step.type==='eat');drink=+(step.type==='drink'&&bank<7.5);rest=+(step.type==='rest');
        look=+(step.type==='look'||(step.type==='drink'&&!drink));
        if(a.elapsed>=step.seconds)next(a);
      }
    }
    pose.walk=ease(pose.walk,desiredWalk,dt,5);
    pose.eat=ease(pose.eat,eat,dt);
    pose.drink=ease(pose.drink,drink,dt);
    pose.rest=ease(pose.rest,rest,dt);
    pose.look=ease(pose.look,look,dt);
    // Keep the same gait phase across task changes, avoiding discontinuities.
    if(pose.stride>TAU*1000)pose.stride-=TAU*1000;
    a.d.setBehavior(pose);
  }
  function reset(){
    for(const a of agents){
      a.root.position.set(a.home.x,ground(a.home.x,a.home.z),a.home.z);a.root.rotation.y=a.home.yaw;
      a.index=0;a.elapsed=0;a.pause=0;a.speed=0;a.blocked=0;
      Object.assign(a.pose,{walk:0,eat:+(a.cycle[0].type==='eat'),drink:0,rest:0,look:+(a.cycle[0].type==='look'),stride:a.initialStride});
      a.d.setBehavior(a.pose);
    }
  }
  reset();
  return {
    update(dt){if(!Number.isFinite(dt)||dt<=0)return;const n=Math.ceil(dt/.08);for(let j=0;j<n;j++)for(const a of agents)advance(a,dt/n);},
    tap(id){const a=byId.get(id);if(!a)return false;a.pause=3.0;a.speed=0;a.d.onTap();return true;},
    reset,
    get states(){return agents.map(a=>({id:a.d.id,task:a.pause>0?'reaction':a.cycle[a.index].type,walk:a.pose.walk,eat:a.pose.eat,drink:a.pose.drink,rest:a.pose.rest,x:a.root.position.x,z:a.root.position.z}));}
  };
}
