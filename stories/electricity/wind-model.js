import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

export const WIND_DIMENSIONS=Object.freeze({hub:7.15,radius:3.65,tower:6.85,front:1.05});
const D=WIND_DIMENSIONS,TAU=Math.PI*2;
const clamp=v=>Math.max(0,Math.min(1,v));

// A swept, tapered low-poly airfoil with a solid leading edge and a narrow tip.
export function createBladeGeometry(THREE){
  const sections=[
    [.22,.12,.23,.16], [.63,.08,.44,.17],[1.16,-.02,.48,.14],
    [2.05,-.16,.34,.10],[2.88,-.31,.23,.07],[3.42,-.46,.12,.04],[3.64,-.52,.025,.018],
  ];
  const verts=[],indices=[];
  for(const [y,x,w,h] of sections){
    verts.push(x-w*.48,y,-h*.35,x+w*.52,y,-h*.18,x+w*.40,y,h*.55,x-w*.28,y,h*.44);
  }
  for(let k=0;k<sections.length-1;k++)for(let j=0;j<4;j++){
    const a=k*4+j,b=k*4+(j+1)%4,c=b+4,d=a+4;indices.push(a,b,d,b,c,d);
  }
  indices.push(0,3,2,0,2,1);
  const a=(sections.length-1)*4;indices.push(a,a+1,a+2,a,a+2,a+3);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

/** Direct-drive teaching model: the three blades and generator rotor share one shaft. */
export function createWindTurbine(THREE,parent,kit,{x=0,z=0,scale=1,yaw=0,cutaway=true,hitAreas=true,bladeGeometry,detail=false}={}){
  const object=addGroup(THREE,parent,'Wind turbine',x,0,z,yaw);object.scale.setScalar(scale);
  const base=kit.shapes(object);
  base.pipe(0xaeb8b8,0,.11,0,1.04,1.18,.22,24);
  base.pipe(0xe4e7e5,0,3.5,0,.40,.66,6.6,20);
  base.pipe(0x77a5a6,0,.45,0,.68,.69,.26,20);
  base.pipe(0xa5b9b9,0,6.72,0,.48,.47,.18,20);
  // Service door and stairs remain closed; they are not interactive.
  base.box(0x6b838b,0,.94,.617,.37,.78,.05);
  base.box(0xb0c0bf,0,.58,.80,.55,.19,.38);
  base.box(0xe0e7de,.12,1.03,.655,.038,.11,.035);
  const nacelle=addGroup(THREE,object,'Wind nacelle',0,D.hub,-.05),n=kit.shapes(nacelle);
  n.box(0xcfdcda,0,-.37,-.48,1.22,.26,2.05);
  n.box(0xeff5ee,0,.42,-.48,1.28,.18,2.05);
  n.ball(0xe9eeea,0,.08,-1.48,.60,.47,.30);
  const generator=addGroup(THREE,nacelle,'Wind generator',0,.05,-.48),g=kit.shapes(generator);
  if(cutaway){
    // Open-sided exhibit, not a real turbine with missing protective housing.
    n.box(0xeff5ee,-.60,.04,-.48,.12,.8,2.03);
    for(const z0 of [.48,-1.38])n.box(0xdce7e2,.60,.05,z0,.13,.86,.18);
    for(const z0 of [-.69,.36]){
      g.pipe(0x476c79,0,0,z0,.43,.43,.12,24).rotation.x=Math.PI/2;
      g.pipe(0xb9cccc,0,0,z0,.24,.24,.15,16).rotation.x=Math.PI/2;
    }
    for(let i=0;i<12;i++){
      const a=i*TAU/12,coil=addGroup(THREE,generator,'Wind stator coil',.34*Math.cos(a),.34*Math.sin(a),-.16);
      coil.rotation.z=a;kit.shapes(coil).box(0xc78341,0,0,0,.14,.13,.88);
    }
  }else n.box(0xf0f4ef,0,.035,-.48,1.22,.85,2.04);
  const rotor=addGroup(THREE,generator,'Wind generator rotor');
  const r=kit.shapes(rotor);
  r.pipe(0x466c82,0,0,-.12,.23,.23,1.13,16).rotation.x=Math.PI/2;
  for(const side of [-1,1])r.box(side<0?0xc95c50:0x68a9ce,side*.21,0,-.12,.13,.16,1);
  const shaft=addGroup(THREE,nacelle,'Wind drive shaft',0,.05,.50),sh=kit.shapes(shaft);
  sh.pipe(0xa4b8bb,0,0,0,.13,.13,1.18,14).rotation.x=Math.PI/2;
  sh.box(0xe1b34d,.14,0,0,.035,.06,1.13);
  const hub=addGroup(THREE,object,'Wind blade hub',0,D.hub+.05,D.front);
  const blades=addGroup(THREE,hub,'Wind blades'),b=kit.shapes(blades);
  const geo=bladeGeometry??createBladeGeometry(THREE);
  for(let i=0;i<3;i++){
    const blade=addGroup(THREE,blades,'Wind blade');blade.rotation.z=i*TAU/3;
    kit.mesh(geo,kit.matte(0xf3f5ee),0,0,0,1,1,1,blade);
    kit.shapes(blade).ball(0xe8eeeb,0,.25,0,.20,.24,.19);
  }
  b.ball(0xf5f6ed,0,0,.14,.41,.41,.38);
  b.ball(0xc4d6d3,0,0,.34,.19,.19,.16);
  const lightMat=new THREE.MeshLambertMaterial({color:0xe5ce87,emissive:0xffc65a,emissiveIntensity:0});
  const light=kit.mesh(kit.round,lightMat,.42,.55,-1.1,.11,.11,.11,nacelle);light.name='Wind electricity indicator';
  n.box(0x728c90,.42,.46,-1.1,.24,.12,.24);
  if(detail){
    // Reinforced tower joints, access panels, cooling louvers, fasteners and a pitched hub.
    for(const y of [1.95,3.85,5.75]){
      const radius=.66-(y-.2)*.26/6.6;
      base.pipe(0xb0c1c1,0,y,0,radius+.022,radius+.022,.055,24);
    }
    for(let i=0;i<16;i++){
      const a=i*TAU/16;base.pipe(0x697f86,.92*Math.cos(a),.25,.92*Math.sin(a),.044,.05,.12,6);
    }
    for(const z of [-1.30,-1.07,-.84,-.61,-.38,-.15])
      n.box(0x92a9ac,-.676,.15,z,.032,.34,.083);
    for(const x of [-.40,.40]){
      n.box(0xc0d0cc,x,.53,-.42,.15,.055,1.84);
      for(const z of [-1.25,.36])n.box(0x7e979c,x,.585,z,.12,.065,.13);
    }
    n.box(0x647d83,0,.63,-1.22,.15,.14,.15);
    n.pipe(0x7f969b,0,.79,-1.22,.035,.045,.28,10);
    n.box(0x617c83,0,.94,-1.22,.20,.055,.085);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      b.pipe(0x80999e,.29*Math.cos(a),.29*Math.sin(a),.415,.037,.037,.07,8).rotation.x=Math.PI/2;
    }
    for(const blade of blades.children.filter(x=>x.name==='Wind blade')){
      const part=kit.shapes(blade);
      part.pipe(0x8ea9ad,0,.28,0,.185,.185,.13,16);
      // Small coloured tip patches follow the original swept blade's surface exactly.
      const tipGeo=geo.clone(),colors=[];
      const points=tipGeo.attributes.position;
      for(let i=0;i<points.count;i++){
        const c=new THREE.Color(points.getY(i)>3.15?0xe0ae66:0xf3f5ee);colors.push(c.r,c.g,c.b);
      }
      tipGeo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      const airfoil=blade.children.find(x=>x.isMesh&&x.geometry===geo);
      if(airfoil){airfoil.geometry=tipGeo;airfoil.material=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});}
    }
  }
  let phase=0,speed=0,shownPower=0;
  function update(dt,{wind=1,power=wind,immediate=false}={}){
    wind=clamp(wind);power=clamp(power);
    const desired=wind*2.05;
    speed=immediate?desired:speed+Math.max(-dt*1.2,Math.min(dt*1.2,desired-speed));
    phase=(phase+dt*speed)%TAU;
    blades.rotation.z=shaft.rotation.z=rotor.rotation.z=phase;
    // Indicator is an illustrative output cue, not a literal light inside all turbines.
    const target=power*clamp(speed/.75);
    shownPower=immediate?target:shownPower+Math.max(-dt*2.4,Math.min(dt*2.4,target-shownPower));
    lightMat.emissiveIntensity=shownPower*2.7;
  }
  function reset(){phase=speed=shownPower=0;blades.rotation.z=shaft.rotation.z=rotor.rotation.z=0;lightMat.emissiveIntensity=0;}
  const targets=hitAreas?[
    {id:'wind-turbine',object:hub,hit:createHitBox(THREE,hub,{radius:1.65})},
    {id:'wind-generator',object:generator,hit:createHitBox(THREE,generator,{radius:.56})},
  ]:[];
  return {object,targets,update,reset,get speed(){return speed;},get power(){return shownPower;}};
}
