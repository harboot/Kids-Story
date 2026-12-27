import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

export const STEAM_LAYOUT=Object.freeze({
  boiler:{x:-4.7,z:0},turbine:{x:-1.35,z:0},generator:{x:2.45,z:0},
  condenser:{x:-1.0,z:-2.7},niko:{x:-2.9,z:3.4},lumi:{x:-1.0,z:3.4},
});
const L=STEAM_LAYOUT,Y=2.05,TAU=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));

// An illustrative closed-cycle exhibit, not a real pressure vessel or operating instructions.
export function createSteamModel(THREE,parent,kit,{hitAreas=true,scale=1,detail=false}={}){
  const object=addGroup(THREE,parent,'Steam electricity cutaway'),s=kit.shapes(object);object.scale.setScalar(scale);
  s.box(0x788b90,-.8,.04,0,12.5,.08,6.8);
  s.box(0xb8c4bf,-.8,.12,0,12.25,.10,6.55);
  // A water tank with an open-front teaching cutaway; heat is shown in orange beneath it.
  const boiler=addGroup(THREE,object,'Steam heating chamber',L.boiler.x,0,0),b=kit.shapes(boiler);
  b.box(0x5a727a,0,.48,0,2.55,.58,2.35);
  const heatMaterial=new THREE.MeshLambertMaterial({color:0xe5a14b,emissive:0xff8f2e,emissiveIntensity:0});
  for(let i=0;i<7;i++){
    const m=kit.mesh(kit.box,heatMaterial,-.91+i*.30,.57,1.19,.19,.29,.045,boiler);m.name=i===0?'Steam heat indicator':'Heater glow';
  }
  b.pipe(0x899ca3,0,.88,0,1.14,1.2,.24,24);
  const backShell=new THREE.CylinderGeometry(1.13,1.13,2.15,32,1,true,Math.PI*.29,Math.PI*1.42);
  kit.mesh(backShell,new THREE.MeshLambertMaterial({color:0xc7d4d5,side:THREE.DoubleSide}),0,2.0,0,1,1,1,boiler);
  const waterMat=new THREE.MeshLambertMaterial({color:0x57b1d2,emissive:0x2378a3,emissiveIntensity:.13});
  const water=kit.mesh(new THREE.CylinderGeometry(1.01,1.01,.78,32),waterMat,0,1.43,0,1,1,1,boiler);water.name='Water inside heating chamber';
  b.pipe(0xb0bec0,0,3.11,0,1.2,1.14,.19,24);
  b.ball(0xd5dfdc,0,3.24,0,1.05,.26,1.05);
  for(const x of [-.94,.94])b.box(0x728992,x,2.02,.54,.105,2.22,.14);
  const frontRing=kit.mesh(new THREE.TorusGeometry(1.13,.043,6,40),kit.matte(0x93a9b1),0,1.04,0,1,1,1,boiler);frontRing.rotation.x=Math.PI/2;
  // Thick, permanently mounted teaching pipe, semi-transparent so the flow is visible.
  const pipeMat=new THREE.MeshLambertMaterial({color:0x9bced7,transparent:true,opacity:.21,depthWrite:false,side:THREE.DoubleSide});
  const pipe=(name,points,radius,color)=>{
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
    const mesh=kit.mesh(new THREE.TubeGeometry(path,44,radius,10,false),pipeMat,0,0,0,1,1,1,object);
    mesh.name=name;mesh.raycast=()=>{};
    for(const t of [0,.13,.28,.45,.62,.78,.93,1]){
      const p=path.getPointAt(t),tangent=path.getTangentAt(t).normalize();
      const ring=kit.mesh(new THREE.TorusGeometry(radius,.045,6,16),kit.matte(color),...p.toArray(),1,1,1,object);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),tangent);
    }
    return path;
  };
  const steamPath=pipe('Enclosed steam path',[
    [-4.7,3.36,0],[-4.7,4.30,0],[-4.16,4.55,0],[-2.80,4.55,0],[-2.18,4.1,0],[-2.18,3.1,0],
  ],.31,0x8fa7ae);
  // Three progressively wider turbine stages, driven by the same through-shaft.
  const turbine=addGroup(THREE,object,'Steam turbine',L.turbine.x,Y,0),t=kit.shapes(turbine);
  t.box(0x526d78,0,-1.2,0,2.5,.38,2.55);
  for(const x of [-.98,.98])t.box(0x7e9aa2,x,-.69,0,.28,1.08,1.25);
  for(const [x,r] of [[-.98,.84],[.98,1.22]]){
    const ring=kit.mesh(new THREE.TorusGeometry(r,.08,8,36),kit.matte(0x9cb1b6),x,0,0,1,1,1,turbine);ring.rotation.y=Math.PI/2;
  }
  // Rear casing only: the front remains open as a labelled exhibit.
  const casing=new THREE.CylinderGeometry(.87,1.24,2,32,1,true,Math.PI*.5,Math.PI);
  const shell=kit.mesh(casing,new THREE.MeshLambertMaterial({color:0xaac0c6,side:THREE.DoubleSide}),0,0,0,1,1,1,turbine);shell.rotation.z=Math.PI/2;
  const runner=addGroup(THREE,turbine,'Steam turbine runner'),r=kit.shapes(runner);
  r.pipe(0x557783,0,0,0,.19,.19,2.5,20).rotation.z=Math.PI/2;
  for(const [x,rad] of [[-.67,.69],[0,.86],[.67,1.06]]){
    r.pipe(0x537681,x,0,0,.27,.27,.24,20).rotation.z=Math.PI/2;
    for(let i=0;i<12;i++){
      const vane=addGroup(THREE,runner,'Steam turbine vane',x,0,0);vane.rotation.x=i*TAU/12;
      const v=kit.shapes(vane);
      v.box(0x91cbd3,0,rad*.63,0,.18,rad*.66,.15).rotation.y=.42;
      v.box(0xc4e3e2,0,rad*.94,.05,.21,.09,.18);
    }
    kit.mesh(new THREE.TorusGeometry(rad,.052,6,32),kit.matte(0x557986),x,0,0,1,1,1,runner).rotation.y=Math.PI/2;
  }
  const shaft=addGroup(THREE,object,'Steam common drive shaft',.37,Y,0),sh=kit.shapes(shaft);
  sh.pipe(0xb1c5c4,0,0,0,.16,.16,2.95,20).rotation.z=Math.PI/2;
  sh.box(0xe9b84e,0,.16,.015,2.9,.05,.06);
  // Open sided generator with copper stator and a visible rotating core.
  const generator=addGroup(THREE,object,'Steam generator',L.generator.x,Y,0),g=kit.shapes(generator);
  g.box(0x788f96,0,-1.19,0,2.4,.38,2.2);
  for(const x of [-.95,.95]){
    g.pipe(0x56717f,x,0,0,.96,.96,.18,32).rotation.z=Math.PI/2;
    g.pipe(0xa5b7be,x,0,0,.28,.28,.23,20).rotation.z=Math.PI/2;
  }
  for(let i=0;i<14;i++){
    const a=i*TAU/14,c=addGroup(THREE,generator,'Steam stator coil',0,.79*Math.cos(a),.79*Math.sin(a));c.rotation.x=a;
    kit.shapes(c).box(0xc88b4d,0,0,0,1.63,.25,.3);
  }
  const rotor=addGroup(THREE,generator,'Steam generator rotor'),q=kit.shapes(rotor);
  q.pipe(0x466b7c,0,0,0,.47,.47,1.7,20).rotation.z=Math.PI/2;
  for(const side of [-1,1])q.box(side<0?0xd16c58:0x70a9cb,0,side*.38,0,1.65,.26,.34);
  g.box(0x536e76,.34,1.11,.02,.80,.42,.63);
  const outMat=new THREE.MeshLambertMaterial({color:0xffe0a2,emissive:0xffc652,emissiveIntensity:0});
  const indicator=kit.mesh(kit.round,outMat,.34,1.37,.02,.20,.18,.20,generator);indicator.name='Steam electricity indicator';
  // Condensation and return are a separate blue part of the water cycle.
  const condenser=addGroup(THREE,object,'Steam condenser',L.condenser.x,.85,L.condenser.z),c=kit.shapes(condenser);
  c.box(0x557884,0,-.57,0,2.7,.22,1.3);
  c.box(0x99c3c8,0,.07,-.48,2.62,1.2,.22);
  for(const x of [-1.27,1.27])c.box(0x829da5,x,.05,0,.15,1.3,1.05);
  c.box(0xacc6c8,0,.68,0,2.66,.14,1.1);
  c.box(0x55b8d0,0,-.34,0,2.43,.26,.89);
  for(let i=0;i<7;i++)c.pipe(0x507d99,-1.0+i*.33,.16,0,.09,.09,.92,10).rotation.x=Math.PI/2;
  const exhaust=pipe('Steam exhaust path',[[-.23,1.85,0],[-.23,1.20,-1.1],[-.23,1.20,-2.15],[-.72,1.42,-2.7]],.24,0x96acb0);
  const returning=pipe('Closed water return',[[-2.25,.67,-2.7],[-3.4,.67,-2.7],[-4.7,.67,-2.2],[-4.7,1.12,-1.1]],.22,0x729eaf);
  // Small output lamp is inside the exhibit, not an exposed electrical connection.
  s.box(0x9eb0b1,3.85,.21,0,2.3,.18,.18);
  const lamp=addGroup(THREE,object,'Steam demonstration lamp',4.75,0,0),p=kit.shapes(lamp);
  p.pipe(0x698a93,0,.3,0,.33,.40,.22,12);p.pipe(0x78989f,0,1.28,0,.09,.11,1.8,12);
  p.pipe(0x59767f,0,2.16,0,.30,.24,.17,12);
  const lampMat=new THREE.MeshLambertMaterial({color:0xffebbb,emissive:0xffcb55,emissiveIntensity:0});
  const bulb=kit.mesh(kit.round,lampMat,0,2.35,0,.29,.31,.29,lamp);bulb.name='Steam exhibit lamp';
  p.pipe(0x59767f,0,2.63,0,.13,.35,.22,12);
  if(detail){
    for(const y of [1.16,2.12,3.0]){
      const band=kit.mesh(new THREE.TorusGeometry(1.15,.045,8,48,Math.PI*1.42),kit.matte(0x7d979f),0,y,0,1,1,1,boiler);band.rotation.x=Math.PI/2;band.rotation.z=Math.PI*.29;
    }
    // Instrument housing and heat-exchanger fins on the model, not operating controls.
    b.box(0x506d76,1.10,2.23,.63,.25,.73,.30);
    for(let i=0;i<6;i++)b.box(0xcfe1df,1.25,1.98+i*.095,.64,.04,.025,.21);
    for(const x of [-.98,.98])for(let i=0;i<12;i++){
      const a=i*TAU/12,rad=x<0?.84:1.22;
      t.pipe(0x607f88,x,rad*Math.cos(a),rad*Math.sin(a),.038,.038,.17,8).rotation.z=Math.PI/2;
    }
    for(let i=0;i<14;i++){
      const a=i*TAU/14;
      const winding=addGroup(THREE,generator,'Copper winding detail',0,.79*Math.cos(a),.79*Math.sin(a));winding.rotation.x=a;
      const w=kit.shapes(winding);
      for(let k=0;k<6;k++)w.box(0xe2ad64,-.67+k*.267,.135,0,.085,.036,.32);
    }
    for(const side of [-1,1]){
      g.box(0x647f86,side*.86,-.9,0,.28,.20,1.50);
      for(let i=0;i<5;i++)g.box(0x9eb1b3,side*.86,-.78,-.6+i*.30,.25,.065,.11);
    }
    for(let i=0;i<8;i++)c.box(0xb4d4d5,-1.06+i*.30,.44,.09,.075,.40,.72);
  }
  const puffGeo=new THREE.IcosahedronGeometry(1,1),puffMat=new THREE.MeshBasicMaterial({color:0xf8fdff,transparent:true,opacity:.78,depthWrite:false});
  const mist=(name,count,mat)=>{
    const m=new THREE.InstancedMesh(puffGeo,mat,count);m.name=name;m.frustumCulled=false;m.raycast=()=>{};object.add(m);return m;
  };
  const bubbles=mist('Heating water bubbles',24,new THREE.MeshBasicMaterial({color:0xbff4ff,transparent:true,opacity:.73,depthWrite:false}));
  const steam=mist('Steam moving to turbine',36,puffMat),spent=mist('Steam returning to condenser',20,puffMat);
  const drops=mist('Condensed water returning',24,new THREE.MeshBasicMaterial({color:0x64d0ef,transparent:true,opacity:.9,depthWrite:false}));
  const dummy=new THREE.Object3D();
  let phase=0,rotorPhase=0,speed=0,shown=0;
  const place=(mesh,i,x,y,z,a,b=a,c=a)=>{
    dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(a,b,c);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  };
  const flowOn=(mesh,path,rate,size)=>{
    for(let i=0;i<mesh.count;i++){
      const t=(phase+i/mesh.count)%1,pos=path.getPointAt(t);
      place(mesh,i,pos.x+.065*Math.sin(i*2.4),pos.y+.055*Math.cos(i*2.4),pos.z+.11*Math.sin(i*3.7),size*rate);
    }
    mesh.visible=rate>.025;mesh.instanceMatrix.needsUpdate=true;
  };
  function update(dt,{heat=1,flow=heat,power=flow,cooling=flow,immediate=false}={}){
    heat=clamp(heat);flow=Math.min(heat,clamp(flow));cooling=Math.min(flow,clamp(cooling));
    const desired=flow*3.8;speed=immediate?desired:speed+Math.max(-dt*2.2,Math.min(dt*2.2,desired-speed));
    rotorPhase=(rotorPhase+dt*speed)%TAU;runner.rotation.x=shaft.rotation.x=rotor.rotation.x=rotorPhase;
    const target=Math.min(clamp(power),flow,clamp(speed/.8));
    shown=immediate?target:shown+Math.max(-dt*2.5,Math.min(dt*2.5,target-shown));
    phase=(phase+dt*(.16+.56*flow))%1;heatMaterial.emissiveIntensity=2.25*heat;
    outMat.emissiveIntensity=2.7*shown;lampMat.emissiveIntensity=2.65*shown;
    for(let i=0;i<bubbles.count;i++){
      const p=(phase+i/bubbles.count)%1,a=i*2.399,r=.85*Math.sqrt((i%12)/12);
      place(bubbles,i,L.boiler.x+r*Math.cos(a),1.12+p*1.67,r*Math.sin(a),(.055+.06*p)*heat);
    }
    bubbles.visible=heat>.025;bubbles.instanceMatrix.needsUpdate=true;
    flowOn(steam,steamPath,flow,.14);flowOn(spent,exhaust,cooling,.115);flowOn(drops,returning,cooling,.09);
  }
  function reset(){phase=rotorPhase=speed=shown=0;update(0,{heat:0,flow:0,power:0,cooling:0,immediate:true});}
  const targets=hitAreas?[
    {id:'steam-heat',object:boiler,hit:createHitBox(THREE,boiler,{radius:1.25,y:1.85})},
    {id:'steam-turbine',object:turbine,hit:createHitBox(THREE,turbine,{radius:1.2})},
    {id:'steam-generator',object:generator,hit:createHitBox(THREE,generator,{radius:1.15})},
    {id:'steam-condenser',object:condenser,hit:createHitBox(THREE,condenser,{radius:1.05})},
  ]:[];
  reset();return {object,targets,update,reset,get power(){return shown;}};
}
