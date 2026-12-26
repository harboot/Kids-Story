import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

export const SOLAR_LAYOUT=Object.freeze({
  panel:{x:0,z:-1},inverter:{x:4.45,z:-1},lamp:{x:4.45,z:2.4},
  niko:{x:-2.4,z:3.1},lumi:{x:-.55,z:3.1},
});
const L=SOLAR_LAYOUT, TILT=.45, HEIGHT=1.85, WIDTH=6.2, DEPTH=3.4;
export const SUN_DIRECTION=Object.freeze([-.67,.67,.32]);
const clamp=x=>Math.max(0,Math.min(1,x));

// A rigid photovoltaic rack: six modules with individually coloured silicon cells,
// silver busbars, frames and a cross-braced steel mounting structure.
export function createPanelRack(THREE,parent,kit,{x=0,z=0,scale=1,detail=true}={}){
  const object=addGroup(THREE,parent,'Solar panel rack',x,0,z);object.scale.setScalar(scale);
  const s=kit.shapes(object);
  for(const x0 of [-2.45,2.45]){
    for(const z0 of [-1.18,1.18]){
      const h=HEIGHT-Math.tan(TILT)*z0-.06;
      s.box(0xaabbbd,x0,.08,z0,.52,.16,.54);
      s.box(0x758b94,x0,h/2,z0,.12,h,.14);
    }
    s.box(0xa0b4b9,x0,1.10,0,.11,.13,2.7).rotation.x=TILT;
  }
  const face=addGroup(THREE,object,'Photovoltaic modules',0,HEIGHT,0);
  face.rotation.x=TILT;
  const f=kit.shapes(face);
  f.box(0x7b929a,0,-.09,0,WIDTH,.18,DEPTH);
  for(let col=0;col<3;col++)for(let row=0;row<2;row++){
    const cx=(col-1)*2.04,cz=(row-.5)*1.64;
    f.box(0xd5dfe0,cx,.025,cz,1.99,.085,1.59);
    f.box(0x18314a,cx,.075,cz,1.88,.03,1.48);
    const cols=detail?6:3,rows=detail?4:2;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const w=1.84/cols,d=1.44/rows;
      const px=cx-.92+(i+.5)*w,pz=cz-.72+(j+.5)*d;
      f.box([0x214f84,0x285d91,0x316c9b,0x205083][(i*3+j+col+row)%4],px,.099,pz,w-.022,.013,d-.022);
      if(detail)for(const off of [-.26,.26])f.box(0x91b6ce,px+off*w,.107,pz,.012,.004,d-.04);
    }
  }
  for(const x0 of [-WIDTH/2+.045,WIDTH/2-.045])f.box(0xe1e7e6,x0,.09,0,.08,.15,DEPTH);
  for(const z0 of [-DEPTH/2+.045,DEPTH/2-.045])f.box(0xe1e7e6,0,.09,z0,WIDTH,.15,.08);
  return {object,face};
}

// Enclosed demonstration system: sunlight → PV electricity → inverter → lamp.
// Moving yellow strokes are an educational energy overlay, not literal visible photons.
export function createSolarModel(THREE,parent,kit,{hitAreas=true}={}){
  const root=addGroup(THREE,parent,'Solar electricity exhibit'),s=kit.shapes(root);
  const panel=createPanelRack(THREE,root,kit,L.panel);
  const inverter=addGroup(THREE,root,'Solar inverter',L.inverter.x,.0,L.inverter.z),v=kit.shapes(inverter);
  v.box(0x8b9c9c,0,.13,0,1.32,.26,1.12);
  v.box(0xe9f0e6,0,1.03,0,1.03,1.54,.72);
  v.box(0x587b87,0,1.38,.37,.84,.44,.05);
  for(let i=0;i<5;i++)v.box(0x75909a,0,.52+i*.13,.37,.77,.046,.04);
  const meter=new THREE.MeshBasicMaterial({color:0x294650});
  const bars=[];
  for(let i=0;i<5;i++){
    const mat=new THREE.MeshLambertMaterial({color:0x88cda0,emissive:0x80ff9e,emissiveIntensity:0});
    const bar=kit.mesh(kit.box,mat,-.29+i*.145,1.31+(i*.035),.41,.105,.11+i*.07,.025,inverter);
    bar.name=i===4?'Solar inverter output':'Solar meter bar';bars.push(mat);
  }
  kit.mesh(kit.box,meter,0,1.62,.385,.28,.04,.02,inverter);
  const lamp=addGroup(THREE,root,'Solar demonstration lamp',L.lamp.x,0,L.lamp.z),p=kit.shapes(lamp);
  p.pipe(0x536f79,0,.10,0,.38,.46,.20,12);
  p.pipe(0x78909a,0,1.15,0,.083,.12,2.12,12);
  p.pipe(0x547980,0,2.14,0,.30,.24,.17,12);
  const lampMat=new THREE.MeshLambertMaterial({color:0xffefbc,emissive:0xffca54,emissiveIntensity:0});
  const bulb=kit.mesh(kit.round,lampMat,0,2.36,0,.28,.30,.28,lamp);bulb.name='Solar lamp bulb';
  p.pipe(0x4c7079,0,2.61,0,.12,.36,.22,12);
  // Enclosed conduits recessed into a low protective plinth, picked only through the exhibit.
  s.box(0x9eaeb0,1.9,.06,-1.0,4.5,.12,.28);
  s.box(0x9eaeb0,4.45,.06,.72,.28,.12,3.4);
  const beamMat=new THREE.MeshBasicMaterial({color:0xffd36c,transparent:true,opacity:.66,depthWrite:false});
  const rays=new THREE.InstancedMesh(new THREE.CylinderGeometry(.045,.045,1,6),beamMat,30);
  rays.name='Sunlight travelling toward panels';rays.frustumCulled=false;rays.raycast=()=>{};root.add(rays);
  const flowMat=new THREE.MeshBasicMaterial({color:0x91f8e7,transparent:true,opacity:.82,depthWrite:false});
  const flow=new THREE.InstancedMesh(new THREE.BoxGeometry(.25,.04,.07),flowMat,18);
  flow.name='Solar electrical flow';flow.frustumCulled=false;flow.raycast=()=>{};root.add(flow);
  const dummy=new THREE.Object3D(),direction=new THREE.Vector3(...SUN_DIRECTION).normalize();
  const axis=new THREE.Vector3(0,1,0),rayRotation=new THREE.Quaternion().setFromUnitVectors(axis,direction);
  let phase=0,powerPhase=0,shown=0;
  function update(dt,{light=1,power=light,lampOn=1,immediate=false}={}){
    light=clamp(light);power=Math.min(clamp(power),light);
    shown=immediate?power:shown+Math.max(-dt*2.7,Math.min(dt*2.7,power-shown));
    phase=(phase+dt*.53)%1;powerPhase=(powerPhase+dt*.65)%1;
    beamMat.opacity=.18+.58*light;flowMat.opacity=.15+.72*shown;
    for(let i=0;i<rays.count;i++){
      const a=(phase+i*.381966)%1,d=.19+(1-a)*3.7;
      const px=-2.8+(i%10)*.62,pz=-2.4+(i%3)*1.13;
      dummy.position.set(px,HEIGHT-Math.tan(TILT)*(pz-L.panel.z)+.13,pz).addScaledVector(direction,d);
      dummy.quaternion.copy(rayRotation);dummy.scale.set(.7+.3*light,.34+.42*light,.7+.3*light);
      dummy.updateMatrix();rays.setMatrixAt(i,dummy.matrix);
    }
    for(let i=0;i<flow.count;i++){
      const a=(powerPhase+i/flow.count)%1;
      if(a<.55){dummy.position.set(.1+a/.55*4.35,.145,-1);dummy.rotation.set(0,0,0);}
      else{dummy.position.set(4.45,.145,-1+(a-.55)/.45*3.4);dummy.rotation.set(0,Math.PI/2,0);}
      dummy.scale.set(1,1,1);dummy.updateMatrix();flow.setMatrixAt(i,dummy.matrix);
    }
    rays.visible=light>.025;flow.visible=shown>.03;rays.instanceMatrix.needsUpdate=flow.instanceMatrix.needsUpdate=true;
    bars.forEach((mat,i)=>{mat.emissiveIntensity=2.4*clamp(shown*5-i);});
    lampMat.emissiveIntensity=2.65*shown*lampOn;
  }
  function reset(){phase=powerPhase=shown=0;update(0,{light:0,power:0,immediate:true});}
  const targets=hitAreas?[
    {id:'solar-panel',object:panel.object,hit:createHitBox(THREE,panel.object,{radius:1.7,y:HEIGHT})},
    {id:'solar-inverter',object:inverter,hit:createHitBox(THREE,inverter,{radius:.8,y:1.05})},
    {id:'solar-lamp',object:lamp,hit:createHitBox(THREE,lamp,{radius:.8,y:1.6})},
  ]:[];
  reset();return {object:root,targets,update,reset,get power(){return shown;}};
}
