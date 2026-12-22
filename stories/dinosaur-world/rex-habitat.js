import { createShadowClock } from '../../core/shadow-clock.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';
import {createPlantLibrary} from './prehistoric-plants.js';
import {createLivingEnvironment,plantGeometry} from './living-environment.js';
import {createPrehistoricWeather} from './prehistoric-weather.js';
const TAU=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v));
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const rexRiverCenter=x=>-23.4+3.0*Math.sin(x*.095+.55)+1.20*Math.sin(x*.19);
export const rexRiverWidth=x=>4.3+.45*Math.sin(x*.12+.9);
// A broad crescent-shaped abandoned channel away from the active river.
// The crescent is cut into the same terrain, not a raised flat water overlay.
export const REX_OXBOW={start:-43,end:-19};
export function rexOxbow(x){
  const t=clamp((x-REX_OXBOW.start)/(REX_OXBOW.end-REX_OXBOW.start));
  return {z:17+6.5*Math.sin(Math.PI*t),width:3.8*Math.sin(Math.PI*t)**.55};
}
const oxDistance=(x,z)=>{const o=rexOxbow(x);return x>REX_OXBOW.start&&x<REX_OXBOW.end&&o.width>.02?Math.abs(z-o.z)/o.width:100;};
export function rexHeight(x,z){
  const r=Math.hypot(x,z),d=Math.abs(z-rexRiverCenter(x))/rexRiverWidth(x);
  const land=.035*Math.sin(x*.50)*Math.cos(z*.42)+clamp((r-21)/22)*(.24+.22*Math.sin(x*.23)*Math.cos(z*.18));
  const channel=1.38*Math.max(0,1-d**5),ox=1.26*Math.max(0,1-oxDistance(x,z)**4);
  return land-Math.max(channel,ox);
}
export const rexWetMargin=(x,z)=>Math.abs(z-rexRiverCenter(x))<rexRiverWidth(x)+.7||oxDistance(x,z)<1.25;

export function createRexHabitat(THREE,scene,kit,{clearSpots=[]}={}){
  const {mesh,matte,facet}=kit,rnd=rng(52017);
  const {sun,hemisphere}=setupSceneLighting(THREE,scene,{sky:0xc0dee6,fog:[24,83],hemisphere:[0xe0f5e6,0x6e694c,2.05],sun:{color:0xffecc3,intensity:2.35,position:[-16,26,13]}});
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:90});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.025;
  const terrain=new THREE.PlaneGeometry(128,128,144,144);terrain.rotateX(-Math.PI/2);
  const p=terrain.attributes.position,colors=[];
  const silt=new THREE.Color(0xb0a283),wet=new THREE.Color(0x64513d),olive=new THREE.Color(0x789461),fern=new THREE.Color(0x526e40),gray=new THREE.Color(0x9d9372);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),d=Math.abs(z-rexRiverCenter(x))/rexRiverWidth(x),y=rexHeight(x,z);p.setY(i,y);
    const mix=.5+.24*Math.sin(x*.45+Math.cos(z*.21)*2)+.21*Math.cos(z*.57+x*.21);
    const c=olive.clone().lerp(fern,clamp(mix)).lerp(gray,.32*Math.max(0,Math.sin(z*.25-x*.23)));
    const shore=clamp((1.4-Math.min(d,oxDistance(x,z)))*1.8);
    c.lerp(silt,shore*.92);c.lerp(wet,clamp((-.02-y)*1.7)*.78);
    c.multiplyScalar(.95+.07*Math.sin(x*1.1+z*.9));colors.push(c.r,c.g,c.b);
  }
  terrain.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();
  const land=mesh(terrain,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,0,0,1,1,1);land.name='Hell Creek forest clearing terrain';land.receiveShadow=true;
  const waterMat=new THREE.MeshPhongMaterial({color:0x568f93,specular:0xc0e6df,shininess:38,side:THREE.DoubleSide});
  const coords=[],indices=[];
  for(let i=0;i<=144;i++){
    const x=-64+i*128/144,z=rexRiverCenter(x),w=rexRiverWidth(x)*.98;
    coords.push(x,-.28,z-w,x,-.28,z+w);
    if(i){const a=(i-1)*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));g.setIndex(indices);g.computeVertexNormals();
  const water=mesh(g,waterMat,0,0,0,1,1,1);water.name='River water';
  const oxVertices=[],oxIndices=[],steps=72;
  for(let i=0;i<=steps;i++){const x=REX_OXBOW.start+i*(REX_OXBOW.end-REX_OXBOW.start)/steps,o=rexOxbow(x),w=o.width*.92;
    oxVertices.push(x,-.28,o.z-w,x,-.28,o.z+w);if(i){const a=(i-1)*2;oxIndices.push(a,a+1,a+2,a+1,a+3,a+2);}}
  const oxGeo=new THREE.BufferGeometry();oxGeo.setAttribute('position',new THREE.Float32BufferAttribute(oxVertices,3));oxGeo.setIndex(oxIndices);oxGeo.computeVertexNormals();
  mesh(oxGeo,waterMat,0,0,0,1,1,1).name='Hell Creek oxbow lake';
  const clear=(x,z)=>rexWetMargin(x,z)||clearSpots.some(([px,pz,r])=>Math.hypot(x-px,z-pz)<r)||Math.hypot(x,z)<2.5;
  const library=createPlantLibrary(THREE,scene,kit);
  // Forest edge and taller groves separated by an open hunting territory.
  for(let i=0;i<32;i++){
    const a=i/32*TAU+.18*Math.sin(i/32*TAU*4)+rnd()*.12,r=35+rnd()*15,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(clear(x,z))continue;
    const type=i%5===0?'ginkgo':i%3===0?'conifer':'broadleaf';
    library.tree({x,z,y:rexHeight(x,z),height:type==='conifer'?22+rnd()*5:14+rnd()*7,type,seed:501+i});
  }
  // Uneven stands near the river rather than a uniform wall of foliage.
  for(let i=0;i<13;i++){
    const x=-34+i*5.7,z=rexRiverCenter(x)-7.5-rnd()*7;
    if(clear(x,z))continue;
    library.tree({x,z,y:rexHeight(x,z),height:13+rnd()*7,type:i%3?'broadleaf':'conifer',seed:801+i});
  }
  for(let i=0;i<10;i++){const a=i/10*TAU+.3,r=53+rnd()*4,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(rexWetMargin(x,z))continue;const hill=mesh(facet,matte(i%2?0x75917d:0x99a98b),x,-1.15,z,8+rnd()*6,3.1+rnd()*2.2,7+rnd()*4);hill.rotation.y=rnd()*TAU;hill.name='Low wooded ridge';}
  // Hollow, weathered logs and rooted stumps are natural forest clutter.
  const bark=matte(0x6d5039),wood=matte(0xa78c63),cylinder=new THREE.CylinderGeometry(.78,1,1,9);
  for(let i=0;i<10;i++){
    const a=i*TAU/10+.2,r=11+rnd()*16,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(clear(x,z))continue;
    const p=mesh(cylinder,bark,x,rexHeight(x,z)+.27,z,.32,2.3+rnd()*2.4,.32);p.rotation.set(Math.PI/2,rnd()*TAU,0);p.name='Fallen woodland trunk';
    for(let k=0;k<2;k++){const dx=x+.53+k*.24,dz=z+1.8; if(clear(dx,dz))continue;
      mesh(cylinder,bark,dx,rexHeight(dx,dz)+.35,dz,.23,.70,.23);mesh(cylinder,wood,dx,rexHeight(dx,dz)+.71,dz,.17,.035,.17);}
  }
  // Dense belts of horsetails and ferns on the moist banks. Single instanced
  // batches avoid hundreds of new draw calls or coplanar grass overlays.
  const dummy=new THREE.Object3D(),bankSpots={fern:[],horsetail:[]};
  for(let i=0;i<95;i++){
    const x=-48+i*1.02,z=rexRiverCenter(x)+(i%3===0?-1:1)*(rexRiverWidth(x)+.78+rnd()*1.6);
    if(clear(x,z)||rexHeight(x,z)<-.12)continue;
    bankSpots[i%3?'horsetail':'fern'].push({x,z,s:.52+rnd()*.85,y:rexHeight(x,z),yaw:rnd()*TAU,phase:rnd()*TAU});
  }
  // Reeds and fern clumps surround the oxbow; roots remain above water.
  for(let i=0;i<54;i++){
    const x=REX_OXBOW.start+.7+i*(REX_OXBOW.end-REX_OXBOW.start-1.4)/53,o=rexOxbow(x),z=o.z+(i%2?1:-1)*(o.width+1.05+rnd());
    if(clear(x,z)||rexHeight(x,z)<-.12)continue;
    bankSpots[i%3?'horsetail':'fern'].push({x,z,s:.65+rnd()*.95,y:rexHeight(x,z),yaw:rnd()*TAU,phase:rnd()*TAU});
  }
  const bank=[];
  for(const [type,spots] of Object.entries(bankSpots)){
    const batch=new THREE.InstancedMesh(plantGeometry(THREE,type),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}),spots.length);
    batch.name='Hell Creek forest wet-bank '+type;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);batch.frustumCulled=false;scene.add(batch);bank.push({batch,spots});
  }
  const skyGeo=new THREE.SphereGeometry(90,32,16),skyColors=[],skyPos=skyGeo.attributes.position;
  const horizon=new THREE.Color(0xc0dee6),zenith=new THREE.Color(0x4e91c3);
  for(let i=0;i<skyPos.count;i++){const c=horizon.clone().lerp(zenith,clamp(skyPos.getY(i)/90)**.68);skyColors.push(c.r,c.g,c.b);}
  skyGeo.setAttribute('color',new THREE.Float32BufferAttribute(skyColors,3));
  const sky=mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}),0,0,0,1,1,1);sky.name='Prehistoric sky gradient';sky.renderOrder=-100;sky.raycast=()=>{};
  const cloudMat=new THREE.MeshLambertMaterial({color:0xf7fbfd,emissive:0x9cadbc,emissiveIntensity:.22,fog:false}),cloudGeo=new THREE.SphereGeometry(1,10,7),clouds=[];
  for(let i=0;i<23;i++){
    const a=i/23*TAU+.14*rnd(),r=i%4===0?24:70,x=Math.sin(a)*r,z=Math.cos(a)*r,cloud=new THREE.Group();
    cloud.name='Cloud';cloud.position.set(x,i%4===0?50+rnd()*8:29+rnd()*6,z);scene.add(cloud);cloud.rotation.y=a;
    for(let j=0;j<5;j++)mesh(cloudGeo,cloudMat,(j-2)*2.2,rnd()*.7,0,2.5+rnd(),1.0+rnd()*.8,1.9+rnd()*.5,cloud);
    clouds.push({cloud,x,z,phase:rnd()*TAU});
  }
  const sunMat=new THREE.MeshBasicMaterial({color:0xffedb1,fog:false,toneMapped:false});
  mesh(new THREE.SphereGeometry(1,24,16),sunMat,-58,31,-34,3.1,3.1,3.1).name='Sun';
  const living=createLivingEnvironment(THREE,scene,kit,{course:rexRiverCenter,ground:rexHeight,clear,coastal:true});
  const weather=createPrehistoricWeather(THREE,scene,{jurassic:false,ground:rexHeight,course:rexRiverCenter,sun,hemisphere,sky,cloudMat,sunMat,water});
  const rings=16,segments=12,rippleData=new Float32Array(rings*segments*6),rippleGeo=new THREE.BufferGeometry();
  rippleGeo.setAttribute('position',new THREE.BufferAttribute(rippleData,3).setUsage(THREE.DynamicDrawUsage));
  const ripples=new THREE.LineSegments(rippleGeo,new THREE.LineBasicMaterial({color:0xa5d4c9,transparent:true,opacity:.45,depthWrite:false}));
  ripples.name='Hell Creek oxbow ripples';ripples.frustumCulled=false;ripples.raycast=()=>{};scene.add(ripples);
  const rippleSeeds=Array.from({length:rings},()=>{const x=REX_OXBOW.start+3+rnd()*(REX_OXBOW.end-REX_OXBOW.start-6),o=rexOxbow(x);return {x,z:o.z+(rnd()-.5)*o.width,phase:rnd()};});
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
