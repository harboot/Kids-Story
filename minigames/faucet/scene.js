import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createSplash } from '../../core/effects/splash.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { RATES } from './game.js';

// Rounded rectangle loops, identical point counts at every height. The basin
// is an actual hollow ceramic shell, not intersecting boxes or a transparent lid.
function perimeter(w, d, r, z = 0) {
  const points = [], segments = 8;
  for (let corner = 0; corner < 4; corner++) {
    const cx = (corner === 0 || corner === 3 ? 1 : -1) * (w - r);
    const cz = (corner < 2 ? 1 : -1) * (d - r) + z;
    for (let j = 0; j <= segments; j++) {
      const a = (corner + j / segments) * Math.PI / 2;
      points.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
    }
  }
  return points;
}
function shell(THREE, profile, cap = true) {
  const positions = [], indices = [], n = perimeter(1, 1, .2).length;
  for (const [y, w, d, r, z = 0] of profile)
    for (const [x, pz] of perimeter(w, d, r, z)) positions.push(x, y, pz);
  if (cap) {
    const center = positions.length / 3;
    positions.push(0, profile[0][0], profile[0][4] ?? 0);
    for (let j = 0; j < n; j++) indices.push(center, (j + 1) % n, j);
  }
  for (let i = 0; i < profile.length - 1; i++) for (let j = 0; j < n; j++) {
    const a = i*n+j, b = (i+1)*n+j, c = (i+1)*n+(j+1)%n, d = i*n+(j+1)%n;
    indices.push(a,c,b,a,d,c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geo.setIndex(indices);
  geo.computeVertexNormals(); return geo;
}
const FLOOR = .45, LIP = 1.85, INLET = 3.08, OUTLET_Z = -.38;
const PALETTE = [0xf27776, 0xf2be52, 0x63bca1, 0x619de0];
export function buildFaucetScene(THREE) {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene);
  const {sun} = setupSceneLighting(THREE, scene, { sky: 0xe0f3ed,
    hemisphere: [0xfff8ed, 0x8bb4b7, 2.15], sun: {color:0xfff4df, intensity:2.5, position:[-4,9,7]} });
  sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:6,bottom:-6,near:.1,far:24});
  sun.shadow.bias=-.0002;sun.shadow.normalBias=.025;sun.shadow.radius=1.5;
  const staticModel=new THREE.Group(); scene.add(staticModel);
  const ceramic = new THREE.MeshStandardMaterial({color:0xfffcf0,roughness:.36,metalness:0});
  const chrome = new THREE.MeshStandardMaterial({color:0xb9d5d9,roughness:.28,metalness:.30});
  const metalDark=kit.matte(0x6a9b9f);
  const mat = color => kit.matte(color);
  function shape(geo, material, x=0,y=0,z=0, parent=staticModel, shadow=true) {
    const m=new THREE.Mesh(geo, material);m.position.set(x,y,z);
    m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m;
  }
  function box(w,h,d,x,y,z,color,parent=staticModel){
    const m=shape(kit.box,mat(color),x,y,z,parent);m.scale.set(w,h,d);return m;
  }
  const cylinder=new THREE.CylinderGeometry(1,1,1,20);
  const sphere=new THREE.SphereGeometry(1,16,10);
  function tube(r,h,x,y,z,material,parent=staticModel){
    const m=shape(cylinder,material,x,y,z,parent);m.scale.set(r,h,r);return m;
  }
  // Toy-like cabinet and thick, softly rounded ceramic rim.
  const floor=box(200,.08,200,0,-.88,0,0xc7e7dc);floor.castShadow=false;
  box(9.9,.82,4.30,0,-.10,.02,0x78b9b4);
  box(9.2,.12,4,0,-.57,.03,0x428f8a);
  for(const x of [-3.3,0,3.3]){
    box(2.97,.55,.10,x,-.12,2.19,0x9dd3c7);
    tube(.09,.49,x,-.11,2.29,chrome).rotation.z=Math.PI/2;
  }
  // Continuous inner slope, broad rim/deck behind the basin, rounded exterior.
  shape(shell(THREE,[
    [FLOOR,4.02,1.12,.52,.48],[.55,4.15,1.26,.56,.46],[1.05,4.40,1.58,.60,.42],
    [1.68,4.70,1.83,.60,.36],[1.84,4.80,1.91,.62,.33],
    [1.90,5.08,2.55,.52,0],[1.77,5.23,2.68,.54,0],
    [1.45,5.21,2.64,.53,0],[.42,4.94,2.34,.49,0],[.30,4.80,2.24,.48,0]
  ]),ceramic);
  // Drain grate and ring peep through the clear shallow water.
  tube(.40,.035,0,FLOOR+.032,1.02,chrome);
  tube(.29,.040,0,FLOOR+.05,1.02,metalDark);
  for(let i=0;i<7;i++){const a=i*2*Math.PI/7;tube(.043,.018,.18*Math.cos(a),FLOOR+.077,1.02+.18*Math.sin(a),mat(0x41696e));}
  // Simple soap tray and mint-colored backsplash detail; kept outside the play area.
  box(10.2,.82,.15,0,2.26,-2.58,0xc5dedb);
  box(10.2,.12,.24,0,2.72,-2.58,0x93c7bf);
  for(let i=0;i<8;i++)box(.024,.75,.025,-4.45+i*1.27,2.26,-2.49,0xf3fcfa);
  const faucets=[], waterMat=new THREE.MeshStandardMaterial({color:0x56cfe8,roughness:.17,metalness:.03,transparent:true,opacity:.72,depthWrite:false});
  const jetMat=new THREE.MeshStandardMaterial({color:0x9bedff,roughness:.2,emissive:0x18434b,transparent:true,opacity:.79,depthWrite:false});
  const lineMat=new THREE.MeshBasicMaterial({color:0xf1fbff,transparent:true,opacity:.8,depthWrite:false});
  const rippleGeo=new THREE.TorusGeometry(1,.011,4,32);
  for (let i=0;i<4;i++) {
    const x=(i-1.5)*2.36, color=PALETTE[i];
    tube(.42,.13,x,1.98,-2.08,chrome);
    const path=new THREE.CatmullRomCurve3([
      new THREE.Vector3(x,1.99,-2.08),new THREE.Vector3(x,2.78,-2.08),
      new THREE.Vector3(x,3.52,-1.78),new THREE.Vector3(x,3.65,-1.18),
      new THREE.Vector3(x,3.40,-.54),new THREE.Vector3(x,INLET,OUTLET_Z)
    ]);
    shape(new THREE.TubeGeometry(path,30,.185,12,false),chrome);
    tube(.255,.14,x,INLET,OUTLET_Z,chrome);
    tube(.18,.045,x,INLET-.085,OUTLET_Z,metalDark);
    // Big colored knobs in front of each pipe, inviting the child to tap.
    tube(.40,.16,x,2.02,-1.48,chrome);
    tube(.29,.31,x,2.22,-1.48,chrome);
    const knob=new THREE.Group();knob.name='Turn knob';knob.position.set(x,2.53,-1.48);scene.add(knob);
    const knobCenter=shape(sphere,mat(color),0,0,0,knob);knobCenter.scale.set(.49,.19,.49);
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2,m=shape(sphere,mat(color),.44*Math.sin(a),0,.44*Math.cos(a),knob);
      m.scale.set(.27,.17,.27);
    }
    tube(.12,.08,0,.20,0,ceramic,knob);
    const marker=shape(sphere,mat(color),0,.26,0,knob);marker.scale.set(.095,.044,.095);
    const stream=shape(cylinder,jetMat,x,2,OUTLET_Z,scene,false);stream.visible=false;stream.renderOrder=3;
    const highlight=shape(cylinder,lineMat,x+.055,2,OUTLET_Z+.049,scene,false);highlight.visible=false;highlight.renderOrder=4;
    const rings=Array.from({length:2},()=>{const m=shape(rippleGeo,
      new THREE.MeshBasicMaterial({color:0xd8fbff,transparent:true,opacity:.6,depthWrite:false}),x,FLOOR+.03,OUTLET_Z,scene,false);
      m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=5;return m;});
    faucets.push({x,knob,stream,highlight,rings,phase:0,flow:0,angle:0,anchor:new THREE.Vector3(x,2.75,-1.28)});
  }
  // A planar rounded water surface grows with the tapered bowl, sitting just
  // inside the ceramic wall. No coplanar surfaces or overlaid solid planes.
  const surfaceGeo=shell(THREE,[[0,1,1,.14,0]]);
  const surface=shape(surfaceGeo,waterMat,0,FLOOR+.025,.40,scene,false);surface.renderOrder=2;
  const spill=new THREE.Group();scene.add(spill);
  shape(new THREE.BoxGeometry(4.8,.06,.20),jetMat,0,1.87,2.59,spill,false).renderOrder=4;
  for(let i=0;i<7;i++){
    const m=shape(cylinder,jetMat,-2.2+i*.73,.95,2.72,spill,false);
    m.scale.set(.20,1.85,.085);m.renderOrder=4;
  }
  const puddle=shape(sphere,waterMat,0,-.81,2.84,spill,false);puddle.scale.set(2.8,.035,1.15);spill.visible=false;
  const splash=createSplash(THREE,scene,{count:72,gravity:8,color:0xd6f8ff});
  // Rigid cabinet/pipe details share materials; independently animated
  // knobs and water stay outside the static merge.
  mergeRigidParts(THREE, staticModel);
  function reset(){
    for(const f of faucets){f.flow=0;f.phase=0;f.angle=0;f.knob.rotation.y=0;f.stream.visible=false;f.highlight.visible=false;f.rings.forEach(r=>r.visible=false);}
    splash.clear();spill.visible=false;
  }
  function update(game,dt,stamp) {
    const level=game.water, y=FLOOR+.025+(LIP-FLOOR-.045)*level;
    surface.position.set(0,y,.47-.13*level);
    surface.scale.set(4.02+.73*level,1,1.12+.76*level);
    for(let i=0;i<4;i++){
      const f=faucets[i],stage=game.levels[i],target=RATES[stage];
      f.flow+=(target-f.flow)*Math.min(1,dt*14);
      f.angle+=((3-stage)*Math.PI*.53-f.angle)*Math.min(1,dt*14);
      f.knob.rotation.y=f.angle;
      const visible=f.flow>.035, length=Math.max(.05,INLET-.08-y);
      f.stream.visible=f.highlight.visible=visible;
      if(visible){
        f.stream.position.y=f.highlight.position.y=y+length/2;
        const radius=.055+.12*f.flow;
        f.stream.scale.set(radius,length,radius*(.97+.03*Math.sin(stamp*.012+i)));
        f.highlight.position.x=f.x+.42*radius;
        f.highlight.scale.set(.022,length,.022);
        f.phase+=dt*(1.2+f.flow);
        f.rings.forEach((r,j)=>{const p=(f.phase+j*.5)%1;r.visible=true;
          r.position.y=y+.015;r.scale.setScalar(.16+p*(.25+.50*f.flow));
          r.material.opacity=(1-p)*(.2+.48*f.flow);});
        if(Math.floor((f.phase-dt*(1.2+f.flow))*6)!==Math.floor(f.phase*6))
          splash.emit({x:f.x,y:y+.02,z:OUTLET_Z},{amount:Math.ceil(2+5*f.flow),speed:.65+f.flow*.8,spread:.16+.26*f.flow,size:.028+f.flow*.018});
      } else f.rings.forEach(r=>r.visible=false);
    }
    spill.visible=game.state==='lost';splash.update(dt);
  }
  return {scene,faucets,reset,update};
}
