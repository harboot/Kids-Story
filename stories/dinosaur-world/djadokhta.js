import { createShadowClock } from '../../core/shadow-clock.js';
import {setupSceneLighting} from '../../core/scene-lighting.js';
import {plantGeometry} from './living-environment.js';
const TAU=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const dunes=[[0,-13,10,5,2.4],[-17,-5,8,10,2.9],[16,-10,8,7,3.1],[4,18,13,8,2.5],[-20,17,9,8,3.8],[24,11,9,12,3.9],[-6,-30,15,8,4.6],[20,-30,12,9,5]];
export function djadokhtaHeight(x,z){
  const r=Math.hypot(x,z),outside=smooth((r-5)/7);
  let y=.025*Math.sin(x*.7)*Math.cos(z*.6);
  for(const [cx,cz,rx,rz,h] of dunes){
    const dx=(x-cx)/rx,dz=(z-cz)/rz;
    y+=outside*h*Math.exp(-2.8*(dx*dx+dz*dz))*(.83+.17*Math.tanh(dz*4));
  }
  return y;
}

export function createDjadokhta(THREE,scene,kit,{clear=()=>false}={}){
  const {mesh,matte,facet}=kit,rnd=random(8321);
  const {sun,hemisphere}=setupSceneLighting(THREE,scene,{sky:0xe2d7bf,fog:[30,73],hemisphere:[0xfcf0d5,0x9e6c40,1.7],sun:{color:0xffdfb1,intensity:2.65,position:[-14,22,10]}});
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:45});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00018;sun.shadow.normalBias=.012;
  const terrain=new THREE.PlaneGeometry(100,100,144,144);terrain.rotateX(-Math.PI/2);
  const p=terrain.attributes.position,colors=[];
  const sand=new THREE.Color(0xd6aa71),rust=new THREE.Color(0xae6947),pale=new THREE.Color(0xf0ce91),gravel=new THREE.Color(0x8c6d58);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=djadokhtaHeight(x,z);p.setY(i,y);
    const wind=.5+.5*Math.sin(x*.31+z*.54+Math.sin(z*.19)*2);
    const patch=.5+.5*Math.sin(x*.17-Math.cos(z*.23)*2.8);
    const ripples=.5+.5*Math.sin(z*2.1+x*.6+Math.sin(x*.4)*1.4);
    const c=sand.clone().lerp(rust,patch*.58).lerp(pale,wind*.35).lerp(gravel,Math.max(0,Math.sin(x*.8-z*.65))*patch*.16).multiplyScalar(.96+.055*ripples);
    colors.push(c.r,c.g,c.b);
  }
  terrain.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();
  const land=mesh(terrain,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,0,0,1,1,1);land.name='Djadokhta wind-shaped sand dunes';land.receiveShadow=true;
  // Eroded red sandstone outcrops, separate irregular solid meshes with strata.
  const cliffs=[[-13,-13,7,4.0,3.4],[-8,-19,8,5.4,3.5],[2,-22,9,4.6,4], [21,-18,7,5.7,4],[-24,4,5,4,7],[24,15,8,4.4,4],[0,30,10,5.8,4]];
  const rockMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  for(const [idx,[x,z,sx,h,sz]] of cliffs.entries()){
    const data=[],cols=[],rings=[[0,1],[.18,.97],[.32,.91],[.48,.96],[.64,.80],[.81,.73],[1,.54]],n=11;
    const point=(k,j)=>{const [y,r]=rings[k],a=j/n*TAU,ir=1+.13*Math.sin(a*3+idx)+.055*Math.cos(a*5);return [sx*r*ir*Math.cos(a),h*y*(1+.06*Math.sin(a*2+idx)),sz*r*ir*Math.sin(a)];};
    const triangle=(a,b,c,col)=>{data.push(...a,...b,...c);for(let k=0;k<3;k++)cols.push(col.r,col.g,col.b);};
    const bands=[0x9d5139,0xbc714c,0xd39865,0xa95c42,0xc77b50,0xe0a879];
    for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){
      const a=point(k,j),b=point(k,j+1),c=point(k+1,j),d=point(k+1,j+1),col=new THREE.Color(bands[k]).multiplyScalar(.91+.11*Math.sin(j*1.7+idx));
      triangle(a,c,b,col);triangle(b,c,d,col);
    }
    for(let j=0;j<n;j++)triangle([0,h,0],point(6,j+1),point(6,j),new THREE.Color(bands[5]));
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(data,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.computeVertexNormals();
    const m=mesh(g,rockMat,x,djadokhtaHeight(x,z)-.4,z,1,1,1);m.name='Djadokhta red sandstone outcrop '+idx;m.rotation.y=rnd()*TAU;m.receiveShadow=true;
  }
  const dummy=new THREE.Object3D();
  function instances(name,geo,mat,spots){
    const batch=new THREE.InstancedMesh(geo,mat,spots.length);batch.name=name;scene.add(batch);
    spots.forEach(([x,y,z,sx,sy,sz,angle],i)=>{dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,angle,0);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);});batch.instanceMatrix.needsUpdate=true;batch.receiveShadow=true;return batch;
  }
  const stones=[],plants=[],woods=[];
  for(let i=0;i<200;i++){
    const a=rnd()*TAU,r=2+rnd()*28,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(clear(x,z))continue;
    const s=.035+rnd()**2*.47,y=djadokhtaHeight(x,z);
    stones.push([x,y+s*.22,z,s,s*.48,s*.75,rnd()*TAU]);
    if(i%9===0&&r>6&&r<22){
      const q=.19+rnd()*.37;plants.push([x,y,z,q,q*.74,q,rnd()*TAU]);
      if(i%27===0)woods.push([x+.6,y+.06,z,.13,.11,.75,rnd()*TAU]);
    }
  }
  instances('Desert gravel and weathered pebbles',facet,matte(0xaf8561),stones);
  const scrub=instances('Sparse prehistoric dry-ground scrub',plantGeometry(THREE,'cycad'),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}),plants);
  for(let i=0;i<plants.length;i++)scrub.setColorAt(i,new THREE.Color(0xc2b78d));
  instances('Weathered dry branches',facet,matte(0x816347),woods);
  // Sky and clouds high above the dunes. No modern grass, lush forest or river.
  const skyGeo=new THREE.SphereGeometry(88,32,16),skyPos=skyGeo.attributes.position,skyColors=[];
  const horizon=new THREE.Color(0xf3d8ad),zenith=new THREE.Color(0x619fc8);
  for(let i=0;i<skyPos.count;i++){const c=horizon.clone().lerp(zenith,clamp(skyPos.getY(i)/88)**.58);skyColors.push(c.r,c.g,c.b);}
  skyGeo.setAttribute('color',new THREE.Float32BufferAttribute(skyColors,3));
  const sky=mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}),0,0,0,1,1,1);sky.name='Djadokhta warm sky';sky.renderOrder=-100;sky.raycast=()=>{};
  const sunDisk=mesh(new THREE.SphereGeometry(1,24,12),new THREE.MeshBasicMaterial({color:0xffefba,fog:false}),-37,44,-38,2.8,2.8,2.8);sunDisk.name='Sun';
  const cloudMat=new THREE.MeshLambertMaterial({color:0xfff0d8,emissive:0xc2b498,emissiveIntensity:.22,fog:false}),cloudGeo=new THREE.SphereGeometry(1,10,6),clouds=[];
  for(let i=0;i<15;i++){
    const a=i/15*TAU,r=i%3===0?23:44,x=Math.sin(a)*r,z=Math.cos(a)*r,g=new THREE.Group();
    g.name='High desert cloud';g.position.set(x,29+rnd()*18,z);scene.add(g);g.rotation.y=a;
    for(let j=0;j<4;j++)mesh(cloudGeo,cloudMat,(j-1.5)*2.3,rnd()*.5,0,2.8,.7+rnd()*.6,1.5,g);
    clouds.push({g,x,z,phase:rnd()*TAU});
  }
  // Sparse insects provide scale and small movement; no other dinosaur species.
  const insects=[];
  for(let i=0;i<10;i++){
    const g=new THREE.Group();g.name='Desert insect';scene.add(g);
    mesh(facet,matte(0x493c28),0,0,0,.045,.023,.067,g);
    const a=rnd()*TAU,r=3.2+rnd()*8;insects.push({g,x:Math.cos(a)*r,z:Math.sin(a)*r,phase:rnd()*TAU});
  }
  const flyer=new THREE.Group();flyer.name='Passing pterosaur';scene.add(flyer);
  mesh(facet,matte(0x78614c),0,0,0,.11,.08,.37,flyer);
  const wings=[];
  for(const side of [-1,1]){
    const wing=new THREE.Group();wing.name='Pterosaur wing';flyer.add(wing);wings.push({wing,side});
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.12,side*1.6,0,.22,side*.92,0,-.34,0,0,.12,side*.92,0,-.34,0,0,-.22],3));geo.computeVertexNormals();
    mesh(geo,new THREE.MeshLambertMaterial({color:0xa17c59,side:THREE.DoubleSide}),0,0,0,1,1,1,wing);
  }
  const coords=new Float32Array(220*3),dustGeo=new THREE.BufferGeometry(),attr=new THREE.BufferAttribute(coords,3);attr.setUsage(THREE.DynamicDrawUsage);dustGeo.setAttribute('position',attr);
  const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xf2ca91,size:.075,transparent:true,opacity:0,depthWrite:false}));
  dust.name='Windblown dust';dust.frustumCulled=false;dust.raycast=()=>{};scene.add(dust);
  const particles=Array.from({length:220},()=>[rnd()*24,rnd()*20-10,rnd()*.65,rnd()]);
  const shadows=createShadowClock(scene,sun);let time=0;
  const weather={event:'clear',rain:0,cloud:0,wind:0,flyover:0,alert:0};
  const pulse=(t,a,b)=>smooth((t-a)/2)*smooth((b-t)/2);
  function update(dt){
    time+=dt;const t=time%67,wind=pulse(t,13,22),fly=pulse(t,38,46);
    Object.assign(weather,{event:wind>0?'gust':fly>0?'flyover':'clear',wind,flyover:fly,alert:wind*.8});
    scene.fog.near=30-wind*8;scene.fog.far=73-wind*22;sun.intensity=2.65*(1-wind*.18);hemisphere.intensity=1.7*(1-wind*.09);
    dust.visible=wind>.01;dust.material.opacity=wind*.36;
    if(dust.visible){for(let i=0;i<particles.length;i++){const [x,z,h,k]=particles[i],px=(x+time*(3+k*3))%24-12;coords[i*3]=px;coords[i*3+1]=djadokhtaHeight(px,z)+.08+h;coords[i*3+2]=z+.2*Math.sin(time*2+k*9);}attr.needsUpdate=true;}
    for(const c of clouds)c.g.position.x=c.x+1.8*Math.sin(time*.04+c.phase);
    for(const {g,x,z,phase} of insects){g.position.x=x+.51*Math.sin(time*.7+phase);g.position.z=z+.51*Math.cos(time*.7+phase);g.position.y=djadokhtaHeight(g.position.x,g.position.z)+.03;g.rotation.y=-time*.7-phase;}
    const a=time*.16,rad=20-10*fly;flyer.position.set(Math.sin(a)*rad,8+6*(1-fly),Math.cos(a)*rad);flyer.rotation.y=a+Math.PI/2;
    for(const {wing,side} of wings)wing.rotation.z=side*.37*Math.sin(time*4.2);
    shadows.update(dt);
  }
  function reset(){time=0;shadows.reset();coords.fill(0);attr.needsUpdate=true;update(0);}
  reset();return {weather,update,reset,counts:{plants:plants.length,insects:insects.length,pterosaurs:1}};
}
