import { HOUSE_TIME } from '../stories/electricity/house-watch.js';
import { SAVING_TIME } from '../stories/electricity/saving-watch.js';
import { GRID_TIME } from '../stories/electricity/grid-watch.js';
import { TOWN_TIME } from '../stories/electricity/town-watch.js';
import { STEAM_TIME } from '../stories/electricity/steam-watch.js';
import { GENERATOR_TIME } from '../stories/electricity/generator-watch.js';
import { WIND_TIME } from '../stories/electricity/wind-watch.js';
import { SOLAR_TIME } from '../stories/electricity/solar-watch.js';
import { CITY_TIME } from '../stories/electricity/city-night-watch.js';
import { HYDRO_TIME } from '../stories/electricity/hydro-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/electricity/index.js';
import { CITY_INTRO,CITY_POSE,CITY_STEPS,CITY_CINEMATIC } from '../stories/electricity/city-night-scene.js';
import { nightCityGround } from '../stories/electricity/night-city.js';
import { HYDRO_INTRO, HYDRO_POSE, HYDRO_STEPS, HYDRO_CINEMATIC, hydroGround } from '../stories/electricity/hydro-scene.js';
import { WIND_INTRO, WIND_POSE, WIND_STEPS, WIND_CINEMATIC, windGround } from '../stories/electricity/wind-scene.js';
import { SOLAR_INTRO,SOLAR_POSE,SOLAR_STEPS,SOLAR_CINEMATIC,solarGround } from '../stories/electricity/solar-scene.js';
import { STEAM_INTRO,STEAM_POSE,STEAM_STEPS,STEAM_CINEMATIC,steamGround } from '../stories/electricity/steam-scene.js';
import { GENERATOR_INTRO,GENERATOR_POSE,GENERATOR_STEPS,GENERATOR_CINEMATIC,generatorGround } from '../stories/electricity/generator-scene.js';
import { GRID_INTRO,GRID_POSE,GRID_STEPS,GRID_CINEMATIC,gridGround } from '../stories/electricity/grid-scene.js';
import { TOWN_ROADS,townRoadClear } from '../stories/electricity/town-world.js';
import { SQUARE_HOME_ROOMS } from '../stories/electricity/house-model.js';
import { TOWN_INTRO,TOWN_POSE,TOWN_STEPS,TOWN_CINEMATIC,townGround } from '../stories/electricity/town-scene.js';
import { HOUSE_INTRO,HOUSE_POSE,HOUSE_STEPS,HOUSE_CINEMATIC,houseGround } from '../stories/electricity/house-scene.js';
import { SAVING_INTRO,SAVING_POSE,SAVING_CINEMATIC,savingGround } from '../stories/electricity/saving-scene.js';
import { SAVING_STEPS } from '../stories/electricity/saving-model.js';
import { createLumiAR } from '../stories/electricity/ar-lumi.js';
import { createSavingAR } from '../stories/electricity/ar-saving.js';
import { createHouseAR } from '../stories/electricity/ar-house.js';
import { createTownAR } from '../stories/electricity/ar-town.js';
import { createGridAR } from '../stories/electricity/ar-grid.js';
import { createGeneratorAR } from '../stories/electricity/ar-generator.js';
import { createSteamAR } from '../stories/electricity/ar-steam.js';
import { createSolarAR } from '../stories/electricity/ar-solar.js';
import { createWindAR } from '../stories/electricity/ar-wind.js';
import * as THREE from '../vendor/three.module.min.js';
import { createHydroAR } from '../stories/electricity/ar-hydro.js';
import { buildScene, checkCameraClearance, checkMergeSafety, checkScaleAndTempo, measureScene, measurePlace } from './helpers/story-checks.mjs';
import { adaptStoryFraming } from '../core/story-framing.js';
import { scoreNotes } from '../core/score.js';
import { MUSIC } from '../stories/electricity/music.js';

checkScaleAndTempo(story,{main:'niko',scenery:/^(lamp|fan|tv|gate|turbine|generator|village|wind-turbine|wind-generator|windsock|wind-station|solar-panel|solar-inverter|solar-lamp|steam-heat|steam-turbine|steam-generator|steam-condenser|generator-rotor|generator-stator|generator-drive|generator-meter|generator-lamp|grid-source|grid-stepup|grid-transmission|grid-stepdown|grid-distribution|grid-town|town-lamps|town-clinic|town-shop|town-home|town-traffic|town-fountain|home-meter|home-computer|home-desk-lamp|home-fridge|home-microwave|home-washer|saving-curtains|saving-display|city-shop|city-neon|city-billboard|city-streetlamp)$/,retap:true});
checkMergeSafety(story);
checkCameraClearance(story.id,[
  {name:'city blackout opening',plan:CITY_INTRO,ground:nightCityGround,pose:CITY_POSE,reach:34},
  {name:'city blackout demonstration',plan:CITY_CINEMATIC,ground:nightCityGround,pose:CITY_POSE,reach:34},
  {name:'hydro opening',plan:HYDRO_INTRO,ground:hydroGround,pose:HYDRO_POSE},
  {name:'hydro demonstration',plan:HYDRO_CINEMATIC,ground:hydroGround,pose:HYDRO_POSE},
  {name:'wind opening',plan:WIND_INTRO,ground:windGround,pose:WIND_POSE,reach:40},
  {name:'wind demonstration',plan:WIND_CINEMATIC,ground:windGround,pose:WIND_POSE},
  {name:'solar opening',plan:SOLAR_INTRO,ground:solarGround,pose:SOLAR_POSE,reach:36},
  {name:'solar demonstration',plan:SOLAR_CINEMATIC,ground:solarGround,pose:SOLAR_POSE},
  {name:'steam opening',plan:STEAM_INTRO,ground:steamGround,pose:STEAM_POSE,reach:55},
  {name:'steam demonstration',plan:STEAM_CINEMATIC,ground:steamGround,pose:STEAM_POSE,reach:55},
  {name:'generator opening',plan:GENERATOR_INTRO,ground:generatorGround,pose:GENERATOR_POSE,reach:52},
  {name:'generator demonstration',plan:GENERATOR_CINEMATIC,ground:generatorGround,pose:GENERATOR_POSE,reach:52},
  {name:'grid opening',plan:GRID_INTRO,ground:gridGround,pose:GRID_POSE,reach:52},
  {name:'grid demonstration',plan:GRID_CINEMATIC,ground:gridGround,pose:GRID_POSE,reach:46},
  {name:'town opening',plan:TOWN_INTRO,ground:townGround,pose:TOWN_POSE,reach:42},
  {name:'town demonstration',plan:TOWN_CINEMATIC,ground:townGround,pose:TOWN_POSE},
  {name:'home appliances opening',plan:HOUSE_INTRO,ground:houseGround,pose:HOUSE_POSE,reach:42},
  {name:'home appliances demonstration',plan:HOUSE_CINEMATIC,ground:houseGround,pose:HOUSE_POSE,reach:42},
  {name:'energy saving opening',plan:SAVING_INTRO,ground:savingGround,pose:SAVING_POSE},
  {name:'energy saving demonstration',plan:SAVING_CINEMATIC,ground:savingGround,pose:SAVING_POSE},
]);

test('Scene 1 opens in a bright city and ends in blackout with battery flashlights, replayable',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,0);
  const find=name=>scene.scene.getObjectByName(name);
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,CITY_TIME(Math.min(scriptTime,CITY_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  const bulb=find('City street light bulb'),billboard=find('Billboard screen'),light=find('Blackout street light');
  const torches=[1,2,3].map(i=>({object:find('Battery flashlight '+i),light:find('Battery flashlight light '+i),beam:find('Flashlight beam '+i)}));
  assert.equal(scene.tapTargets.filter(t=>t.id.startsWith('city-person-')).length,5);
  for(let replay=0;replay<2;replay++){
    scene.reset();scene.watch.start();scriptTime=filmTime=0;const start=find('Niko').position.x,pedStart=find('City pedestrian 1').position.x;run(1);
    assert.ok(find('Niko').position.x>start&&find('City pedestrian 1').position.x>pedStart);
    assert.ok(light.intensity>10&&bulb.material.emissiveIntensity>2);
    assert.ok(billboard.material.color.r>0);
    assert.ok(torches.every(t=>!t.object.visible&&t.light.intensity===0));
    run(4);assert.ok(light.intensity>10);
    run(2);assert.equal(light.intensity,0);assert.equal(bulb.material.emissiveIntensity,0);
    assert.equal(billboard.material.color.getHex(),0);assert.equal(find('Harboot app advertising logo').visible,false);
    assert.equal(find('Billboard animated accents').visible,false);
    assert.ok(find('Lumi').visible&&find('Night moon').visible);
    const lit=[];find('Downtown night district').traverse(node=>{if(node.material?.emissiveIntensity>0&&node.material.emissive?.getHex())lit.push(node.name);});
    assert.deepEqual(lit,[],'all mains-powered city emissive materials are dark');
    run(2);assert.ok(torches.every(t=>t.object.visible&&t.light.intensity>10&&t.beam.visible));
    run(CITY_STEPS.settle-9+.2);run(3);
    assert.equal(light.intensity,0);assert.equal(bulb.material.emissiveIntensity,0);
    assert.ok(torches.every(t=>t.light.intensity>10),'battery lights remain on after the cinematic');
  }
  scene.reset();
  const moonlight=scene.scene.children.find(n=>n.isHemisphereLight);
  assert.ok(moonlight.intensity>=.4&&moonlight.intensity<.55,'slightly brighter moonlight, not a powered lamp');
  const flies=find('Flying fireflies');
  assert.ok(flies.isInstancedMesh&&flies.count>=18);
  const flyMatrix=new THREE.Matrix4(),after=new THREE.Matrix4();
  flies.getMatrixAt(0,flyMatrix);run(.5);flies.getMatrixAt(0,after);
  assert.notDeepEqual(flyMatrix.elements,after.elements,'fireflies keep flying in the blackout');
  const hero=scene.tapTargets.find(t=>t.id==='niko');
  assert.equal(hero.cinematic(),CITY_CINEMATIC);hero.onTap({});run(2);
  assert.ok(light.intensity>10&&torches.every(t=>!t.object.visible));
  run(4.5);assert.equal(light.intensity,0);run(3.5);
  assert.ok(torches.every(t=>t.light.intensity>10));assert.equal(light.intensity,0);
  assert.equal(hero.cinematic(),null);hero.onTap({});run(3);
  assert.equal(hero.cinematic(),CITY_CINEMATIC);
  loader.unload();
});

test('Scene 1 has a large world, mobile budget, and a valid original score',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,0);
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700,JSON.stringify(budget));
  assert.ok(budget.triangles<=500000,JSON.stringify(budget));
  assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  assert.ok(scoreNotes(MUSIC['power-outage']).length>0);
  loader.unload();
});

test('Scene 2: water opens first, then the linked turbine and generator produce electricity, replayable',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,1);
  const find=name=>scene.scene.getObjectByName(name);
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,HYDRO_TIME(Math.min(scriptTime,HYDRO_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  const indicator=find('Generated electricity indicator'),wheel=find('Turbine runner'),shaft=find('Common drive shaft'),rotor=find('Generator rotor');
  for(let replay=0;replay<2;replay++){
    scene.reset();scene.watch.start();scriptTime=filmTime=0;run(1);
    assert.equal(wheel.rotation.x,0);
    assert.ok(indicator.material.emissiveIntensity<.01);
    run(2);assert.ok(find('Intake shutter').position.y>.2);
    run(2);assert.notEqual(wheel.rotation.x,0);
    assert.equal(wheel.rotation.x,rotor.rotation.x);
    assert.equal(wheel.rotation.x,shaft.rotation.x);
    assert.ok(indicator.material.emissiveIntensity<.01);
    run(HYDRO_STEPS.settle-5+.2);
    assert.ok(indicator.material.emissiveIntensity>2);
    assert.ok(find('Village window').material.emissiveIntensity>2);
    assert.equal(wheel.rotation.x,rotor.rotation.x);
  }
  scene.reset();
  const gate=scene.tapTargets.find(t=>t.id==='gate');
  assert.equal(gate.cinematic(),HYDRO_CINEMATIC);gate.onTap({});run(2);
  assert.ok(indicator.material.emissiveIntensity<.01);
  run(8);assert.ok(indicator.material.emissiveIntensity>2);
  assert.equal(gate.cinematic(),null);gate.onTap({});run(3);
  assert.equal(gate.cinematic(),HYDRO_CINEMATIC);
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  assert.ok(scoreNotes(MUSIC.hydropower).length>0);
  loader.unload();
});

test('Scene 2 AR: automatic turbine demonstration with a floor shadow',()=>{
  const {object,update}=createHydroAR({THREE});
  const find=name=>object.getObjectByName(name);
  const run=seconds=>{for(let i=0;i<seconds*60;i++)update(1/60);};
  run(6);
  assert.notEqual(find('Turbine runner').rotation.x,0);
  assert.equal(find('Turbine runner').rotation.x,find('Generator rotor').rotation.x);
  assert.ok(find('Generated electricity indicator').material.emissiveIntensity>1);
  assert.ok(find('AR hydropower shadow'));
  const bounds=new THREE.Box3().setFromObject(object,true);
  assert.ok(bounds.max.y<.5&&bounds.min.y>=-.01);
});

test('Scene 3: wind starts before the linked direct-drive generator, and the demonstration replays',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,2);
  const main=scene.scene.getObjectByName('Main wind turbine'),find=name=>main.getObjectByName(name);
  const blade=find('Wind blades'),shaft=find('Wind drive shaft'),rotor=find('Wind generator rotor'),indicator=find('Wind electricity indicator');
  const station=scene.scene.getObjectByName('Substation indicator');
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,WIND_TIME(Math.min(scriptTime,WIND_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  for(let replay=0;replay<2;replay++){
    scene.reset();scene.watch.start();scriptTime=filmTime=0;run(1);
    assert.equal(blade.rotation.z,0);
    assert.equal(indicator.material.emissiveIntensity,0);
    assert.equal(station.material.emissiveIntensity,0);
    run(4);assert.notEqual(blade.rotation.z,0);
    assert.equal(blade.rotation.z,shaft.rotation.z);assert.equal(blade.rotation.z,rotor.rotation.z);
    assert.equal(indicator.material.emissiveIntensity,0);
    run(WIND_STEPS.settle-5+.2);
    assert.ok(indicator.material.emissiveIntensity>2);
    assert.ok(station.material.emissiveIntensity>2);
  }
  scene.reset();
  const hub=scene.tapTargets.find(t=>t.id==='wind-turbine');
  assert.equal(hub.cinematic(),WIND_CINEMATIC);hub.onTap({});run(2);
  assert.ok(indicator.material.emissiveIntensity<.1);
  run(8);assert.ok(indicator.material.emissiveIntensity>2);
  assert.equal(hub.cinematic(),null);hub.onTap({});run(3);
  assert.equal(hub.cinematic(),WIND_CINEMATIC);
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  assert.ok(scoreNotes(MUSIC.windpower).length>0);
  loader.unload();
});

test('Scene 3 AR: a turning 3-blade model with linked rotor, shadow and reduced motion',()=>{
  const {object,update}=createWindAR({THREE});
  const find=name=>object.getObjectByName(name);
  for(let i=0;i<6*60;i++)update(1/60);
  assert.equal(find('Wind blades').children.filter(n=>n.name==='Wind blade').length,3);
  assert.notEqual(find('Wind blades').rotation.z,0);
  assert.equal(find('Wind blades').rotation.z,find('Wind generator rotor').rotation.z);
  assert.ok(find('Wind electricity indicator').material.emissiveIntensity>1);
  assert.ok(find('AR wind turbine shadow'));
  const bounds=new THREE.Box3().setFromObject(object,true);
  assert.ok(bounds.max.y<=.82&&bounds.min.y>=-.01);
  const calm=createWindAR({THREE,reducedMotion:()=>true});
  calm.update(1);
  assert.equal(calm.object.getObjectByName('Wind blades').rotation.z,0);
  assert.ok(calm.object.getObjectByName('Wind electricity indicator').material.emissiveIntensity>1);
});

test('Revised home, hydro and wind staging: transparent outline, moving currents and high viewpoint',()=>{
  const factories=story.load().sceneFactories;
  const home=buildScene(factories,9);
  const wire=home.scene.scene.getObjectByName('House roof, front wall and door wireframe');
  assert.ok(wire.isLineSegments&&wire.material.transparent);
  assert.ok(new THREE.Box3().setFromObject(wire).max.y>5);
  home.loader.unload();
  const hydro=buildScene(factories,1);
  const m=new THREE.Matrix4(),before=new THREE.Matrix4();
  for(const name of ['Flowing river foam','Reservoir surface currents','Spillway flowing water','Turbulent discharge foam']){
    const water=hydro.scene.scene.getObjectByName(name);
    assert.ok(water.isInstancedMesh);
    water.getMatrixAt(0,before);hydro.scene.update(.1);water.getMatrixAt(0,m);
    assert.notDeepEqual(m.elements,before.elements,name);
  }
  const find=name=>hydro.scene.scene.getObjectByName(name);
  const bounds=name=>new THREE.Box3().setFromObject(find(name),true);
  assert.ok(bounds('Integrated dam and powerhouse foundation').intersectsBox(bounds('Hydropower cutaway')));
  assert.ok(bounds('Integrated dam and powerhouse foundation').intersectsBox(bounds('Concrete dam')));
  assert.ok(bounds('Reservoir to turbine intake channel').intersectsBox(bounds('Hydropower cutaway')));
  assert.ok(bounds('Turbine outlet into river').intersectsBox(bounds('Hydropower cutaway')));
  assert.ok(bounds('Visitor viewing deck').max.x<bounds('Turbine outlet into river').min.x);
  hydro.scene.update(4);
  for(const name of ['Connected intake flowing water','Connected tailrace flowing water']){
    const current=find(name);assert.ok(current.visible);
    current.getMatrixAt(0,before);hydro.scene.update(.2);current.getMatrixAt(0,m);
    assert.notDeepEqual(m.elements,before.elements,name);
  }
  assert.ok(new THREE.Vector3(...HYDRO_POSE.position).distanceTo(new THREE.Vector3(...HYDRO_POSE.target))<10.5);
  hydro.loader.unload();
  const wind=buildScene(factories,2);
  const root=wind.scene.scene;
  assert.ok(root.getObjectByName('Main wind turbine').scale.x>=2.5);
  const deck=root.getObjectByName('Elevated turbine observation deck');
  assert.ok(deck.position.y>18);
  for(const name of ['Niko','Lumi'])assert.equal(root.getObjectByName(name).position.y,deck.position.y);
  assert.ok(Math.abs(WIND_POSE.target[1]-deck.position.y)<1.5);
  assert.ok(new THREE.Vector3(...WIND_POSE.position).distanceTo(new THREE.Vector3(...WIND_POSE.target))<6.5);
  wind.scene.reset();
  assert.equal(root.getObjectByName('Niko').position.y,deck.position.y);
  wind.loader.unload();
});

test('Enlarged wind deck, steam and generator exhibits, and square grid camera layout',()=>{
  const factories=story.load().sceneFactories;
  const wind=buildScene(factories,2),w=wind.scene.scene;
  w.updateMatrixWorld(true);
  const floor=w.getObjectByName('Observation deck solid floor'),deck=floor.parent;
  const floorBox=new THREE.Box3().setFromObject(floor,true);
  for(const name of ['Niko','Lumi']){
    const pos=w.getObjectByName(name).position;
    assert.ok(pos.x>floorBox.min.x+.5&&pos.x<floorBox.max.x-.5);
    assert.ok(pos.z>floorBox.min.z+.5&&pos.z<floorBox.max.z-.5);
    assert.ok(Math.abs(pos.y-floorBox.max.y)<.001);
  }
  const nacelle=new THREE.Box3().setFromObject(w.getObjectByName('Main wind turbine').getObjectByName('Wind nacelle'),true);
  assert.ok(floorBox.min.x>nacelle.max.x,'deck does not intersect the nacelle');
  assert.ok(Math.abs(WIND_POSE.target[0]-w.getObjectByName('Niko').position.x)<.1);
  assert.ok(deck.position.y>19);
  wind.loader.unload();
  for(const [i,name] of [[4,'Steam electricity cutaway'],[5,'Generator learning exhibit']]){
    const x=buildScene(factories,i),root=x.scene.scene.getObjectByName(name);
    assert.deepEqual(root.scale.toArray(),[2,2,2]);
    const char=x.scene.scene.getObjectByName('Niko');
    assert.equal(char.scale.x,1,'visitor stays at original scale');
    assert.ok(root.getObjectByName(i===4?'Copper winding detail':'Generator frame rib'));
    x.loader.unload();
  }
  for(const [pose,previous] of [[STEAM_POSE,[-10.8,13.6,23.6]],[GENERATOR_POSE,[-8.8,11.4,21]]]){
    const distance=p=>Math.hypot(...p.map((v,i)=>v-pose.target[i]));
    assert.ok(Math.abs(distance(pose.position)/distance(previous)-.7)<.001,'normal camera is 30% closer');
  }
  const grid=buildScene(factories,6),g=grid.scene.scene;
  const bounds=new THREE.Box3().setFromObject(g.getObjectByName('Electricity transmission and distribution exhibit'),true);
  const size=bounds.getSize(new THREE.Vector3());
  assert.ok(size.x/size.z>.8&&size.x/size.z<1.3,'exhibit has square footprint');
  const mid=g.getObjectByName('Niko').position.clone().add(g.getObjectByName('Lumi').position).multiplyScalar(.5);
  assert.equal(mid.x,GRID_POSE.target[0]);assert.equal(mid.z,GRID_POSE.target[2]);
  assert.ok(Math.hypot(...GRID_POSE.position.map((v,i)=>v-GRID_POSE.target[i]))<23);
  g.updateMatrixWorld(true);
  const centres=grid.scene.tapTargets.map(t=>new THREE.Box3().setFromObject(t.object,true).getCenter(new THREE.Vector3()));
  const corners=[[-13,0,-13],[-13,0,13],[13,0,-13],[13,0,13]].map(p=>new THREE.Vector3(...p));
  for(const aspect of [16/9,.61,9/19.5]){
    const {framing,distanceScale}=adaptStoryFraming(grid.scene.config.framing,aspect);
    for(let i=0;i<16;i++){
      const angle=i*Math.PI/8,camera=new THREE.PerspectiveCamera(framing.verticalFov,aspect,.1,240);
      const [,py,pz]=GRID_POSE.position,[tx,ty,tz]=GRID_POSE.target;
      camera.position.set(tx+pz*distanceScale*Math.sin(angle),ty+(py-ty)*distanceScale,tz+pz*distanceScale*Math.cos(angle));
      camera.lookAt(tx,ty,tz);camera.updateMatrixWorld();
      for(const p of centres){const projected=p.clone().project(camera);assert.ok(Math.abs(projected.x)<1&&Math.abs(projected.y)<1,'grid station centres remain in the orbit view');}
      if(aspect===.61){const xs=corners.map(p=>p.clone().project(camera).x);assert.ok((Math.max(...xs)-Math.min(...xs))/2>.85,'plaza dominates typical portrait view');}
    }
    for(const plan of [GRID_INTRO,GRID_CINEMATIC]){
      const stages=[[-10,6],[-10,0],[-7,-7.5],[4.5,-7.5],[10,-.5],[8,8],[0,9]];
      let last=-1;
      for(const [x,z] of stages){
        const i=plan.keys.findIndex((k,j)=>j>last&&Math.hypot(k.look[0]-x,k.look[2]-z)<.01&&Math.hypot(k.distance,k.height)<13);
        assert.ok(i>last,'close camera follows each energy transfer stage in order');last=i;
      }
    }
  }
  const wires=[];g.traverse(n=>{if(n.name==='High-voltage transmission cable'||n.name==='Local distribution cable')wires.push(n);});
  assert.equal(wires.length,20);
  assert.ok(wires.some(n=>{const p=n.geometry.parameters.path;return Math.abs(p.getPoint(0).z-p.getPoint(1).z)>4;}),'conductors wrap around square');
  grid.loader.unload();
});

test('Scene 4: sunlight, shade, electricity and lamp reactions replay without a turbine',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,3);
  const find=name=>scene.scene.getObjectByName(name);
  const lamp=find('Solar lamp bulb'),output=find('Solar inverter output'),cloud=find('Passing cloud'),rays=find('Sunlight travelling toward panels'),flow=find('Solar electrical flow');
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,SOLAR_TIME(Math.min(scriptTime,SOLAR_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  assert.ok(rays.isInstancedMesh&&flow.isInstancedMesh);
  assert.ok(!find('Turbine runner')&&!find('Wind blade hub'));
  assert.ok(scene.scene.children.filter(x=>x.name==='Solar panel rack').length>=20);
  for(let replay=0;replay<2;replay++){
    scene.reset();scene.watch.start();scriptTime=filmTime=0;run(1);
    const shaded=cloud.position.clone();
    assert.ok(lamp.material.emissiveIntensity<.5);
    assert.equal(output.material.emissiveIntensity,0);
    const before=new THREE.Matrix4(),after=new THREE.Matrix4();rays.getMatrixAt(0,before);run(.2);rays.getMatrixAt(0,after);
    assert.notDeepEqual(before.elements,after.elements);
    run(3.6);assert.ok(cloud.position.distanceTo(shaded)>10);
    assert.ok(lamp.material.emissiveIntensity<1);
    run(SOLAR_STEPS.settle-4.8+.2);
    assert.ok(lamp.material.emissiveIntensity>2.5);
    assert.ok(output.material.emissiveIntensity>2);
  }
  scene.reset();
  const panel=scene.tapTargets.find(t=>t.id==='solar-panel');
  assert.equal(panel.cinematic(),SOLAR_CINEMATIC);panel.onTap({});run(2.2);
  assert.ok(lamp.material.emissiveIntensity<.5);
  run(7.2);assert.ok(lamp.material.emissiveIntensity>2.4);
  const lampTap=scene.tapTargets.find(t=>t.id==='solar-lamp');
  lampTap.onTap({});run(1);assert.ok(lamp.material.emissiveIntensity<1);
  run(2.2);assert.ok(lamp.material.emissiveIntensity>2.4);
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});

test('Scene 4 AR: automatic PV model with electrical output, soft shadow and reduced motion',()=>{
  const {object,update}=createSolarAR({THREE});
  const find=name=>object.getObjectByName(name);
  assert.ok(find('AR solar panel shadow'));
  update(1);assert.ok(find('Solar lamp bulb').material.emissiveIntensity<.5);
  for(let i=0;i<6*60;i++)update(1/60);
  assert.ok(find('Solar lamp bulb').material.emissiveIntensity>2.4);
  assert.ok(find('Solar inverter output').material.emissiveIntensity>2);
  const bounds=new THREE.Box3().setFromObject(object,true);
  assert.ok(bounds.max.y<.85&&bounds.min.y>=-.01);
  const calm=createSolarAR({THREE,reducedMotion:()=>true});
  calm.update(1);assert.ok(calm.object.getObjectByName('Solar lamp bulb').material.emissiveIntensity>2.4);
});

test('Scene 5: heat, steam, turbine, electricity and water return follow a replayable cycle',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,4);
  const find=name=>scene.scene.getObjectByName(name);
  const heater=find('Steam heat indicator'),steam=find('Steam moving to turbine'),runner=find('Steam turbine runner'),shaft=find('Steam common drive shaft'),rotor=find('Steam generator rotor'),indicator=find('Steam electricity indicator'),lamp=find('Steam exhibit lamp'),water=find('Condensed water returning');
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,STEAM_TIME(Math.min(scriptTime,STEAM_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  assert.ok(find('Cooling tower water mist').isInstancedMesh);
  for(let replay=0;replay<2;replay++){
    scene.reset();scene.watch.start();scriptTime=filmTime=0;run(1);
    assert.equal(heater.material.emissiveIntensity,0);assert.equal(runner.rotation.x,0);
    assert.equal(indicator.material.emissiveIntensity,0);assert.equal(steam.visible,false);
    run(1.7);assert.ok(heater.material.emissiveIntensity>2);
    assert.equal(runner.rotation.x,0);assert.equal(steam.visible,false);
    run(2.3);assert.ok(steam.visible);assert.notEqual(runner.rotation.x,0);
    assert.equal(runner.rotation.x,shaft.rotation.x);assert.equal(runner.rotation.x,rotor.rotation.x);
    assert.equal(indicator.material.emissiveIntensity,0);assert.equal(water.visible,false);
    const before=new THREE.Matrix4(),after=new THREE.Matrix4();
    steam.getMatrixAt(0,before);run(.1);steam.getMatrixAt(0,after);
    assert.notDeepEqual(before.elements,after.elements);
    run(STEAM_STEPS.settle-5.1+.2);
    assert.ok(indicator.material.emissiveIntensity>2.5&&lamp.material.emissiveIntensity>2.4);
    assert.ok(water.visible);
  }
  scene.reset();
  const heat=scene.tapTargets.find(t=>t.id==='steam-heat');
  assert.equal(heat.cinematic(),STEAM_CINEMATIC);heat.onTap({});run(1.9);
  assert.ok(indicator.material.emissiveIntensity<.1);
  run(8.1);assert.ok(indicator.material.emissiveIntensity>2.5);
  const condenser=scene.tapTargets.find(t=>t.id==='steam-condenser');
  condenser.onTap({});run(1);assert.ok(water.visible);
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});

test('Scene 5 AR: automatic steam cycle, synchronous rotation, water return and shadow',()=>{
  const {object,update}=createSteamAR({THREE});
  const find=name=>object.getObjectByName(name);
  assert.ok(find('AR steam station shadow'));update(1);
  assert.equal(find('Steam turbine runner').rotation.x,0);
  for(let i=0;i<9*60;i++)update(1/60);
  assert.notEqual(find('Steam turbine runner').rotation.x,0);
  assert.equal(find('Steam turbine runner').rotation.x,find('Steam generator rotor').rotation.x);
  assert.ok(find('Steam electricity indicator').material.emissiveIntensity>2.5);
  assert.ok(find('Condensed water returning').visible);
  const bounds=new THREE.Box3().setFromObject(object,true);
  assert.ok(bounds.max.y<.55&&bounds.min.y>=-.01);
  const calm=createSteamAR({THREE,reducedMotion:()=>true});calm.update(1);
  assert.equal(calm.object.getObjectByName('Steam turbine runner').rotation.x,0);
  assert.ok(calm.object.getObjectByName('Steam electricity indicator').material.emissiveIntensity>2.5);
});

test('Scene 6: stationary coils, rotating magnet, alternating voltage and speed-dependent output',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,5);
  const find=name=>scene.scene.getObjectByName(name);
  const rotor=find('Generator magnet rotor'),shaft=find('Generator drive shaft'),wheel=find('Generator drive wheel'),stator=find('Fixed generator stator'),field=find('Rotating magnetic field lines'),trace=find('Generator alternating voltage waveform'),lamp=find('Generator lamp bulb'),out=find('Generator output indicator');
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,GENERATOR_TIME(Math.min(scriptTime,GENERATOR_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  const amplitude=()=>{const p=trace.geometry.attributes.position;let lo=Infinity,hi=-Infinity;for(let i=0;i<p.count;i++){lo=Math.min(lo,p.getY(i));hi=Math.max(hi,p.getY(i));}return hi-lo;};
  const initial=stator.rotation.z;
  assert.equal(stator.children.filter(x=>x.name==='Generator fixed copper coil').length,8);
  assert.equal(field.parent,rotor);
  assert.ok(find('Red magnet pole')&&find('Blue magnet pole'));
  for(let replay=0;replay<2;replay++){
    scene.reset();scene.watch.start();scriptTime=filmTime=0;run(1.5);
    assert.equal(rotor.rotation.z,0);assert.equal(lamp.material.emissiveIntensity,0);
    assert.equal(amplitude(),0);assert.ok(field.visible);
    run(3.9);
    const slow=lamp.material.emissiveIntensity,smallWave=amplitude();
    assert.ok(slow>0&&slow<1.4);assert.ok(smallWave>.2);
    assert.notEqual(rotor.rotation.z,0);assert.equal(rotor.rotation.z,shaft.rotation.z);assert.equal(rotor.rotation.z,wheel.rotation.z);
    run(GENERATOR_STEPS.settle-5.4+.2);
    assert.ok(lamp.material.emissiveIntensity>1.8);
    assert.ok(amplitude()>smallWave);
    assert.equal(stator.rotation.z,initial);
  }
  scene.reset();
  const rotorTap=scene.tapTargets.find(t=>t.id==='generator-rotor');
  assert.equal(rotorTap.cinematic(),GENERATOR_CINEMATIC);rotorTap.onTap({});run(1.8);
  assert.ok(lamp.material.emissiveIntensity<.1);assert.ok(amplitude()<.04);
  run(8);assert.ok(lamp.material.emissiveIntensity>1.8);
  const driveTap=scene.tapTargets.find(t=>t.id==='generator-drive');
  driveTap.onTap({});run(1.1);assert.ok(lamp.material.emissiveIntensity>2.5);
  run(2.3);
  const lampTap=scene.tapTargets.find(t=>t.id==='generator-lamp');
  lampTap.onTap({});run(1);
  assert.ok(lamp.material.emissiveIntensity<.5&&out.material.emissiveIntensity>1.7);
  run(3);assert.ok(lamp.material.emissiveIntensity>1.8);
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});

test('Scene 6 AR: automatic generator shows linked rotation, voltage and floor shadow',()=>{
  const {object,update}=createGeneratorAR({THREE});
  const find=name=>object.getObjectByName(name);
  assert.ok(find('AR generator shadow'));
  update(.4);assert.equal(find('Generator magnet rotor').rotation.z,0);
  for(let i=0;i<9*60;i++)update(1/60);
  assert.notEqual(find('Generator magnet rotor').rotation.z,0);
  assert.equal(find('Generator magnet rotor').rotation.z,find('Generator drive shaft').rotation.z);
  assert.ok(find('Generator output indicator').material.emissiveIntensity>2);
  const bounds=new THREE.Box3().setFromObject(object,true);
  assert.ok(bounds.max.y<.65&&bounds.min.y>=-.01);
  const calm=createGeneratorAR({THREE,reducedMotion:()=>true});calm.update(1);
  assert.equal(calm.object.getObjectByName('Generator magnet rotor').rotation.z,0);
  assert.ok(calm.object.getObjectByName('Generator output indicator').material.emissiveIntensity>2);
});

test('Scene 7: station, high-voltage transmission, step-down, distribution and town light in sequence',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,6);
  const find=name=>scene.scene.getObjectByName(name);
  const source=find('Power station supply indicator'),up=find('Step-up transformer indicator'),high=find('Transmission energy markers'),down=find('Step-down transformer indicator'),low=find('Distribution energy markers'),town=find('Grid town window');
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,GRID_TIME(Math.min(scriptTime,GRID_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  assert.ok(high.isInstancedMesh&&low.isInstancedMesh);
  assert.ok(find('Main transmission tower')&&find('Local distribution pole'));
  assert.ok(find('High-voltage transmission cable')&&find('Local distribution cable'));
  for(let replay=0;replay<2;replay++){
    scene.reset();scene.watch.start();scriptTime=filmTime=0;run(.7);assert.equal(source.material.emissiveIntensity,0);assert.equal(high.visible,false);
    run(1.7);assert.ok(source.material.emissiveIntensity>2.3);assert.equal(up.material.emissiveIntensity,0);
    run(2.0);assert.ok(high.visible&&up.material.emissiveIntensity>2.1);assert.equal(low.visible,false);
    const before=new THREE.Matrix4(),after=new THREE.Matrix4();high.getMatrixAt(0,before);run(.15);high.getMatrixAt(0,after);
    assert.notDeepEqual(before.elements,after.elements);
    for(let i=0;i<high.count;i++){high.getMatrixAt(i,after);assert.ok(after.elements.every(Number.isFinite));}
    run(3.2);assert.ok(low.visible&&down.material.emissiveIntensity>2.1);
    assert.equal(town.material.emissiveIntensity,0);
    run(GRID_STEPS.settle-7.75+.15);assert.ok(town.material.emissiveIntensity>2.6);
  }
  scene.reset();
  const tower=scene.tapTargets.find(t=>t.id==='grid-transmission');
  assert.equal(tower.cinematic(),GRID_CINEMATIC);tower.onTap({});run(1.3);
  assert.ok(town.material.emissiveIntensity<.02);
  run(10.1);assert.ok(town.material.emissiveIntensity>2.6);
  const stepDown=scene.tapTargets.find(t=>t.id==='grid-stepdown');stepDown.onTap({});run(1);
  assert.ok(town.material.emissiveIntensity<1.8&&source.material.emissiveIntensity>2.4);
  run(3);assert.ok(town.material.emissiveIntensity>2.6);
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});

test('Scene 7 AR: automatic entire grid journey with floor shadow and reduced motion',()=>{
  const {object,update}=createGridAR({THREE});
  const find=name=>object.getObjectByName(name);
  assert.ok(find('AR electricity grid shadow'));update(.5);
  assert.equal(find('Transmission energy markers').visible,false);
  for(let i=0;i<10*60;i++)update(1/60);
  assert.ok(find('Transmission energy markers').visible);
  assert.ok(find('Distribution energy markers').visible);
  assert.ok(find('Grid town window').material.emissiveIntensity>2.5);
  const bounds=new THREE.Box3().setFromObject(object,true);
  assert.ok(bounds.max.y<.25&&bounds.min.y>=-.01);
  const calm=createGridAR({THREE,reducedMotion:()=>true});calm.update(1);
  assert.ok(calm.object.getObjectByName('Grid town window').material.emissiveIntensity>2.5);
});

test('Scene 8: street lights, buildings, traffic and fountain turn on in order and replay',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,7);
  const find=name=>scene.scene.getObjectByName(name);
  const street=find('Town street lamp bulb'),shop=find('Town shop window'),clinic=find('Town clinic window'),home=find('Town home window'),distant=find('Distant town window'),jets=find('Powered fountain water jets'),car=find('Moving town car east'),green=find('Traffic green lamp');
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,TOWN_TIME(Math.min(scriptTime,TOWN_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  for(let replay=0;replay<2;replay++){
    scene.reset();scene.watch.start();scriptTime=filmTime=0;run(1);
    assert.equal(street.material.emissiveIntensity,0);assert.equal(shop.material.emissiveIntensity,0);assert.equal(green.material.emissiveIntensity,0);assert.equal(jets.visible,false);
    const carX=car.position.x;
    run(2.1);assert.ok(street.material.emissiveIntensity>2.5);assert.equal(shop.material.emissiveIntensity,0);assert.equal(car.position.x,carX);
    run(1.7);assert.ok(shop.material.emissiveIntensity>2.5&&clinic.material.emissiveIntensity>2&&home.material.emissiveIntensity>2);
    assert.ok(distant.material.emissiveIntensity>1.8);assert.equal(green.material.emissiveIntensity,0);
    run(1.8);assert.ok(green.material.emissiveIntensity>2);assert.notEqual(car.position.x,carX);assert.equal(jets.visible,false);
    run(2.1);assert.ok(jets.visible);
    const before=new THREE.Matrix4(),after=new THREE.Matrix4();jets.getMatrixAt(0,before);run(.1);jets.getMatrixAt(0,after);assert.notDeepEqual(before.elements,after.elements);
    run(TOWN_STEPS.settle-8.8+.2);assert.ok(street.material.emissiveIntensity>2.8);
  }
  scene.reset();
  const lamps=scene.tapTargets.find(t=>t.id==='town-lamps');
  assert.equal(lamps.cinematic(),TOWN_CINEMATIC);lamps.onTap({});run(1.3);
  assert.ok(street.material.emissiveIntensity<.02);assert.ok(shop.material.emissiveIntensity<.02);
  run(8.9);assert.ok(street.material.emissiveIntensity>2.8&&shop.material.emissiveIntensity>2.6);
  const tap=scene.tapTargets.find(t=>t.id==='town-shop');tap.onTap({});run(1);
  assert.ok(shop.material.emissiveIntensity<.8&&clinic.material.emissiveIntensity>2.4);
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});

test('Scene 8: same midnight sky as Scene 1, lit residential windows and unobstructed roads',()=>{
  const factories=story.load().sceneFactories;
  const night=buildScene(factories,0),town=buildScene(factories,7);
  const sky=s=>s.scene.scene.getObjectByName('Sky dome').geometry.attributes.color.array;
  assert.deepEqual(sky(night),sky(town));
  const {scene}=town,root=scene.scene;root.updateMatrixWorld(true);
  const houses=root.getObjectByName('Residential neighbourhoods');
  assert.ok(houses.children.length>=20);
  const windows=[];
  for(const h of houses.children){
    const b=new THREE.Box3().setFromObject(h,true);
    for(const road of TOWN_ROADS)assert.ok(b.max.x<road.x-road.w/2||b.min.x>road.x+road.w/2||
      b.max.z<road.z-road.d/2||b.min.z>road.z+road.d/2,'house footprint including roof stays off the road');
    const panes=h.children.filter(n=>n.name==='Residential glowing window');
    assert.equal(panes.length,8);windows.push(...panes);
  }
  const trees=root.getObjectByName('Town surrounding streets').userData.treeLots;
  assert.ok(trees.length>40);
  for(const [x,z,margin] of trees)assert.ok(townRoadClear(x,z,margin));
  assert.ok(windows.every(w=>w.material.emissiveIntensity>2.2),'settled Play opens with the town lit');
  const moonlight=root.children.find(n=>n.isHemisphereLight);
  assert.ok(moonlight.intensity<.8,'night remains dark enough for emissive windows');
  town.loader.unload();night.loader.unload();
});

test('Scene 8: traffic signals agree, never show crossing greens, and approaching cars stop at red',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,7);
  const root=scene.scene,signals=root.getObjectByName('Town traffic signals').children.filter(n=>n.name==='Traffic signal pole');
  const light=(i,color)=>signals[i].getObjectByName('Traffic '+color+' lamp').material.emissiveIntensity;
  const car=root.getObjectByName('Moving town car east');
  let last=car.position.x,sawStop=false,sawGreen=false;
  for(let i=0;i<60*50;i++){
    scene.update(1/60);
    const main=light(0,'green')>1,secondary=light(2,'green')>1;
    assert.equal(main,light(1,'green')>1);
    assert.ok(!(main&&secondary));
    if(light(0,'red')>2&&Math.abs(car.position.x-2.95)<.12&&Math.abs(car.position.x-last)<.001)sawStop=true;
    if(main)sawGreen=true;
    last=car.position.x;
  }
  assert.ok(sawGreen&&sawStop,'car must visibly wait before crossing when red');
  loader.unload();
});

test('Scene 8 AR: town automatically lights up, fountain starts and traffic works',()=>{
  const {object,update}=createTownAR({THREE});
  const find=name=>object.getObjectByName(name);
  assert.ok(find('AR town shadow'));update(.4);
  assert.equal(find('Town street lamp bulb').material.emissiveIntensity,0);
  for(let i=0;i<10*60;i++)update(1/60);
  assert.ok(find('Town street lamp bulb').material.emissiveIntensity>2.8);
  assert.ok(find('Town home window').material.emissiveIntensity>2.4&&find('Powered fountain water jets').visible);
  const bounds=new THREE.Box3().setFromObject(object,true);
  assert.ok(bounds.max.y<.30&&bounds.min.y>=-.01);
  const calm=createTownAR({THREE,reducedMotion:()=>true});calm.update(1);
  assert.ok(calm.object.getObjectByName('Town street lamp bulb').material.emissiveIntensity>2.8);
});


test('Scene 9: appliances start in sequence, replay and respond to taps',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,8);
  const find=name=>scene.scene.getObjectByName(name);
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,HOUSE_TIME(Math.min(scriptTime,HOUSE_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  for(let replay=0;replay<2;replay++){
    scene.reset();scene.watch.start();scriptTime=filmTime=0;run(2);
    assert.ok(find('Home meter display').material.emissiveIntensity>1);
    assert.equal(find('Washing drum').rotation.z,0);
    assert.equal(find('Room lamp light').intensity,0);
    run(4);assert.ok(find('Laptop screen').material.emissiveIntensity>1);
    assert.ok(find('Room lamp light').intensity>10);
    run(3);assert.ok(find('Refrigerator door').rotation.y>.5);
    assert.notEqual(find('Microwave turntable').rotation.y,0);
    run(HOUSE_STEPS.settle-9+.2);
    assert.notEqual(find('Washing drum').rotation.z,0);
    assert.equal(find('Refrigerator door').rotation.y,0);
  }
  scene.reset();
  const tap=id=>scene.tapTargets.find(t=>t.id===id).onTap({});
  tap('home-fridge');run(1);assert.ok(find('Refrigerator door').rotation.y>.5);
  run(3);assert.equal(find('Refrigerator door').rotation.y,0);
  tap('lamp');run(1);assert.ok(find('Room lamp light').intensity<5);
  run(3);assert.ok(find('Room lamp light').intensity>10);
  const hero=scene.tapTargets.find(t=>t.id==='niko');
  assert.equal(hero.cinematic(),HOUSE_CINEMATIC);hero.onTap({});run(2);
  assert.equal(find('Room lamp light').intensity,0);run(11);
  assert.ok(find('Room lamp light').intensity>10);
  assert.ok(find('Home roof, walls and doors wireframe'));
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});

test('Scene 9: square four-sided home, full central orbit, lit fridge only when open',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,8);
  const root=scene.scene,find=n=>root.getObjectByName(n),house=find('Four room square dollhouse');
  root.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(house,true),size=b.getSize(new THREE.Vector3());
  assert.ok(Math.abs(size.x-size.z)<.01);
  const quadrants=SQUARE_HOME_ROOMS.map(r=>find(r.name+' quadrant'));
  assert.equal(quadrants.length,4);
  assert.equal(new Set(quadrants.map(r=>Math.round(r.rotation.y/(Math.PI/2)))).size,4);
  for(const q of quadrants)assert.ok(Math.abs(q.position.x)>4&&Math.abs(q.position.z)>4);
  assert.equal(scene.config.turnLimit,undefined);
  assert.equal(scene.config.turnRange,undefined);
  const mid=find('Niko').position.clone().add(find('Lumi').position).multiplyScalar(.5);
  assert.equal(scene.target[0],mid.x);assert.equal(scene.target[2],mid.z);
  // Normal view stays centred and closer, while individual cinematic shots
  // intentionally crop the outer wireframe to feature the active room.
  assert.ok(Math.hypot(...scene.position.map((v,i)=>v-scene.target[i]))<21);
  const centres=scene.tapTargets.map(t=>new THREE.Box3().setFromObject(t.object,true).getCenter(new THREE.Vector3()));
  const roomCentres=quadrants.map(q=>q.getWorldPosition(new THREE.Vector3()));
  const floorCorners=[[-8.52,0,-8.52],[-8.52,0,8.52],[8.52,0,-8.52],[8.52,0,8.52]].map(p=>new THREE.Vector3(...p));
  for(const aspect of [16/9,.61,9/19.5]){
    const {framing,distanceScale}=adaptStoryFraming(scene.config.framing,aspect);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,camera=new THREE.PerspectiveCamera(framing.verticalFov,aspect,.1,240);
      const [,py,pz]=scene.position,[tx,ty,tz]=scene.target;
      camera.position.set(tx+pz*distanceScale*Math.sin(a),ty+(py-ty)*distanceScale,tz+pz*distanceScale*Math.cos(a));
      camera.lookAt(tx,ty,tz);camera.updateMatrixWorld();
      for(const p of [...centres,...roomCentres]){
        const v=p.clone().project(camera);assert.ok(Math.abs(v.x)<1&&Math.abs(v.y)<1,'all rooms and appliance centres remain in view');
      }
      if(aspect===.61){
        const xs=floorCorners.map(p=>p.clone().project(camera).x);
        assert.ok((Math.max(...xs)-Math.min(...xs))/2>.65,'house occupies at least 65% of typical phone width');
      }
    }
    for(const plan of [HOUSE_INTRO,HOUSE_CINEMATIC]){
      const closeKeys=plan.keys.filter(k=>k.distance<8);
      assert.equal(closeKeys.length,4);
      for(const [i,k] of closeKeys.entries()){
        const [x,y,z]=k.look;
        assert.ok(Math.hypot(x-roomCentres[i].x,z-roomCentres[i].z)<2,'close-up aimed inside its own room');
        assert.ok(Math.hypot(k.distance,k.height)<8,'distinct close-up distance');
        const cam=new THREE.PerspectiveCamera(framing.verticalFov,aspect,.1,240);
        cam.position.set(x+Math.sin(k.angle)*k.distance*distanceScale,y+k.height*distanceScale,z+Math.cos(k.angle)*k.distance*distanceScale);
        cam.lookAt(...k.look);cam.updateMatrixWorld();
        for(const object of scene.tapTargets.filter(t=>t.object.parent?.parent===quadrants[i])){
          const v=new THREE.Box3().setFromObject(object.object,true).getCenter(new THREE.Vector3()).project(cam);
          assert.ok(Math.abs(v.x)<.95&&Math.abs(v.y)<.95,object.id+' visible in cinematic close-up');
        }
      }
    }
  }
  for(const [id,room] of [['home-computer',0],['lamp',1],['home-fridge',2],['home-washer',3]]){
    const object=scene.tapTargets.find(t=>t.id===id).object;
    assert.equal(object.parent.parent,quadrants[room]);
  }
  const bulb=find('Refrigerator interior bulb'),light=find('Refrigerator interior light'),door=find('Refrigerator door');
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,HOUSE_TIME(Math.min(scriptTime,HOUSE_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  assert.equal(bulb.material.emissiveIntensity,0);assert.equal(light.intensity,0);
  scene.watch.start();run(9);assert.ok(door.rotation.y>.5&&bulb.material.emissiveIntensity>2&&light.intensity>2);
  run(5.3);assert.equal(door.rotation.y,0);assert.equal(bulb.material.emissiveIntensity,0);assert.equal(light.intensity,0);
  scene.reset();scene.tapTargets.find(t=>t.id==='home-fridge').onTap({});run(1);
  assert.ok(door.rotation.y>.5&&bulb.material.emissiveIntensity>2&&light.intensity>2);
  run(3);assert.equal(bulb.material.emissiveIntensity,0);assert.equal(light.intensity,0);
  loader.unload();
});

test('Scene 9 AR: working appliances, floor shadow and reduced motion',()=>{
  const {object,update}=createHouseAR({THREE});
  const find=name=>object.getObjectByName(name);
  for(let i=0;i<12*60;i++)update(1/60);
  assert.notEqual(find('Washing drum').rotation.z,0);
  assert.notEqual(find('Microwave turntable').rotation.y,0);
  assert.ok(find('Home meter display').material.emissiveIntensity>1);
  assert.ok(find('AR home electricity shadow'));
  const bounds=new THREE.Box3().setFromObject(object,true);
  assert.ok(bounds.max.y<.4&&bounds.min.y>=-.01);
  const calm=createHouseAR({THREE,reducedMotion:()=>true});calm.update(1);
  assert.equal(calm.object.getObjectByName('Washing drum').rotation.z,0);
  assert.ok(calm.object.getObjectByName('Home meter display').material.emissiveIntensity>1);
});


test('Scene 10: daylight, persistent appliance switches, demand display and replay',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,9);
  const find=name=>scene.scene.getObjectByName(name);
  let scriptTime=0,filmTime=0;
  const run=seconds=>{if(scene.watch.playing){scriptTime+=seconds;const end=Math.min(69.98,SAVING_TIME(Math.min(scriptTime,SAVING_STEPS.settle)));while(filmTime<end-1e-6){scene.watch.update(1/60);scene.update(1/60);filmTime+=1/60;}}else for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  const lamp=find('Room lamp light'),screen=find('Television picture'),rotor=find('Fan rotor'),curtain=find('Curtain panel'),meter=id=>find('Usage indicator '+id).material.emissiveIntensity;
  for(let replay=0;replay<2;replay++){
    scene.reset();scene.watch.start();scriptTime=filmTime=0;run(1);
    assert.ok(lamp.intensity>10&&screen.visible&&meter('fan')>1);
    assert.equal(curtain.scale.x,1);
    run(2);assert.ok(curtain.scale.x<.4);assert.ok(lamp.intensity>10);
    run(2);assert.equal(lamp.intensity,0);assert.ok(screen.visible);assert.equal(meter('lamp'),0);
    run(2);assert.equal(screen.visible,false);assert.ok(meter('fan')>1);
    run(SAVING_STEPS.settle-7+.2);
    assert.equal(meter('fan'),0);assert.ok(find('Energy saving leaf indicator').material.emissiveIntensity>1.5);
    const phase=rotor.rotation.z;run(.4);assert.equal(rotor.rotation.z,phase);
  }
  scene.reset();
  const tap=id=>scene.tapTargets.find(t=>t.id===id).onTap({});
  tap('lamp');run(4);assert.ok(lamp.intensity>10&&meter('lamp')>1);
  tap('lamp');run(4);assert.equal(lamp.intensity,0);
  tap('fan');run(3);const phase=rotor.rotation.z;run(.2);assert.notEqual(rotor.rotation.z,phase);
  tap('fan');run(3);assert.equal(meter('fan'),0);
  tap('saving-curtains');run(2);assert.equal(curtain.scale.x,1);
  tap('saving-curtains');run(2);assert.ok(curtain.scale.x<.4);
  const hero=scene.tapTargets.find(t=>t.id==='niko');
  assert.equal(hero.cinematic(),SAVING_CINEMATIC);hero.onTap({});run(1);assert.ok(lamp.intensity>10);
  run(11);assert.equal(lamp.intensity,0);
  scene.reset();run(7);tap('tv');run(7);assert.equal(screen.visible,true); // Play switches persist
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});
test('Scene 10 AR: automatic energy saving cycle and reduced motion',()=>{
  const {object,update}=createSavingAR({THREE});
  const find=name=>object.getObjectByName(name),run=seconds=>{for(let i=0;i<seconds*60;i++)update(1/60);};
  run(1);assert.notEqual(find('Fan rotor').rotation.z,0);assert.ok(find('Television picture').visible);
  run(11);assert.equal(find('Television picture').visible,false);assert.ok(find('Curtain panel').scale.x<.4);
  assert.ok(find('Energy saving leaf indicator').material.emissiveIntensity>1.5);
  assert.ok(find('AR saving energy shadow'));
  const bounds=new THREE.Box3().setFromObject(object,true);assert.ok(bounds.max.y<.5&&bounds.min.y>=-.01);
  run(5);assert.ok(find('Television picture').visible);
  const calm=createSavingAR({THREE,reducedMotion:()=>true});calm.update(1);
  assert.equal(calm.object.getObjectByName('Fan rotor').rotation.z,0);
  assert.ok(calm.object.getObjectByName('Energy saving leaf indicator').material.emissiveIntensity>1.5);
});


test('Scenes 2–6 and 11: registered AR models and complete reading page',()=>{
  assert.equal(story.scenes.length,11);
  assert.equal(story.scenes.filter(s=>s.kind==='reading').length,1);
  assert.deepEqual(Object.keys(story.arModels),['hydropower','windpower','solarpower','steampower','generator','full-story']);
  for(const [id,model] of Object.entries({hydropower:createHydroAR,windpower:createWindAR,solarpower:createSolarAR,steampower:createSteamAR,generator:createGeneratorAR})){
    assert.equal(story.arModels[id],model);
    assert.ok(story.arText[id].place&&story.translations.id.ar[id].place);
  }
  for(const id of ['power-outage','powerlines','townpower','homepower','saving-energy'])assert.equal(story.arModels[id],undefined,id);
  assert.equal(story.arModels['full-story'],createLumiAR);
  const {loader,scene}=buildScene(story.load().sceneFactories,10);
  assert.equal(scene.id,'full-story');
  assert.equal(scene.reading.sections.length,6);assert.equal(scene.reading.facts.length,5);
  assert.ok(scene.reading.sources.every(s=>s.url.startsWith('https://')));
  assert.equal(story.translations.id.reading.sections.length,scene.reading.sections.length);
  loader.unload();
});

test('Complete Story AR: detailed Lumi alone, idle, persistent on/off and hit-tested interaction',()=>{
  let sounds=0;
  const {object,update,tap}=createLumiAR({THREE,audio:{playCue(){sounds++;}}});
  const find=n=>object.getObjectByName(n),run=seconds=>{for(let i=0;i<Math.round(seconds*60);i++)update(1/60);};
  const head=find('Lumi head'),body=find('Lumi body'),shoulder=find('Lumi shoulder 1');
  const indicators=[];
  object.traverse(n=>{if(n.isMesh&&n.material?.emissive?.getHex())indicators.push(n);});
  assert.ok(indicators.length>=15);
  for(const name of ['Lumi neon body strip','Lumi neon side strip','Lumi rear battery LED','Lumi helmet LED','Lumi chest power panel','Lumi dark visor','Lumi battery housing','Lumi hand'])assert.ok(find(name),name);
  assert.ok(indicators.every(n=>n.material.emissiveIntensity>0));
  assert.deepEqual(object.children.map(n=>n.name),['Lumi','AR Lumi shadow']);
  const initial=head.rotation.toArray(),armInitial=shoulder.rotation.z;
  run(3.2);
  assert.notDeepEqual(head.rotation.toArray(),initial);
  assert.ok(Math.abs(shoulder.rotation.z-armInitial)>.8,'friendly wave during idle');
  assert.ok(body.position.y>=0);
  const budget=measureScene(object);
  assert.ok(budget.meshes<100&&budget.triangles<50000&&budget.lights===0,JSON.stringify(budget));
  object.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(object,true);
  assert.ok(bounds.min.y>=-.01&&bounds.max.y>.35&&bounds.max.y<.5&&bounds.max.x-bounds.min.x<.6);
  const good=new THREE.Raycaster(new THREE.Vector3(0,.22,1),new THREE.Vector3(0,0,-1));
  const miss=new THREE.Raycaster(new THREE.Vector3(1,.22,1),new THREE.Vector3(0,0,-1));
  assert.equal(tap(miss),false);assert.equal(sounds,0);
  assert.equal(tap(good),true);assert.equal(sounds,1);
  assert.ok(indicators.every(n=>n.material.emissiveIntensity===0),'all indicator LEDs are off');
  const still=[...head.rotation.toArray(),body.position.y,shoulder.rotation.z];
  run(9);assert.deepEqual([...head.rotation.toArray(),body.position.y,shoulder.rotation.z],still);
  assert.ok(find('Lumi').visible,'the switched-off robot stays visible and tappable');
  assert.equal(tap(good),true);assert.equal(sounds,2);
  assert.ok(indicators.every(n=>n.material.emissiveIntensity>0),'all lights turn back on');
  run(1);assert.notDeepEqual([...head.rotation.toArray(),body.position.y,shoulder.rotation.z],still);
  // Ray picking also follows a placed, reoriented and resized AR object.
  object.position.set(2,0,-1);object.rotation.y=.9;object.scale.multiplyScalar(1.5);
  const movedRay=new THREE.Raycaster(new THREE.Vector3(2,.33,1),new THREE.Vector3(0,0,-1));
  assert.equal(tap(good),false);assert.equal(tap(movedRay),true);
  assert.ok(indicators.every(n=>n.material.emissiveIntensity===0));
  const calm=createLumiAR({THREE,reducedMotion:()=>true}),calmHead=calm.object.getObjectByName('Lumi head');
  const pose=calmHead.rotation.toArray();
  calm.update(10);assert.deepEqual(calmHead.rotation.toArray(),pose);
  assert.equal(calm.tap(good),true);
  assert.equal(calm.object.getObjectByName('Lumi neon body strip').material.emissiveIntensity,0);
  assert.equal(calm.tap(good),true);
  assert.ok(calm.object.getObjectByName('Lumi neon body strip').material.emissiveIntensity>0);
});

test('Every Electricity scene registers its actual music in the status player order',()=>{
  const scenes=story.scenes.filter(s=>s.kind!=='reading');
  assert.deepEqual(Object.keys(MUSIC),scenes.map(s=>s.id));
  for(const [i,s] of scenes.entries()){
    const {loader,scene}=buildScene(story.load().sceneFactories,i);
    assert.equal(scene.music,MUSIC[s.id],s.id);
    loader.unload();
  }
});
