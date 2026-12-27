import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { addGroup } from '../../core/geometry.js';
import { smooth,span } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { createHydroModel } from './hydro-model.js';
import { createWindTurbine } from './wind-model.js';
import { createSolarModel } from './solar-model.js';
import { createSteamModel } from './steam-model.js';
import { createGridTower,transformer,makePole } from './grid-model.js';
import { createTownModel } from './town-model.js';
import { createHouseModel } from './house-model.js';

export const JOURNEY_STEPS=Object.freeze({generation:2,transmission:6,distribution:10,town:13,home:16,saving:21,cycle:28});
const S=JOURNEY_STEPS;

// One connected illustrative tabletop landscape. All sizes and golden paths are
// schematic; the moving markers represent energy, not individual electrons.
export function createElectricityJourneyAR({THREE,reducedMotion=()=>false}){
  const object=new THREE.Group();object.name='AR complete electricity journey';
  const kit=createKit(THREE,object),s=kit.shapes(object);
  s.box(0x657d79,0,.17,0,38,.34,22);
  s.box(0x90b17e,0,.42,0,37.8,.16,21.8);
  const board=addGroup(THREE,object,'Connected electricity landscape',0,.50,0),b=kit.shapes(board);
  // Four sources at the left, transmission in the middle, town and home on the right.
  function mount(model,x,z,k,y=0){model.object.position.set(x,y,z);model.object.scale.setScalar(k);return model;}
  const hydro=mount(createHydroModel(THREE,board,kit,{hitAreas:false}),-13,-5.7,.85);
  const wind=createWindTurbine(THREE,board,kit,{x:-5.75,z:-6.1,scale:.83,hitAreas:false});
  const solar=mount(createSolarModel(THREE,board,kit,{hitAreas:false}),-14.2,5.6,.63);
  const steam=mount(createSteamModel(THREE,board,kit,{hitAreas:false}),-5.7,5.8,.69);
  const g=.72,z=-1.45;
  const up=transformer(THREE,board,kit,{x:-.6,z,name:'Journey step-up transformer',highSide:1});
  const down=transformer(THREE,board,kit,{x:9.9,z,name:'Journey step-down transformer',highSide:-1});
  up.object.scale.setScalar(g);down.object.scale.setScalar(g);
  const towers=[3.0,6.35].map(x=>createGridTower(THREE,board,kit,x,z,g));
  const pole=makePole(THREE,board,kit,12.1,z);pole.scale.setScalar(.62);
  const town=mount(createTownModel(THREE,board,kit,{hitAreas:false,miniature:true}),14.25,-6.65,.19,.06);
  const home=mount(createHouseModel(THREE,board,kit,{hitAreas:false,miniature:true}),13.65,6.3,.42,.153);
  // The civic district gets road shoulders, a walkway to the model home and greenery.
  b.box(0xa5aaa3,14.65,.025,-1.15,7.3,.05,.62);
  b.box(0xced4c2,17.7,.026,2.5,.66,.052,8.5);
  for(const [x,pz,h] of [[-17.4,-9.1,1.3],[-8.2,-9.7,1.0],[-17.8,9.5,1.15],[-2.6,-9,1.65],[1.7,-8.7,1.5],[6.6,-8.55,1.3],[10.2,-9.1,1.15],[17.5,-9.65,1.08],[-.2,8.75,1.45],[3.2,8.6,1.55],[6.7,9.2,1.25],[18,8.9,1.1]]){
    b.pipe(0x92765a,x,h*.37,pz,.10,.16,h*.74,7);
    b.cone(0x548c64,x,h*.83,pz,h*.42,h*.72,8);
    b.cone(0x78ad70,x,h*1.12,pz,h*.30,h*.62,8);
  }
  // A blue canal behind the hydro cutaway and a planted field between the stations.
  b.box(0x67a9c5,-16.9,.018,-5.7,1.8,.035,7.7);
  b.box(0xaccd89,-13.9,.022,8.9,5.5,.043,.75);
  for(let i=0;i<9;i++)b.ball(0x70a065,-16.2+i*.56,.17,8.9,.24,.18,.19);
  const route=(name,points,{sag=0,radius=.065,conduit=false}={})=>{
    const v=points.map(p=>new THREE.Vector3(...p));
    const positions=[];
    // Smooth sagging spans for overhead cables; schematic ground corridors use polyline.
    for(let j=0;j<v.length-1;j++)for(let i=0;i<12;i++){
      const f=i/12,p=v[j].clone().lerp(v[j+1],f);p.y-=sag*Math.sin(Math.PI*f);positions.push(p);
    }
    positions.push(v.at(-1));
    const curve=new THREE.CatmullRomCurve3(positions,false,'centripetal');
    const geom=new THREE.TubeGeometry(curve,Math.min(100,12*(positions.length-1)),radius,6,false);
    const wire=kit.mesh(geom,kit.matte(conduit?0x75918a:0x596e76),0,0,0,1,1,1,board);wire.name=name;
    return curve;
  };
  // Corridors converge independently; no implication that electricity passes
  // through every power station before it reaches the grid.
  const inputs=[
    route('Hydro supply corridor',[[-10.1,.18,-4.1],[-10.1,.18,.0],[-2.0,.18,.0],[-1.75,.24,z]],{conduit:true,radius:.11}),
    route('Wind supply corridor',[[-5.75,.17,-5.35],[-3.55,.17,-4.25],[-3.55,.17,-.45],[-1.75,.24,z]],{conduit:true,radius:.11}),
    route('Solar supply corridor',[[-11.3,.17,5.0],[-10.75,.17,1.1],[-2.0,.17,1.1],[-1.75,.24,z]],{conduit:true,radius:.11}),
    route('Steam supply corridor',[[-3.9,.17,5.75],[-2.1,.17,4.0],[-2.1,.17,1.4],[-1.75,.24,z]],{conduit:true,radius:.11}),
  ];
  const high=[];
  for(const lane of [-1.42,0,1.42]){
    const mid=lane===0,y=(mid?5.89:5.22)*g,ends=(mid?4.28:3.97)*g,laneZ=z+lane*g;
    high.push(route('Journey transmission span',[[ -.6+1.45*g,ends,laneZ],[3,y,laneZ],[6.35,y,laneZ],[9.9-1.45*g,ends,laneZ]],{sag:.28,radius:.035}));
  }
  const distribution=[];
  for(const side of [-1,1]){
    distribution.push(route('Journey distribution line',[[9.9+1.45*g,2.3*g,z+side*.62*g],[12.1,3.72*.62,z+side*.62*.62]],{sag:.16,radius:.035}));
  }
  const toTown=route('Town supply branch',[[12.1,2.3,z],[13.1,1.45,-3.4],[14.25,.35,-4.2]],{sag:.13,radius:.047});
  const toHome=route('Home supply branch',[[12.1,2.3,z],[11.15,1.2,1.6],[9.15,.25,4.75]],{sag:.1,radius:.047});
  const homeMeterPath=route('Closed home meter supply corridor',[[9.15,.15,4.75],[9.15,.15,8.1],[17.55,.15,8.1],[17.55,.15,7.44]],{conduit:true,radius:.09});
  // Cache samples for a single instanced mesh per route. No frame-loop geometry creation.
  const geo=new THREE.IcosahedronGeometry(1,1),mat=new THREE.MeshBasicMaterial({color:0xffd154});
  const dummy=new THREE.Object3D(),axis=new THREE.Vector3(0,1,0),pos=new THREE.Vector3(),dir=new THREE.Vector3();
  const makeMarkers=(name,paths,per)=>{
    const mesh=new THREE.InstancedMesh(geo,mat,paths.length*per);
    mesh.name=name;mesh.frustumCulled=false;mesh.raycast=()=>{};board.add(mesh);
    return {mesh,per,paths:paths.map(curve=>({points:Array.from({length:81},(_,i)=>curve.getPointAt(i/80)),tangents:Array.from({length:81},(_,i)=>curve.getTangentAt(i/80))}))};
  };
  const feeds=makeMarkers('Four source energy markers',inputs,6),transmit=makeMarkers('Journey transmission markers',high,9),
    distribute=makeMarkers('Journey distribution markers',distribution,4),city=makeMarkers('Town branch markers',[toTown],5),house=makeMarkers('Home branch markers',[toHome,homeMeterPath],5);
  let time=0,phase=0;
  function animate(set,level){
    set.mesh.visible=level>.025;
    for(let i=0;i<set.paths.length;i++)for(let j=0;j<set.per;j++){
      const p=(phase+j/set.per+i*.17)%1,idx=p*80,k=Math.floor(idx),f=idx-k,path=set.paths[i];
      pos.lerpVectors(path.points[k],path.points[k+1],f);dir.lerpVectors(path.tangents[k],path.tangents[k+1],f).normalize();
      dummy.position.copy(pos);dummy.quaternion.setFromUnitVectors(axis,dir);
      dummy.scale.set(.115,.24+.12*level,.115);dummy.updateMatrix();set.mesh.setMatrixAt(i*set.per+j,dummy.matrix);
    }
    set.mesh.instanceMatrix.needsUpdate=true;
  }
  function update(dt){
    const calm=reducedMotion();if(!calm){time=(time+dt)%S.cycle;phase=(phase+dt*.26)%1;}
    const fade=1-smooth(span(time,[25.4,27.8])),on=start=>calm?1:smooth(span(time,[start,start+1.25]))*fade;
    const supply=on(S.generation),highPower=on(S.transmission),local=on(S.distribution),townPower=on(S.town),homePower=on(S.home);
    const d=calm?0:dt;
    hydro.update(d,{gateOpen:on(.3),flow:on(.7),power:supply,immediate:calm});
    wind.update(d,{wind:on(.3),power:supply,immediate:calm});
    solar.update(d,{light:on(.3),power:supply,immediate:calm});
    steam.update(d,{heat:on(.2),flow:on(.8),power:supply,cooling:on(1.3),immediate:calm});
    up.mat.emissiveIntensity=2.5*supply;down.mat.emissiveIntensity=2.5*local;
    animate(feeds,supply);animate(transmit,highPower);animate(distribute,local);animate(city,townPower);animate(house,homePower);
    town.update(d,{street:townPower,buildings:townPower,trafficPower:townPower,pump:townPower,immediate:calm});
    const saved=calm?1:smooth(span(time,[S.saving,S.saving+1]));
    home.update(d,{meterPower:homePower,bedroom:homePower,living:homePower*(1-saved),kitchen:homePower,laundry:homePower,immediate:calm});
  }
  const scale=1.06/38;object.scale.setScalar(scale);
  createSoftShadow(THREE,object,{radius:[20.0,11.9],opacity:.56,y:.004/scale,name:'AR complete electricity journey shadow'});
  update(0);mergeColoredParts(THREE,object);
  object.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}});
  return {object,yaw:-.20,update};
}
