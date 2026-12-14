import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { createCow, createPerson } from './characters.js';
import { createFarmSet } from './farm.js';
import { metadata } from './metadata.js';

export const FARM_LAYOUT = Object.freeze({
  cottage: { x: -1.7, z: -3.15, width: 4.2, depth: 3.25 },
  tree: { x: 4.2, z: -.4 },
  pail: { x: -1.25, z: 1.38 },
  mother: { x: -1.47, z: .21, yaw: .57 },
  jackStart: { x: -.29, z: 1.51, yaw: -1.8 },
  jack: { x: 1.73, z: 5.13, yaw: -2.62 },
  cowStart: { x: 1.11, z: .44, yaw: -.86 },
  cow: { x: 1.01, z: 3.92, yaw: .34 },
});
const L = FARM_LAYOUT;

export function farmGround(x, z) {
  const { cottage, tree } = L;
  if (Math.abs(x - cottage.x) < cottage.width / 2 + .3 && Math.abs(z - cottage.z) < cottage.depth / 2 + .3) return 4.05;
  if (Math.hypot(x - tree.x, z - tree.z) < 1.45) return 4;
  if (Math.abs(z - 4.3) < .13 && Math.abs(x - 1.61) > 1.6 && Math.abs(x - 1.61) < 5) return .8;
  return 0;
}

export const FARM_STEPS = Object.freeze({
  pail: [1.85, 2.9],
  handoff: [3.65, 4.38],
  pat: [4.59, 5.44],
  walk: [6.05, 8.83],
  turnBack: 8.95,
  wave: [9.35, 10.5],
  settle: 12,
});

export const FARM_INTRO = Object.freeze({
  duration: FARM_STEPS.settle,
  keys: [
    { t: 0, look: [-.9, 1.7, -.8], angle: .22, distance: 7.4, height: 7.6 },
    { t: 2.4, look: [-.72, .87, .85], angle: .20, distance: 4.9, height: 1.75 },
    { t: 4.2, look: [-.42, 1.1, 1], angle: .42, distance: 4.3, height: 1.28 },
    { t: 5.5, look: [.41, 1.07, 1.22], angle: .43, distance: 4.4, height: 1.29 },
    { t: 8.45, look: [1.14, 1.18, 3.48], angle: .57, distance: 5.45, height: 1.72 },
    { t: 10.1, look: [1.02, 1.18, 3.5], angle: .80, distance: 6.5, height: 2.11 },
  ],
});

const FAREWELL_END = 6.8;
export const FAREWELL_CINEMATIC = Object.freeze({
  duration: FAREWELL_END,
  fromPose: true,
  absolute: true,
  keys: [
    { t: 2.45, look: [.05, 1.16, 2.78], angle: .4, distance: 6.5, height: 1.9 },
    { t: 4.1, look: [.73, 1.23, 3.36], angle: .42, distance: 6.1, height: 1.75 },
  ],
});

const point = ({ x, z }) => [x, 0, z];
const jackPath = createPathMover([point(L.jackStart), [.32, 0, 2.82], point(L.jack)]);
const cowPath = createPathMover([point(L.cowStart), [.56, 0, 1.85], point(L.cow)]);

function createLead(THREE, scene, kit) {
  const rope = addGroup(THREE, scene, 'Cow lead rope');
  const cylinder = new THREE.CylinderGeometry(.025, .025, 1, 6);
  const hemp = kit.matte(0x80532c);
  const links = Array.from({ length: 10 }, () => {
    const link = kit.mesh(cylinder, hemp, 0, 0, 0, 1, 1, 1, rope);
    link.name = 'Moving rope segment';
    return link;
  });
  const up = new THREE.Vector3(0, 1, 0), direction = new THREE.Vector3();
  const from = new THREE.Vector3(), to = new THREE.Vector3(), before = new THREE.Vector3(), next = new THREE.Vector3();
  return {
    update(mother, jack, collar, transfer) {
      mother.getWorldPosition(from).lerp(jack.getWorldPosition(next), transfer);
      collar.getWorldPosition(to);
      const sag = Math.min(.27, from.distanceTo(to) * .12);
      before.copy(from);
      for (const [i, segment] of links.entries()) {
        const t = (i + 1) / links.length;
        next.copy(from).lerp(to, t);
        next.y -= sag * 4 * t * (1 - t);
        direction.subVectors(next, before);
        segment.position.copy(before).lerp(next, .5);
        segment.scale.y = direction.length() + .008;
        segment.quaternion.setFromUnitVectors(up, direction.normalize());
        before.copy(next);
      }
    },
  };
}

function createFarmShadows(THREE, scene, actors) {
  const geometry = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 4).fill(1);
  for (let i = 1; i < count; i++) colors[i * 4 + 3] = 0;
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 4));
  const material = new THREE.MeshBasicMaterial({
    color: 0x423425, opacity: .34, vertexColors: true, transparent: true, depthWrite: false,
  });
  const shadows = [[.48, .38], [.41, .33], [.59, .91]].map(([width, length]) => {
    const shadow = new THREE.Mesh(geometry, material);
    shadow.name = 'Ground shadow';
    shadow.scale.set(width, 1, length);
    scene.add(shadow);
    return shadow;
  });
  return () => {
    for (const [i, { object }] of actors.entries()) {
      shadows[i].position.set(object.position.x + .04, .016, object.position.z - .05);
      shadows[i].rotation.y = object.rotation.y;
    }
  };
}

export function createFarmScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[0], renderScene: scene, intro: FARM_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xb6dff0, fog: [22, 56], fogColor: 0xe2efdf,
    hemisphere: [0xfff5dc, 0xa1ac80, 1.65],
    sun: { color: 0xffe2ad, intensity: 1.8, position: [7, 10, 5] },
  });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const { pail, cottage, tree } = createFarmSet(context, L);
  const jack = createPerson(context, 'jack', L.jack);
  const mother = createPerson(context, 'mother', L.mother);
  const cow = createCow(context, L.cow);
  const lead = createLead(THREE, scene, kit);
  const actors = [jack, mother, cow];
  const props = [pail, cottage, tree];
  const updateShadows = createFarmShadows(THREE, scene, actors);

  const S = FARM_STEPS;
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const farewell = createActionClock(FAREWELL_END);
  const storyTap = createStoryTap({
    plan: FAREWELL_CINEMATIC,
    ready: () => clock.settled && !farewell.active && !jack.busy && !mother.busy,
    playing: () => farewell.active,
    start() { farewell.start(); sound('wave'); },
    react: jack.onTap,
  });
  let jackYaw = L.jackStart.yaw, cowYaw = L.cowStart.yaw, transfer = 0;

  function poseOpening(t, dt) {
    const walking = smooth(span(t, S.walk));
    const jackPlace = jackPath.progress(walking), cowPlace = cowPath.progress(walking);
    const pointing = hold(t, S.pail, .44);
    const handing = hold(t, S.handoff, .36);
    const patting = hold(t, S.pat, .34);
    transfer = smooth(span(t, S.handoff));
    const jackHeading = t < S.handoff[0] ? L.jackStart.yaw : t < S.pat[0] ? -1.45
      : t < S.walk[0] ? 2.02 : t < S.turnBack ? jackPlace.yaw : L.jack.yaw;
    jackYaw = turnToward(jackYaw, jackHeading, dt, 3.6);
    const cowHeading = t < S.walk[0] - .35 ? L.cowStart.yaw : t < S.turnBack ? cowPlace.yaw : L.cow.yaw;
    cowYaw = turnToward(cowYaw, cowHeading, dt, 2.7);
    const walkingPose = hold(t, [S.walk[0], S.walk[1] - .38], .38);
    Object.assign(jack.travel, {
      weight: 1, x: jackPlace.position[0] + .16 * patting, z: jackPlace.position[2] - .23 * patting, yaw: jackYaw,
      walk: walkingPose, offer: handing, pat: patting, lead: transfer * .78, wave: hold(t, S.wave, .72),
    });
    Object.assign(mother.travel, {
      weight: 1, point: pointing, offer: handing, lead: Math.max(1 - transfer, handing * .76), wave: hold(t, [9.18, 10.5], .72),
    });
    Object.assign(cow.travel, {
      weight: 1, x: cowPlace.position[0], z: cowPlace.position[2], yaw: cowYaw, walk: walkingPose, pat: patting,
    });
  }

  function update(dt) {
    const t = clock.update(dt);
    if (clock.active) {
      poseOpening(t, dt);
      if (clock.passed(S.pail[0])) pail.onTap();
      if (clock.passed(S.handoff[0])) sound('rope');
      if (clock.passed(S.pat[0] + .25)) sound('moo');
      if (clock.passed(S.walk[0])) sound('steps');
      if (clock.passed(S.wave[0])) sound('wave');
    } else {
      transfer = 1;
      const go = farewell.update(dt);
      Object.assign(jack.travel, { weight: 1, ...L.jack, walk: 0, offer: 0, pat: 0, lead: .78, wave: go < 0 ? 0 : hold(go, [1.1, 4.8], .78) });
      Object.assign(mother.travel, { weight: 1, point: 0, offer: 0, lead: 0, wave: go < 0 ? 0 : hold(go, [.85, 4.65], .78) });
      Object.assign(cow.travel, { weight: 1, ...L.cow, walk: 0, pat: 0 });
    }
    for (const actor of actors) actor.update(dt);
    for (const prop of props) prop.update(dt);
    updateShadows();
    lead.update(mother.hand, jack.hand, cow.lead, transfer);
  }

  function reset() {
    clock.reset();
    farewell.reset();
    storyTap.reset();
    jackYaw = L.jackStart.yaw;
    cowYaw = L.cowStart.yaw;
    for (const actor of actors) actor.reset();
    for (const prop of props) prop.reset();
    update(0);
  }

  const targets = [{ ...jack, cinematic: storyTap.cinematic, onTap: storyTap.onTap }, mother, cow, ...props];
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ tapTargets: targets.map(toTapTarget), update, reset, music });
}
