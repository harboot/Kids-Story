// Shared scene-local weather/event director. Seeded timings make an opening
// replay consistent while later cycles vary; nothing depends on wall time.
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const pulse=(t,start,hold,fade)=>smooth((t-start)/fade)*smooth((start+hold+2*fade-t)/fade);
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

export function createPrehistoricWeather(THREE,scene,{jurassic,ground,course,sun,hemisphere,sky,cloudMat,sunMat,water}){
  const rnd=random(jurassic?429:729),drops=[],ripples=[];
  const count=1100,splashCount=64,edges=8,height=30;
  const segments=(name,n,color)=>{
    const data=new Float32Array(n*6),geo=new THREE.BufferGeometry();
    const attr=new THREE.BufferAttribute(data,3);attr.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('position',attr);
    const line=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color,transparent:true,opacity:0,depthWrite:false}));
    line.name=name;line.frustumCulled=false;line.visible=false;line.raycast=()=>{};scene.add(line);
    return {line,data,attr};
  };
  const ring=Array.from({length:edges+1},(_,i)=>[Math.cos(i/edges*Math.PI*2),Math.sin(i/edges*Math.PI*2)]);
  const rain=segments('Prehistoric rain streaks',count,0xd6edf9);
  const splash=segments('Rain surface ripples',splashCount*edges,0xd4ebed);
  for(let i=0;i<count;i++){
    const x=(rnd()-.5)*46,z=(rnd()-.5)*46;
    drops.push({x,z,phase:rnd(),speed:10+rnd()*7,length:.52+rnd()*.62,floor:Math.max(ground(x,z),-.28)});
  }
  for(let i=0;i<splashCount;i++){
    const x=(rnd()-.5)*40,z=i%3===0?course(x)+(rnd()-.5)*5:(rnd()-.5)*36;
    const y=Math.max(ground(x,z),-.28)+.045;
    ripples.push({x,y,z,phase:rnd(),speed:1.1+rnd()*.65});
  }

  const clearSky=sky.geometry.attributes.color.array.slice();
  const skyAttr=sky.geometry.attributes.color,skyPos=sky.geometry.attributes.position;
  skyAttr.setUsage(THREE.DynamicDrawUsage);
  const clearFog=scene.fog.color.clone(),clearBackground=scene.background.clone(),cloudColor=cloudMat.color.clone(),sunColor=sun.color.clone();
  const diskColor=sunMat.color.clone(),waterColor=water.material.color.clone();
  sunMat.transparent=true;sunMat.depthWrite=false;
  const stormHorizon=new THREE.Color(0xaab8bd),stormZenith=new THREE.Color(0x526779);
  const grayCloud=new THREE.Color(0x778592),coolSun=new THREE.Color(0xc7d6ec),stormWater=new THREE.Color(0x456d7b);
  const stormSky=new Float32Array(clearSky.length),tmp=new THREE.Color();
  for(let i=0;i<skyPos.count;i++){
    tmp.copy(stormHorizon).lerp(stormZenith,clamp(skyPos.getY(i)/90)**.72);
    stormSky.set([tmp.r,tmp.g,tmp.b],i*3);
  }
  const lightBase=sun.intensity,hemiBase=hemisphere.intensity,fogNear=scene.fog.near,fogFar=scene.fog.far;
  let schedule,cycleRng,time=0,local=0,windPhase=0,lastCloud=-1;
  const state={event:'clear',rain:0,cloud:0,wind:0,flyover:0,alert:0};
  function nextCycle(){
    const gust=13+cycleRng()*5,gustHold=3+cycleRng()*3;
    const shower=gust+gustHold+4+5+cycleRng()*5;
    const showerHold=(jurassic?7:10)+cycleRng()*4;
    const flyover=shower+showerHold+8+7+cycleRng()*6;
    const flyHold=5+cycleRng()*3;
    return {gust,gustHold,shower,showerHold,flyover,flyHold,end:flyover+flyHold+6+20+cycleRng()*15};
  }
  function apply(dt){
    const g=pulse(local,schedule.gust,schedule.gustHold,2),r=pulse(local,schedule.shower,schedule.showerHold,4);
    const f=pulse(local,schedule.flyover,schedule.flyHold,3);
    const overcast=pulse(local,schedule.shower-2,schedule.showerHold+4,4);
    state.rain=r;state.cloud=overcast*.91+g*.29;state.wind=Math.max(g,r*.72);state.flyover=f;
    state.alert=Math.max(g*.75,r*.46);state.event=r>0?'shower':overcast>0?'cloudy':g>0?'gust':f>0?'flyover':'clear';
    const c=state.cloud;
    windPhase+=dt*(.035+.10*state.wind);
    // Only a few existing light/material properties change, and no extra lights.
    sun.intensity=lightBase*(1-.73*c);hemisphere.intensity=hemiBase*(1-.25*c);
    sun.color.copy(sunColor).lerp(coolSun,c);
    cloudMat.color.copy(cloudColor).lerp(grayCloud,c);cloudMat.emissiveIntensity=.22*(1-.75*c);
    scene.fog.color.copy(clearFog).lerp(stormHorizon,c);
    scene.background.copy(clearBackground).lerp(stormHorizon,c);
    scene.fog.near=fogNear-11*c;scene.fog.far=fogFar-24*c;
    sunMat.color.copy(diskColor).lerp(stormHorizon,c);sunMat.opacity=1-.93*c;
    water.material.color.copy(waterColor).lerp(stormWater,c);
    if(Math.abs(c-lastCloud)>.008||c===0&&lastCloud!==0){
      for(let i=0;i<clearSky.length;i++)skyAttr.array[i]=clearSky[i]+(stormSky[i]-clearSky[i])*c;
      skyAttr.needsUpdate=true;lastCloud=c;
    }
    rain.line.visible=splash.line.visible=r>.015;
    rain.line.material.opacity=.52*r;splash.line.material.opacity=.38*r;
    if(rain.line.visible){
      for(let i=0;i<count;i++){
        const d=drops[i],y=d.floor+(1-((d.phase+time*d.speed/height)%1))*height;
        const x=d.x+.12*(y-d.floor),k=i*6,dy=Math.min(d.length,d.floor+height-y);
        rain.data[k]=x;rain.data[k+1]=y;rain.data[k+2]=d.z;rain.data[k+3]=x+.12*dy;rain.data[k+4]=y+dy;rain.data[k+5]=d.z+.045*dy;
      }
      rain.attr.needsUpdate=true;
      for(let i=0;i<splashCount;i++){
        const p=ripples[i],k=(p.phase+time*p.speed)%1,rad=.025+.22*k;
        for(let j=0;j<edges;j++){
          const [ax,az]=ring[j],[bx,bz]=ring[j+1],offset=(i*edges+j)*6;
          splash.data[offset]=p.x+ax*rad;splash.data[offset+1]=p.y;splash.data[offset+2]=p.z+az*rad;
          splash.data[offset+3]=p.x+bx*rad;splash.data[offset+4]=p.y;splash.data[offset+5]=p.z+bz*rad;
        }
      }
      splash.attr.needsUpdate=true;
    }
  }
  function reset(){cycleRng=random(jurassic?1861:611);schedule=nextCycle();time=local=windPhase=0;lastCloud=-1;rain.data.fill(0);splash.data.fill(0);rain.attr.needsUpdate=splash.attr.needsUpdate=true;apply(0);}
  reset();
  return {state,get windPhase(){return windPhase;},update(dt){
    if(!Number.isFinite(dt)||dt<0)return;
    time+=dt;local+=dt;
    while(local>=schedule.end){local-=schedule.end;schedule=nextCycle();}
    apply(dt);
  },reset};
}
