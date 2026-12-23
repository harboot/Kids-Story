import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createSetGround, finaleTint } from './ground.js';
import { createPalacePerson } from './characters.js';
import { metadata } from './metadata.js';
import { createDistantTemples, TEMPLE_SITES } from './midnight-scene.js';
import { createTemple, createUnfinishedStone } from './temple.js';
import { addFinaleAtmosphere, addTropicalForestRing } from './landscape.js';

// Scene 9: the main courtyard at the true sunrise. Bandung points and counts the
// temples ("998, 999…", his face), turns to Rara, cross but not scary, and Rara
// gently turns to stone with her eyes closed. Then the sun rises.
export const STATUE_STEPS = Object.freeze({ count: [.5, 3.8], cross: [3.9, 5.3], stone: [5.4, 8.4], morning: [7.4, 10.4], settle: 10.8 });
const S = STATUE_STEPS;
const settle = S.settle, stoneStart = S.stone[0], stoneEnd = S.stone[1];
const [mainX, mainZ] = TEMPLE_SITES[0];
const mainScale = 1.3;
const finaleSites = [[mainX,mainZ,mainScale], [mainX-6.55,mainZ-2.42,.79], [mainX+6.55,mainZ-2.42,.79]];
const templeRings = [[36, 14, 9.15], [57, 22, 8.325], [79.5, 30, 7.575]].map(
  ([radius, count, height], row) => Array.from({ length: count }, (_, i) => {
    const angle = (i + row * .5) * 2 * Math.PI / count;
    return [mainX + radius * Math.sin(angle), mainZ + radius * Math.cos(angle),
      height + .18 * (i % 5)];
  }).filter(([x, z]) => z < mainZ || Math.abs(x - mainX) > 7.5),
);
export const STATUE_LAYOUT = Object.freeze({ bandung: { x: 1.6, z: 1.35, count: [2.1, .6], toRara: -1.74 }, rara: { x: -.66, z: .91, yaw: 1.4 } });
const L = STATUE_LAYOUT;
export const FINALE_POSE = { position: [-2.6, 2.4, 6.1], target: [.2, 1.3, .7] };
export const FINALE_INTRO = {
  duration: settle, absolute: true,
  keys: [
    // Bandung counts the temples, pointing: his face, then the temples behind.
    { t: 0, look:[1.6,1.75,1.35], angle:1.55, distance:2.6, height:.08 },
    { t: 2.2, look:[1.1,1.9,.4], angle:.75, distance:4.6, height:.45 },
    // He turns to Rara, cross but not scary.
    { t: 4.2, look:[1.6,1.75,1.35], angle:-.95, distance:2.5, height:.08 },
    // Rara closes her eyes and gently turns to stone.
    { t: 5.8, look:[-.66,1.55,.91], angle:1.15, distance:2.4, height:.08 },
    { t: 8.4, look:[-.66,1.5,.91], angle:1.05, distance:2.6, height:.1 },
    // The sun rises over the temples.
    { t: 9.8, look:[.6,2,-.4], angle:.55, distance:6.2, height:1 },
  ],
};
// Bandung's story tap: he counts the temples again.
export const COUNT_REPLAY = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look:[1.6,1.75,1.35], angle:1.05, distance:2.6, height:.08 },
    { t: 3.2, look:[1.1,1.9,.4], angle:.75, distance:4.6, height:.45 },
  ],
});
export function finaleGround(x,z) {
  for (const [cx, cz, scale] of finaleSites) {
    if (Math.abs(x-cx)<2.7*scale && Math.abs(z-cz)<2.7*scale) return 8.15*scale;
  }
  return .11;
}

function stoneFinish(THREE, actor) {
  const groups = new Map(), point = new THREE.Vector3();
  actor.updateWorldMatrix(true,true);
  actor.traverse(mesh => {
    const source = mesh.material;
    if (!mesh.isMesh || !source?.visible || !source.color) return;
    const layer = Math.min(4, Math.max(0, Math.floor(mesh.getWorldPosition(point).y * 2.46)));
    const key = source.uuid + ':' + layer;
    if (!groups.has(key)) {
      const original = source.color.clone();
      const gray = .79 + original.getHSL({}).l * .26;
      groups.set(key, { material: source.clone(), original,
        stone: new THREE.Color(0x8a8880).multiplyScalar(gray), layer });
    }
    mesh.material = groups.get(key).material;
  });
  const layers = [...groups.values()];
  return t => {
    for (const { material, original, stone, layer } of layers) {
      const finish = smooth(span(t, [stoneStart + .36*layer, stoneEnd - 1.44 + .36*layer]));
      material.color.copy(original).lerp(stone, finish);
    }
  };
}

export function createBird(THREE, parent, kit, x, z) {
  const root = addGroup(THREE,parent,'Courtyard dove',x,0,z);
  const { mesh, round, facet, matte } = kit;
  const white = matte(0xd9cfc0), wingTone = matte(0xb6acac), dark = matte(0x584848);
  mesh(round,white,0,.143,0,.093,.095,.154,root);
  mesh(round,white,0,.226,.097,.062,.065,.067,root);
  mesh(facet,matte(0xd0a26e),0,.221,.171,.031,.029,.059,root);
  mesh(facet,wingTone,0,.151,-.139,.073,.028,.103,root);
  for (const side of [-1,1]) mesh(round,dark,side*.047,.243,.126,.016,.016,.013,root);
  const wings = [-1,1].map(side => {
    const wing = addGroup(THREE,root,'Dove wing',side*.061,.168,-.022);
    mesh(facet,wingTone,side*.093,-.018,0,.152,.04,.115,wing);
    return wing;
  });
  return { root, wings, x, z };
}

export function createFinaleScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE,scene,{flatShading:true});
  const { mesh, matte, box, round } = kit;
  const lights = setupSceneLighting(THREE,scene,{
    sky:0xc08778, fogColor:0xb28582, fog:[58,110],
    hemisphere:[0xf6d8c0,0x927b82,1.53],
    sun:{ color:0xffca8c,intensity:1.36,position:[10,5,-9] },
  });
  const sound = createCueSound(audio,SOUNDS);
  const early = scene.background.clone(), day = new THREE.Color(0xf3d5a1);
  const earlyFog = scene.fog.color.clone(), dayFog = new THREE.Color(0xddc6ab);
  const field = addGroup(THREE,scene,'Prambanan field at sunrise');
  // One patterned floor: flowery grass and the dusty and stone plazas before the temples.
  createSetGround(THREE,field,{ size:204, x:mainX, z:mainZ, tint:finaleTint() });
  addTropicalForestRing(THREE, scene, kit, mainX, mainZ, 87);
  const temples = finaleSites.map(([x,z,scale]) =>
    createTemple(THREE,scene,kit,x,z,scale,{stairScale:scale===mainScale ? 1.21 : 1, carved:true}));

  const avenue = addGroup(THREE,scene,'Ceremonial stone avenue');
  const paving = [0xaaa294,0xb6aa98,0x9c968c].map(matte);
  const curb = matte(0x83796f);
  for (let i=0;i<16;i++) {
    const z = -.03 + i*.54;
    for (const side of [-1,1]) {
      mesh(box,paving[(i+(side===1?1:0))%3],mainX+side*.561,.012,z,1.109,.041,.527,avenue);
      mesh(box,curb,mainX+side*1.201,.049,z,.152,.087,.528,avenue);
    }
  }
  const branch = addGroup(THREE,avenue,'Path from the statue',1.85,0,1.35,-.128);
  for (let i=0;i<11;i++) mesh(box,paving[i%3],-2+i*.421,.012,0,.404,.041,1.12,branch);
  for (const side of [-1,1]) for (const z of [2.38,5.13]) {
    const x = mainX+1.73*side;
    mesh(box,paving[1],x,.077,z,.52,.15,.52,avenue);
    mesh(box,curb,x,.29,z,.33,.28,.34,avenue);
    mesh(box,paving[1],x,.475,z,.49,.091,.48,avenue);
  }
  createDistantTemples(THREE, scene, kit, [], templeRings);
  const grassClearings = [...finaleSites.map(([x,z,scale]) => [x,z,3.5*scale]),
    ...templeRings.flat().map(([x,z]) => [x,z,5.1])];
  const atmosphere = addFinaleAtmosphere(THREE, scene, kit, (x, z) => {
    if (x > -4.5 && x < 8.5 && z > -4.2 && z < 6.2) return false;
    if (z > 0 && z < 9 && Math.abs(x - mainX) < 1.65) return false;
    return grassClearings.every(([cx, cz, radius]) => Math.abs(x-cx) > radius || Math.abs(z-cz) > radius);
  }, reducedMotion);
  const sunrise = addGroup(THREE,scene,'True sunrise',11.8,-.5,-32);
  mesh(round,new THREE.MeshBasicMaterial({color:0xffde8b,fog:false}),0,0,0,2.11,2.11,2.11,sunrise);

  const rara = createPalacePerson(THREE,scene,kit,'rara',L.rara.x,L.rara.z,L.rara.yaw,sound,{animateFace:true});
  const bandung = createPalacePerson(THREE,scene,kit,'bandung',L.bandung.x,L.bandung.z,L.bandung.count[0],sound,{animateFace:true});
  const stoneColors = stoneFinish(THREE,rara.object);
  const stone = createUnfinishedStone(THREE,scene,kit);
  const birds = addGroup(THREE,scene,'Doves by the steps',4.32,0,2.8);
  const flock = [createBird(THREE,birds,kit,-.42,-.12),
    createBird(THREE,birds,kit,0,.18), createBird(THREE,birds,kit,.42,-.17)];
  const flyover = addGroup(THREE,scene,'Sunrise flock between the temple towers');
  const passingDoves = Array.from({length:6}, (_,i) => createBird(THREE,flyover,kit,
    -i*.59, (i%2 ? 1 : -1) * Math.floor((i+1)/2)*.46));
  const duskLight = lights.sun.color.clone(), goldenLight = new THREE.Color(0xffbd63);
  const clock = createStoryClock({settle,reducedMotion});
  const tryStone = createActionClock(3.55), takeoff = createActionClock(3.4), recount = createActionClock(COUNT_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: COUNT_REPLAY,
    ready: () => clock.settled && !recount.active,
    playing: () => recount.active,
    start() { recount.start(); sound('guardCount'); },
    react() { bandung.onTap(); },
  });
  let landed = true, liftFromGround = true, finish = 0, heading = L.bandung.count[0];

  function update(dt) {
    atmosphere.update(dt);
    const t = clock.update(dt), blockTime = tryStone.update(dt), birdsTime = takeoff.update(dt);
    const morning = smooth(span(t,S.morning));
    const again = recount.update(dt);
    // Bandung sweeps his pointing arm across the temples as he counts.
    const counting = Math.max(clock.settled ? 0 : hold(t,S.count,.5), again < 0 ? 0 : hold(again,[.3,3.8],.5));
    const sweep = again >= 0 ? smooth(span(again,[.3,3.6])) : smooth(span(t,S.count));
    const [from, to] = L.bandung.count;
    const desired = counting > .05 ? from + (to - from) * sweep : clock.settled || t > S.cross[0] ? L.bandung.toRara : from;
    heading = turnToward(heading, desired, dt, 2.2);
    bandung.object.rotation.y = heading;
    const cross = clock.settled ? 0 : hold(t,[S.cross[0],S.stone[1]],.5);
    bandung.pose(dt,{point:.95*counting, gesture:.5*hold(t,[S.cross[0]+.3,S.cross[1]+.4],.5),
      talking:counting > .5 || (t > S.cross[0] + .3 && t < S.cross[1] && !clock.settled),
      expression: cross > .3 ? 'angry' : 'smile'});
    const wasStone = finish >= stoneEnd;
    finish = t;
    if (!wasStone) rara.pose(dt,{bow:.46*smooth(span(t,[stoneStart,stoneStart+1.6])),
      gesture:.28*hold(t,[S.cross[0],S.stone[0]+.4],.55), closed: t > stoneStart + .3, expression: t > S.cross[0] ? 'sad' : undefined});
    stoneColors(t);
    scene.background.copy(early).lerp(day,morning);
    scene.fog.color.copy(earlyFog).lerp(dayFog,morning);
    lights.sun.intensity = 1.36 + .88*morning;
    lights.sun.color.copy(duskLight).lerp(goldenLight,morning);
    lights.sun.position.set(12-3.8*morning, 4+2.2*morning, -2+5.4*morning);
    sunrise.position.y = -.5 + morning*9.12;
    const pass = span(t,[8.4,10.8]);
    flyover.visible = pass > 0 && pass < 1;
    if (flyover.visible) {
      flyover.position.set(-5.6+16.8*smooth(pass),4.6+1.11*Math.sin(Math.PI*pass),-1.73);
      for (const {root,wings} of passingDoves) {
        root.rotation.y = 1.21;
        wings.forEach((wing,j)=>{ wing.rotation.z = (j ? 1 : -1)*.55*Math.sin(t*8+root.position.x); });
      }
    }

    const lowering = blockTime < 0 ? Number(landed) : smooth(span(blockTime,[.8,2.76]));
    const lift = liftFromGround && blockTime >= 0 ? smooth(span(blockTime,[0,.72])) : 1;
    stone.position.y = .18 + 1.57*lift*(1-lowering);
    stone.position.x = 3.37 + .23*hold(blockTime,[.08,.91],.56)*Math.sin(blockTime*7);
    stone.rotation.y = 2*Math.PI*smooth(span(blockTime,[.04,2.4]));
    stone.rotation.z = -.14*lift*(1-lowering) + .22*hold(blockTime,[.07,1.23],.52)*Math.sin(blockTime*5);
    if (tryStone.passed(2.76)) { landed = true; sound('stoneSettle'); }

    const flightTime = birdsTime >= 0 ? birdsTime : reducedMotion() ? -1 : t-8.2;
    flock.forEach(({ root,wings,x,z },i) => {
      const progress = smooth(span(flightTime,[i*.14,3.01+i*.13]));
      const lift = Math.sin(Math.PI*progress);
      const angle = progress*Math.PI*2;
      root.position.set(x+3.48*Math.sin(angle)*lift,2.39*lift,z+5.1*(Math.cos(angle)-1)*lift);
      root.rotation.y = -2.19*lift*Math.sin(angle);
      wings.forEach((wing,j) => { wing.rotation.z = (j ? 1 : -1)*lift*.66*Math.sin(flightTime*10); });
    });
    if (clock.active && clock.passed(.6)) sound('guardCount');
    if (clock.active && clock.passed(stoneStart + .05)) sound('statueRise');
    if (clock.active && clock.passed(S.morning[0] + 1)) sound('sunriseGong');
  }

  function reset() {
    atmosphere.reset();
    finish = 0;
    heading = L.bandung.count[0];
    landed = liftFromGround = true;
    clock.reset(); tryStone.reset(); takeoff.reset(); recount.reset(); storyTap.reset(); rara.reset(); bandung.reset();
    update(0);
  }
  reset();
  // Keep the moving sunrise shadows inside the main courtyard.
  const sun = lights.sun;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: .5, far: 40 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0005;
  sun.shadow.normalBias = .035;
  sun.target.position.set(mainX, 0, mainZ);
  scene.add(sun.target);
  for (const group of [field, avenue, ...temples, rara.object, bandung.object, stone]) {
    group.traverse(mesh => {
      if (!mesh.isMesh || !mesh.material?.visible || mesh.material.transparent) return;
      mesh.receiveShadow = true;
      mesh.castShadow = group !== field && group !== avenue;
    });
  }
  scene.userData.liveShadows = true;
  mergeRigidParts(THREE,scene);
  return createStoryScene({...metadata.scenes.find(entry => entry.id === 'statue'),...FINALE_POSE,renderScene:scene,intro:FINALE_INTRO}).complete({
    update, reset, music: MUSIC.statue,
    tapTargets:[
      { ...rara, onTap() { sound('statueRise'); } },
      { ...bandung, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      {id:'unfinished-stone',object:stone,hit:createHitBox(THREE,stone,{radius:.54}),
        onTap(){ if (clock.settled && !tryStone.active) { liftFromGround = landed; tryStone.start(); sound('builderOops'); } else sound('stoneSettle'); }},
      {id:'courtyard-doves',object:birds,hit:createHitBox(THREE,birds,{y:.31,radius:.66}), onTap(){
        if (clock.settled && !takeoff.active) { takeoff.start(); sound('doves'); }
      }},
    ].map(toTapTarget),
  });
}
