import { createShadowClock } from '../../core/shadow-clock.js';
import {createMorrisonHabitat,morrisonChannel,morrisonChannelDepth,morrisonWetMargin} from './morrison.js';
import {createHellCreekHabitat,backwaterDepth,poolDistance,wetPoolMargin,HELL_CREEK_POOLS} from './hell-creek.js';
import {createPrehistoricWeather} from './prehistoric-weather.js';
import {createLivingEnvironment} from './living-environment.js';
import {createPlantLibrary} from './prehistoric-plants.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';

// The river is cut into the single terrain mesh. The actual water surface sits
// above the channel floor but below the banks, rather than on top of the grass.
export const riverCenter=x=>-17+2.7*Math.sin(x*.13)+1.1*Math.sin(x*.28);
export const jurassicRiverCenter=x=>-19+3.6*Math.sin(x*.09+.8)+1.3*Math.sin(x*.24);
function floodplainHeight(x,z,course){
  const r=Math.hypot(x,z),d=Math.abs(z-course(x));
  const hills=Math.max(0,Math.min(1,(r-11)/12))*(.36*Math.sin(x*.29)*Math.cos(z*.21)+.25*Math.sin(z*.35)+.16);
  const channel=d<3.2 ? .95*Math.max(0,1-(d/3.2)**4) : 0;
  return hills-channel;
}

export const meadowHeight=(x,z)=>floodplainHeight(x,z,riverCenter)-backwaterDepth(x,z);
export const jurassicHeight=(x,z)=>floodplainHeight(x,z,jurassicRiverCenter)-morrisonChannelDepth(x,z,jurassicRiverCenter);

export function createPrehistoricMeadow(THREE,scene,kit,{jurassic=false,clearSpots=[],movingShadows=false}={}){
  const course=jurassic?jurassicRiverCenter:riverCenter,ground=jurassic?jurassicHeight:meadowHeight;
  const {sun,hemisphere}=setupSceneLighting(THREE,scene,{sky:jurassic?0xb9dbe5:0x9ed9f0,fog:jurassic?[25,69]:[19,61],hemisphere:[0xe5f5ff,0x756b48,2.0],sun:{color:0xffdfaa,intensity:2.45,position:[-15,24,11]}});
  // Refresh the shadow map at a capped interval when the herd moves; static
  // environments still refresh only on scene load.
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:65});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.025;
  const {mesh,matte,facet,round}=kit;
  const moss=matte(0x4b7939),grass=matte(0x789d42),pale=matte(0xaabb63),bark=matte(0x735038),barkLight=matte(0x94704d),foliage=matte(0x2b6043),leaf=matte(0x507c41),stone=matte(0x8a8f79);
  let seed=jurassic?846:123;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const geometry=new THREE.PlaneGeometry(100,100,140,140);geometry.rotateX(-Math.PI/2);
  const pos=geometry.attributes.position,colors=[];
  const green=new THREE.Color(jurassic?0xb9a075:0x648747),deep=new THREE.Color(jurassic?0x967c5e:0x3f6437),dry=new THREE.Color(jurassic?0xc48e69:0x85764b),sand=new THREE.Color(jurassic?0xd9c49b:0x80694c);
  const wetMud=new THREE.Color(0x66523d),litter=new THREE.Color(0x827151);
  const clay=new THREE.Color(0xa96f55),fernSoil=new THREE.Color(0x89904e);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),d=Math.abs(z-course(x)),y=ground(x,z);pos.setY(i,y);
    const wave=.5+.23*Math.sin(x*.42+Math.cos(z*.25)*2.2)+.17*Math.cos(z*.56+x*.16)+.055*Math.sin(x*2.7+z*1.8);
    const c=green.clone().lerp(deep,Math.max(0,Math.min(1,wave))).lerp(dry,.5*Math.max(0,Math.sin(x*.23-z*.3)));
    if(d<4.5)c.lerp(sand,Math.max(0,Math.min(1,(4.5-d)/1.15)));
    if(jurassic){
      // Rust-red exposed mudstone patches with muted olive vegetation near water.
      const channel=morrisonChannel(x,course);
      const margin=channel.width>.1?Math.abs(z-channel.z):100;
      const patch=Math.max(0,Math.sin(x*.19+Math.cos(z*.21)*2)*Math.cos(z*.27));
      c.lerp(clay,patch*.7);
      c.lerp(fernSoil,.64*Math.max(0,1-Math.abs(Math.min(d,margin)-5.5)/4));
      if(margin<channel.width+1.5)c.lerp(sand,Math.max(0,Math.min(1,(channel.width+1.5-margin)/1.4)));
      if(d<3.25)c.lerp(sand,.85);
    }
    if(!jurassic){
      // Moist, irregular banks and fallen-leaf colors baked into the terrain.
      const margin=Math.min(...HELL_CREEK_POOLS.map(p=>poolDistance(p,x,z)));
      const wet=Math.max(0,Math.min(1,(1.45-margin)/.48));
      c.lerp(wetMud,wet*.87);
      c.lerp(litter,.36*Math.max(0,Math.sin(x*.92+Math.cos(z*.62)*2.3)*Math.sin(z*.88)));
    }
    colors.push(c.r,c.g,c.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const terrain=mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,0,0,1,1,1);
  terrain.name='Single sculpted meadow surface';terrain.receiveShadow=true;
  // Ribbon follows the carved river at a lower elevation: no coplanar overlays.
  const coords=[],indices=[];
  for(let i=0;i<=140;i++){
    const x=-50+i*100/140,z=course(x);
    coords.push(x,-.28,z-2.95,x,-.28,z+2.95);
    if(i){const a=(i-1)*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const river=new THREE.BufferGeometry();
  river.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));river.setIndex(indices);river.computeVertexNormals();
  const water=mesh(river,new THREE.MeshPhongMaterial({color:0x4ea9bd,specular:0x9fe4ff,shininess:35,side:THREE.DoubleSide}),0,0,0,1,1,1);water.name='River water';
  // Late Maastrichtian Hell Creek: low floodplain, mixed broadleaf woodland,
  // taller scattered conifers, palms, and a fern/horsetail understory.
  const plants=createPlantLibrary(THREE,scene,kit);
  const perimeterCount=jurassic?22:32;
  for(let i=0;i<perimeterCount;i++){
    const base=i/perimeterCount*Math.PI*2,a=base+.10*rnd()+(jurassic?.24*Math.sin(base*4):0),r=23+rnd()*9,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.abs(z-course(x))<3.9||(jurassic&&morrisonWetMargin(x,z,course)))continue;
    const type=jurassic?(i%5===0?'ginkgo':'conifer'):(i%7===0?'palm':i%4===0?'conifer':'broadleaf');
    plants.tree({x,z,y:ground(x,z),height:type==='conifer'?(jurassic?18:15)+rnd()*5:type==='palm'?9+rnd()*3:10+rnd()*7,type,seed:100+i});
  }
  // Tall foreground-but-outside-camera-orbit trees frame the floodplain, with
  // distant broad low hills instead of alpine mountain peaks.
  for(let i=0;i<(jurassic?5:8);i++){
    const a=i*Math.PI/(jurassic?2.5:4)+.3,r=34+rnd()*5,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(jurassic&&morrisonWetMargin(x,z,course))continue;
    plants.tree({x,z,y:jurassic?ground(x,z):0,height:15+rnd()*4,type:jurassic?'conifer':i%3===0?'conifer':'broadleaf',seed:330+i});
  }
  if(jurassic)createMorrisonHabitat(THREE,scene,kit,{course,ground,water});
  else for(let i=0;i<18;i++){const a=i/18*Math.PI*2,r=43+rnd()*6;
    const hill=mesh(facet,matte(jurassic?(i%2?0xb7a181:0xb29c80):(i%2?0x819e8c:0x96b19a)),Math.sin(a)*r,-2,Math.cos(a)*r,9+rnd()*7,4+rnd()*4,8+rnd()*5);hill.rotation.y=rnd()*6;}
  // Moss is part of the colored terrain, no grass carpet. Scattered low herbs,
  // ferns and horsetails concentrate near moist ground and the riverbank.
  const protectedSpot=(x,z)=>(jurassic?morrisonWetMargin(x,z,course):wetPoolMargin(x,z))||Math.hypot(x,z)<2.5||Math.hypot(x-3.1,z-3.2)<1.1||clearSpots.some(([px,pz,r])=>Math.hypot(x-px,z-pz)<r);
  for(let i=0;i<48;i++){
    const a=rnd()*Math.PI*2,r=5+rnd()*17,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.abs(z-course(x))<3.4||protectedSpot(x,z))continue;
    const y=ground(x,z),size=.55+rnd()*.65;
    if(i%7===0){mesh(facet,jurassic?matte(0xb4a080):stone,x,y+.12,z,.33*size,.28*size,.5*size);continue;}
    if(i%4===0)plants.cycad({x,z,y,size});
    else if(i%3===0)plants.fern({x,z,y,size,leaves:5});
    else plants.horsetail({x,z,y,size:size*.65});
  }
  // Weathered sandstone on the Morrison river margins; keep the central
  // clearing and orbit path free of tall obstructions.
  if(jurassic)for(let i=0;i<15;i++){
    const x=-32+i*4.5,z=course(x)-5.5-rnd()*2.2,y=ground(x,z);
    if(morrisonWetMargin(x,z,course))continue;
    const b=mesh(facet,matte(i%2?0xc5a27d:0xb99671),x,y+.27,z,.8+rnd()*1.2,.5+rnd()*.55,.7+rnd()*.85);b.rotation.y=rnd()*6;
  }
  // Main interactive adult's feeding patch and waterside vegetation.
  if(!jurassic)plants.fern({x:0,z:4.05,y:0,size:1,leaves:6});
  for(let i=0;i<17;i++){const x=-26+i*3.2,z=course(x)+3.9;
    plants.horsetail({x,z,y:ground(x,z),size:.8+rnd()*.4});}
  // A lightweight sky dome keeps the horizon pale and the zenith a deeper blue.
  // It is visual only (no shadows, fog, or tap picking).
  const skyGeometry=new THREE.SphereGeometry(90,32,16),skyColors=[];
  const horizon=new THREE.Color(jurassic?0xc8e1e5:0x9ed9f0),zenith=new THREE.Color(jurassic?0x5397ce:0x438bc9);
  const skyPos=skyGeometry.attributes.position;
  for(let i=0;i<skyPos.count;i++){
    const height=Math.max(0,skyPos.getY(i)/90);
    const c=horizon.clone().lerp(zenith,height**.72);skyColors.push(c.r,c.g,c.b);
  }
  skyGeometry.setAttribute('color',new THREE.Float32BufferAttribute(skyColors,3));
  const sky=mesh(skyGeometry,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}),0,0,0,1,1,1);
  sky.name='Prehistoric sky gradient';sky.renderOrder=-100;sky.raycast=()=>{};
  // Tall conifers reach about 20 units. Spread cloud banks well above their
  // crowns at three elevations, including overhead for the human view.
  const clouds=[],cloudMat=new THREE.MeshLambertMaterial({color:0xf7fbfd,emissive:0x9cadbc,emissiveIntensity:.22,fog:false}),cloudGeo=new THREE.SphereGeometry(1,10,7);
  const layers=[
    {count:12,radius:44,height:34,spread:6,phase:0,size:1.05},
    {count:8,radius:25,height:54,spread:7,phase:.36,size:1.2},
    {count:3,radius:9,height:66,spread:4,phase:.72,size:1.1},
  ];
  for(const layer of layers)for(let i=0;i<layer.count;i++){
    const a=i/layer.count*Math.PI*2+layer.phase+(rnd()-.5)*.17,r=layer.radius+(rnd()-.5)*4;
    const x=Math.sin(a)*r,z=Math.cos(a)*r,y=layer.height+rnd()*layer.spread;
    const cloud=new THREE.Group();cloud.name='Cloud';cloud.position.set(x,y,z);cloud.rotation.y=a;scene.add(cloud);
    const size=layer.size*(.82+rnd()*.38);
    for(let j=0;j<5;j++){
      const p=mesh(cloudGeo,cloudMat,(j-2)*2.5*size,(.3+rnd()*1.1)*size,(rnd()-.5)*1.2*size,(2.5+rnd()*1.2)*size,(1.15+rnd()*1.2)*size,(1.85+rnd()*.65)*size,cloud);
      p.castShadow=false;
    }
    clouds.push({cloud,x,z,phase:rnd()*6});
  }
  const sunMat=new THREE.MeshBasicMaterial({color:0xffedb1,fog:false,toneMapped:false});
  mesh(new THREE.SphereGeometry(1,24,16),sunMat,-34,48,-38,3.1,3.1,3.1).name='Sun';
  const living=createLivingEnvironment(THREE,scene,kit,{jurassic,course,ground,clear:protectedSpot});
  const hell=jurassic?null:createHellCreekHabitat(THREE,scene,kit,{ground,course,clear:protectedSpot});
  const weather=createPrehistoricWeather(THREE,scene,{jurassic,ground,course,sun,hemisphere,sky,cloudMat,sunMat,water});
  const shadows=createShadowClock(scene,sun);let t=0;
  return {counts:living.counts,hellCreek:hell?.counts,weather:weather.state,update(dt){
    weather.update(dt);living.update(dt,weather.state);hell?.update(dt,weather.state);t+=dt;
    if(movingShadows){shadows.update(dt);}
    for(const c of clouds){c.cloud.position.x=c.x+2*Math.sin(weather.windPhase*1.28+c.phase);c.cloud.position.z=c.z+1.5*Math.cos(weather.windPhase+c.phase);}
  },reset(){t=0;shadows.reset();weather.reset();living.reset();hell?.reset();this.update(0);}};
}
