import { createShadowClock } from '../../core/shadow-clock.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';
import {createPlantLibrary} from './prehistoric-plants.js';
import {createLivingEnvironment,plantGeometry} from './living-environment.js';
import {createPrehistoricWeather} from './prehistoric-weather.js';
const TAU=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v));
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const parkRiverCenter=x=>-19.9+3.6*Math.sin(x*.11+.12)+1.7*Math.sin(x*.22+.25);
export const parkRiverWidth=x=>3.55+.48*Math.sin(x*.12+.9);
// Two shallow backwater lakes separated from the main channel. Broad wet margins
// and the exact pond shapes are artistic examples, not mapped fossil sites.
export const PARK_POOLS=Object.freeze([
  Object.freeze({x:-13,z:-34,rx:8.0,rz:4.6}),
  Object.freeze({x:-1.5,z:12.7,rx:5.3,rz:3.65}),
  Object.freeze({x:20,z:11,rx:5.8,rz:4.8}),
]);
const poolDistance=(p,x,z)=>Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz);
const poolMargin=(x,z)=>Math.min(...PARK_POOLS.map(p=>poolDistance(p,x,z)));
export function parkHeight(x,z){
  const r=Math.hypot(x,z),d=Math.abs(z-parkRiverCenter(x))/parkRiverWidth(x);
  const land=.035*Math.sin(x*.50)*Math.cos(z*.42)+clamp((r-14)/18)*(.20+.20*Math.sin(x*.23)*Math.cos(z*.18));
  const channel=1.08*Math.max(0,1-d**5);
  const pool=1.25*Math.max(0,1-poolMargin(x,z)**4);
  return land-Math.max(channel,pool);
}
export const parkWetMargin=(x,z)=>Math.abs(z-parkRiverCenter(x))<parkRiverWidth(x)+.65||poolMargin(x,z)<1.12;

export function createDinosaurParkHabitat(THREE,scene,kit,{clearSpots=[]}={}){
  const {mesh,matte,facet}=kit,rnd=rng(19537);
  const {sun,hemisphere}=setupSceneLighting(THREE,scene,{sky:0xb9d6d2,fog:[19,65],hemisphere:[0xe0f5e6,0x697850,2.05],sun:{color:0xffecc3,intensity:2.35,position:[-16,26,13]}});
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:70});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.025;
  const terrain=new THREE.PlaneGeometry(100,100,144,144);terrain.rotateX(-Math.PI/2);
  const p=terrain.attributes.position,colors=[];
  const silt=new THREE.Color(0xa6a07e),wet=new THREE.Color(0x605944),olive=new THREE.Color(0x709a63),fern=new THREE.Color(0x426d42),gray=new THREE.Color(0x8e9674);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),d=Math.abs(z-parkRiverCenter(x))/parkRiverWidth(x),y=parkHeight(x,z);p.setY(i,y);
    const mix=.5+.24*Math.sin(x*.45+Math.cos(z*.21)*2)+.21*Math.cos(z*.57+x*.21);
    const c=olive.clone().lerp(fern,clamp(mix)).lerp(gray,.32*Math.max(0,Math.sin(z*.25-x*.23)));
    const shore=clamp((1.4-Math.min(d,poolMargin(x,z)))*1.8);
    c.lerp(silt,shore*.92);c.lerp(wet,clamp((-.02-y)*1.7)*.78);
    c.multiplyScalar(.95+.07*Math.sin(x*1.1+z*.9));colors.push(c.r,c.g,c.b);
  }
  terrain.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();
  const land=mesh(terrain,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,0,0,1,1,1);land.name='Dinosaur Park sculpted wet lowland';land.receiveShadow=true;
  const waterMat=new THREE.MeshPhongMaterial({color:0x407f83,specular:0xc0e6df,shininess:38,side:THREE.DoubleSide});
  const coords=[],indices=[];
  for(let i=0;i<=144;i++){
    const x=-50+i*100/144,z=parkRiverCenter(x),w=parkRiverWidth(x)*.98;
    coords.push(x,-.28,z-w,x,-.28,z+w);
    if(i){const a=(i-1)*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));g.setIndex(indices);g.computeVertexNormals();
  const water=mesh(g,waterMat,0,0,0,1,1,1);water.name='River water';
  const poolGeo=new THREE.CircleGeometry(1,44);poolGeo.rotateX(-Math.PI/2);
  for(const [i,p] of PARK_POOLS.entries())mesh(poolGeo.clone(),waterMat,p.x,-.28,p.z,p.rx,1,p.rz).name='Dinosaur Park backwater '+(i+1);
  const clear=(x,z)=>parkWetMargin(x,z)||clearSpots.some(([px,pz,r])=>Math.hypot(x-px,z-pz)<r)||Math.hypot(x,z)<2.5;
  const library=createPlantLibrary(THREE,scene,kit);
  // Tall groves on raised banks, with sightlines across the central wetland.
  for(let i=0;i<30;i++){
    const a=i/30*TAU+.20*Math.sin(i/30*TAU*4)+rnd()*.12,r=23+rnd()*10,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(clear(x,z))continue;
    const type=i%4===0?'conifer':'broadleaf';
    library.tree({x,z,y:parkHeight(x,z),height:type==='conifer'?20+rnd()*5:12+rnd()*6,type,seed:501+i});
  }
  // Low wooded rises, not present-day badlands or alpine peaks.
  for(let i=0;i<10;i++){const a=i/10*TAU+.3,r=44+rnd()*3,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(parkWetMargin(x,z))continue;const hill=mesh(facet,matte(i%2?0x75917d:0x99a98b),x,-1.15,z,8+rnd()*6,2.8+rnd()*2.2,7+rnd()*4);hill.rotation.y=rnd()*TAU;hill.name='Low floodplain ridge';}
  // Dense belts of horsetails and ferns on the moist banks. Single instanced
  // batches avoid hundreds of new draw calls or coplanar grass overlays.
  const dummy=new THREE.Object3D(),bankSpots={fern:[],horsetail:[]};
  for(let i=0;i<104;i++){
    const x=-42+i*.81,z=parkRiverCenter(x)+(i%3===0?-1:1)*(parkRiverWidth(x)+.78+rnd()*1.6);
    if(clear(x,z)||parkHeight(x,z)<-.12)continue;
    bankSpots[i%3?'horsetail':'fern'].push({x,z,s:.52+rnd()*.85,y:parkHeight(x,z),yaw:rnd()*TAU,phase:rnd()*TAU});
  }
  // Ring the backwaters with varied horsetail/fern clumps, without placing
  // roots in open water. Broad ponds make this visibly distinct from Lance.
  for(const p of PARK_POOLS)for(let i=0;i<36;i++){
    const a=i/36*TAU+rnd()*.12,f=1.15+rnd()*.20,x=p.x+Math.cos(a)*p.rx*f,z=p.z+Math.sin(a)*p.rz*f;
    if(clear(x,z)||parkHeight(x,z)<-.12)continue;
    bankSpots[i%3?'horsetail':'fern'].push({x,z,s:.62+rnd()*.92,y:parkHeight(x,z),yaw:rnd()*TAU,phase:rnd()*TAU});
  }
  const bank=[];
  for(const [type,spots] of Object.entries(bankSpots)){
    const batch=new THREE.InstancedMesh(plantGeometry(THREE,type),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}),spots.length);
    batch.name='Dinosaur Park wet-bank '+type;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);batch.frustumCulled=false;scene.add(batch);bank.push({batch,spots});
  }
  const skyGeo=new THREE.SphereGeometry(90,32,16),skyColors=[],skyPos=skyGeo.attributes.position;
  const horizon=new THREE.Color(0xb9d6d2),zenith=new THREE.Color(0x4e91c3);
  for(let i=0;i<skyPos.count;i++){const c=horizon.clone().lerp(zenith,clamp(skyPos.getY(i)/90)**.68);skyColors.push(c.r,c.g,c.b);}
  skyGeo.setAttribute('color',new THREE.Float32BufferAttribute(skyColors,3));
  const sky=mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}),0,0,0,1,1,1);sky.name='Prehistoric sky gradient';sky.renderOrder=-100;sky.raycast=()=>{};
  const cloudMat=new THREE.MeshLambertMaterial({color:0xf7fbfd,emissive:0x9cadbc,emissiveIntensity:.22,fog:false}),cloudGeo=new THREE.SphereGeometry(1,10,7),clouds=[];
  for(let i=0;i<23;i++){
    const a=i/23*TAU+.14*rnd(),r=i%4===0?22:44,x=Math.sin(a)*r,z=Math.cos(a)*r,cloud=new THREE.Group();
    cloud.name='Cloud';cloud.position.set(x,34+rnd()*13+(i%4===0?14:0),z);scene.add(cloud);cloud.rotation.y=a;
    for(let j=0;j<5;j++)mesh(cloudGeo,cloudMat,(j-2)*2.2,rnd()*.7,0,2.5+rnd(),1.0+rnd()*.8,1.9+rnd()*.5,cloud);
    clouds.push({cloud,x,z,phase:rnd()*TAU});
  }
  const sunMat=new THREE.MeshBasicMaterial({color:0xffedb1,fog:false,toneMapped:false});
  mesh(new THREE.SphereGeometry(1,24,16),sunMat,-34,48,-38,3.1,3.1,3.1).name='Sun';
  const living=createLivingEnvironment(THREE,scene,kit,{course:parkRiverCenter,ground:parkHeight,clear,coastal:true});
  const weather=createPrehistoricWeather(THREE,scene,{jurassic:false,ground:parkHeight,course:parkRiverCenter,sun,hemisphere,sky,cloudMat,sunMat,water});
  const rings=16,segments=12,rippleData=new Float32Array(rings*segments*6),rippleGeo=new THREE.BufferGeometry();
  rippleGeo.setAttribute('position',new THREE.BufferAttribute(rippleData,3).setUsage(THREE.DynamicDrawUsage));
  const ripples=new THREE.LineSegments(rippleGeo,new THREE.LineBasicMaterial({color:0xa5d4c9,transparent:true,opacity:.45,depthWrite:false}));
  ripples.name='Dinosaur Park backwater ripples';ripples.frustumCulled=false;ripples.raycast=()=>{};scene.add(ripples);
  const rippleSeeds=Array.from({length:rings},(_,i)=>{const p=PARK_POOLS[i%PARK_POOLS.length];return {x:p.x+(rnd()-.5)*p.rx*.95,z:p.z+(rnd()-.5)*p.rz*.95,phase:rnd()};});
  const shadows=createShadowClock(scene,sun);let clock=1,time=0;
  function update(dt){
    time+=dt;clock+=dt;weather.update(dt);living.update(dt,weather.state);
    if(clock>=1/30-1e-8){clock=0;for(const {batch,spots} of bank){for(let i=0;i<spots.length;i++){const p=spots[i],sway=(.06+.12*weather.state.wind)*Math.sin(time*1.2+p.phase);dummy.position.set(p.x,p.y,p.z);dummy.scale.setScalar(p.s);dummy.rotation.set(sway,p.yaw,sway*.55);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);}batch.instanceMatrix.needsUpdate=true;}}
    for(let i=0;i<rings;i++){
      const s=rippleSeeds[i],r=.10+.52*((s.phase+time*.33)%1);
      for(let j=0;j<segments;j++){
        const a=j/segments*TAU,b=(j+1)/segments*TAU,k=(i*segments+j)*6;
        rippleData.set([s.x+Math.cos(a)*r,-.262,s.z+Math.sin(a)*r,s.x+Math.cos(b)*r,-.262,s.z+Math.sin(b)*r],k);
      }
    }rippleGeo.attributes.position.needsUpdate=true;
    for(const c of clouds){c.cloud.position.x=c.x+1.7*Math.sin(weather.windPhase+c.phase);c.cloud.position.z=c.z+1.5*Math.cos(weather.windPhase+c.phase);}
    shadows.update(dt);
  }
  function reset(){time=0;clock=1;shadows.reset();weather.reset();living.reset();update(0);}
  reset();return {weather:weather.state,update,reset,counts:living.counts};
}
