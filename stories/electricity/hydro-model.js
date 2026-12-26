import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

export const HYDRO = Object.freeze({
  wheel: Object.freeze([-1.4,1.95,.55]),
  generator: Object.freeze([1.65,1.95,.55]),
  gate: Object.freeze([-1.4,3.05,-3.55]),
});
const TAU=Math.PI*2;
const clamp=v=>Math.max(0,Math.min(1,v));

/**
 * A deliberately simplified cutaway: raised headwater, inlet gate, a visible
 * penstock section, water turbine, common drive shaft, generator and tailrace.
 * The water and the electrical indicator use different colours.
 */
export function createHydroModel(THREE,parent,kit,{hitAreas=true}={}){
  const object=addGroup(THREE,parent,'Hydropower cutaway');
  const s=kit.shapes(object);
  s.box(0x71858b,0,.16,0,7.5,.32,8.2);
  s.box(0x9daeb0,0,.38,0,7.22,.14,7.92);
  // Elevated headwater tank and its solid retaining walls.
  s.box(0x9aaeb4,-1.4,1.4,-3.78,3.2,2.8,.34);
  for(const x of [-2.98,.18])s.box(0xb3c2c4,x,1.53,-3.45,.23,3.06,1.12);
  s.box(0x4caec1,-1.4,2.85,-3.50,2.9,.12,.55);
  s.box(0xa9b8bc,-1.4,2.42,-3.08,2.9,.9,.26);
  // Visible open section of the penstock, angled down to the turbine's lower edge.
  const inlet=new THREE.Vector3(-1.4,2.77,-3.5),nozzle=new THREE.Vector3(-1.4,.85,-.78);
  const center=inlet.clone().add(nozzle).multiplyScalar(.5),delta=nozzle.clone().sub(inlet);
  const chute=addGroup(THREE,object,'Penstock',center.x,center.y,center.z);
  chute.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),delta.clone().normalize());
  const q=kit.shapes(chute),len=delta.length();
  q.box(0x516e82,0,-.15,0,1.12,.17,len);
  for(const x of [-.52,.52])q.box(0x708e9e,x,.05,0,.16,.42,len);
  const waterMat=new THREE.MeshLambertMaterial({color:0x39a9d4,emissive:0x237da1,emissiveIntensity:.18,flatShading:true});
  const stream=kit.mesh(kit.box,waterMat,0,-.018,0,.78,.13,len-.08,chute);
  stream.name='Penstock water';
  const gate=addGroup(THREE,object,'Intake gate',...HYDRO.gate);
  const g=kit.shapes(gate);
  for(const x of [-.72,.72])g.box(0x697d87,x,0,0,.15,1.38,.24);
  g.box(0xe6b84a,0,.66,0,1.65,.18,.33);
  const shutter=addGroup(THREE,gate,'Intake shutter',0,-.28,.04);
  kit.shapes(shutter).box(0x668593,0,0,0,1.18,.83,.18);
  for(let i=0;i<4;i++)kit.shapes(shutter).box(0xabc0c9,0,-.31+i*.2,.11,1.15,.04,.05);
  g.pipe(0x426474,0,.42,0,.07,.07,.7);
  g.ball(0xefc45a,0,.84,0,.21,.12,.21);

  // Separate visible tailrace beneath the shaft. Water leaves the turbine here.
  s.box(0x348fae,-1.4,.51,1.55,2.45,.10,4.7);
  for(const x of [-2.76,-.04])s.box(0xaab9b9,x,.65,1.55,.23,.50,4.7);
  const turbine=addGroup(THREE,object,'Hydro turbine',...HYDRO.wheel);
  const t=kit.shapes(turbine);
  for(const side of [-1,1]){
    t.box(0x547382,side*.82,-1.12,0,.35,.75,1.7);
    t.box(0x78939d,side*.82,-.58,0,.4,.35,.68);
    t.pipe(0x567788,side*.78,0,0,.32,.32,.30,16).rotation.z=Math.PI/2;
  }
  // The runner and blades share the same X-axis as the shaft.
  const runner=addGroup(THREE,turbine,'Turbine runner');
  const r=kit.shapes(runner);
  for(const x of [-.44,.44]){
    kit.mesh(new THREE.TorusGeometry(1.08,.092,6,36),kit.matte(0x37677e),x,0,0,1,1,1,runner).rotation.y=Math.PI/2;
    r.pipe(0x6d8791,x,0,0,.27,.27,.18,14).rotation.z=Math.PI/2;
  }
  r.pipe(0x455e6a,0,0,0,.23,.23,1.24,16).rotation.z=Math.PI/2;
  for(let i=0;i<12;i++){
    const blade=addGroup(THREE,runner,'Runner blade');blade.rotation.x=i*TAU/12;
    const b=kit.shapes(blade);
    b.box(0x52a9be,0,.80,0,.76,.50,.13).rotation.x=.4;
    b.box(0x91ced7,0,1.03,.12,.76,.13,.16);
    b.box(0x537987,0,.52,0,.27,.50,.11);
  }
  const shaft=addGroup(THREE,object,'Common drive shaft',.03,HYDRO.wheel[1],HYDRO.wheel[2]);
  const sh=kit.shapes(shaft);
  sh.pipe(0x91a4a9,0,0,0,.14,.14,2.6,14).rotation.z=Math.PI/2;
  sh.box(0xe5bd50,0,.15,0,2.54,.045,.065);
  // Generator casing with an open inspection side, stylised copper coils and rotor.
  const generator=addGroup(THREE,object,'Hydro generator',...HYDRO.generator);
  const h=kit.shapes(generator);
  h.box(0x748b97,0,-1.15,0,1.85,.62,1.78);
  for(const x of [-.75,.75]){
    h.pipe(0x45697c,x,0,0,.89,.89,.18,32).rotation.z=Math.PI/2;
    h.pipe(0x9bb3ba,x+(x<0?-.10:.10),0,0,.36,.36,.13,16).rotation.z=Math.PI/2;
  }
  for(let i=0;i<12;i++){
    const a=i*TAU/12, coil=addGroup(THREE,generator,'Copper stator coil',0,Math.cos(a)*.71,Math.sin(a)*.71);
    coil.rotation.x=a;
    kit.shapes(coil).box(0xc58245,0,0,0,1.22,.23,.26);
  }
  const generatorRotor=addGroup(THREE,generator,'Generator rotor');
  const gr=kit.shapes(generatorRotor);
  gr.pipe(0x486d83,0,0,0,.47,.47,1.33,16).rotation.z=Math.PI/2;
  for(const side of [-1,1])gr.box(side<0?0xd86854:0x6aa8d5,0,side*.40,0,1.25,.22,.32);
  // The electric output indicator lights up only after the runner drives the rotor.
  h.box(0x485f70,.55,1.04,0,.68,.56,.58);
  const outputMat=new THREE.MeshLambertMaterial({color:0xe9c86d,emissive:0xffcc48,emissiveIntensity:0});
  const output=kit.mesh(kit.round,outputMat,.55,1.38,0,.18,.18,.18,generator);
  output.name='Generated electricity indicator';
  h.box(0x526975,1.00,.87,-.35,.98,.14,.14);
  for(let i=0;i<3;i++)h.pipe(0x7a9dad,1.25+i*.20,1.04,-.35,.055,.055,.28,8);

  // Animated blue water beads follow the penstock and fan out downstream.
  const beads=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),
    new THREE.MeshBasicMaterial({color:0xa3f3fa}),36);
  beads.name='Flowing water beads';beads.frustumCulled=false;object.add(beads);
  const foam=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),
    new THREE.MeshBasicMaterial({color:0xe7faff}),24);
  foam.name='Tailrace foam';foam.frustumCulled=false;object.add(foam);
  const dummy=new THREE.Object3D();
  const put=(mesh,i,x,y,z,sx,sy,sz)=>{
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,0,0);
    dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  };
  let rotorPhase=0,waterPhase=0,speed=0,shownPower=0;
  function update(dt,{flow=1,gateOpen=flow,power=flow,immediate=false}={}){
    flow=clamp(flow);gateOpen=clamp(gateOpen);power=clamp(power);
    shutter.position.y=-.28+.77*gateOpen;
    stream.scale.x=.78*(.12+.88*flow);
    stream.visible=flow>.02;
    speed+=Math.max(-dt*3.0,Math.min(dt*3.0,flow*4.8-speed));
    rotorPhase=(rotorPhase-dt*speed)%TAU;runner.rotation.x=shaft.rotation.x=generatorRotor.rotation.x=rotorPhase;
    waterPhase=(waterPhase+dt*(.25+1.1*flow))%1;
    shownPower=immediate?power:shownPower+Math.max(-dt*2.7,Math.min(dt*2.7,power-shownPower));
    outputMat.emissiveIntensity=shownPower*2.7;
    for(let i=0;i<beads.count;i++){
      const p=(waterPhase+i/beads.count)%1,side=.27*Math.sin(i*2.4);
      const x=inlet.x+side,y=inlet.y+(nozzle.y-inlet.y)*p+.09,z=inlet.z+(nozzle.z-inlet.z)*p;
      put(beads,i,x,y,z,.055*flow,.045*flow,.15*flow);
    }
    for(let i=0;i<foam.count;i++){
      const p=(waterPhase+i/foam.count)%1,x=-1.4+.92*Math.sin(i*2.4),z=.5+3.3*p;
      put(foam,i,x,.58+.025*Math.sin(i+p*6),z,.07*flow,.025*flow,.2*flow);
    }
    beads.instanceMatrix.needsUpdate=true;foam.instanceMatrix.needsUpdate=true;
    beads.visible=foam.visible=flow>.02;
  }
  function reset(){rotorPhase=waterPhase=speed=shownPower=0;update(0,{flow:0,gateOpen:0,power:0});}
  const targets=hitAreas?[
    {id:'gate',object:gate,hit:createHitBox(THREE,gate,{radius:.85,y:.05})},
    {id:'turbine',object:turbine,hit:createHitBox(THREE,turbine,{radius:1.05})},
    {id:'generator',object:generator,hit:createHitBox(THREE,generator,{radius:1.05})},
  ]:[];
  reset();
  return {object,targets,update,reset};
}
