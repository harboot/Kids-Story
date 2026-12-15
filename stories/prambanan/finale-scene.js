import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { createPalacePerson } from './characters.js';
import { metadata } from './metadata.js';
import { createDistantTemples, midnightGround, TEMPLE_SITES } from './midnight-scene.js';
import { createTemple, createUnfinishedStone } from './temple.js';
import { addForest } from './village.js';

const settle = 13.85, stoneStart = 6.44, stoneEnd = 9.22;
const meeting = createPathMover([[3.56,0,-.18],[2.76,0,.68],[1.16,0,1.4]]);
export const FINALE_POSE = { position: [-2.6, 4.0, 9.1], target: [1.21, 1.53, -.44] };
export const FINALE_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look:[3.34,1.59,-.2], angle:-.34, distance:7.38, height:2.16 },
    { t: 3.48, look:[.73,1.32,1.1], angle:.29, distance:5.61, height:1.27 },
    { t: 6.95, look:[-.61,1.06,.89], angle:.26, distance:4.32, height:1.19 },
    { t: 9.16, look:[-.64,1.15,.92], angle:.24, distance:4.34, height:1.11 },
    { t: 11.74, look:[3.1,3.75,-4.35], angle:.02, distance:13.88, height:4.19 },
  ],
};
export const finaleGround = midnightGround;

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

function createBird(THREE, parent, kit, x, z) {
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
    sky:0xc08778, fogColor:0xb28582, fog:[18,71],
    hemisphere:[0xf6d8c0,0x927b82,1.53],
    sun:{ color:0xffca8c,intensity:1.36,position:[10,5,-9] },
  });
  const sound = createCueSound(audio,SOUNDS);
  const early = scene.background.clone(), day = new THREE.Color(0xeacad0);
  const earlyFog = scene.fog.color.clone(), dayFog = new THREE.Color(0xddc6ab);
  const field = addGroup(THREE,scene,'Prambanan field at sunrise');
  mesh(box,matte(0x849064),0,-.2,0,87,.38,108,field);
  mesh(box,matte(0xae9b81),1.7,-.029,.9,13.4,.071,10.2,field);
  mesh(box,matte(0x8e8479),4.42,-.034,-4.02,17.8,.067,9.1,field);
  addForest(THREE,scene,kit).position.z = -28;
  for (const [x,z,scale] of TEMPLE_SITES) createTemple(THREE,scene,kit,x,z,scale);
  createDistantTemples(THREE,scene,kit);
  const sunrise = addGroup(THREE,scene,'True sunrise',19,-.5,-28);
  mesh(round,new THREE.MeshBasicMaterial({color:0xffde8b,fog:false}),0,0,0,2.11,2.11,2.11,sunrise);

  const rara = createPalacePerson(THREE,scene,kit,'rara',-.66,.91,.78,sound);
  const bandung = createPalacePerson(THREE,scene,kit,'bandung',3.56,-.18,-1.15,sound);
  const stoneColors = stoneFinish(THREE,rara.object);
  const stone = createUnfinishedStone(THREE,scene,kit);
  const birds = addGroup(THREE,scene,'Doves by the steps',4.32,0,2.8);
  const flock = [createBird(THREE,birds,kit,-.42,-.12),
    createBird(THREE,birds,kit,0,.18), createBird(THREE,birds,kit,.42,-.17)];
  const clock = createStoryClock({settle,reducedMotion});
  const tryStone = createActionClock(3.55), takeoff = createActionClock(3.4);
  let landed = false, liftFromGround = false, finish = 0;

  function update(dt) {
    const t = clock.update(dt), blockTime = tryStone.update(dt), birdsTime = takeoff.update(dt);
    const morning = smooth(span(t,[9.03,13.34]));
    const approach = smooth(span(t,[1.44,4.2]));
    const step = meeting.progress(approach);
    bandung.object.position.set(...step.position);
    bandung.object.rotation.y = -1.145 - .56*approach + .62*smooth(span(t,[8.68,11.31]));
    bandung.pose(dt,{walk:hold(t,[1.44,3.76],.44), gesture:.73*hold(t,[4.54,6.4],.59), bow:.35*hold(t,[.31,1.3],.51)});
    const wasStone = finish >= stoneEnd;
    finish = t;
    rara.object.rotation.y = .78 - .43*smooth(span(t,[6.51,8.94]));
    if (!wasStone) rara.pose(dt,{bow:.46*smooth(span(t,[5.56,7.88])),
      gesture:.28*hold(t,[4.04,5.86],.55)*(1-smooth(span(t,[6.1,7.15])))});
    stoneColors(t);
    scene.background.copy(early).lerp(day,morning);
    scene.fog.color.copy(earlyFog).lerp(dayFog,morning);
    lights.sun.intensity = 1.36 + .73*morning;
    sunrise.position.y = -.5 + morning*7.25;

    const lowering = blockTime < 0 ? Number(landed) : smooth(span(blockTime,[.8,2.76]));
    const lift = liftFromGround && blockTime >= 0 ? smooth(span(blockTime,[0,.72])) : 1;
    stone.position.y = .18 + 1.57*lift*(1-lowering);
    stone.position.x = 3.37 + .23*hold(blockTime,[.08,.91],.56)*Math.sin(blockTime*7);
    stone.rotation.y = 2*Math.PI*smooth(span(blockTime,[.04,2.4]));
    stone.rotation.z = -.14*lift*(1-lowering) + .22*hold(blockTime,[.07,1.23],.52)*Math.sin(blockTime*5);
    if (tryStone.passed(2.76)) { landed = true; sound('stoneSettle'); }

    const flightTime = birdsTime >= 0 ? birdsTime : reducedMotion() ? -1 : t-10.16;
    flock.forEach(({ root,wings,x,z },i) => {
      const progress = smooth(span(flightTime,[i*.14,3.01+i*.13]));
      const lift = Math.sin(Math.PI*progress);
      const angle = progress*Math.PI*2;
      root.position.set(x+3.48*Math.sin(angle)*lift,2.39*lift,z+5.1*(Math.cos(angle)-1)*lift);
      root.rotation.y = -2.19*lift*Math.sin(angle);
      wings.forEach((wing,j) => { wing.rotation.z = (j ? 1 : -1)*lift*.66*Math.sin(flightTime*10); });
    });
    if (clock.active && clock.passed(6.48)) sound('statueRise');
    if (clock.active && clock.passed(10.14)) sound('doves');
  }

  function reset() {
    finish = 0;
    landed = liftFromGround = false;
    clock.reset(); tryStone.reset(); takeoff.reset(); rara.reset(); bandung.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE,scene);
  return createStoryScene({...metadata.scenes[3],...FINALE_POSE,renderScene:scene,intro:FINALE_INTRO}).complete({
    update,reset,
    tapTargets:[
      { ...rara, onTap() { if (clock.settled) sound('statueRise'); } }, bandung,
      {id:'unfinished-stone',object:stone,hit:createHitBox(THREE,stone,{radius:.54}),
        onTap(){ if (clock.settled && !tryStone.active) { liftFromGround = landed; tryStone.start(); sound('builderOops'); } }},
      {id:'courtyard-doves',object:birds,hit:createHitBox(THREE,birds,{y:.31,radius:.66}), onTap(){
        if (clock.settled && !takeoff.active) { takeoff.start(); sound('doves'); }
      }},
    ].map(toTapTarget),
  });
}
