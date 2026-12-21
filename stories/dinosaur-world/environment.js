import {createPlantLibrary} from './prehistoric-plants.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';

// The river is cut into the single terrain mesh. The actual water surface sits
// above the channel floor but below the banks, rather than on top of the grass.
const riverCenter=x=>-17+2.7*Math.sin(x*.13)+1.1*Math.sin(x*.28);
export function meadowHeight(x,z){
  const r=Math.hypot(x,z),d=Math.abs(z-riverCenter(x));
  const hills=Math.max(0,Math.min(1,(r-11)/12))*(.36*Math.sin(x*.29)*Math.cos(z*.21)+.25*Math.sin(z*.35)+.16);
  const channel=d<3.2 ? .95*Math.max(0,1-(d/3.2)**4) : 0;
  return hills-channel;
}

export function createPrehistoricMeadow(THREE,scene,kit){
  const {sun}=setupSceneLighting(THREE,scene,{sky:0x9ed9f0,fog:[25,69],hemisphere:[0xe5f5ff,0x756b48,2.0],sun:{color:0xffdfaa,intensity:2.45,position:[-15,24,11]}});
  // Static shadow map: the renderer refreshes on scene load, not every frame.
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:65});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.025;
  const {mesh,matte,facet,round}=kit;
  const moss=matte(0x4b7939),grass=matte(0x789d42),pale=matte(0xaabb63),bark=matte(0x735038),barkLight=matte(0x94704d),foliage=matte(0x2b6043),leaf=matte(0x507c41),stone=matte(0x8a8f79);
  let seed=123;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const geometry=new THREE.PlaneGeometry(100,100,140,140);geometry.rotateX(-Math.PI/2);
  const pos=geometry.attributes.position,colors=[];
  const green=new THREE.Color(0x77944f),deep=new THREE.Color(0x496f3e),dry=new THREE.Color(0x948a55),sand=new THREE.Color(0xa99372);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),d=Math.abs(z-riverCenter(x)),y=meadowHeight(x,z);pos.setY(i,y);
    const wave=.5+.23*Math.sin(x*.42+Math.cos(z*.25)*2.2)+.17*Math.cos(z*.56+x*.16)+.055*Math.sin(x*2.7+z*1.8);
    const c=green.clone().lerp(deep,Math.max(0,Math.min(1,wave))).lerp(dry,.5*Math.max(0,Math.sin(x*.23-z*.3)));
    if(d<4.5)c.lerp(sand,Math.max(0,Math.min(1,(4.5-d)/1.15)));
    colors.push(c.r,c.g,c.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const terrain=mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,0,0,1,1,1);
  terrain.name='Single sculpted meadow surface';terrain.receiveShadow=true;
  // Ribbon follows the carved river at a lower elevation: no coplanar overlays.
  const coords=[],indices=[];
  for(let i=0;i<=140;i++){
    const x=-50+i*100/140,z=riverCenter(x);
    coords.push(x,-.28,z-2.95,x,-.28,z+2.95);
    if(i){const a=(i-1)*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const river=new THREE.BufferGeometry();
  river.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));river.setIndex(indices);river.computeVertexNormals();
  const water=mesh(river,new THREE.MeshPhongMaterial({color:0x4ea9bd,specular:0x9fe4ff,shininess:35,side:THREE.DoubleSide}),0,0,0,1,1,1);water.name='River water';
  // Short pale ripples above the channel, physically spaced from the water.
  const rippleMat=matte(0x99d4d7),rippleGeo=new THREE.SphereGeometry(1,9,5);
  for(let i=0;i<30;i++){const x=-28+rnd()*56,z=riverCenter(x)+(rnd()-.5)*3.1;mesh(rippleGeo,rippleMat,x,-.264,z,.23+rnd()*.45,.012,.025);}
  // Late Maastrichtian Hell Creek: low floodplain, mixed broadleaf woodland,
  // taller scattered conifers, palms, and a fern/horsetail understory.
  const plants=createPlantLibrary(THREE,scene,kit);
  for(let i=0;i<32;i++){
    const a=i/32*Math.PI*2+.10*rnd(),r=23+rnd()*9,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.abs(z-riverCenter(x))<3.9)continue;
    const type=i%7===0?'palm':i%4===0?'conifer':'broadleaf';
    plants.tree({x,z,y:meadowHeight(x,z),height:type==='conifer'?15+rnd()*5:type==='palm'?9+rnd()*3:10+rnd()*7,type,seed:100+i});
  }
  // Tall foreground-but-outside-camera-orbit trees frame the floodplain, with
  // distant broad low hills instead of alpine mountain peaks.
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4+.3,r=34+rnd()*5;
    plants.tree({x:Math.sin(a)*r,z:Math.cos(a)*r,y:0,height:15+rnd()*4,type:i%3===0?'conifer':'broadleaf',seed:330+i});
  }
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2,r=43+rnd()*6;
    const hill=mesh(facet,matte(i%2?0x819e8c:0x96b19a),Math.sin(a)*r,-2,Math.cos(a)*r,9+rnd()*7,4+rnd()*4,8+rnd()*5);hill.rotation.y=rnd()*6;}
  // Moss is part of the colored terrain, no grass carpet. Scattered low herbs,
  // ferns and horsetails concentrate near moist ground and the riverbank.
  const protectedSpot=(x,z)=>Math.hypot(x,z)<2.5||Math.hypot(x-3.1,z-3.2)<1.1;
  for(let i=0;i<64;i++){
    const a=rnd()*Math.PI*2,r=5+rnd()*17,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.abs(z-riverCenter(x))<3.4||protectedSpot(x,z))continue;
    const y=meadowHeight(x,z),size=.55+rnd()*.65;
    if(i%7===0){mesh(facet,stone,x,y+.12,z,.33*size,.28*size,.5*size);continue;}
    if(i%4===0)plants.cycad({x,z,y,size});
    else if(i%3===0)plants.fern({x,z,y,size,leaves:5});
    else plants.horsetail({x,z,y,size:size*.65});
  }
  // Main interactive adult's feeding patch and waterside vegetation.
  plants.fern({x:0,z:4.05,y:0,size:1,leaves:6});
  for(let i=0;i<17;i++){const x=-26+i*3.2,z=riverCenter(x)+3.9;
    plants.horsetail({x,z,y:meadowHeight(x,z),size:.8+rnd()*.4});}
  // Clouds use opaque, softly shaded lobes and slow motion. Sky objects do not
  // cast shadows or receive fog, so they read clearly against the distant sky.
  const clouds=[],cloudMat=new THREE.MeshLambertMaterial({color:0xf7fbfd,fog:false}),cloudGeo=new THREE.SphereGeometry(1,12,8);
  for(let i=0;i<10;i++){
    const a=i/10*Math.PI*2,cloud=new THREE.Group();cloud.name='Cloud';const x=Math.sin(a)*47,z=Math.cos(a)*47,y=11+rnd()*7;
    cloud.position.set(x,y,z);cloud.rotation.y=a;scene.add(cloud);
    for(let j=0;j<5;j++){const p=mesh(cloudGeo,cloudMat,(j-2)*2.5,.3+rnd()*.9,(rnd()-.5)*1.2,2.5+rnd()*1.2,1.0+rnd()*.95,1.85+rnd()*.65,cloud);p.castShadow=false;}
    clouds.push({cloud,x,z,phase:rnd()*6});
  }
  const sunMat=new THREE.MeshBasicMaterial({color:0xffedb1,fog:false});
  mesh(new THREE.SphereGeometry(1,24,16),sunMat,-34,16.5,-38,3.1,3.1,3.1).name='Sun';
  let t=0;
  return {update(dt){t+=dt;for(const c of clouds){c.cloud.position.x=c.x+2*Math.sin(t*.045+c.phase);c.cloud.position.z=c.z+1.5*Math.cos(t*.035+c.phase);}},reset(){t=0;this.update(0);}};
}
