import { createShadowClock } from '../../core/shadow-clock.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';
import {createPlantLibrary} from './prehistoric-plants.js';
import {createLivingEnvironment,plantGeometry} from './living-environment.js';
import {createPrehistoricWeather} from './prehistoric-weather.js';
const TAU=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v));
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const argentinaRiverCenter=x=>-46+3.2*Math.sin(x*.065+.35)+1.2*Math.sin(x*.16);
export const argentinaRiverWidth=x=>5.4+.6*Math.sin(x*.11+.6);
export function argentinaHeight(x,z){
  const r=Math.hypot(x,z),d=Math.abs(z-argentinaRiverCenter(x))/argentinaRiverWidth(x);
  const land=.035*Math.sin(x*.56)*Math.cos(z*.5)+clamp((r-34)/34)*(.42+.36*Math.sin(x*.22)*Math.cos(z*.19));
  return land-1.15*Math.max(0,1-d**5);
}
export const argentinaWetMargin=(x,z)=>Math.abs(z-argentinaRiverCenter(x))<argentinaRiverWidth(x)+.65;

export function createArgentinaHabitat(THREE,scene,kit,{clearSpots=[],browseTrees=[]}={}){
  const {mesh,matte,facet}=kit,rnd=rng(9147);
  const {sun,hemisphere}=setupSceneLighting(THREE,scene,{sky:0xd5e4ec,fog:[59,112],hemisphere:[0xe8f6f3,0x817650,1.95],sun:{color:0xffe4ae,intensity:2.5,position:[-24,42,24]}});
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:105});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.025;
  const terrain=new THREE.PlaneGeometry(180,180,180,180);terrain.rotateX(-Math.PI/2);
  const p=terrain.attributes.position,colors=[];
  const silt=new THREE.Color(0xe2c6a0),wet=new THREE.Color(0x88745b),olive=new THREE.Color(0xb18e62),fern=new THREE.Color(0xb8ae78),gray=new THREE.Color(0xc18c72);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),d=Math.abs(z-argentinaRiverCenter(x))/argentinaRiverWidth(x),y=argentinaHeight(x,z);p.setY(i,y);
    const mix=.5+.24*Math.sin(x*.45+Math.cos(z*.21)*2)+.21*Math.cos(z*.57+x*.21);
    const c=olive.clone().lerp(fern,clamp(mix)).lerp(gray,.32*Math.max(0,Math.sin(z*.25-x*.23)));
    const shore=clamp((1.4-d)*1.8);
    // Exposed sinuous sand and gravel bars on the inner bends; baked vertex colour.
    const bar=clamp((1.95-d)*1.5)*clamp(.5+.7*Math.sin(x*.21+z*.14));
    c.lerp(silt,Math.max(shore*.92,bar*.72));c.lerp(wet,clamp((-.02-y)*1.7)*.78);
    c.multiplyScalar(.95+.07*Math.sin(x*1.1+z*.9));colors.push(c.r,c.g,c.b);
  }
  terrain.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();
  const land=mesh(terrain,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,0,0,1,1,1);land.name='Huincul broad floodplain';land.receiveShadow=true;
  const waterMat=new THREE.MeshPhongMaterial({color:0x72a6ab,specular:0xc9e9e5,shininess:38,side:THREE.DoubleSide});
  const coords=[],indices=[];
  for(let i=0;i<=180;i++){
    const x=-90+i,z=argentinaRiverCenter(x),w=argentinaRiverWidth(x)*.98;
    coords.push(x,-.28,z-w,x,-.28,z+w);
    if(i){const a=(i-1)*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));g.setIndex(indices);g.computeVertexNormals();
  const water=mesh(g,waterMat,0,0,0,1,1,1);water.name='River water';
  const clear=(x,z)=>argentinaWetMargin(x,z)||clearSpots.some(([px,pz,r])=>Math.hypot(x-px,z-pz)<r)||Math.hypot(x,z)<2.5;
  // Low scattered rounded cobbles on the dry sediment, in one instanced batch.
  const stones=[];
  for(let i=0;i<180;i++){
    const x=-72+rnd()*144,z=argentinaRiverCenter(x)+8+rnd()*11;
    if(clear(x,z))continue;
    stones.push({x,z,s:.14+rnd()*.43,yaw:rnd()*TAU});
  }
  const cobbles=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),matte(0xbe9e7f),stones.length);
  const rockTransform=new THREE.Object3D();
  for(const [i,p] of stones.entries()){
    rockTransform.position.set(p.x,argentinaHeight(p.x,p.z)+p.s*.14,p.z);
    rockTransform.scale.set(p.s,p.s*.46,p.s*.72);rockTransform.rotation.y=p.yaw;rockTransform.updateMatrix();
    cobbles.setMatrixAt(i,rockTransform.matrix);cobbles.setColorAt(i,new THREE.Color(i%3===0?0xb3876b:i%3===1?0xe3c7a1:0x9a907c));
  }
  cobbles.name='Huincul gravel bars';cobbles.receiveShadow=true;scene.add(cobbles);
  const library=createPlantLibrary(THREE,scene,kit);
  // Open seasonal floodplain bordered by towering conifer and early broadleaf groves.
  // Carefully positioned feeding trees remain outside walking corridors.
  for(const [i,p] of browseTrees.entries()){
    library.tree({x:p.x,z:p.z,y:argentinaHeight(p.x,p.z),height:p.height,type:i%3===0?'broadleaf':'conifer',seed:801+i}).name='Browsing tree';
  }
  for(let i=0;i<20;i++){
    const x=-77+i*8,z=argentinaRiverCenter(x)+(i%3===0?-1:1)*(8+rnd()*7);
    if(clear(x,z))continue;
    library.tree({x,z,y:argentinaHeight(x,z),height:18+rnd()*8,type:i%5===0?'broadleaf':'conifer',seed:601+i});
  }
  for(let i=0;i<15;i++){
    const a=i/15*TAU+.3,r=70+rnd()*9,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(clear(x,z))continue;
    library.tree({x,z,y:argentinaHeight(x,z),height:18+rnd()*9,type:i%4===0?'broadleaf':'conifer',seed:701+i});
  }
  // Low Huincul sediment terraces; contiguous rings with baked strata, not coplanar layers.
  for(let i=0;i<11;i++){
    const a=i/11*TAU+.16,r=73+rnd()*8,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(argentinaWetMargin(x,z))continue;
    const h=2.5+rnd()*3,rx=5+rnd()*6,rz=4+rnd()*4,verts=[],cols=[],idx=[],n=11;
    const layers=[[-.7,1,0xbc8f71],[.24,.95,0xc9af87],[.29,.91,0xb9624a],[.56,.76,0xdac49c],[.61,.73,0xc48d63],[.86,.57,0xba9b77],[1,.39,0xd9c8a6]];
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
    mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide}),x,argentinaHeight(x,z),z,1,1,1).name='Huincul sandstone strata';
  }
  // Dense belts of horsetails and ferns on the moist banks. Single instanced
  // batches avoid hundreds of new draw calls or coplanar grass overlays.
  const dummy=new THREE.Object3D(),bankSpots={fern:[],horsetail:[]};
  for(let i=0;i<90;i++){
    const x=-77+i*1.7,z=argentinaRiverCenter(x)+(i%3===0?-1:1)*(argentinaRiverWidth(x)+.78+rnd()*1.6);
    if(clear(x,z)||argentinaHeight(x,z)<-.12)continue;
    bankSpots[i%3?'horsetail':'fern'].push({x,z,s:.52+rnd()*.85,y:argentinaHeight(x,z),yaw:rnd()*TAU,phase:rnd()*TAU});
  }
  const bank=[];
  for(const [type,spots] of Object.entries(bankSpots)){
    const batch=new THREE.InstancedMesh(plantGeometry(THREE,type),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}),spots.length);
    batch.name='Huincul bank '+type;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);batch.frustumCulled=false;scene.add(batch);bank.push({batch,spots});
  }
  // Instanced fern fields and cycads break up the broad clearing without lawns.
  for(const kind of ['fern','cycad']){
    const spots=[];
    for(let i=0;i<110;i++){
      const a=rnd()*TAU,r=16+rnd()*54,x=Math.sin(a)*r,z=Math.cos(a)*r;
      if(clear(x,z))continue;
      spots.push({x,z,y:argentinaHeight(x,z),yaw:rnd()*TAU,s:.8+rnd()*1.5,phase:rnd()*TAU});
    }
    const batch=new THREE.InstancedMesh(plantGeometry(THREE,kind),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}),spots.length);
    batch.name='Huincul fern field '+kind;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);batch.frustumCulled=false;scene.add(batch);bank.push({batch,spots});
  }
  const skyGeo=new THREE.SphereGeometry(90,32,16),skyColors=[],skyPos=skyGeo.attributes.position;
  const horizon=new THREE.Color(0xd5e4ec),zenith=new THREE.Color(0x438cc6);
  for(let i=0;i<skyPos.count;i++){const c=horizon.clone().lerp(zenith,clamp(skyPos.getY(i)/90)**.68);skyColors.push(c.r,c.g,c.b);}
  skyGeo.setAttribute('color',new THREE.Float32BufferAttribute(skyColors,3));
  const sky=mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}),0,0,0,1,1,1);sky.name='Prehistoric sky gradient';sky.renderOrder=-100;sky.raycast=()=>{};
  const cloudMat=new THREE.MeshLambertMaterial({color:0xf7fbfd,emissive:0x9cadbc,emissiveIntensity:.22,fog:false}),cloudGeo=new THREE.SphereGeometry(1,10,7),clouds=[];
  for(let i=0;i<23;i++){
    const a=i/23*TAU+.14*rnd(),r=i%4===0?28:72,x=Math.sin(a)*r,z=Math.cos(a)*r,cloud=new THREE.Group();
    cloud.name='Cloud';cloud.position.set(x,i%4===0?50+rnd()*7:31+rnd()*6,z);scene.add(cloud);cloud.rotation.y=a;
    for(let j=0;j<5;j++)mesh(cloudGeo,cloudMat,(j-2)*2.2,rnd()*.7,0,2.5+rnd(),1.0+rnd()*.8,1.9+rnd()*.5,cloud);
    clouds.push({cloud,x,z,phase:rnd()*TAU});
  }
  const sunMat=new THREE.MeshBasicMaterial({color:0xffedb1,fog:false,toneMapped:false});
  mesh(new THREE.SphereGeometry(1,24,16),sunMat,-44,28,-39,3.1,3.1,3.1).name='Sun';
  const living=createLivingEnvironment(THREE,scene,kit,{course:argentinaRiverCenter,ground:argentinaHeight,clear,coastal:true,jurassic:false,forestRadius:70});
  const weather=createPrehistoricWeather(THREE,scene,{jurassic:false,ground:argentinaHeight,course:argentinaRiverCenter,sun,hemisphere,sky,cloudMat,sunMat,water});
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
