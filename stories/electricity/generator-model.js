import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

export const GENERATOR_LAYOUT=Object.freeze({
  rotor:{x:0,y:2.58,z:-1.0},drive:{x:0,z:-3.25},
  meter:{x:3.95,z:.12},lamp:{x:5.75,z:2.35},
  niko:{x:-3.2,z:2.8},lumi:{x:-1.4,z:2.8},
});
const L=GENERATOR_LAYOUT,FULL_SPEED=2.6,TAU=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));

// Oversized cutaway teaching exhibit: a permanent-magnet AC generator with
// a rotating two-pole rotor, fixed copper windings and a sealed drive.
export function createGeneratorModel(THREE,parent,kit,{hitAreas=true,scale=1,detail=false}={}){
  const root=addGroup(THREE,parent,'Generator learning exhibit'),s=kit.shapes(root);root.scale.setScalar(scale);
  s.box(0x8ba0a5,0,.09,-.75,7.2,.18,5.85);
  s.box(0xc3d2d1,0,.205,-.75,7,.07,5.65);
  for(const x of [-2.4,2.4]){
    s.box(0x6c8993,x,.40,-1.0,.57,.40,3.2);
    s.box(0xd6b779,x,.60,-1.0,.49,.04,2.98);
  }
  const housing=addGroup(THREE,root,'Generator housing',L.rotor.x,L.rotor.y,L.rotor.z),h=kit.shapes(housing);
  h.box(0x567580,0,-2.08,0,4.75,.43,2.2);
  for(const x of [-1.54,1.54]){
    h.box(0x7e9fa8,x,-1.69,0,.58,.67,1.65);
    h.box(0xaabfc0,x,-.75,-.92,.78,2.0,.24).rotation.z=-x*.21;
  }
  // Outer frame and a back iron ring, with an open front for the moving core.
  const frameMat=new THREE.MeshLambertMaterial({color:0x77929b,flatShading:true,side:THREE.DoubleSide});
  for(const z of [-.98,.76])kit.mesh(new THREE.TorusGeometry(2.10,.17,8,56),frameMat,0,0,z,1,1,1,housing);
  kit.mesh(new THREE.RingGeometry(1.19,2.11,56),frameMat,0,0,-.93,1,1,1,housing);
  for(let i=0;i<12;i++){
    const a=i*TAU/12,brace=addGroup(THREE,housing,'Generator frame rib',2.08*Math.cos(a),2.08*Math.sin(a),0);brace.rotation.z=a;
    const br=kit.shapes(brace);br.box(0x65828e,0,0,0,.24,.30,1.76);
    for(const z of [-.84,.65])br.ball(0xbccaca,.17,0,z,.09,.09,.10);
  }
  // Fixed stator teeth and copper windings. Their positions never rotate.
  const stator=addGroup(THREE,housing,'Fixed generator stator');
  const glowMats=[];
  const coilGeo=new THREE.TorusGeometry(.29,.046,7,24),coilMaterial=kit.matte(0xc88a45);
  for(let i=0;i<8;i++){
    const a=i*TAU/8,coil=addGroup(THREE,stator,'Generator fixed copper coil',1.51*Math.cos(a),1.51*Math.sin(a),0);
    coil.rotation.z=a-Math.PI/2;
    const c=kit.shapes(coil);
    c.box(0x66848e,0,.18,0,.40,.68,.89);
    c.box(0xaabac0,0,-.17,0,.50,.12,.92);
    for(let k=0;k<8;k++){
      const ring=kit.mesh(coilGeo,coilMaterial,0,-.09+k*.073,.15,1,1,1,coil);ring.rotation.x=Math.PI/2;ring.scale.z=1.6;
    }
    // Small status lights are a teaching overlay, not real glowing copper wire.
    const glow=new THREE.MeshLambertMaterial({color:0xffbb66,emissive:0xffa342,emissiveIntensity:0});
    const indicator=kit.mesh(kit.round,glow,0,.20,.52,.105,.105,.065,coil);indicator.name='Generator winding indicator';glowMats.push(glow);
  }
  const rotor=addGroup(THREE,housing,'Generator magnet rotor',0,0,.0),r=kit.shapes(rotor);
  // Two differently coloured poles of one permanent magnet, not separate moving parts.
  for(const [color,start,name] of [[0xd65b55,0,'Red magnet pole'],[0x4d8fca,Math.PI,'Blue magnet pole']]){
    const pole=kit.mesh(new THREE.CylinderGeometry(1.03,1.03,1.12,28,1,false,start,Math.PI),kit.matte(color),0,0,.04,1,1,1,rotor);
    pole.rotation.x=Math.PI/2;pole.name=name;
  }
  r.pipe(0xd6e3df,0,0,.665,.26,.26,.20,24).rotation.x=Math.PI/2;
  r.pipe(0x567783,0,0,.82,.12,.12,.18,16).rotation.x=Math.PI/2;
  // Directional field-line overlay rotates with the magnet; permanent field remains
  // visible at rest. Only rotation creates the changing field through the windings.
  const field=addGroup(THREE,rotor,'Rotating magnetic field lines',0,0,.72);
  const fieldMat=new THREE.LineBasicMaterial({color:0x91f2e9,transparent:true,opacity:.63,depthWrite:false});
  for(const side of [-1,1])for(const spread of [.72,1.10,1.47]){
    const curve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(.85,0,0),new THREE.Vector3(1.10,side*spread*.43,0),
      new THREE.Vector3(.56,side*spread,0),new THREE.Vector3(-.56,side*spread,0),
      new THREE.Vector3(-1.10,side*spread*.43,0),new THREE.Vector3(-.85,0,0),
    ]);
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(36)),fieldMat);
    line.name='Magnetic field curve';line.raycast=()=>{};field.add(line);
  }
  // Motorised drive demonstrator: entirely behind the generator. The wheel, shaft
  // and magnet rotate together, so the displayed electricity cannot lead rotation.
  const drive=addGroup(THREE,root,'Generator mechanical drive',L.drive.x,L.rotor.y,L.drive.z),d=kit.shapes(drive);
  d.box(0x718d94,0,-1.61,0,2.5,1.42,1.65);
  d.box(0xb2c4c4,0,-.91,0,2.65,.18,1.78);
  const wheel=addGroup(THREE,drive,'Generator drive wheel',0,0,0),w=kit.shapes(wheel);
  kit.mesh(new THREE.TorusGeometry(.87,.11,8,32),kit.matte(0xa6b8be),0,0,0,1,1,1,wheel);
  for(let i=0;i<3;i++)w.box(0x6b8791,0,0,0,.12,1.62,.23).rotation.z=i*TAU/6;
  w.pipe(0x547885,0,0,0,.24,.24,.47,20).rotation.x=Math.PI/2;
  w.box(0xf0c56a,0,.45,-.14,.11,.62,.04);
  const shaft=addGroup(THREE,root,'Generator drive shaft',0,L.rotor.y,-2.05),sh=kit.shapes(shaft);
  sh.pipe(0xb1c6c6,0,0,0,.19,.19,2.5,20).rotation.x=Math.PI/2;
  sh.box(0xe9c269,.17,0,0,.05,.08,2.43);
  // Enclosed low-voltage teaching meter. The graph is an illustrative alternating
  // voltage trace: phase follows rotor orientation; amplitude follows actual speed.
  const meter=addGroup(THREE,root,'Generator voltage display',L.meter.x,0,L.meter.z),m=kit.shapes(meter);
  m.box(0x748d96,0,.17,0,2.6,.34,1.33);m.box(0xa5b9bb,0,.99,0,.36,1.45,.42);
  m.box(0x537480,0,1.97,0,2.7,1.65,.48);
  m.box(0x193843,0,1.97,.255,2.48,1.44,.07);
  for(let i=0;i<7;i++)m.box(0x31525b,-1.08+i*.36,1.97,.299,.016,1.31,.014);
  for(let i=0;i<5;i++)m.box(0x31525b,0,1.40+i*.285,.30,2.31,.018,.014);
  m.box(0x73989c,0,1.97,.315,2.32,.027,.014);
  const traceGeo=new THREE.BufferGeometry(),tracePositions=new Float32Array(48*3);
  traceGeo.setAttribute('position',new THREE.BufferAttribute(tracePositions,3).setUsage(THREE.DynamicDrawUsage));
  const trace=new THREE.Line(traceGeo,new THREE.LineBasicMaterial({color:0x99ffe6,transparent:true,opacity:.92}));
  trace.name='Generator alternating voltage waveform';trace.frustumCulled=false;trace.raycast=()=>{};meter.add(trace);
  const outputMat=new THREE.MeshLambertMaterial({color:0xb4db9e,emissive:0x85ff83,emissiveIntensity:0});
  const status=kit.mesh(kit.round,outputMat,.95,1.15,.27,.12,.095,.07,meter);status.name='Generator output indicator';
  // Sealed cable conduit connects the display and a demonstration lamp.
  s.box(0x829ca2,2.4,.13,-1,3.2,.26,.30);s.box(0x829ca2,3.95,.13,-.44,.30,.26,1.12);
  s.box(0x829ca2,4.90,.13,.7,1.95,.26,.30);s.box(0x829ca2,5.75,.13,1.52,.30,.26,1.65);
  const lamp=addGroup(THREE,root,'Generator demonstration lamp',L.lamp.x,0,L.lamp.z),p=kit.shapes(lamp);
  p.pipe(0x597980,0,.11,0,.42,.46,.22,16);
  p.pipe(0x839ea3,0,1.12,0,.105,.14,2.0,12);
  p.pipe(0x55727e,0,2.13,0,.38,.29,.19,16);
  const lampMat=new THREE.MeshLambertMaterial({color:0xffefbd,emissive:0xffc952,emissiveIntensity:0});
  const bulb=kit.mesh(kit.round,lampMat,0,2.43,0,.34,.35,.34,lamp);bulb.name='Generator lamp bulb';
  p.pipe(0x55727e,0,2.76,0,.14,.4,.24,16);
  if(detail){
    for(const z of [-.98,.76])for(let i=0;i<16;i++){
      const a=i*TAU/16;
      h.pipe(0xc2d0ce,2.09*Math.cos(a),2.09*Math.sin(a),z+(z>0?.19:-.19),.063,.063,.12,8).rotation.x=Math.PI/2;
    }
    // Two pole faces with recessed-looking caps and contrasting shaft collar;
    // all rotate with the single magnet while the coils stay fixed.
    for(const side of [-1,1]){
      const color=side<0?0xee9484:0x89c2e4;
      r.box(color,side*.52,.04,.615,.46,.68,.035);
      for(const y of [-.25,.25])r.ball(0xe4e9e3,side*.52,y,.65,.047,.047,.035);
    }
    for(const coil of stator.children.filter(x=>x.name==='Generator fixed copper coil')){
      const c=kit.shapes(coil);
      for(let k=0;k<6;k++)c.box(0xe4b16c,0,-.03+k*.073,.49,.31,.029,.029);
      c.box(0x74939d,0,.41,-.31,.36,.14,.23);
    }
    for(let i=0;i<9;i++)d.box(0x8fa9ad,-.98+i*.245,-1.54,.87,.085,.64,.12);
    for(let i=0;i<8;i++){
      const a=i*TAU/8;w.pipe(0xb7ccca,.72*Math.cos(a),.72*Math.sin(a),.15,.055,.055,.12,8).rotation.x=Math.PI/2;
    }
  }
  let phase=0,speed=0,shown=0;
  function update(dt,{driveLevel=1,fieldFocus=0,lampOn=1,immediate=false}={}){
    driveLevel=clamp(driveLevel);const target=FULL_SPEED*driveLevel;
    speed=immediate?target:speed+Math.max(-dt*2.25,Math.min(dt*2.25,target-speed));
    phase=(phase+speed*dt)%TAU;rotor.rotation.z=shaft.rotation.z=wheel.rotation.z=phase;
    const power=clamp(speed/FULL_SPEED);
    shown=immediate?power:shown+Math.max(-dt*3,Math.min(dt*3,power-shown));
    fieldMat.opacity=.47+.25*clamp(fieldFocus);
    for(let i=0;i<glowMats.length;i++){
      const changing=Math.abs(Math.sin(phase-i*TAU/8));
      glowMats[i].emissiveIntensity=2.3*shown*changing;
    }
    for(let i=0;i<48;i++){
      const f=i/47,angle=phase-f*TAU*2*power;
      tracePositions[i*3]=-1.13+f*2.26;tracePositions[i*3+1]=1.97+.58*shown*Math.sin(angle);
      tracePositions[i*3+2]=.333;
    }
    traceGeo.attributes.position.needsUpdate=true;
    outputMat.emissiveIntensity=2.55*shown;lampMat.emissiveIntensity=2.7*shown*clamp(lampOn);
  }
  function reset(){phase=speed=shown=0;update(0,{driveLevel:0,immediate:true});}
  const targets=hitAreas?[
    {id:'generator-rotor',object:rotor,hit:createHitBox(THREE,rotor,{radius:1.14})},
    {id:'generator-stator',object:stator,hit:createHitBox(THREE,stator,{radius:.48,y:1.70})},
    {id:'generator-drive',object:drive,hit:createHitBox(THREE,drive,{radius:1.0})},
    {id:'generator-meter',object:meter,hit:createHitBox(THREE,meter,{radius:1.15,y:1.95})},
    {id:'generator-lamp',object:lamp,hit:createHitBox(THREE,lamp,{radius:.85,y:1.85})},
  ]:[];
  reset();return {object:root,targets,update,reset,get speed(){return speed;},get power(){return shown;}};
}
