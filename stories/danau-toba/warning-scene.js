import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createValleyCharacter } from './characters.js';
import { createYardHen } from './lunch-props.js';
import { metadata } from './metadata.js';
import { createValley, valley, villageGroundWithout } from './valley.js';

// Scene 7: behind the same Bolon house on a cloudy, windy afternoon. Samosir runs in
// crying; Ibu kneels and hugs him, sad, then stands and points to the tallest hill
// while dark clouds gather.
const [homeX, homeZ] = valley.houses[0];
const backZ = homeZ - 3.8;
export const WARNING_STEPS = Object.freeze({ run: [0, 2.3], hug: [2.3, 5.1], point: [5.3, 8.6], look: [8.4, 10.2], settle: 10.8 });
const S = WARNING_STEPS;
export const WARNING_LAYOUT = Object.freeze({
  mother: { x: homeX + .4, z: backZ + .05, yaw: 2.7, hug: -1.45, hill: 1.75 },
  child: { from: [homeX - 3.8, 0, backZ - .6], to: [homeX - .35, 0, backZ - .2] },
  hearth: { x: homeX + 1.7, z: backZ + .5 },
  line: { x: homeX - 2.4, z: backZ + 1.1 },
  barn: { x: homeX + 3.7, z: backZ - .6 },
});
const L = WARNING_LAYOUT;
const run = createPathMover([L.child.from, [homeX - 2, 0, backZ - .7], L.child.to]);
const HUG_YAW = 1.45;
export const WARNING_POSE = {
  position: [homeX - .6, 1.6, backZ - 3.7], target: [homeX + .2, 1.05, backZ],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 70,
};
export const WARNING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [homeX - 2.2, .9, backZ - .6], angle: 2.6, distance: 4.5, height: .8 },
    // Samosir tells Ibu what happened (his face), then Ibu's sad face as she hugs him.
    { t: 2.6, look: [homeX - .1, .8, backZ - .1], angle: 2.85, distance: 2.6, height: .5 },
    { t: 4.8, look: [homeX + .1, .85, backZ - .05], angle: -2.75, distance: 2.4, height: .5 },
    { t: 6.7, look: [homeX + .4, 1.3, backZ + .05], angle: 2.3, distance: 3.0, height: .3 },
    // Both look at the hill: one wide side shot with Ibu, Samosir and the hill together.
    { t: 9.0, look: [homeX + 1.3, 1.4, backZ - .2], angle: 3.14, distance: 5.4, height: .3 },
  ],
});
// Ibu's story tap: she points to the hill again, and the camera turns to see it.
export const POINT_CINEMATIC = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.3, look: [homeX + .4, 1.3, backZ + .05], angle: 2.3, distance: 3.0, height: .3 },
    { t: 3.4, look: [homeX + 1.3, 1.4, backZ - .2], angle: 3.14, distance: 5.4, height: .3 },
  ],
});
// The two houses right behind the backyard are left out so the camera has room.
const OMIT = [2, 3];
export const warningGround = villageGroundWithout(OMIT);

function createBackyard(THREE, scene, kit) {
  const { mesh, round, box, facet, matte } = kit;
  // A stone hearth with a clay pot and smoke.
  const hearth = addGroup(THREE, scene, 'Backyard hearth', L.hearth.x, 0, L.hearth.z);
  for (let i = 0; i < 3; i++) mesh(facet, matte(0x7d7a70), Math.cos(i * 2.1) * .28, .12, Math.sin(i * 2.1) * .28, .18, .24, .16, hearth);
  mesh(round, matte(0x3a3530), 0, .03, 0, .3, .04, .3, hearth);
  mesh(round, matte(0x8f4f36), 0, .38, 0, .3, .24, .3, hearth);
  mesh(new THREE.TorusGeometry(.2, .03, 5, 12), matte(0x7a4330), 0, .58, 0, 1, 1, 1, hearth).rotation.x = Math.PI / 2;
  const smokeMaterial = new THREE.MeshLambertMaterial({ color: 0xcfcfcf, transparent: true, opacity: .4, depthWrite: false });
  const smoke = Array.from({ length: 5 }, (_, i) => {
    const puff = mesh(round, smokeMaterial, 0, .7, 0, .12, .12, .12, hearth);
    puff.name = 'Hearth smoke';
    puff.userData.offset = i / 5;
    return puff;
  });
  // A clothesline with cloths that flap in the wind.
  const line = addGroup(THREE, scene, 'Clothesline', L.line.x, 0, L.line.z, .25);
  const pole = matte(0x6f4c34);
  for (const x of [-1.2, 1.2]) mesh(box, pole, x, .85, 0, .08, 1.7, .08, line);
  mesh(box, matte(0xd8c9a0), 0, 1.62, 0, 2.4, .02, .02, line);
  const colors = [0xb8463a, 0xe0b04a, 0x4f7f9a];
  const cloths = colors.map((color, i) => {
    const pivot = addGroup(THREE, line, 'Flapping cloth', -.7 + i * .7, 1.62, 0);
    mesh(box, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }), 0, -.3, 0, .55, .6, .02, pivot);
    for (let k = 0; k < 3; k++) mesh(box, matte(0xf0e6c8), 0, -.12 - k * .18, .012, .5, .03, .005, pivot);
    return pivot;
  });
  // A small raised rice barn (sopo) with a saddle roof.
  const barn = addGroup(THREE, scene, 'Sopo rice barn', L.barn.x, 0, L.barn.z, -.4);
  const wood = matte(0x6c4333), wall = matte(0xa56b49), thatch = matte(0x3f332b);
  for (const x of [-.6, .6]) for (const z of [-.5, .5]) mesh(box, wood, x, .5, z, .14, 1, .14, barn);
  mesh(box, wood, 0, 1.05, 0, 1.5, .1, 1.3, barn);
  mesh(box, wall, 0, 1.45, 0, 1.3, .7, 1.1, barn);
  for (const side of [-1, 1]) mesh(box, thatch, side * .55, 2.1, 0, 1.2, .1, 1.7, barn).rotation.z = -side * .75;
  for (let i = 0; i < 4; i++) mesh(round, matte(0xd8b456), -.3 + i * .2, 1.13, .7, .08, .06, .08, barn);
  // Banana plants that sway.
  const fronds = [];
  for (const [x, z] of [[homeX - 4.2, backZ + 1.6], [homeX + 2.6, backZ + 1.8], [homeX - 3.4, backZ - 2.4]]) {
    const plant = addGroup(THREE, scene, 'Banana plant', x, 0, z);
    mesh(new THREE.CylinderGeometry(.09, .13, 1.3, 7), matte(0x7c8f4a), 0, .65, 0, 1, 1, 1, plant);
    const crown = addGroup(THREE, plant, 'Banana crown', 0, 1.3, 0);
    for (let i = 0; i < 5; i++) {
      const leaf = mesh(box, matte(i % 2 ? 0x5f8a3e : 0x6f9a48), .45, .1, 0, .9, .03, .28, crown);
      leaf.position.set(Math.cos(i * 1.26) * .42, .12, Math.sin(i * 1.26) * .42);
      leaf.rotation.y = -i * 1.26;
      leaf.rotation.z = .35;
    }
    fronds.push(crown);
  }
  // Dark clouds that gather over the yard.
  const cloudMaterial = new THREE.MeshLambertMaterial({ color: 0x6d7078 });
  const clouds = Array.from({ length: 9 }, (_, i) => {
    const cloud = mesh(round, cloudMaterial, 0, 0, 0, 3 + i % 3, 1.1, 2.2);
    cloud.name = 'Gathering cloud';
    cloud.userData = { x: -26 + i * 6.5, y: 11 + (i % 3) * 1.4, z: backZ - 14 + (i % 4) * 7 };
    return cloud;
  });
  // Scattered leaves the wind lifts.
  const leaves = Array.from({ length: 10 }, (_, i) => {
    const leaf = mesh(facet, matte(i % 2 ? 0x9a8a3e : 0x7a9a48), 0, 0, 0, .07, .015, .05);
    leaf.name = 'Blowing leaf';
    leaf.userData.phase = i * .37;
    return leaf;
  });
  return { hearth, smoke, line, cloths, fronds, clouds, leaves, cloudMaterial };
}

export function createWarningScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'warning'), ...WARNING_POSE, renderScene: scene, intro: WARNING_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const { sun, hemisphere } = createValley(THREE, scene, kit, { lowerRiver: true, omitHouses: OMIT });
  // A grey, windy afternoon.
  const sky = new THREE.Color(0xa9b1b4), stormSky = new THREE.Color(0x7d858c);
  scene.background.copy(sky);
  scene.fog = new THREE.Fog(0xa9b1b4, 14, 52);
  sun.color.setHex(0xd8dce0);
  sun.intensity = 1.15;
  hemisphere.intensity = 1.3;
  const yard = createBackyard(THREE, scene, kit);
  const mother = createValleyCharacter(THREE, scene, kit, { id: 'woman', x: L.mother.x, z: L.mother.z, yaw: L.mother.yaw, animateFace: true });
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: L.child.from[0], z: L.child.from[2], yaw: run.progress(0).yaw, animateFace: true });
  const hen = createYardHen(THREE, scene, kit, homeX + 2.4, backZ - 1.6);
  const henHome = new THREE.Vector3(L.barn.x - .1, 0, L.barn.z + .1), henStart = hen.object.position.clone();
  const HEN_RUN = Math.atan2(henHome.x - henStart.x, henHome.z - henStart.z);

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const retell = createActionClock(POINT_CINEMATIC.duration), comfort = createActionClock(2.2);
  const gust = createActionClock(2.4), puff = createActionClock(2.2), dash = createActionClock(2.4), wave = createActionClock(2.2);
  const gait = createWalkCycle({ rate: 9 });
  const storyTap = createStoryTap({
    plan: POINT_CINEMATIC,
    ready: () => clock.settled && !retell.active && !comfort.active,
    playing: () => retell.active,
    start() { retell.start(); sound('warning'); },
    react() { if (clock.settled && !retell.active && !comfort.active) { comfort.start(); sound('greet'); } },
  });
  let childHeading = run.progress(0).yaw, motherHeading = L.mother.yaw, idle = 0, wind = 0;

  function update(dt) {
    idle += dt;
    const time = clock.update(dt), again = retell.update(dt), hugAgain = comfort.update(dt);
    if (!reducedMotion()) {
      if (clock.passed(S.hug[0])) sound('greet');
      if (clock.passed(S.point[0])) sound('warning');
      if (clock.passed(S.look[0])) sound('storm');
    }
    const going = smooth(span(time, S.run));
    const place = run.progress(going);
    samosir.object.position.set(...place.position);
    childHeading = clock.settled ? HUG_YAW : turnToward(childHeading, going < .9 ? place.yaw : HUG_YAW, dt, 4);
    samosir.object.rotation.y = childHeading;
    const running = hold(time, [S.run[0], S.run[1] - .2], .3);
    const hugging = hold(time, S.hug, .6);
    const pointing = Math.max(hold(time, [S.point[0], S.point[1]], .6), again < 0 ? 0 : hold(again, [.5, 4.4], .6));
    const lookHill = smooth(span(time, S.look));
    samosir.pose(idle, {
      dt, walk: running, stride: gait.update(dt, running, 5), sad: .9 * (1 - .5 * lookHill), surprise: .2 * lookHill,
      wave: .4 * pulse(wave.update(dt), 2.2), expression: 'sad', talking: time > S.hug[0] && time < S.hug[0] + 1.2,
    });
    // Ibu turns from the hearth to hug him, then to the hill to point.
    const desired = time >= S.point[0] - .3 ? L.mother.hill : time >= S.run[1] - .8 ? L.mother.hug : L.mother.yaw;
    motherHeading = clock.settled ? L.mother.hill : turnToward(motherHeading, desired, dt, 3.6);
    mother.object.rotation.y = motherHeading;
    mother.pose(idle, {
      dt, crouch: .45 * hugging, pack: .9 * Math.max(hugging, .7 * pulse(hugAgain, 2.2)) + .5 * hold(time, [-1, S.run[1] - 1], .5),
      point: pointing, sad: .5 * hugging, talking: pointing > .5 && pointing < .95,
      expression: 'sad',
    });

    // Clouds gather and the sky darkens; the wind rises.
    const gather = smooth(span(time, [S.point[0] - 1, S.look[1]]));
    scene.background.copy(sky).lerp(stormSky, gather);
    scene.fog.color.copy(scene.background);
    hemisphere.intensity = 1.3 - .25 * gather;
    yard.clouds.forEach((cloud, i) => {
      const { x, y, z } = cloud.userData;
      cloud.position.set(x + 6 * (1 - gather) * (i % 2 ? 1 : -1) + .3 * Math.sin(idle * .2 + i), y - 1.5 * gather, z);
    });
    const gustTime = gust.update(dt);
    const strength = .4 + .5 * gather + .9 * (gustTime < 0 ? 0 : Math.sin(Math.PI * gustTime / 2.4));
    wind += dt * (2.2 + strength);
    yard.cloths.forEach((cloth, i) => { cloth.rotation.x = -(.25 + .35 * strength) * (.6 + .4 * Math.sin(wind * 2 + i)); });
    yard.fronds.forEach((crown, i) => { crown.rotation.z = .08 * strength * Math.sin(wind + i); });
    yard.leaves.forEach((leaf, i) => {
      const k = (leaf.userData.phase + wind * .08) % 1;
      leaf.position.set(homeX - 5 + 10 * k, .1 + .9 * Math.sin(Math.PI * k) * strength, backZ - 1.5 + (i % 5) * .6);
      leaf.rotation.set(wind * 2 + i, wind + i, 0);
    });
    const puffTime = puff.update(dt);
    yard.smoke.forEach((cloud, i) => {
      const k = (cloud.userData.offset + idle * .25) % 1;
      const big = puffTime < 0 ? 0 : Math.sin(Math.PI * puffTime / 2.2);
      cloud.position.set(.5 * k * strength, .7 + 1.4 * k, 0);
      cloud.scale.setScalar(.1 + .25 * k + .2 * big);
    });
    const dashTime = dash.update(dt);
    const hide = hold(dashTime, [0, 1.8], .6);
    hen.object.position.copy(henStart).lerp(henHome, hide);
    hen.object.rotation.y = -.6 + (HEN_RUN + .6) * hold(dashTime, [0, 1.6], .8);
    hen.pose(Math.max(0, dashTime) * 16, hide, 0);
  }

  function reset() {
    idle = 0;
    wind = 0;
    childHeading = run.progress(0).yaw;
    motherHeading = L.mother.yaw;
    for (const action of [clock, retell, comfort, gust, puff, dash, wave, gait, storyTap]) action.reset();
    samosir.resetFace();
    mother.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    music: MUSIC.warning, update, reset,
    tapTargets: [
      { ...mother, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...samosir, onTap() { if (!wave.active) { wave.start(); sound('greet'); } } },
      { id: 'clothesline', object: yard.line, hit: createHitBox(THREE, yard.line, { radius: 1.1, y: 1.2 }), onTap() { gust.start(); sound('storm'); } },
      { id: 'hearth-pot', object: yard.hearth, hit: createHitBox(THREE, yard.hearth, { radius: .5, y: .35 }), onTap() { puff.start(); sound('wrap'); } },
      { id: 'barn-hen', object: hen.object, hit: createHitBox(THREE, hen.object, { radius: .43, y: .28 }), onTap() { if (!dash.active) { dash.start(); sound('cluck'); } } },
    ].map(toTapTarget),
  });
}

const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
