import { createShadowClock } from '../../core/shadow-clock.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';
import {createPlantLibrary} from './prehistoric-plants.js';
import {createLivingEnvironment,plantGeometry} from './living-environment.js';
import {createPrehistoricWeather} from './prehistoric-weather.js';
const TAU=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v));
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const lanceRiverCenter=x=>-18.8+2.9*Math.sin(x*.085+.35)+1.35*Math.sin(x*.21);
export const lanceRiverWidth=x=>4.8+.8*Math.sin(x*.11+.6);
export const LANCE_POOL={x:19,z:-32,rx:7.0,rz:4.0};
const poolDistance=(x,z)=>Math.hypot((x-LANCE_POOL.x)/LANCE_POOL.rx,(z-LANCE_POOL.z)/LANCE_POOL.rz);
export function lanceHeight(x,z){
  const r=Math.hypot(x,z),d=Math.abs(z-lanceRiverCenter(x))/lanceRiverWidth(x);
  const land=.025*Math.sin(x*.56)*Math.cos(z*.5)+clamp((r-16)/15)*(.25+.27*Math.sin(x*.22)*Math.cos(z*.19));
  const channel=1.15*Math.max(0,1-d**5);
  const pool=.90*Math.max(0,1-poolDistance(x,z)**4);
  // Exposed silt bar along far bank, formed in the single terrain mesh.
  const barX=(x+13)/5.6,barZ=(z-lanceRiverCenter(x)+lanceRiverWidth(x)*.70)/1.3;
  const bar=1.08*Math.exp(-2*(barX*barX+barZ*barZ));
  return land-channel-pool+bar;
}
export const lanceWetMargin=(x,z)=>Math.abs(z-lanceRiverCenter(x))<lanceRiverWidth(x)+.65||poolDistance(x,z)<1.1;

export function createLanceHabitat(THREE,scene,kit,{clearSpots=[]}={}){
  const {mesh,matte,facet}=kit,rnd=rng(6073);
  const {sun,hemisphere}=setupSceneLighting(THREE,scene,{sky:0xc3deea,fog:[25,78],hemisphere:[0xe8f6f3,0x807251,1.95],sun:{color:0xffe4ae,intensity:2.5,position:[-16,26,13]}});
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:70});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.025;
  const terrain=new THREE.PlaneGeometry(100,100,144,144);terrain.rotateX(-Math.PI/2);
  const p=terrain.attributes.position,colors=[];
  const silt=new THREE.Color(0xd3be89),wet=new THREE.Color(0x71674b),olive=new THREE.Color(0x7e9560),fern=new THREE.Color(0x5e7e45),gray=new THREE.Color(0x9b9b82);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),d=Math.abs(z-lanceRiverCenter(x))/lanceRiverWidth(x),y=lanceHeight(x,z);p.setY(i,y);
    const mix=.5+.24*Math.sin(x*.45+Math.cos(z*.21)*2)+.21*Math.cos(z*.57+x*.21);
    const c=olive.clone().lerp(fern,clamp(mix)).lerp(gray,.32*Math.max(0,Math.sin(z*.25-x*.23)));
    const shore=clamp((1.4-Math.min(d,poolDistance(x,z)))*1.8);
    c.lerp(silt,shore*.92);c.lerp(wet,clamp((-.02-y)*1.7)*.78);
    c.multiplyScalar(.95+.07*Math.sin(x*1.1+z*.9));colors.push(c.r,c.g,c.b);
  }
  terrain.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();
  const land=mesh(terrain,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,0,0,1,1,1);land.name='Lance sculpted floodplain';land.receiveShadow=true;
  const waterMat=new THREE.MeshPhongMaterial({color:0x568fa0,specular:0xc9e9e5,shininess:38,side:THREE.DoubleSide});
  const coords=[],indices=[];
  for(let i=0;i<=144;i++){
    const x=-50+i*100/144,z=lanceRiverCenter(x),w=lanceRiverWidth(x)*.98;
    coords.push(x,-.28,z-w,x,-.28,z+w);
    if(i){const a=(i-1)*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));g.setIndex(indices);g.computeVertexNormals();
  const water=mesh(g,waterMat,0,0,0,1,1,1);water.name='River water';
  const poolGeo=new THREE.CircleGeometry(1,44);poolGeo.rotateX(-Math.PI/2);
  mesh(poolGeo,waterMat,LANCE_POOL.x,-.28,LANCE_POOL.z,LANCE_POOL.rx,1,LANCE_POOL.rz).name='Lance seasonal wetland';
  const clear=(x,z)=>lanceWetMargin(x,z)||clearSpots.some(([px,pz,r])=>Math.hypot(x-px,z-pz)<r)||Math.hypot(x,z)<2.5;
  const library=createPlantLibrary(THREE,scene,kit);
  // Lowland trees in separated groves overlooking a broad river, not a dense
  // wall of the same trees as the Hell Creek diorama.
  for(let i=0;i<23;i++){
    const a=i/23*TAU+.21*Math.sin(i/23*TAU*5)+rnd()*.12,r=23+rnd()*11,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(clear(x,z))continue;
    const type=i%4===0?'conifer':'broadleaf';
    library.tree({x,z,y:lanceHeight(x,z),height:type==='conifer'?16+rnd()*5:10+rnd()*5,type,seed:501+i});
  }
  // Low sand ridges and pale sediment mounds, behind the floodplain.
  for(let i=0;i<10;i++){const a=i/10*TAU+.3,r=44+rnd()*3,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(lanceWetMargin(x,z))continue;const hill=mesh(facet,matte(i%2?0xb6b5a0:0xc4c4ad),x,-1.15,z,8+rnd()*6,2.8+rnd()*2.2,7+rnd()*4);hill.rotation.y=rnd()*TAU;hill.name='Low floodplain ridge';}
  // Dense belts of horsetails and ferns on the moist banks. Single instanced
  // batches avoid hundreds of new draw calls or coplanar grass overlays.
  const dummy=new THREE.Object3D(),bankSpots={fern:[],horsetail:[]};
  for(let i=0;i<104;i++){
    const x=-42+i*.81,z=lanceRiverCenter(x)+(i%3===0?-1:1)*(lanceRiverWidth(x)+.78+rnd()*1.6);
    if(clear(x,z)||lanceHeight(x,z)<-.12)continue;
    bankSpots[i%3?'horsetail':'fern'].push({x,z,s:.52+rnd()*.85,y:lanceHeight(x,z),yaw:rnd()*TAU,phase:rnd()*TAU});
  }
  const bank=[];
  for(const [type,spots] of Object.entries(bankSpots)){
    const batch=new THREE.InstancedMesh(plantGeometry(THREE,type),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}),spots.length);
    batch.name='Lance bank '+type;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);batch.frustumCulled=false;scene.add(batch);bank.push({batch,spots});
  }
  const skyGeo=new THREE.SphereGeometry(90,32,16),skyColors=[],skyPos=skyGeo.attributes.position;
  const horizon=new THREE.Color(0xc3deea),zenith=new THREE.Color(0x438cc6);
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
  const living=createLivingEnvironment(THREE,scene,kit,{course:lanceRiverCenter,ground:lanceHeight,clear,coastal:true});
  const weather=createPrehistoricWeather(THREE,scene,{jurassic:false,ground:lanceHeight,course:lanceRiverCenter,sun,hemisphere,sky,cloudMat,sunMat,water});
  const shadows=createShadowClock(scene,sun);let clock=1,time=0;
  function update(dt){
    time+=dt;clock+=dt;weather.update(dt);living.update(dt,weather.state);
    if(clock>=1/30-1e-8){clock=0;for(const {batch,spots} of bank){for(let i=0;i<spots.length;i++){const p=spots[i],sway=(.06+.12*weather.state.wind)*Math.sin(time*1.2+p.phase);dummy.position.set(p.x,p.y,p.z);dummy.scale.setScalar(p.s);dummy.rotation.set(sway,p.yaw,sway*.55);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);}batch.instanceMatrix.needsUpdate=true;}}
    for(const c of clouds){c.cloud.position.x=c.x+1.7*Math.sin(weather.windPhase+c.phase);c.cloud.position.z=c.z+1.5*Math.cos(weather.windPhase+c.phase);}
    shadows.update(dt);
  }
  function reset(){time=0;clock=1;shadows.reset();weather.reset();living.reset();update(0);}
  reset();return {weather:weather.state,update,reset,counts:living.counts};
}
