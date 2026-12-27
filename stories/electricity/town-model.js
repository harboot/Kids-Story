import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

export const TOWN_LAYOUT=Object.freeze({
  niko:{x:-1.35,z:3.6},lumi:{x:.55,z:3.6},fountain:{x:0,z:.1},
  clinic:{x:-8.7,z:.0},shop:{x:-8.5,z:6.3},home:{x:12.2,z:3.1},
  traffic:{x:7.2,z:-5.5},lamps:{x:-4.1,z:-2.15},
});
const L=TOWN_LAYOUT,clamp=x=>Math.max(0,Math.min(1,x));

// Window frames, projecting ledges, doors, roofs and awnings remain actual 3D parts.
function building(THREE,parent,kit,{x,z,w,h,d,wall,roof,lit,kind,name}){
  const obj=addGroup(THREE,parent,name,x,0,z),s=kit.shapes(obj);
  s.box(0xadbdbb,0,.10,0,w+.24,.20,d+.26);
  s.box(wall,0,h/2+.15,0,w,h,d);
  s.box(roof,0,h+.22,0,w+.30,.24,d+.30);
  if(kind==='house'){
    for(const side of [-1,1])s.box(roof,0,h+.57,side*d*.25,w+.46,.18,d*.67).rotation.x=side*.48;
    s.box(0xa6b7ae,w*.31,h+.75,-d*.2,.33,.85,.36);
  }else{
    s.box(0x9bafb2,0,h+.48,0,w*.65,.28,d*.53);
    s.box(0x7b99a0,w*.23,h+.72,-d*.18,.57,.48,.57);
  }
  let firstWindow=true;
  const window=(px,py,pz,ww,hh,side=0)=>{
    const trim=s.box(0xdce6e0,px,py,pz,ww+.12,hh+.12,.12);
    const glass=kit.mesh(kit.box,lit,px,py,pz+.075,ww,hh,.035,obj);if(firstWindow){glass.name=name+' window';firstWindow=false;}
    const bar=s.box(0x94b0b1,px,py,pz+.106,.047,hh,.04);
    if(side){trim.rotation.y=Math.PI/2;glass.rotation.y=Math.PI/2;bar.rotation.y=Math.PI/2;glass.position.set(px+.075*side,py,pz);bar.position.set(px+.106*side,py,pz);}
  };
  if(kind==='shop'){
    for(const dx of [-w*.27,w*.27])window(dx,1.23,d/2+.055,w*.36,1.49);
    s.box(0x657f85,0,.97,d/2+.10,.77,1.85,.08);
    s.box(0xdfe7d8,0,2.62,d/2+.09,w-.35,.39,.15);
    for(let i=0;i<9;i++)s.box(i%2?0xe5baa0:0xa66d67,-w/2+.28+i*(w-.56)/8,2.28,d/2+.50,(w-.25)/9,.13,.93).rotation.x=-.16;
    for(const dx of [-w*.32,w*.32]){
      s.box(0x8aacc0,dx,.22,d/2+.4,.68,.34,.61);
      for(let k=0;k<4;k++)s.ball(0x659671,dx+Math.cos(k*1.57)*.18,.56,d/2+.4+Math.sin(k*1.57)*.18,.20,.28,.20);
    }
  }else{
    s.box(0x607f89,0,.93,d/2+.06,.89,1.78,.11);
    const cols=kind==='tower'?4:2,rows=Math.max(1,Math.floor((h-.60)/1.42));
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const px=-w/2+(i+.5)*w/cols,py=1.24+j*1.42;
      if(py>h-.3)continue;
      window(px,py,d/2+.055,Math.min(.88,w/cols*.63),.90);
      window(px,py,-d/2-.055,Math.min(.88,w/cols*.63),.90);
      // Rear glazing sits outside the wall too.
      const rear=obj.children.slice(-3);rear[1].position.z=-d/2-.13;rear[2].position.z=-d/2-.156;
    }
    for(const pz of [-d*.26,d*.26])for(let j=0;j<rows;j++){
      const py=1.24+j*1.42;if(py>h-.3)continue;
      for(const side of [-1,1])window(side*(w/2+.055),py,pz,.83,.86,side);
    }
  }
  if(kind==='clinic'){
    s.box(0xe4ece5,0,h-.02,d/2+.16,1.10,1.10,.16);
    // A generic teal healthcare plus, not a real service or emergency control.
    s.box(0x429891,0,h-.02,d/2+.26,.24,.80,.085);
    s.box(0x429891,0,h-.02,d/2+.26,.80,.24,.09);
    s.box(0x8eaeaf,0,2.05,d/2+.45,2.18,.13,1.1);
    for(const dx of [-.9,.9])s.box(0x829da2,dx,1.06,d/2+.90,.12,2.12,.12);
  }
  return obj;
}

function makeCar(THREE,parent,kit,color,name,z,dir){
  const object=addGroup(THREE,parent,name,0,0,z),s=kit.shapes(object);
  object.rotation.y=dir>0?0:Math.PI;
  s.box(color,0,.56,0,2.16,.52,1.02);
  s.box(color,-.20,.88,0,1.20,.30,.89);
  s.box(0x78a7bd,-.12,1.04,0,1.04,.16,.85);
  for(const x of [-.69,.69])for(const side of [-1,1])s.pipe(0x33434a,x,.29,side*.52,.24,.24,.15,12).rotation.x=Math.PI/2;
  for(const side of [-1,1]){
    s.box(0xffeacc,1.085,.57,side*.34,.07,.16,.23);
    s.box(0xb65a4e,-1.09,.54,side*.34,.07,.15,.21);
  }
  return {object,dir,x:0,speed:0};
}

export function createTownModel(THREE,parent,kit,{hitAreas=true,miniature=false}={}){
  const root=addGroup(THREE,parent,'Electricity in town exhibit'),s=kit.shapes(root);
  // Shared surfaces for the story world and the tabletop AR model.
  s.box(0x849496,0,-.045,-5.5,37.6,.13,5.8);
  s.box(0x849496,7.2,-.041,-.5,4.8,.12,27.5);
  for(let i=-10;i<=10;i++){
    const x=i*1.78;
    if(Math.abs(x-7.2)>3.0)s.box(0xe8d6a2,x,.034,-5.5,.8,.026,.11);
  }
  for(let i=-7;i<=7;i++){
    const z=i*1.7;
    if(Math.abs(z+5.5)>3.5)s.box(0xe8d6a2,7.2,.037,z,.11,.025,.8);
  }
  for(const x of [4.36,10.04])for(let j=0;j<6;j++)s.box(0xf0eee4,x,.038,-7.66+j*.86,.49,.026,.42);
  for(const z of [-2.34,-8.66])for(let j=0;j<5;j++)s.box(0xf0eee4,5.17+j*1.02,.039,z,.46,.026,.52);
  // Pedestrian plaza with a round centre and safe paths.
  s.box(0xc7cbb9,-.2,.018,1.95,11.4,.12,9.1);
  s.pipe(0xd8d5bc,0,.095,.9,4.25,4.25,.085,48);
  s.box(0xbdc5bf,-11.1,.028,1.85,8.9,.12,12.9);
  s.box(0xc6cfbc,13.0,.028,3.3,6.0,.12,12.0);
  s.box(0xb4c2bd,-1.7,.016,-11.0,17.2,.13,5.4);
  for(let i=0;i<18;i++){
    const x=-5.4+i*.62;s.box(0xd9ded0,x,.096,5.95,.57,.038,.57);
  }
  const darkWindow=new THREE.Color(0x28414d),windowColors=new Map();
  const mat=color=>{const material=new THREE.MeshLambertMaterial({color:darkWindow,emissive:0xffbd62,emissiveIntensity:0});windowColors.set(material,new THREE.Color(color));return material;};
  const setWindows=(material,amount,brightness)=>{material.color.copy(darkWindow).lerp(windowColors.get(material),amount);material.emissiveIntensity=brightness*amount;};
  const windowMat=mat(0xe4d3af),clinicMat=mat(0xdce9c9),shopMat=mat(0xf2d8aa),homeMat=mat(0xf1d0a5);
  const clinic=building(THREE,root,kit,{...L.clinic,w:4.9,h:3.65,d:3.9,wall:0xd0e3d9,roof:0x83aab0,lit:clinicMat,kind:'clinic',name:'Town clinic'});
  const shop=building(THREE,root,kit,{...L.shop,w:4.9,h:2.75,d:3.5,wall:0xe4c6a7,roof:0xae8374,lit:shopMat,kind:'shop',name:'Town shop'});
  const home=building(THREE,root,kit,{...L.home,w:3.8,h:2.65,d:3.3,wall:0xe9d8b8,roof:0xaa7564,lit:homeMat,kind:'house',name:'Town home'});
  building(THREE,root,kit,{x:12.6,z:8.1,w:3.7,h:2.5,d:3.1,wall:0xc9ddd5,roof:0x8c8f79,lit:homeMat,kind:'house',name:'Neighbouring house'});
  for(const [x,z,w,h,d,wall] of [[-11.1,-10.7,4.9,5.2,4.0,0x94b8c1],[-5.4,-11.5,4.9,7.2,4.65,0xb4c8cd],[.8,-11.6,5.3,8.4,4.5,0xa0bfcc],[13.1,-11.1,4.7,5.6,4.3,0xb6cec8]]){
    building(THREE,root,kit,{x,z,w,h,d,wall,roof:0x6b8f9c,lit:windowMat,kind:'tower',name:'Town office building'});
  }
  // Lamp poles with warm fixtures, visible halos and two small actual lights.
  const lampMat=new THREE.MeshLambertMaterial({color:0xffedbb,emissive:0xffc15b,emissiveIntensity:0});
  const haloMat=new THREE.MeshBasicMaterial({color:0xffd57a,transparent:true,opacity:0,depthWrite:false});
  const lampGroup=addGroup(THREE,root,'Town street lights',L.lamps.x,0,L.lamps.z);
  const lights=[];
  const lampPositions=[[0,0],[8.2,0],[-.5,7.7],[8.3,7.7],[-6.2,-5.7],[18,-5.7],[15.4,6.5],[-7.4,8.3]];
  for(let i=0;i<lampPositions.length;i++){
    const [x,z]=lampPositions[i],pole=addGroup(THREE,lampGroup,'Street light pole',x,0,z),p=kit.shapes(pole);
    p.pipe(0x607a86,0,.14,0,.26,.33,.28,12);
    p.pipe(0x6f929b,0,1.66,0,.085,.12,3.0,12);
    p.box(0x607e86,0,3.16,.30,.12,.13,.68);
    p.box(0x536f79,0,3.10,.64,.45,.18,.65);
    const bulb=kit.mesh(kit.box,lampMat,0,2.985,.64,.40,.12,.52,pole);bulb.name='Town street lamp bulb';
    const halo=kit.mesh(kit.round,haloMat,0,2.99,.64,.32,.18,.34,pole);halo.name='Town lamp halo';halo.raycast=()=>{};
    if(!miniature&&i<4){
      const light=new THREE.PointLight(0xffca82,0,7.0,2);light.position.set(0,2.91,.63);pole.add(light);lights.push(light);
    }
  }
  // Fountain is electrically pumped. The basin still contains water when the pump stops.
  const fountain=addGroup(THREE,root,'Town plaza fountain',L.fountain.x,0,L.fountain.z),f=kit.shapes(fountain);
  f.pipe(0x99b4b6,0,.20,0,2.38,2.48,.35,48);
  f.pipe(0x579fb6,0,.405,0,2.15,2.15,.10,48);
  kit.mesh(new THREE.TorusGeometry(2.27,.15,8,48),kit.matte(0xd0dbd5),0,.47,0,1,1,1,fountain).rotation.x=Math.PI/2;
  f.pipe(0xbccbc7,0,.86,0,.37,.62,.96,20);
  f.pipe(0xb3c7c6,0,1.43,0,.87,.68,.22,32);
  f.pipe(0x68b7cb,0,1.56,0,.72,.72,.08,32);
  f.pipe(0xcad9d3,0,1.85,0,.18,.29,.53,16);
  f.ball(0xc6d8d5,0,2.11,0,.22,.23,.22);
  const jetMat=new THREE.MeshBasicMaterial({color:0xa9e8f2,transparent:true,opacity:.86,depthWrite:false});
  const jets=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),jetMat,76);
  jets.name='Powered fountain water jets';jets.frustumCulled=false;jets.raycast=()=>{};fountain.add(jets);
  const ripple=new THREE.InstancedMesh(new THREE.TorusGeometry(1,.022,5,24),new THREE.MeshBasicMaterial({color:0xdaffff,transparent:true,opacity:.55,depthWrite:false}),12);
  ripple.name='Fountain moving ripples';ripple.frustumCulled=false;ripple.raycast=()=>{};fountain.add(ripple);
  // Controlled intersection: both road directions agree; the secondary road is
  // unoccupied in this miniature. A dark signal stops all simulated approaching cars.
  const traffic=addGroup(THREE,root,'Town traffic signals',L.traffic.x,0,L.traffic.z);
  const trafficLamps=[];
  function signal(x,z,yaw,main){
    const pole=addGroup(THREE,traffic,'Traffic signal pole',x,0,z,yaw),p=kit.shapes(pole);
    p.pipe(0x617f87,0,1.34,0,.065,.095,2.68,10);
    p.box(0x354f58,0,2.61,0,.46,1.13,.34);
    const materials=[];
    for(let j=0;j<3;j++){
      const color=[0xe35f57,0xf0b64e,0x58c78e][j],led=new THREE.MeshLambertMaterial({color:0x566560,emissive:color,emissiveIntensity:0});
      const light=kit.mesh(kit.round,led,0,2.96-j*.35,.20,.137,.137,.06,pole);
      light.name=['Traffic red lamp','Traffic amber lamp','Traffic green lamp'][j];materials.push({led,color});
      p.box(0x314951,0,3.10-j*.35,.23,.31,.055,.34);
    }
    trafficLamps.push({main,materials});
  }
  signal(-2.65,-3.14,-Math.PI/2,true);
  signal(2.65,3.14,Math.PI/2,true);
  signal(-2.70,3.02,0,false);
  signal(2.70,-3.02,Math.PI,false);
  const cars=[makeCar(THREE,root,kit,0xe3a562,'Moving town car east',-6.9,1),makeCar(THREE,root,kit,0x77b7ce,'Moving town car west',-4.1,-1)];
  // Benches and planters around the fountain; all are scenery, not extra UI.
  for(const x of [-3.42,3.42]){
    for(const z of [.6,4.9]){
      s.box(0xa27e57,x,.49,z,1.62,.13,.54);
      for(const dx of [-.62,.62])s.box(0x68838b,x+dx,.28,z,.14,.46,.52);
      s.box(0xc09867,x,.78,z-.25,1.64,.40,.11);
    }
    s.pipe(0xb5bca7,x,.25,-.8,.52,.42,.50,12);
    for(let i=0;i<6;i++)s.ball(0x679b69,x+.25*Math.cos(i*2.4),.68+(i%3)*.12,-.8+.24*Math.sin(i*2.4),.25,.37,.25);
  }
  const dummy=new THREE.Object3D();let phase=0,signalTime=0,shownStreet=0,shownBuilding=0,shownTraffic=0,shownPump=0;
  const mainColor=()=>signalTime<6.0?2:signalTime<7.55?1:0;
  function requestSignal(immediate=false){if(immediate)signalTime=mainColor()===2?10.5:0;else if(signalTime<6.0)signalTime=6.0;}
  function update(dt,{street=1,buildings=1,trafficPower=1,pump=1,shopOn=1,clinicOn=1,homeOn=1,immediate=false}={}){
    const ease=(from,to)=>immediate?clamp(to):from+Math.max(-dt*2.7,Math.min(dt*2.7,clamp(to)-from));
    shownStreet=ease(shownStreet,street);shownBuilding=ease(shownBuilding,buildings);
    shownTraffic=ease(shownTraffic,trafficPower);shownPump=ease(shownPump,pump);
    lampMat.emissiveIntensity=2.9*shownStreet;haloMat.opacity=.29*shownStreet;
    for(const light of lights)light.intensity=16*shownStreet;
    setWindows(windowMat,shownBuilding,2.5);setWindows(clinicMat,shownBuilding*clinicOn,2.5);
    setWindows(shopMat,shownBuilding*shopOn,2.8);setWindows(homeMat,shownBuilding*homeOn,2.5);
    if(shownTraffic>.35)signalTime=(signalTime+dt)%15;
    // An all-red clearance interval lets a car already in the junction finish.
    const light=mainColor(),secondary=signalTime>=10.4&&signalTime<12.5?2:signalTime>=12.5&&signalTime<13.7?1:0;
    for(const item of trafficLamps){
      const active=item.main?light:secondary;
      item.materials.forEach(({led,color},i)=>{
        const on=i===active?shownTraffic:0;
        led.emissiveIntensity=3.1*on;led.color.setHex(on>.15?color:0x566560);
      });
    }
    // Red/amber stops only an approaching car; one already in the crossing clears it.
    // Each direction has its own lane, so the two cars never collide.
    for(const car of cars){
      const stop=car.dir>0?2.95:11.45;
      const distance=(stop-car.x)*car.dir;
      let desired=shownTraffic>.35?2.6:0;
      if(light!==2&&distance>=0)desired=Math.min(desired,Math.sqrt(Math.max(0,distance)*4));
      if(light!==2&&distance<.11&&distance>=0)desired=0;
      car.speed+=Math.max(-dt*3.0,Math.min(dt*2.1,desired-car.speed));
      const next=car.x+car.dir*car.speed*dt;
      car.x=light!==2&&distance>=0&&(next-stop)*car.dir>0?stop:next;
      const edge=miniature?17.9:18.6;
      if(car.x*car.dir>edge){car.x=-edge*car.dir;car.speed=desired;}
      car.object.position.x=car.x;
    }
    phase=(phase+dt*(.22+.74*shownPump))%1;
    for(let i=0;i<jets.count;i++){
      const a=(i%8)*Math.PI/4,p=(phase+Math.floor(i/8)/10)%1;
      const r=(.20+1.65*p)*shownPump,y=2.07+1.12*4*p*(1-p)-1.63*p;
      dummy.position.set(Math.cos(a)*r,y,Math.sin(a)*r);dummy.rotation.set(0,a,0);
      dummy.scale.set(.055*shownPump,.12*shownPump,.055*shownPump);dummy.updateMatrix();jets.setMatrixAt(i,dummy.matrix);
    }
    for(let i=0;i<ripple.count;i++){
      const p=(phase+i/ripple.count)%1,a=p*1.96;
      dummy.position.set(0,.463+i*.0007,0);dummy.rotation.set(-Math.PI/2,0,0);
      dummy.scale.set(a,a,.5);dummy.updateMatrix();ripple.setMatrixAt(i,dummy.matrix);
    }
    jets.visible=ripple.visible=shownPump>.03;jets.instanceMatrix.needsUpdate=ripple.instanceMatrix.needsUpdate=true;
  }
  function reset(){
    phase=signalTime=shownStreet=shownBuilding=shownTraffic=shownPump=0;
    cars[0].x=-13.8;cars[1].x=15;for(const car of cars){car.speed=0;car.object.position.x=car.x;}
    update(0,{street:0,buildings:0,trafficPower:0,pump:0,immediate:true});
  }
  const targets=hitAreas?[
    {id:'town-lamps',object:lampGroup,hit:createHitBox(THREE,lampGroup,{radius:1.0,y:2.5})},
    {id:'town-clinic',object:clinic,hit:createHitBox(THREE,clinic,{radius:1.65,y:1.85})},
    {id:'town-shop',object:shop,hit:createHitBox(THREE,shop,{radius:1.5,y:1.4})},
    {id:'town-home',object:home,hit:createHitBox(THREE,home,{radius:1.4,y:1.4})},
    {id:'town-traffic',object:traffic,hit:createHitBox(THREE,traffic,{radius:1.2,y:2.3})},
    {id:'town-fountain',object:fountain,hit:createHitBox(THREE,fountain,{radius:1.6,y:1.2})},
  ]:[];
  reset();return {object:root,targets,update,reset,requestSignal};
}
