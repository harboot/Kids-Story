import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound, music } from './audio.js';
import { createValleyCharacter } from './characters.js';
import { createRiceParcel, createYardHen } from './lunch-props.js';
import { metadata } from './metadata.js';
import { createVillageLife } from './village-life.js';
import { createYardGags } from './yard-gags.js';
import { createValley, valley, villageGround } from './valley.js';

const [homeX, homeZ] = valley.houses[0];
const yardZ = homeZ + 4.45;
const tableX = homeX + .92;
const tableZ = yardZ - .47;
const childX = homeX + 2.19;
const childZ = yardZ + .18;
const settle = 12.85;
const approachLength = Math.hypot(.55, .24);
const path = createPathMover([[childX, 0, childZ], [childX - .55, 0, childZ - .24],
  [childX - .66, 0, childZ + .68], [childX - .71, 0, childZ + 1.72]]);

export const LUNCH_POSE = { position: [-1.85, 3.06, 3.78], target: [-5.04, 1, -1.92] };
export const LUNCH_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [homeX, 2.56, homeZ + 1.1], angle: .43, distance: 9.6, height: 3.1 },
    { t: 3.25, look: [tableX + .22, .86, tableZ + .28], angle: .35, distance: 4.8, height: 1.5 },
    { t: 6.55, look: [childX - .27, .98, childZ], angle: .41, distance: 4.12, height: 1.45 },
    { t: 9.37, look: [childX - .56, .96, childZ + .64], angle: .49, distance: 4.25, height: 1.48 },
  ],
};
export const LUNCH_REPLAY = {
  duration: 4.5, fromPose: true, absolute: true,
  keys: [
    { t: 1.35, look: [childX - .71, .91, childZ + 1.72], angle: .38, distance: 3.3, height: 1.43 },
    { t: 2.82, look: [childX - .82, 1.06, childZ + 1.40], angle: .17, distance: 3.4, height: 1.48 },
  ],
};
export { villageGround as lunchGround };

function buildPorch(THREE, scene, kit) {
  const { box, round, mesh, matte } = kit;
  const timber = matte(0x946448), ends = matte(0x714c3e);
  const porch = addGroup(THREE, scene, 'Bolon front landing', homeX + .76, 0, homeZ + 3.63);
  for (let i = 0; i < 12; i++) mesh(box, i % 4 ? timber : ends, (i - 5.5) * .195, .070, 0, .19, .14, .83, porch);
  const table = addGroup(THREE, scene, 'Low preparation table', tableX, 0, tableZ);
  for (let i = -2; i <= 2; i++) {
    mesh(box, matte(i % 2 ? 0xa77553 : 0x946448), 0, .64, i * .124, 1.05, .10, .121, table);
  }
  for (const x of [-.43, .43]) mesh(box, timber, x, .29, 0, .051, .069, .55, table);
  mesh(box, ends, 0, .54, .268, .92, .10, .053, table);
  for (const x of [-.43, .43]) for (const z of [-.22, .22]) mesh(box, ends, x, .32, z, .077, .64, .076, table);
  const mat = addGroup(THREE, scene, 'Woven yard mat', childX + .21, 0, childZ + .18, .13);
  mesh(box, matte(0xcaa268), 0, .022, 0, 1.24, .044, 1.09, mat);
  for (let i = -4; i <= 4; i++) {
    mesh(box, matte(i % 2 ? 0xad5743 : 0xe5c98f), i * .123, .047, 0, .045, .008, 1.06, mat);
  }
  for (const z of [-.47, .47]) {
    mesh(box, matte(0x775848), 0, .051, z, 1.22, .012, .071, mat);
    for (let i = -6; i <= 6; i++) {
      mesh(box, matte(0xf0d4a0), i * .093, .061, z, .045, .01, .045, mat).rotation.y = Math.PI / 4;
    }
  }
  for (const side of [-1, 1]) for (let i = -8; i <= 8; i++) {
    mesh(box, matte(0xd4b17a), i * .071, .018, side * .565, .024, .027, .11, mat);
  }
  const basket = addGroup(THREE, scene, 'Rice basket', tableX - .54, 0, tableZ - .33);
  mesh(new THREE.CylinderGeometry(.27, .22, .33, 12), matte(0xaf7c49), 0, .165, 0, 1, 1, 1, basket);
  for (const y of [.1, .22, .33]) {
    mesh(new THREE.TorusGeometry(.251 + .03 * y, .018, 4, 12), matte(0xd2a867), 0, y, 0, 1, 1, 1, basket).rotation.x = Math.PI / 2;
  }
  mesh(round, matte(0xe7cf9e), 0, .321, 0, .249, .042, .249, basket);
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8;
    const strand = mesh(box, matte(i % 2 ? 0xc2945c : 0x9f7149), Math.cos(angle) * .247, .17,
      Math.sin(angle) * .247, .030, .28, .013, basket);
    strand.rotation.y = Math.PI / 2 - angle;
    strand.rotateZ(i % 2 ? .19 : -.19);
  }
  const jar = addGroup(THREE, scene, 'Clay water jar', homeX - 1.57, 0, homeZ + 3.13);
  mesh(round, matte(0x9d684b), 0, .30, 0, .30, .32, .30, jar);
  mesh(new THREE.CylinderGeometry(.145, .157, .19, 10), ends, 0, .55, 0, 1, 1, 1, jar);
  mesh(new THREE.CylinderGeometry(.131, .122, .014, 12), matte(0x649b97), 0, .647, 0, 1, 1, 1, jar);
  for (const [y, radius] of [[.34, .292], [.47, .240], [.651, .146]]) {
    mesh(new THREE.TorusGeometry(radius, .016, 5, 14), matte(0xbc8c63), 0, y, 0, 1, 1, 1, jar).rotation.x = Math.PI / 2;
  }
  return { basket, jar, homeX, yardZ };
}

export function createLunchScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round } = kit;
  const sound = createStorySound(audio);
  createValley(THREE, scene, kit, { lowerRiver: true });
  const village = createVillageLife(THREE, scene, kit, sound, reducedMotion);
  const yard = createYardGags(THREE, scene, kit, buildPorch(THREE, scene, kit), sound);
  const mother = createValleyCharacter(THREE, scene, kit, { id: 'woman', x: tableX - .16, z: tableZ - .69, yaw: .27 });
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: childX, z: childZ, yaw: -.83 });
  const parcel = createRiceParcel(THREE, scene, kit);
  const parcelHit = createHitBox(THREE, parcel.object, { radius: .33, y: .11 });
  const steam = Array.from({ length: 5 }, () => {
    const puff = mesh(round, new THREE.MeshBasicMaterial({ color: 0xfff3da, transparent: true, opacity: .32, depthWrite: false }),
      0, 0, 0, .05, .05, .05);
    puff.name = 'Rice steam';
    return puff;
  });

  const henX = homeX - 1.55, henZ = yardZ + .94;
  const hen = createYardHen(THREE, scene, kit, henX, henZ);
  const slide = createPathMover([[henX, 0, henZ], [henX + .58, 0, henZ + .08], [henX + 1.22, 0, henZ + .24]]);
  const leaf = mesh(round, matte(0x93a74e), henX + 1.08, .021, henZ + .20, .47, .032, .20);
  leaf.name = 'Slippery banana leaf';
  mesh(kit.box, matte(0xc0be75), 0, .77, 0, .83, .22, .09, leaf);
  const grain = mesh(round, matte(0xffe7b1), henX + .36, .077, henZ + .08, .075, .056, .052);
  grain.name = 'Rolling rice grain';
  const henHit = createHitBox(THREE, hen.object, { radius: .43, y: .28 });

  const opening = createStoryClock({ settle, reducedMotion });
  const sniff = createActionClock(LUNCH_REPLAY.duration);
  const quickSniff = createActionClock(2.18), cluck = createActionClock(2.2);
  const wave = createActionClock(2.2), childWave = createActionClock(2.2);
  const gait = createWalkCycle({ rate: 7.5 });
  const placeOnTable = new THREE.Vector3(tableX, .70, tableZ);
  const carryPoint = new THREE.Vector3();
  const storyTap = createStoryTap({
    plan: LUNCH_REPLAY,
    ready: () => opening.settled && !sniff.active && !quickSniff.active,
    playing: () => sniff.active,
    start() { sniff.start(); sound('sniff'); },
    react() { if (opening.settled && !sniff.active && !quickSniff.active) { quickSniff.start(); sound('sniff'); } },
  });

  function update(dt) {
    village.update(dt);
    yard.update(dt);
    const time = opening.update(dt);
    const replayTime = sniff.update(dt), quickTime = quickSniff.update(dt);
    if (!reducedMotion()) {
      if (opening.passed(2.2) || opening.passed(6.43)) sound('wrap');
      if (opening.passed(4.27)) sound('sniff');
      if (opening.passed(7.92)) sound('greet');
    }

    const approach = smooth(span(time, [4.55, 6.30]));
    const depart = smooth(span(time, [8.45, 11.12]));
    const place = path.at(approach * approachLength + depart * (path.length - approachLength));
    samosir.object.position.set(...place.position);
    samosir.object.rotation.y = -.9 - .90 * approach + 1.70 * smooth(span(time, [7.58, 8.78]));
    const walk = hold(time, [4.55, 5.93], .36) + hold(time, [8.45, 10.69], .42);
    const pickup = smooth(span(time, [7.1, 8.19]));
    const aroma = Math.max(hold(time, [4.12, 5.58], .61), hold(replayTime, [.70, 1.78], .61), pulse(quickTime, 2.18) * .62);
    const folding = smooth(span(time, [6.12, 7.05]));
    const openingGesture = .56 * hold(time, [7.67, 8.50], .72);
    mother.pose(time, { pack: .91 * hold(time, [1.42, 2.73], .65) + .91 * hold(time, [6.07, 6.95], .51),
      wave: Math.max(openingGesture, pulse(wave.update(dt), 2.2)), promise: .37 * hold(replayTime, [1.37, 2.44], .55) });
    samosir.pose(time, { crouch: .93 * (1 - smooth(span(time, [3.48, 4.65]))), sniff: aroma,
      carry: pickup, walk, stride: gait.update(dt, walk), wave: .46 * pulse(childWave.update(dt), 2.2) });

    samosir.object.updateMatrixWorld(true);
    samosir.object.localToWorld(carryPoint.set(0, .78 - .12 * aroma, .33));
    parcel.object.position.copy(placeOnTable).lerp(carryPoint, pickup);
    parcel.object.rotation.y = samosir.object.rotation.y * pickup;
    const peek = .72 * Math.max(hold(replayTime, [.52, 1.84], .6), pulse(quickTime, 2.18));
    parcel.fold(Math.min(1, .83 * (1 - smooth(span(time, [1.8, 2.77]))) + folding) * (1 - peek));
    steam.forEach((puff, index) => {
      const progress = (time * .91 + index * .23) % 1;
      puff.visible = time >= 2.17 && time < 7.1 || peek > .38;
      puff.position.copy(parcel.object.position);
      puff.position.x += Math.sin(progress * 5 + index) * .061;
      puff.position.y += .19 + .5 * progress;
      puff.scale.setScalar(.042 + progress * .077);
      puff.material.opacity = .33 * Math.sin(progress * Math.PI);
    });

    const chase = cluck.update(dt);
    const out = smooth(span(chase, [0, .95])), back = smooth(span(chase, [1.25, 2.2]));
    const slip = hold(chase, [.62, .95], .26);
    const henPlace = slide.progress(out - back);
    hen.object.position.set(...henPlace.position);
    hen.object.rotation.y = 1.45 * (smooth(span(chase, [0, .42])) - back);
    hen.object.rotation.z = -.31 * slip;
    hen.pose(chase * 14, pulse(chase, 2.2), .67 * hold(chase, [.91, 1.17], .21));
    grain.visible = chase >= 0 && chase < 1.12;
    grain.position.x = henX + .37 + .96 * out;
    grain.position.y = .066 + .09 * Math.abs(Math.sin(out * 11)) * (1 - out);
    leaf.rotation.z = -.17 * slip;
  }

  function reset() {
    village.reset();
    yard.reset();
    for (const clock of [opening, sniff, quickSniff, cluck, wave, childWave, gait, storyTap]) clock.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'lunch'), ...LUNCH_POSE, intro: LUNCH_INTRO, renderScene: scene }).complete({
    music, update, reset,
    tapTargets: [
      { id: 'lunch-parcel', object: parcel.object, hit: parcelHit, ...storyTap },
      { id: 'yard-hen', object: hen.object, hit: henHit, onTap() { if (!cluck.active) { cluck.start(); sound('cluck'); } } },
      ...yard.targets,
      ...village.targets,
      { ...mother, onTap() { if (!wave.active) { wave.start(); sound('greet'); } } },
      { ...samosir, onTap() { if (!childWave.active) { childWave.start(); sound('greet'); } } },
    ].map(toTapTarget),
  });
}

const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
