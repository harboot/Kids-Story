import { createShadowClock } from '../../core/shadow-clock.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';
import {createPlantLibrary} from './prehistoric-plants.js';
import {createLivingEnvironment,plantGeometry} from './living-environment.js';
import {createPrehistoricWeather} from './prehistoric-weather.js';
const TAU=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v));
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const kemKemRiverCenter=x=>-10.2+1.45*Math.sin(x*.085)+.70*Math.sin(x*.20);
export const kemKemRiverWidth=x=>5.6+.38*Math.sin(x*.11+.6);
export const kemKemBranch=x=>kemKemRiverCenter(x)-21+1.6*Math.sin(x*.13);
export const kemKemBranchWidth=x=>3.15+.45*Math.cos(x*.15);
export function kemKemHeight(x,z){
  const r=Math.hypot(x,z),d=Math.abs(z-kemKemRiverCenter(x))/kemKemRiverWidth(x),b=Math.abs(z-kemKemBranch(x))/kemKemBranchWidth(x);
  const land=.035*Math.sin(x*.56)*Math.cos(z*.5)+clamp((r-22)/22)*(.24+.18*Math.sin(x*.22)*Math.cos(z*.19));
  // Two separate incised delta distributaries with a dry island in between.
  return land-1.65*Math.max(0,1-d**5)-1.25*Math.max(0,1-b**5);
}
export const kemKemWetMargin=(x,z)=>Math.abs(z-kemKemRiverCenter(x))<kemKemRiverWidth(x)+.65||Math.abs(z-kemKemBranch(x))<kemKemBranchWidth(x)+.65;
export const kemKemWaterAt=(x,z)=>kemKemHeight(x,z)<-.31&&(
  Math.abs(z-kemKemRiverCenter(x))<kemKemRiverWidth(x)*.98||Math.abs(z-kemKemBranch(x))<kemKemBranchWidth(x)*.98);

export function createKemKemHabitat(THREE,scene,kit,{clearSpots=[]}={}){
  const {mesh,matte,facet}=kit,rnd=rng(9471);
  const {sun,hemisphere}=setupSceneLighting(THREE,scene,{sky:0xc6e4e2,fog:[34,96],hemisphere:[0xe8f6f3,0x8a7253,1.95],sun:{color:0xffe4ae,intensity:2.5,position:[-24,42,24]}});
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:105});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.025;
  const terrain=new THREE.PlaneGeometry(144,144,144,144);terrain.rotateX(-Math.PI/2);
  const p=terrain.attributes.position,colors=[];
  const silt=new THREE.Color(0xd6ba87),wet=new THREE.Color(0x8a6447),olive=new THREE.Color(0xb9a16b),fern=new THREE.Color(0xd4b987),gray=new THREE.Color(0xb47f55);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),d=Math.min(Math.abs(z-kemKemRiverCenter(x))/kemKemRiverWidth(x),Math.abs(z-kemKemBranch(x))/kemKemBranchWidth(x)),y=kemKemHeight(x,z);p.setY(i,y);
    const mix=.5+.24*Math.sin(x*.45+Math.cos(z*.21)*2)+.21*Math.cos(z*.57+x*.21);
    const c=olive.clone().lerp(fern,clamp(mix)).lerp(gray,.32*Math.max(0,Math.sin(z*.25-x*.23)));
    const shore=clamp((1.4-d)*1.8);
    c.lerp(silt,shore*.92);c.lerp(wet,clamp((-.02-y)*1.7)*.78);
    c.multiplyScalar(.95+.07*Math.sin(x*1.1+z*.9));colors.push(c.r,c.g,c.b);
  }
  terrain.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();
  const land=mesh(terrain,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,0,0,1,1,1);land.name='Kem Kem delta terrain';land.receiveShadow=true;
  const waterMat=new THREE.MeshPhongMaterial({color:0x5c9e9d,specular:0xc9e9e5,shininess:38,side:THREE.DoubleSide});
  const coords=[],indices=[];
  for(let i=0;i<=144;i++){
    const x=-72+i*144/144,z=kemKemRiverCenter(x),w=kemKemRiverWidth(x)*.98;
    coords.push(x,-.28,z-w,x,-.28,z+w);
    if(i){const a=(i-1)*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));g.setIndex(indices);g.computeVertexNormals();
  const water=mesh(g,waterMat,0,0,0,1,1,1);water.name='River water';
  const branchVertices=[],branchIndices=[];
  for(let i=0;i<=144;i++){
    const x=-72+i,z=kemKemBranch(x),w=kemKemBranchWidth(x)*.98;
    branchVertices.push(x,-.28,z-w,x,-.28,z+w);
    if(i){const a=(i-1)*2;branchIndices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(branchVertices,3));bg.setIndex(branchIndices);bg.computeVertexNormals();
  mesh(bg,waterMat,0,0,0,1,1,1).name='Kem Kem secondary distributary';
  const clear=(x,z)=>kemKemWetMargin(x,z)||clearSpots.some(([px,pz,r])=>Math.hypot(x-px,z-pz)<r)||Math.hypot(x,z)<2.5;
  const library=createPlantLibrary(THREE,scene,kit);
  // Riparian stands, sparse tall conifers and broadleaf vegetation, with
  // open sandy bank and no uniform lawn. Exact species mix is interpretive.
  for(let i=0;i<22;i++){
    const x=-61+i*5.85,z=kemKemBranch(x)+(i%3===0?1:-1)*(5+rnd()*8);
    if(clear(x,z))continue;
    library.tree({x,z,y:kemKemHeight(x,z),height:12+rnd()*9,type:i%4===0?'palm':i%3===0?'broadleaf':'conifer',seed:601+i});
  }
  for(let i=0;i<16;i++){
    const a=i/16*TAU+.3,r=36+rnd()*14,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(clear(x,z))continue;
    library.tree({x,z,y:kemKemHeight(x,z),height:14+rnd()*7,type:i%3===0?'broadleaf':'conifer',seed:701+i});
  }
  // Low deltaic sandstone terraces; contiguous rings with baked strata, not coplanar layers.
  for(let i=0;i<11;i++){
    const a=i/11*TAU+.16,r=57+rnd()*5,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(kemKemWetMargin(x,z))continue;
    const h=3+rnd()*3,rx=5+rnd()*6,rz=4+rnd()*4,verts=[],cols=[],idx=[],n=11;
    const layers=[[-.7,1,0xa68b72],[.24,.95,0xc9af87],[.29,.91,0xa87c64],[.56,.76,0xdac49c],[.61,.73,0xb18f72],[.86,.57,0xba9b77],[1,.39,0xd9c8a6]];
    for(let l=0;l<layers.length;l++){
      const [y,w,c]=layers[l],color=new THREE.Color(c);
      for(let j=0;j<n;j++){
        const t=j/n*TAU,k=1+.14*Math.sin(j*2.8+i);
        verts.push(Math.cos(t)*rx*w*k,y*h,Math.sin(t)*rz*w*k);
        cols.push(color.r,color.g,color.b);
        if(l){const p=(l-1)*n+j,q=(l-1)*n+(j+1)%n;idx.push(p,p+n,q,q,p+n,q+n);}
      }
    }
    const top=(layers.length-1)*n;for(let j=1;j<n-1;j++)idx.push(top,top+j+1,top+j);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();
    mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide}),x,kemKemHeight(x,z),z,1,1,1).name='Kem Kem sandstone banks';
  }
  // Dense belts of horsetails and ferns on the moist banks. Single instanced
  // batches avoid hundreds of new draw calls or coplanar grass overlays.
  const dummy=new THREE.Object3D(),bankSpots={fern:[],horsetail:[]};
  for(let i=0;i<82;i++){
    const x=-54+i*1.32,z=kemKemRiverCenter(x)+(i%3===0?-1:1)*(kemKemRiverWidth(x)+.78+rnd()*1.6);
    if(clear(x,z)||kemKemHeight(x,z)<-.12)continue;
    bankSpots[i%3?'horsetail':'fern'].push({x,z,s:.52+rnd()*.85,y:kemKemHeight(x,z),yaw:rnd()*TAU,phase:rnd()*TAU});
  }
  const bank=[];
  for(const [type,spots] of Object.entries(bankSpots)){
    const batch=new THREE.InstancedMesh(plantGeometry(THREE,type),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}),spots.length);
    batch.name='Kem Kem bank '+type;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);batch.frustumCulled=false;scene.add(batch);bank.push({batch,spots});
  }
  // Instanced fern fields and cycads break up the broad clearing without lawns.
  for(const kind of ['fern','cycad']){
    const spots=[];
    for(let i=0;i<75;i++){
      const a=rnd()*TAU,r=9+rnd()*38,x=Math.sin(a)*r,z=Math.cos(a)*r;
      if(clear(x,z))continue;
      spots.push({x,z,y:kemKemHeight(x,z),yaw:rnd()*TAU,s:.8+rnd()*1.5,phase:rnd()*TAU});
    }
    const batch=new THREE.InstancedMesh(plantGeometry(THREE,kind),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}),spots.length);
    batch.name='Kem Kem fern field '+kind;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);batch.frustumCulled=false;scene.add(batch);bank.push({batch,spots});
  }
  // Additional shallow-water fish schools in both channels. Fish remain
  // submerged except for brief sinusoidal surface breaks in the main channel.
  const fishGeo=new THREE.SphereGeometry(1,10,6),fishMat=matte(0x789d99),finMat=matte(0x486d73),fishes=[];
  for(let i=0;i<15;i++){
    const group=new THREE.Group();group.name='Delta fish';scene.add(group);
    mesh(fishGeo,fishMat,0,0,0,.16,.12,.38,group);
    mesh(facet,finMat,0,0,-.39,.06,.14,.17,group);
    const s=.8+rnd()*.65;group.scale.setScalar(s);fishes.push({group,x:-31+i*4.4,phase:rnd()*TAU,branch:i%3===0,offset:(rnd()-.5)*2.6});
  }
  const secondaryRipples=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,4),new THREE.MeshBasicMaterial({color:0xbde4dd}),30);
  secondaryRipples.name='Delta branch ripples';secondaryRipples.instanceMatrix.setUsage(THREE.DynamicDrawUsage);secondaryRipples.frustumCulled=false;scene.add(secondaryRipples);
  const skyGeo=new THREE.SphereGeometry(90,32,16),skyColors=[],skyPos=skyGeo.attributes.position;
  const horizon=new THREE.Color(0xc6e4e2),zenith=new THREE.Color(0x438cc6);
  for(let i=0;i<skyPos.count;i++){const c=horizon.clone().lerp(zenith,clamp(skyPos.getY(i)/90)**.68);skyColors.push(c.r,c.g,c.b);}
  skyGeo.setAttribute('color',new THREE.Float32BufferAttribute(skyColors,3));
  const sky=mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}),0,0,0,1,1,1);sky.name='Prehistoric sky gradient';sky.renderOrder=-100;sky.raycast=()=>{};
  const cloudMat=new THREE.MeshLambertMaterial({color:0xf7fbfd,emissive:0x9cadbc,emissiveIntensity:.22,fog:false}),cloudGeo=new THREE.SphereGeometry(1,10,7),clouds=[];
  for(let i=0;i<23;i++){
    const a=i/23*TAU+.14*rnd(),r=i%4===0?24:64,x=Math.sin(a)*r,z=Math.cos(a)*r,cloud=new THREE.Group();
    cloud.name='Cloud';cloud.position.set(x,i%4===0?50+rnd()*7:27+rnd()*6,z);scene.add(cloud);cloud.rotation.y=a;
    for(let j=0;j<5;j++)mesh(cloudGeo,cloudMat,(j-2)*2.2,rnd()*.7,0,2.5+rnd(),1.0+rnd()*.8,1.9+rnd()*.5,cloud);
    clouds.push({cloud,x,z,phase:rnd()*TAU});
  }
  const sunMat=new THREE.MeshBasicMaterial({color:0xffedb1,fog:false,toneMapped:false});
  mesh(new THREE.SphereGeometry(1,24,16),sunMat,-49,28,-49,3.1,3.1,3.1).name='Sun';
  const living=createLivingEnvironment(THREE,scene,kit,{course:kemKemRiverCenter,ground:kemKemHeight,clear,coastal:true,jurassic:false});
  const weather=createPrehistoricWeather(THREE,scene,{jurassic:false,ground:kemKemHeight,course:kemKemRiverCenter,sun,hemisphere,sky,cloudMat,sunMat,water});
  const shadows=createShadowClock(scene,sun);let clock=1,time=0;
  function update(dt){
    time+=dt;clock+=dt;weather.update(dt);living.update(dt,weather.state);
    for(const p of fishes){
      const a=time*.32+p.phase,x=p.x+2.1*Math.sin(a),z=(p.branch?kemKemBranch(x):kemKemRiverCenter(x))+p.offset+.62*Math.cos(a);
      p.group.position.set(x,-.48+.08*Math.sin(time*1.7+p.phase),z);p.group.rotation.y=Math.atan2(2.1*Math.cos(a),-.62*Math.sin(a));
    }
    for(let i=0;i<30;i++){
      const x=-58+((i*4.1+time*1.1)%116),z=kemKemBranch(x)+Math.sin(i*2.7)*1.7;
      dummy.position.set(x,-.255,z);dummy.rotation.set(0,.1*Math.cos(i),0);dummy.scale.set(.32,.009,.055);dummy.updateMatrix();secondaryRipples.setMatrixAt(i,dummy.matrix);
    }secondaryRipples.instanceMatrix.needsUpdate=true;
    if(clock>=1/30-1e-8){clock=0;for(const {batch,spots} of bank){for(let i=0;i<spots.length;i++){const p=spots[i],sway=(.06+.12*weather.state.wind)*Math.sin(time*1.2+p.phase);dummy.position.set(p.x,p.y,p.z);dummy.scale.setScalar(p.s);dummy.rotation.set(sway,p.yaw,sway*.55);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);}batch.instanceMatrix.needsUpdate=true;}}
    for(const c of clouds){c.cloud.position.x=c.x+1.7*Math.sin(weather.windPhase+c.phase);c.cloud.position.z=c.z+1.5*Math.cos(weather.windPhase+c.phase);}
    shadows.update(dt);
  }
  function reset(){time=0;clock=1;shadows.reset();weather.reset();living.reset();update(0);}
  reset();return {weather:weather.state,update,reset,counts:living.counts};
}
