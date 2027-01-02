import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createSplash } from '../../core/effects/splash.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createBubbles } from '../../core/effects/bubbles.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { RATES } from './game.js';
import { DEMO } from './cinema.js';
import { createMaker } from '../shared/maker.js';
import { buildRoom, createFriends, shell, GROUND } from './room.js';

const FLOOR = .45, LIP = 1.85, INLET = 3.08, OUTLET_Z = -.38;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = k => k * k * (3 - 2 * k);
const span = (t, a, b) => clamp((t - a) / (b - a));
const PALETTE = [0xf27776, 0xf2be52, 0x63bca1, 0x619de0];
// The overflow: a sheet that runs over the front rim and down to the floor, and the
// puddle it makes. `set(t)` shapes both from the time since the sink was full; the water
// stops running over at `stop`, and `pool` (0 to 1) is the size of the puddle.
function createSpill(THREE, scene, sheetMaterial, puddleMaterial) {
  const COLS = 36, ROWS = 14, WIDTH = 4.35;
  // Over the rim, then straight down in front of the cabinet and its knobs.
  const path = [[1.84, 2.0], [1.95, 2.28], [1.97, 2.56], [1.82, 2.78], [1.5, 2.86], [GROUND + .06, 2.9]], marks = [0];
  for (let i = 1; i < path.length; i++) marks.push(marks[i-1] + Math.hypot(path[i][0]-path[i-1][0], path[i][1]-path[i-1][1]));
  const total = marks.at(-1);
  const geo = new THREE.PlaneGeometry(1, 1, COLS, ROWS), pos = geo.attributes.position;
  const material = sheetMaterial.clone(); material.side = THREE.DoubleSide;
  const sheet = new THREE.Mesh(geo, material); sheet.name = 'Overflow'; sheet.frustumCulled = false; sheet.renderOrder = 4; scene.add(sheet);
  const outline = new THREE.Shape();
  for (let i = 0; i <= 64; i++) {
    const a = i / 64 * Math.PI * 2, r = 1 + .07 * Math.sin(a * 3 + .6) + .05 * Math.sin(a * 5) + .03 * Math.sin(a * 8 + 1);
    outline[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const puddle = new THREE.Mesh(new THREE.ShapeGeometry(outline), puddleMaterial);
  puddle.name = 'Puddle'; puddle.rotation.x = -Math.PI / 2; puddle.position.set(0, GROUND + .16, 4.5); puddle.renderOrder = 3; scene.add(puddle);
  function set(t, stop = 4.5, pool = ease(span(t, .9, 5))) {
    sheet.visible = t > 0 && t < stop + 1.7; puddle.visible = pool > 0;
    if (puddle.visible) { const k = .12 + .88 * pool; puddle.scale.set(6.6 * k, 3.1 * k, 1); }
    if (!sheet.visible) return;
    for (let c = 0; c <= COLS; c++) {
      const u = c / COLS, across = (u - .5) * 2;
      const late = .16 + .14 * Math.sin(u * 17) + .1 * Math.sin(u * 41 + 1) + .2 * across * across;
      // The front falls faster and faster; the tail follows once the taps are shut.
      const fall = at => { const s = Math.max(0, t - at - late); return Math.min(total, 1.1 * s + 4.2 * s * s); };
      const front = fall(0), tail = Math.min(front, fall(stop));
      for (let r = 0; r <= ROWS; r++) {
        const s = tail + (front - tail) * r / ROWS;
        let i = 1; while (i < path.length - 1 && s > marks[i]) i++;
        const k = clamp((s - marks[i-1]) / (marks[i] - marks[i-1])), a = path[i-1], b = path[i];
        pos.setXYZ(r * (COLS + 1) + c, across * WIDTH * (1 - .03 * s / total), a[0] + (b[0]-a[0]) * k,
          a[1] + (b[1]-a[1]) * k + .05 * Math.sin(u * 46 + s * 2 - t * 7) * clamp(s));
      }
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  }
  set(0);
  return { set, sheet, puddle };
}
export function buildFaucetScene(THREE) {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene);
  const {sun} = setupSceneLighting(THREE, scene, { sky: 0xe0f3ed,
    hemisphere: [0xfff8ed, 0x8bb4b7, 2.15], sun: {color:0xfff4df, intensity:2.5, position:[-9,20,16]} });
  sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-11,near:.1,far:60});
  sun.shadow.bias=-.0002;sun.shadow.normalBias=.025;sun.shadow.radius=1.5;
  const staticModel=new THREE.Group(); scene.add(staticModel);
  const ceramic = new THREE.MeshStandardMaterial({color:0xfffcf0,roughness:.36,metalness:0});
  const chrome = new THREE.MeshStandardMaterial({color:0xb9d5d9,roughness:.28,metalness:.30});
  const metalDark=kit.matte(0x6a9b9f);
  const mat = color => kit.matte(color);
  const make=createMaker(THREE,kit),{cylinder,sphere}=make;
  const shape=(geo,material,x=0,y=0,z=0,parent=staticModel,shadow=true)=>make.add(geo,material,x,y,z,parent,shadow);
  const tube=(r,h,x,y,z,material,parent=staticModel)=>make.tube(r,h,x,y,z,material,parent);
  buildRoom(THREE,make,staticModel,{ceramic,chrome});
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
  const spill=createSpill(THREE,scene,jetMat,waterMat);
  const friends=createFriends(THREE,make,scene,{chrome}),{duck}=friends;
  // The spill while the game is on: since when, until when, and how big its puddle is.
  const live={t:0,stop:0,pool:0};
  let bob=0,duckSpot={x:0,y:0,z:0};
  const splash=createSplash(THREE,scene,{count:72,gravity:8,color:0xd6f8ff});
  const bubbles=createBubbles(THREE,scene,{count:40,opacity:.5,ceiling:9}),sparkles=createSparkles(THREE,scene,{count:60,fog:false});
  // Rigid room/pipe details share draw calls; knobs, friends and water stay
  // outside the static merge (friends merge within their own group).
  mergeColoredParts(THREE,staticModel);
  for(const g of friends.all)mergeColoredParts(THREE,g);
  const floatY=y=>Math.max(FLOOR+.05,y-.13);
  // The duck swims on the water, in front of the jets: its height shows the level.
  function swim(y,dt,flow){
    bob+=dt*(.9+.5*flow);
    duckSpot.x=1.5*Math.sin(bob*.23);duckSpot.y=floatY(y)+.035*Math.sin(bob*2.1);duckSpot.z=.78;
    duck.position.set(duckSpot.x,duckSpot.y,duckSpot.z);
    duck.rotation.set(0,-.95+.35*Math.sin(bob*.4),.06*Math.sin(bob*1.7));
  }
  const between=(a,b,k)=>a+(b-a)*k;
  // Poses of the two endings, from the time of the film alone.
  function cheer(t){
    const k=span(t,.45,1.35),hop=t>1.35&&t<4.6?Math.abs(Math.sin((t-1.35)*Math.PI/.65))*.42*(1-span(t,3.6,4.6)):0;
    duck.position.set(between(duckSpot.x,0,ease(k)),between(duckSpot.y,1.9,k)+1.15*4*k*(1-k)+hop,between(duckSpot.z,2.38,ease(k)));
    duck.rotation.set(0,-.95+Math.PI*2*ease(span(t,2,3.3)),.1*Math.sin(t*5)*(1-span(t,3.9,4.9)));
    [friends.mug,friends.pump,friends.soap,friends.bigMug].forEach((g,i)=>{
      const w=ease(span(t,.9+i*.12,1.5))*(1-ease(span(t,4.2,5.2)));
      g.position.y=g.userData.home.y+w*.28*Math.abs(Math.sin(t*4.4+i*.9));g.rotation.z=w*.13*Math.sin(t*4.4+i*.9);
    });
  }
  function overflow(t){
    // Carried to the rim, over it with the wave, then afloat on the bathroom floor.
    const ride=ease(span(t,.2,1.1)),drop=span(t,1.1,1.95),sail=ease(span(t,1.95,4.8)),wave=t>1.95?Math.sin((t-1.95)*2.4):0;
    duck.position.set(between(duckSpot.x,.5,ride)-2.3*sail,
      between(between(duckSpot.y,1.98,ride),GROUND+.02,drop*drop)+(t>1.95?.07*wave:0),between(between(duckSpot.z,2.5,ride),4.5,drop)+.5*sail);
    duck.rotation.set(drop<1?1.1*Math.sin(drop*Math.PI):0,-.95+.5*Math.sin(t*.9)*sail,.1*wave);
    friends.slippers.forEach((g,i)=>{
      const k=ease(span(t,2.5+i*.25,4.6)),h=g.userData.home;
      g.position.set(h.x+k*(1+i*.9),h.y+k*.1+.04*k*Math.sin(t*2.2+i),h.z+k*(i?-.5:.9));
      g.rotation.y=(i?.1:-.1)+k*(i?-.9:.8);g.rotation.z=.07*k*Math.sin(t*1.9+i);
    });
  }
  function spillOver(running,dt){
    if(running){
      if(live.stop!==Infinity){live.t=0;live.stop=Infinity;}
      live.t+=dt;if(live.t>.9)live.pool=Math.min(.7,live.pool+.16*dt);
    }else{
      if(live.stop===Infinity)live.stop=live.t;
      live.t+=dt;live.pool=Math.max(0,live.pool-.09*dt);
    }
    spill.set(live.t,live.stop,live.pool);
  }
  // The closing film goes on from a spill that is already running.
  function flood(t){
    const before=live.stop===Infinity?Math.min(2,live.t):0;
    spill.set(t+before,4.5+before,Math.max(live.pool,ease(span(t,.9,5))));
  }
  function reset(){
    for(const f of faucets){f.flow=0;f.phase=0;f.angle=0;f.knob.rotation.y=0;f.stream.visible=false;f.highlight.visible=false;f.rings.forEach(r=>r.visible=false);}
    splash.clear();bubbles.clear();sparkles.clear();spill.set(0);Object.assign(live,{t:0,stop:-9,pool:0});bob=0;
    for(const g of friends.all){const h=g.userData.home;g.position.set(h.x,h.y,h.z);g.rotation.set(0,0,0);}
    friends.slippers.forEach((g,i)=>{g.rotation.y=i?.1:-.1;});
    swim(FLOOR,0,0);
  }
  /** view: { water, levels }. film: null while playing, else { kind, time } of an ending. */
  function update(view,dt,stamp,film=null) {
    const level=view.water, y=FLOOR+.025+(LIP-FLOOR-.045)*level;
    surface.position.set(0,y,.47-.13*level);
    surface.scale.set(4.02+.73*level,1,1.12+.76*level);
    for(let i=0;i<4;i++){
      const f=faucets[i],stage=view.levels[i],target=RATES[stage];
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
    if(film?.kind==='won')cheer(film.time);
    else if(film?.kind==='lost'){overflow(film.time);flood(film.time);}
    else swim(y,dt,view.levels.reduce((sum,l)=>sum+RATES[l],0));
    if(film?.kind!=='lost')spillOver(level>=1&&view.levels.some(Boolean),dt);
    splash.update(dt);bubbles.update(dt);sparkles.update(dt);
  }
  // Moments of the films that leave particles behind.
  function effect(name){
    const p=duck.position;
    if(name==='cheer')for(const x of [-3.6,-1.2,1.2,3.6])bubbles.emit({x,y:1.8,z:.6},{amount:8,speed:1.5,spread:1.5,size:.17});
    if(name==='sparkle')sparkles.emit({x:p.x,y:p.y+.8,z:p.z},{amount:18,sphere:2.1,size:.17,life:1.1,tint:0xffd34d});
    if(name==='plop')splash.emit({x:p.x,y:GROUND+.1,z:p.z},{amount:30,speed:3,spread:1,size:.1});
    if(name==='closed')sparkles.emit({x:faucets[DEMO].x,y:2.9,z:-1},{amount:12,sphere:1.5,size:.12,life:.9,tint:0xffd34d});
  }
  reset();
  return {scene,faucets,friends,spill,reset,update,effect};
}
