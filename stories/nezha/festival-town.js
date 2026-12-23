import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createCurvedRoof,townGround } from './chentang.js';
import { createSkyDome } from './lotus-lake.js';
import { lively } from './lively.js';
import { flattenStatic } from './shapes.js';

// Chentang on festival night (scene 10): garlands of lanterns, the golden stage, a drum, a
// dancing lion, sky lanterns, fireworks, and a night sky that can turn to sunrise.
const TAU=Math.PI*2,rad=degrees=>degrees*Math.PI/180;
export const FESTIVAL_LAYOUT=Object.freeze({stage:[0,-12.7],half:[3.2,1.75],deck:.8,drum:[-5.1,-2.6],stall:[5.8,-2.7],rack:[3.9,-4.5],stand:[4.3,.7],lion:[-4.3,1.1],poles:[40,80,112,152,-152,-112,-80,-40]});
const L=FESTIVAL_LAYOUT,[SX,SZ]=L.stage,[HW,HD]=L.half,POLE=11.2;
/** Where the sun comes up; Nezha and Ao Bing fly this way. */
export const SUNRISE=Object.freeze([.36,-.93]);
const pole=degrees=>[Math.sin(rad(degrees))*POLE,Math.cos(rad(degrees))*POLE];
/** The house that makes room for the stage. */
export const stageSpot=(x,z)=>Math.abs(x-SX)<HW&&Math.abs(z-SZ)<HD+.5;
export function festivalGround(x,z){
  let h=Math.max(townGround(x,z),Math.hypot(x,z)<2.1?.55:0);
  const near=([px,pz],r,top)=>{if(Math.hypot(x-px,z-pz)<r)h=Math.max(h,top);};
  if(Math.abs(x-SX)<HW+.5&&Math.abs(z-SZ)<HD+.45)h=Math.max(h,5.9);
  near(L.drum,1.5,3.1);near(L.rack,1.1,1.7);near(L.stand,1.2,1.9);near(L.lion,2.1,2.0);for(const degrees of L.poles)near(pole(degrees),.7,6.1);
  // Heads and waving hands of the crowd.
  const r=Math.hypot(x,z);if(r<12&&(r>8.6||(z<-4.6&&r>5.2)))h=Math.max(h,2.0);
  return h;
}

/** Places for the crowd: close rows before the stage, and a ring round the square behind the play camera. */
export const CROWD_SPOTS=Object.freeze((()=>{
  const random=seededRandom(53),spots=[],clear=([px,pz],x,z,r)=>Math.hypot(x-px,z-pz)>r;
  const free=(x,z)=>{const r=Math.hypot(x,z);return r<11.3&&(r>8.7||(z<-4.9&&r>5.6))&&Math.abs(x)>.75&&!(Math.abs(x-SX)<HW+.6&&z<SZ+HD+1.5)&&
    clear(L.drum,x,z,1.7)&&clear(L.stall,x,z,2.0)&&clear(L.rack,x,z,1.5)&&L.poles.every(degrees=>clear(pole(degrees),x,z,.8))&&
    [[-5,-7],[5,-7],[-6,7],[6,7]].every(lamp=>clear(lamp,x-.3,z,.95))&&[[-9,-9],[9,-9],[-11,6],[11,6],[-4,11],[4,11]].every(tree=>clear(tree,x,z,.95))&&spots.every(spot=>clear(spot,x,z,.92));};
  const fill=(count,place)=>{for(let tries=0,n=0;n<count&&tries<900;tries++){const [x,z]=place();if(free(x,z)){spots.push(Object.freeze([x,z]));n++;}}};
  fill(26,()=>[-8+16*random(),-10+5.2*random()]);
  fill(38,()=>{const a=TAU*random(),r=8.7+2.6*random();return [Math.sin(a)*r,Math.cos(a)*r];});
  return spots;
})());

/** The stage with its gate roof, the lantern poles and golden pennants: one static piece. */
export function createFestivalDecor(THREE,kit,scene){
  const root=addGroup(THREE,scene,'Festival stage and poles'),{mesh,box,round,matte}=kit,D=L.deck;
  const red=matte(0xb8322e),deep=matte(0x7d2527),gold=matte(0xe9b64c),wood=matte(0x6b3d30),pale=matte(0xe6d3ac),carpet=matte(0xc43d3a),jade=matte(0x3f7f74);
  const stage=addGroup(THREE,root,'Stage',SX,0,SZ);
  mesh(box,wood,0,D/2-.05,0,HW*2,D-.1,HD*2,stage);mesh(box,pale,0,D-.05,0,HW*2+.2,.10,HD*2+.2,stage);mesh(box,carpet,0,D+.006,0,HW*2-.8,.02,HD*2-.5,stage);
  for(let i=0;i<9;i++)for(const s of [-1,1]){mesh(box,i%2?red:deep,(i-4)*.70,D/2-.06,s*(HD+.02),.62,.50,.05,stage);mesh(round,gold,(i-4)*.70,D/2-.06,s*(HD+.05),.13,.13,.04,stage);}
  for(let i=0;i<3;i++)mesh(box,i%2?pale:wood,0,D*(3-i)/8,HD+.22+i*.30,2.2,D*(3-i)/4,.30,stage);
  for(const x of [-1,1])for(const z of [-1,1]){
    const px=x*(HW-.28),pz=z*(HD-.25);mesh(new THREE.CylinderGeometry(.13,.15,3.1,10),red,px,D+1.55,pz,1,1,1,stage);mesh(new THREE.CylinderGeometry(.22,.26,.20,10),pale,px,D+.10,pz,1,1,1,stage);
    for(const y of [.55,2.75])mesh(new THREE.TorusGeometry(.15,.04,6,14),gold,px,D+y,pz,1,1,1,stage).rotation.x=Math.PI/2;
  }
  for(const s of [-1,1]){mesh(box,deep,0,D+3.0,s*(HD-.25),HW*2-.3,.34,.18,stage);for(let i=-4;i<=4;i++)mesh(box,gold,i*.66,D+3.0,s*(HD-.14),.17,.17,.04,stage).rotation.z=Math.PI/4;mesh(box,deep,s*(HW-.28),D+3.0,0,.18,.30,HD*2-.4,stage);}
  createCurvedRoof(THREE,kit,stage,HW*2+.1,HD*2+.2,D+3.15,0x9c342f);
  // Backdrop: a golden sun over clouds and waves, painted in relief on both sides.
  mesh(box,deep,0,D+1.45,-HD+.22,HW*2-1.0,2.7,.10,stage);
  for(const s of [-1,1]){
    const z=-HD+.22+s*.07;mesh(new THREE.CylinderGeometry(.78,.78,.05,28),gold,0,D+1.75,z,1,1,1,stage).rotation.x=Math.PI/2;mesh(new THREE.CylinderGeometry(.58,.58,.07,28),red,0,D+1.75,z,1,1,1,stage).rotation.x=Math.PI/2;
    for(let i=0;i<12;i++){const a=i*TAU/12;mesh(box,gold,Math.sin(a)*1.0,D+1.75+Math.cos(a)*1.0,z,.08,.26,.04,stage).rotation.z=-a;}
    for(let i=0;i<7;i++)mesh(new THREE.TorusGeometry(.30,.05,6,14,Math.PI),i%2?jade:gold,(i-3)*.70,D+.22,z,1,1,1,stage);
    for(const x of [-1,1])for(let i=0;i<3;i++)mesh(round,pale,x*(1.75+i*.25),D+1.35+.18*(i%2),z,.26,.17,.05,stage);
  }
  // Lantern poles with gold tips and pennants.
  L.poles.forEach((degrees,i)=>{
    const [x,z]=pole(degrees),p=addGroup(THREE,root,'Pole',x,0,z,rad(degrees));mesh(box,pale,0,.14,0,.55,.28,.55,p);mesh(new THREE.CylinderGeometry(.075,.11,5.6,8),red,0,2.8,0,1,1,1,p);mesh(kit.facet,gold,0,5.78,0,.15,.26,.15,p);
    for(const y of [1.0,4.9])mesh(new THREE.TorusGeometry(.11,.03,5,12),gold,0,y,0,1,1,1,p).rotation.x=Math.PI/2;
    mesh(box,i%2?gold:carpet,0,3.75,-.16,.62,1.9,.03,p);mesh(box,i%2?carpet:gold,0,3.75,-.18,.20,1.4,.03,p);for(const s of [-1,0,1])mesh(kit.facet,gold,s*.2,2.72,-.16,.07,.12,.03,p);
  });
  flattenStatic(root);return root;
}

/** Strings of red lanterns from pole to pole and from the stage roof; they sway together. */
export function createGarlands(THREE,scene){
  const spans=[],P=L.poles.map(degrees=>{const [x,z]=pole(degrees);return [x,5.45,z];});
  for(let i=0;i+1<P.length;i++)spans.push([P[i],P[i+1],.85]);
  for(const [x,i] of [[1,2],[-1,5],[1,1],[-1,6]])spans.push([[SX+x*(HW+.3),4.35,SZ+HD+.2],P[i],.55]);
  const lamps=[],cords=[];
  for(const [a,b,sag] of spans){
    const far=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(4,Math.round(far/1.25)),at=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-sag*4*u*(1-u),a[2]+(b[2]-a[2])*u];
    for(let i=0;i<n*2;i++)cords.push(...at(i/n/2),...at((i+1)/n/2));
    for(let i=1;i<n;i++)lamps.push({at:at(i/n),phase:i*.7+a[0],size:.85+.25*(i%2)});
  }
  const line=new THREE.BufferGeometry();line.setAttribute('position',new THREE.Float32BufferAttribute(cords,3));
  const cord=new THREE.LineSegments(line,new THREE.LineBasicMaterial({color:0xd9a552}));cord.name='Garland cords';cord.raycast=()=>{};scene.add(cord);
  const make=(name,geometry,material)=>{const m=new THREE.InstancedMesh(geometry,material,lamps.length);m.name=name;m.frustumCulled=false;m.raycast=()=>{};scene.add(m);return m;};
  const silk=new THREE.MeshLambertMaterial({color:0xe0382f,emissive:0xff4a1c,emissiveIntensity:.75,flatShading:true});
  const shades=make('Garland lanterns',new THREE.SphereGeometry(.27,9,6).scale(1,.88,1).translate(0,-.42,0),silk),gold=new THREE.MeshLambertMaterial({color:0xf3c052,emissive:0xb36a10,emissiveIntensity:.5});
  const caps=make('Garland lantern caps',new THREE.CylinderGeometry(.13,.13,.54,8).translate(0,-.42,0),gold),tassels=make('Garland tassels',new THREE.ConeGeometry(.055,.30,5).translate(0,-.86,0),gold);
  const matrix=new THREE.Matrix4(),turn=new THREE.Quaternion(),euler=new THREE.Euler(),place=new THREE.Vector3(),scale=new THREE.Vector3();let time=0,wait=1;
  const pose=()=>{lamps.forEach(({at,phase,size},i)=>{matrix.compose(place.set(...at),turn.setFromEuler(euler.set(.10*Math.sin(time*1.1+phase),0,.12*Math.sin(time*1.4+phase))),scale.setScalar(size));for(const m of [shades,caps,tassels])m.setMatrixAt(i,matrix);});for(const m of [shades,caps,tassels])m.instanceMatrix.needsUpdate=true;silk.emissiveIntensity=.75+.08*Math.sin(time*2);};
  pose();
  return {update(dt){time+=dt;wait+=dt;if(wait>=1/30){wait%=1/30;pose();}},reset(){time=0;wait=1;pose();}};
}

/** Night with stars and a moon; `setDawn(0..1)` brings the sunrise. */
export function createFestivalSky(THREE,scene,lights){
  const radius=94,dome=new THREE.SphereGeometry(radius,28,16),paint=[],ink=new THREE.Color(),top=new THREE.Color(0x0f1840),low=new THREE.Color(0x4a3f78),warm=new THREE.Color(0x9a5b6a);
  for(let i=0;i<dome.attributes.position.count;i++){const y=dome.attributes.position.getY(i)/radius;ink.copy(low).lerp(top,smooth(y/.6)).lerp(warm,.55*Math.max(0,1-Math.abs(y-.02)/.16));paint.push(ink.r,ink.g,ink.b);}
  dome.setAttribute('color',new THREE.Float32BufferAttribute(paint,3));
  const night=new THREE.Mesh(dome,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));night.name='Festival night dome';night.renderOrder=-3;scene.add(night);
  const morning=createSkyDome(THREE,scene);morning.material.transparent=true;morning.material.opacity=0;
  const random=seededRandom(97),stars=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xfff6da,fog:false,transparent:true}),190),matrix=new THREE.Matrix4();stars.name='Festival stars';stars.frustumCulled=false;stars.raycast=()=>{};
  for(let i=0;i<190;i++){const a=random()*TAU,y=.10+.88*random(),r=Math.sqrt(1-y*y),s=.16+.26*random()**2;stars.setMatrixAt(i,matrix.makeScale(s,s,s).setPosition(Math.sin(a)*r*88,y*88,Math.cos(a)*r*88));}
  scene.add(stars);
  const disc=(name,color,size)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(size,24,16),new THREE.MeshBasicMaterial({color,fog:false,transparent:true}));m.name=name;m.raycast=()=>{};scene.add(m);return m;};
  const moon=disc('Festival moon',0xfff1cf,4.2),sun=disc('Rising sun',0xfff0b8,7.5),halo=disc('Sun glow',0xffc27a,12.5);halo.material.depthWrite=false;moon.position.set(-38,42,-62);
  const {hemisphere,sun:beam}=lights,from={sky:hemisphere.color.clone(),ground:hemisphere.groundColor.clone(),power:hemisphere.intensity,beam:beam.color.clone(),shine:beam.intensity,fog:scene.fog.color.clone()};
  const to={sky:new THREE.Color(0xffe9dc),ground:new THREE.Color(0x9a8a78),power:2.3,beam:new THREE.Color(0xffd9a0),shine:2.2,fog:new THREE.Color(0xf4cfc0)};
  let shown=-1;
  function setDawn(k){
    if(Math.abs(k-shown)<1e-4)return;shown=k;
    hemisphere.color.copy(from.sky).lerp(to.sky,k);hemisphere.groundColor.copy(from.ground).lerp(to.ground,k);hemisphere.intensity=from.power+(to.power-from.power)*k;
    beam.color.copy(from.beam).lerp(to.beam,k);beam.intensity=from.shine+(to.shine-from.shine)*k;scene.fog.color.copy(from.fog).lerp(to.fog,k);
    morning.material.opacity=k;morning.visible=k>.01;stars.material.opacity=moon.material.opacity=1-k;stars.visible=moon.visible=k<.98;
    const rise=-9+22*smooth(k);for(const m of [sun,halo]){m.position.set(SUNRISE[0]*86,rise,SUNRISE[1]*86);m.visible=k>.05;}sun.material.opacity=smooth(k/.4);halo.material.opacity=.38*smooth(k/.6);
  }
  setDawn(0);return {setDawn};
}

/** Paper lanterns that rise into the sky: some always far away, and a batch from the stand on a tap. */
export function createSkyLanterns(THREE,kit,scene,{sound}){
  const [x,z]=L.stand,object=addGroup(THREE,scene,'Sky lantern stand',x,0,z,-.9),{mesh,box,matte}=kit,wood=matte(0x7a4634),gold=matte(0xe9b64c);
  mesh(box,wood,0,.72,0,1.9,.10,.85,object);mesh(box,matte(0xb8322e),0,.60,0,1.7,.22,.70,object);for(const a of [-1,1])for(const b of [-1,1])mesh(box,wood,a*.82,.34,b*.32,.10,.68,.10,object);for(let i=-3;i<=3;i++)for(const s of [-1,1])mesh(kit.facet,gold,i*.25,.47,s*.36,.06,.10,.03,object);
  const shape=new THREE.CylinderGeometry(.33,.23,.62,8,3),paint=[],ink=new THREE.Color(),top=new THREE.Color(0xf7873f),low=new THREE.Color(0xfff0b0);
  for(let i=0;i<shape.attributes.position.count;i++){ink.copy(low).lerp(top,smooth((shape.attributes.position.getY(i)+.31)/.62));paint.push(ink.r,ink.g,ink.b);}shape.setAttribute('color',new THREE.Float32BufferAttribute(paint,3));
  const FAR=44,BATCH=14,READY=3,COUNT=FAR+BATCH*2+READY,FLOAT=9,paper=new THREE.InstancedMesh(shape,new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),COUNT);paper.name='Sky lanterns';paper.frustumCulled=false;paper.raycast=()=>{};scene.add(paper);
  const random=seededRandom(63),far=Array.from({length:FAR},()=>{const a=random()*TAU,r=15+26*random();return {x:Math.sin(a)*r,z:Math.cos(a)*r,phase:random(),size:.9+.8*random(),speed:.020+.012*random()};});
  const near=Array.from({length:BATCH},(_,i)=>{const a=i*2.39996,r=2.6+3.6*random();return i<READY?{stand:i,delay:i*.12}:{x:Math.sin(a)*r,z:Math.cos(a)*r,delay:.15+1.3*random()};});
  const flights=[-1,-1],matrix=new THREE.Matrix4(),tilt=new THREE.Quaternion(),euler=new THREE.Euler(),place=new THREE.Vector3(),scale=new THREE.Vector3();let time=0,fresh=1;
  const spot=i=>{const u=(i-1)*.60,c=Math.cos(-.9),s=Math.sin(-.9);return [x+u*c,1.10,z-u*s];};
  const put=(i,px,py,pz,size,phase)=>paper.setMatrixAt(i,matrix.compose(place.set(px,py,pz),tilt.setFromEuler(euler.set(.10*Math.sin(time*.9+phase),phase,.10*Math.sin(time*.7+phase*2))),scale.setScalar(Math.max(.0001,size))));
  function release(){const slot=flights[0]<0?0:flights[1]<0?1:flights[0]>flights[1]?0:1;flights[slot]=0;fresh=0;}
  const life=lively({id:'sky-lanterns',object,hit:createHitBox(THREE,object,{radius:.95,y:1.0}),sound,cue:'lantern',onStart:release,pose(t,a,dt){
    time=t;fresh=Math.min(1,fresh+dt/3);
    far.forEach((f,i)=>{const u=(f.phase+t*f.speed)%1;put(i,f.x+1.6*Math.sin(t*.15+f.phase*9),4.5+24*u,f.z+1.6*Math.cos(t*.12+f.phase*7),f.size*smooth(u/.12)*(1-smooth((u-.85)/.15)),f.phase*TAU);});
    flights.forEach((age,b)=>{if(age>=0){flights[b]=age+dt;if(flights[b]>FLOAT+1.6)flights[b]=-1;}
      near.forEach((n,i)=>{const u=flights[b]<0?-1:(flights[b]-n.delay)/FLOAT,[px,,pz]=n.stand===undefined?[n.x,0,n.z]:spot(n.stand);
        if(u<0||u>=1){put(FAR+b*BATCH+i,px,1.1,pz,0,i);return;}
        const q=u*(.35+.65*u);put(FAR+b*BATCH+i,px*(1+.8*q)+.5*Math.sin(t*.8+i)*u,1.1+15*q,pz*(1+.8*q)+.4*Math.cos(t*.7+i)*u,1.05*(n.stand===undefined?smooth(u/.08):1)*(1-smooth((u-.82)/.18)),i);});});
    for(let i=0;i<READY;i++){const [px,py,pz]=spot(i);put(FAR+BATCH*2+i,px,py+.03*Math.sin(t*1.6+i),pz,.95*smooth((fresh-.35)/.65),i);}
    paper.instanceMatrix.needsUpdate=true;
  }});
  return {...life,release,reset(){flights.fill(-1);fresh=1;life.reset();}};
}

const TINTS=[0xff5a4a,0xffc94d,0x6fe3ff,0xff8fd0,0x8dff9a,0xc79bff];
/** Fireworks over the roofs behind the stage, and the rack they rise from. `volley(n)` fires n shells. */
export function createFireworks(THREE,kit,scene,sparkles,{sound}){
  const [x,z]=L.rack,object=addGroup(THREE,scene,'Fireworks rack',x,0,z,-.5),{mesh,box,matte}=kit,tubes=addGroup(THREE,object,'Firework tubes');
  mesh(box,matte(0x7a4634),0,.16,0,1.75,.32,.80,object);mesh(box,matte(0xe9b64c),0,.34,0,1.8,.06,.85,object);
  for(let i=0;i<5;i++){const u=(i-2)*.34;mesh(new THREE.CylinderGeometry(.13,.14,.95,10),matte([0xc43d3a,0x3f7f9a,0xe08f35,0x7a57a8,0x3f8f63][i]),u,.82,0,1,1,1,tubes);for(const y of [.55,1.1])mesh(new THREE.TorusGeometry(.14,.022,5,12),matte(0xf3c052),u,y,0,1,1,1,tubes).rotation.x=Math.PI/2;mesh(new THREE.ConeGeometry(.17,.26,10),matte(0xf3c052),u,1.42,0,1,1,1,tubes);}
  const shells=Array.from({length:8},()=>({age:-1,delay:0,from:new THREE.Vector3(),to:new THREE.Vector3(),tint:0})),point=new THREE.Vector3();let next=0,shot=0,trail=0;
  function fire(delay,quiet){const s=shells[next],n=shot++;next=(next+1)%shells.length;s.age=0;s.delay=delay;s.quiet=quiet;s.tint=n;s.from.set(quiet?-9+18*((n*.618)%1):x,1.4,quiet?-19:z);s.to.set(-9+18*((n*.382+.2)%1),12.5+3.5*((n*.27)%1),-19-5*((n*.53)%1));}
  function volley(count,quiet=false){for(let i=0;i<count;i++)fire(i*.42,quiet);}
  const life=lively({id:'fireworks',object,hit:createHitBox(THREE,object,{radius:.95,y:.85}),sound,cue:'firework',onStart(){volley(5);},pose(t,a){tubes.position.y=.05*a*Math.sin(t*9)**2;}});
  return {...life,volley,update(dt){
    life.update(dt);trail+=dt;const puff=trail>.05;if(puff)trail=0;
    for(const s of shells){if(s.age<0)continue;s.age+=dt;const u=(s.age-s.delay)/1.05;if(u<0)continue;
      if(u<1){if(puff){point.copy(s.from).lerp(s.to,u*(2-u));sparkles.emit(point,{amount:2,spread:.12,speed:.25,size:.20,life:.5,tint:0xffd88a});}continue;}
      s.age=-1;const tint=TINTS[s.tint%TINTS.length];sparkles.emit(s.to,{amount:46,sphere:4.6,size:.46,life:1.7,tint});sparkles.emit(s.to,{amount:22,sphere:2.4,size:.36,life:1.4,tint:TINTS[(s.tint+1)%TINTS.length]});
    }
  },reset(){for(const s of shells)s.age=-1;next=shot=trail=0;life.reset();}};
}

/** The big red drum. Its sticks keep the beat; a tap makes everybody dance (`onBeat`). */
export function createFestivalDrum(THREE,kit,scene,{sound,onBeat}){
  const [x,z]=L.drum,object=addGroup(THREE,scene,'Festival drum',x,0,z,1.1),{mesh,box,round,matte}=kit,wood=matte(0x6b3d30),gold=matte(0xe9b64c),drum=addGroup(THREE,object,'Drum barrel',0,1.45,0);
  for(const s of [-1,1]){mesh(box,wood,s*.98,.80,0,.14,1.6,.18,object);mesh(box,wood,s*.98,.08,0,.20,.16,1.2,object);mesh(round,gold,s*.98,1.68,0,.12,.14,.12,object);}
  mesh(new THREE.LatheGeometry([[.70,-.46],[.86,-.22],[.90,0],[.86,.22],[.70,.46]].map(p=>new THREE.Vector2(...p)),22).rotateX(Math.PI/2),matte(0xc2342f),0,0,0,1,1,1,drum);
  for(const s of [-1,1]){mesh(new THREE.CylinderGeometry(.69,.69,.05,22).rotateX(Math.PI/2),matte(0xf3e2bd),0,0,s*.45,1,1,1,drum);mesh(new THREE.TorusGeometry(.71,.045,6,24),gold,0,0,s*.45,1,1,1,drum);mesh(new THREE.TorusGeometry(.30,.03,5,20),matte(0xc2342f),0,0,s*.475,1,1,1,drum);for(let i=0;i<14;i++){const a=i*TAU/14;mesh(round,gold,Math.sin(a)*.80,Math.cos(a)*.80,s*.33,.045,.045,.045,drum);}}
  const sticks=[-1,1].map(s=>{const stick=addGroup(THREE,object,'Drum stick',s*.36,2.28,.98);mesh(new THREE.CylinderGeometry(.03,.035,.80,7),wood,0,-.36,-.10,1,1,1,stick).rotation.x=.27;mesh(round,matte(0xf7ead0),0,-.75,-.20,.09,.09,.09,stick);return stick;});
  return lively({id:'festival-drum',object,hit:createHitBox(THREE,object,{radius:1.05,y:1.45}),sound,cue:'drum',duration:2.6,onStart:onBeat,pose(t,a){sticks.forEach((stick,i)=>{const beat=.5+.5*Math.sin(t*5.2+i*Math.PI);stick.rotation.x=-(.12+.42*(.45+.55*a)*beat);});drum.scale.setScalar(1+.03*a*Math.sin(t*10.4));}});
}

/** A festival lion with a drape body on four pairs of feet, dancing a small round. */
export function createDancingLion(THREE,kit,scene,{sound}){
  const [x,z]=L.lion,object=addGroup(THREE,scene,'Dancing lion',x,0,z),{mesh,round,box,facet,matte}=kit,red=matte(0xd23c33),gold=matte(0xf2bd49),white=matte(0xfff4df),dark=matte(0x2b2430),green=matte(0x3f9a78),orange=matte(0xee8238);
  const R=1.35,parts=[0,1,2,3].map(i=>{
    const part=addGroup(THREE,object,'Lion part '+i);if(!i)return part;
    mesh(round,i%2?red:orange,0,0,0,.42-.03*i,.36-.02*i,.48,part);for(let k=0;k<7;k++){const a=(k-3)*.42;mesh(round,k%2?gold:white,Math.sin(a)*(.42-.03*i),Math.cos(a)*(.36-.02*i),.26,.10,.08,.10,part);}
    for(const s of [-1,1])for(let k=0;k<4;k++)mesh(facet,k%2?gold:white,s*.36,-.27,-.27+k*.18,.07,.14,.08,part);
    return part;
  });
  const head=addGroup(THREE,parts[0],'Lion head'),jaw=addGroup(THREE,head,'Lion jaw',0,-.12,.10),lids=[],ears=[];
  mesh(round,red,0,.12,0,.50,.42,.44,head);mesh(round,gold,0,.02,.36,.30,.17,.22,head);mesh(round,dark,0,.13,.55,.10,.07,.06,head);mesh(facet,gold,0,.62,.02,.13,.24,.13,head);mesh(round,green,0,.42,.27,.15,.12,.10,head);
  for(const s of [-1,1]){mesh(round,white,s*.23,.30,.34,.15,.16,.11,head);mesh(round,dark,s*.23,.29,.43,.075,.085,.05,head);mesh(round,orange,s*.23,.47,.32,.19,.06,.12,head);const lid=addGroup(THREE,head,'Lion eyelid',s*.23,.30,.34);mesh(round,gold,0,.02,.012,.165,.165,.12,lid);lids.push(lid);const ear=addGroup(THREE,head,'Lion ear',s*.42,.38,-.06);mesh(round,orange,s*.06,.08,0,.13,.17,.07,ear);ears.push([ear,s]);}
  for(let i=0;i<14;i++){const a=i*TAU/14;mesh(round,i%2?white:gold,Math.sin(a)*.46,.10+Math.cos(a)*.42,-.20,.16,.15,.13,head);}
  mesh(round,gold,0,-.06,.22,.28,.08,.24,jaw);mesh(round,matte(0xb52a3a),0,.0,.24,.20,.05,.20,jaw);for(let i=-2;i<=2;i++)mesh(facet,white,i*.10,-.19,.30,.06,.18,.06,jaw);
  const tail=addGroup(THREE,parts[3],'Lion tail',0,.12,-.40);for(let i=0;i<4;i++)mesh(round,i%2?white:gold,0,.10+i*.11,-.05-i*.05,.14-.02*i,.12,.12,tail);
  const feet=[0,3].flatMap(i=>[-1,1].map((s,k)=>{const leg=addGroup(THREE,parts[i],'Lion leg',s*.20,-.28,i?0:-.20);mesh(new THREE.CylinderGeometry(.11,.10,.50,8),i%2?orange:red,0,-.20,0,1,1,1,leg);mesh(new THREE.TorusGeometry(.11,.05,5,10),white,0,-.32,0,1,1,1,leg).rotation.x=Math.PI/2;mesh(round,gold,0,-.46,.05,.13,.08,.18,leg);return {leg,phase:(i?1:0)*1.4+k*Math.PI};}));
  let go=0;
  const life=lively({id:'dancing-lion',object,hit:createHitBox(THREE,object,{radius:1.25,y:.85}),sound,cue:'lion',duration:2.6,pose(t,a,dt){
    go+=dt*(.55-.35*a);
    parts.forEach((part,i)=>{const p=go-i*.47,sway=.06*Math.sin(t*4-i);part.position.set(Math.sin(p)*(R+sway),.82+.05*Math.sin(t*6-i*1.2)+(i<2?.26*a*(1-i*.5):0),Math.cos(p)*(R+sway));part.rotation.set(i?0:-.28*a,p+Math.PI/2,.07*Math.sin(t*4-i));});
    head.rotation.set(.12*Math.sin(t*3.1),.22*Math.sin(t*1.7),.10*Math.sin(t*2.3));jaw.rotation.x=.16+.14*Math.sin(t*4)+.30*a*(.5+.5*Math.sin(t*8));
    const blink=Math.max(0,Math.sin(t*1.3)-.93)/.07;for(const lid of lids)lid.scale.set(1,Math.max(.02,blink),Math.max(.02,blink));
    for(const [ear,s] of ears)ear.rotation.z=s*(-.2+.25*Math.sin(t*5));tail.rotation.set(-.2,0,.4*Math.sin(t*6));for(const {leg,phase} of feet)leg.rotation.x=.38*Math.sin(t*6+phase)*(1-.5*a);
  }});
  return {...life,reset(){go=0;life.reset();}};
}
