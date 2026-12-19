import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { createPerson } from './characters.js';
import { createCottageGarden, GARDEN, gardenGround } from './garden.js';
import { metadata } from './metadata.js';

// Scene 1: the witch's walled garden at dusk. Mother points at the rapunzel leaves,
// Father climbs over the low wall and picks a bundle, then Dame Gothel steps out from
// behind the tall hedge with her lantern and folds her arms (her stern face, about
// 3 s). Father stands, turns to her and bows, sorry. The camera stands on one spot and
// turns in place; the opening's camera visits each beat close up.
export const GARDEN_STEPS = Object.freeze({
  point: [.3, 2.6], walk: [.8, 2.2], climb: [2.2, 3.8], step: [3.8, 4.3], pick: [4.3, 6], appear: [5.4, 7.5],
  stern: [7.3, 10.4], bow: [8.5, 10.3], settle: 10.9,
});
const S = GARDEN_STEPS;
export const GARDEN_LAYOUT = Object.freeze({
  mother: { x: -2.5, z: -.35, yaw: 1.75 },
  father: { walk: [[-1.4, 0, -.25], [.2, 0, -.85], [1, 0, -1.25]], over: [1.15, 0, -2.15], pick: [2, 0, -2.35] },
  gothel: { path: [[4.9, 0, -5.8], [5.4, 0, -4.7], [4.4, 0, -4.1], [3.3, 0, -4.3]] },
});
const L = GARDEN_LAYOUT;
const approach = createPathMover(L.father.walk);
const entrance = createPathMover(L.gothel.path);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const GOTHEL_SPOT = L.gothel.path.at(-1);
// Father faces the rapunzel bed while he picks, then turns to the witch; she faces him.
const FATHER_TO_WITCH = yawTo(L.father.pick, GOTHEL_SPOT);
const WITCH_TO_FATHER = yawTo(GOTHEL_SPOT, L.father.pick);

export const GARDEN_POSE = {
  position: [1.3, 2.25, 3.2], target: [2.5, 1.1, -3.3],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 60,
};
export const GARDEN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Mother points at the garden; Father sets off toward the wall.
    { t: 0, look: [-1.5, 1.35, -.5], angle: .8, distance: 4.2, height: .5 },
    // He climbs over the low stone wall.
    { t: 2.1, look: [.95, 1.25, -1.5], angle: .3, distance: 3.5, height: .7 },
    // He crouches and picks a bundle of rapunzel leaves.
    { t: 4.6, look: [1.8, .85, -2.7], angle: .25, distance: 3.1, height: 1.6 },
    { t: 5.7, look: [2.6, 1.2, -3.4], angle: -.6, distance: 2.2, height: 1.75 },
    // Dame Gothel steps out from behind the hedge: her stern face, three-quarter.
    { t: 6.7, look: [3.6, 1.55, -4.5], angle: -1, distance: 2.5, height: .12 },
    { t: 8.1, look: [3.3, 1.6, -4.3], angle: -.9, distance: 2.4, height: .45 },
    // The camera rises over the front wall, and Father bows to her: both in one shot.
    { t: 9.1, look: [2, 1.7, -2.5], angle: .1, distance: 1.1, height: 1.5 },
    { t: 9.8, look: [2.65, 1.2, -3.35], angle: .45, distance: 4.3, height: 1.3 },
  ],
});
// Dame Gothel's story tap: a close-up while she folds her arms and wags a finger again.
export const STERN_REPLAY = Object.freeze({
  duration: 5.4, fromPose: true, absolute: true,
  keys: [
    // Over the front wall first, then down to her face, and back over the wall.
    { t: .8, look: [2.4, 1.7, -2.5], angle: -.2, distance: 1.1, height: 1.6 },
    { t: 1.8, look: [3.3, 1.6, -4.3], angle: -.9, distance: 2.4, height: .45 },
    { t: 3.6, look: [3.3, 1.6, -4.3], angle: -.85, distance: 2.4, height: .45 },
    { t: 4.5, look: [2.4, 1.7, -2.5], angle: -.2, distance: 1.1, height: 1.6 },
  ],
});
export const gardenSceneGround = gardenGround;

export function createGardenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'garden'),
    renderScene: scene, ...GARDEN_POSE, intro: GARDEN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, facet, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xf1b98c, fog: [24, 72], fogColor: 0xeab08a,
    hemisphere: [0xffdcb4, 0x7f7a66, 1.65],
    sun: { color: 0xffb877, intensity: 1.85, position: [-9, 6, 5] },
  });
  const sound = createStorySound(audio);
  const set = createCottageGarden(THREE, scene, kit);

  const mother = createPerson(THREE, scene, kit, 'mother', L.mother.x, L.mother.z, L.mother.yaw, sound);
  const start = approach.progress(0);
  const father = createPerson(THREE, scene, kit, 'father', start.position[0], start.position[2], start.yaw, sound, { tapSound: 'sorry' });
  const first = entrance.progress(0);
  const gothel = createPerson(THREE, scene, kit, 'gothel', first.position[0], first.position[2], first.yaw, sound, { tapSound: 'wag' });
  // Father's bundle of leaves (shown once he has picked it) and the witch's lantern.
  const bundle = addGroup(THREE, father.grip, 'Bundle of rapunzel leaves');
  for (let i = 0; i < 6; i++) {
    const leaf = mesh(facet, matte(i % 2 ? 0x8ed05a : 0x5fae45), Math.cos(i) * .05, .05 + (i % 3) * .03, Math.sin(i) * .05, .05, .13, .03, bundle);
    leaf.rotation.z = Math.cos(i) * .6;
  }
  const lantern = addGroup(THREE, gothel.grip, 'Witch’s lantern', 0, -.12, 0);
  mesh(box, matte(0x3a3340), 0, .14, 0, .02, .1, .02, lantern);
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xffc75a }), 0, 0, 0, .085, .12, .085, lantern);
  mesh(new THREE.ConeGeometry(.1, .08, 4), matte(0x3a3340), 0, .11, 0, 1, 1, 1, lantern).rotation.y = Math.PI / 4;

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !gothel.busy && !father.busy });
  const sternAgain = createActionClock(STERN_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: STERN_REPLAY,
    ready: () => clock.settled && !sternAgain.active,
    playing: () => sternAgain.active,
    start() { sternAgain.start(); sound('caught'); },
    react() { gothel.onTap(); },
  });
  const wiggle = createActionClock(2.2), scare = createActionClock(2.4), purr = createActionClock(2.2);
  const draw = createActionClock(2.5), swing = createActionClock(2.6);
  let fatherHeading = start.yaw, gothelHeading = first.yaw, idle = 0, tail = 0;

  function update(dt) {
    idle += dt;
    tail += dt * 2.2;
    const t = clock.update(dt), again = sternAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(S.point[0])) sound('longing');
      if (clock.passed(S.climb[0])) sound('climb');
      if (clock.passed(S.pick[0] + .4)) sound('rustle');
      if (clock.passed(S.stern[0])) sound('caught');
      if (clock.passed(S.bow[0] + .3)) sound('sorry');
    }
    // Mother points at the garden and asks for the leaves.
    const pointing = settled ? 0 : hold(t, S.point, .6);
    mother.pose(dt, { point: pointing, talking: pointing > .5, expression: 'smile', cheek: .3 * hold(t, [S.pick[0], S.settle], .6) * (settled ? 0 : 1) });

    // Father walks to the wall, climbs over, steps to the bed, crouches and picks.
    let spot, facing;
    if (settled || t >= S.step[1]) { spot = L.father.pick; facing = t >= S.bow[0] || settled ? FATHER_TO_WITCH : Math.PI * .92; }
    else if (t < S.climb[0]) { const p = approach.progress(smooth(span(t, S.walk))); spot = p.position; facing = p.yaw; }
    else if (t < S.climb[1]) {
      const u = smooth(span(t, S.climb)), a = L.father.walk.at(-1), b = L.father.over;
      spot = [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u]; facing = Math.PI;
    } else {
      const u = smooth(span(t, S.step)), a = L.father.over, b = L.father.pick;
      spot = [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u]; facing = Math.PI * .92;
    }
    const lift = settled ? 0 : 1.12 * Math.sin(Math.PI * Math.max(0, Math.min(1, span(t, S.climb))));
    father.object.position.set(spot[0], lift, spot[2]);
    fatherHeading = settled ? FATHER_TO_WITCH : turnToward(fatherHeading, facing, dt, 3);
    father.object.rotation.y = fatherHeading;
    const picking = settled ? 0 : hold(t, [S.pick[0], S.bow[0] - .2], .5);
    const bowing = settled ? 0 : hold(t, S.bow, .6);
    bundle.visible = settled || t > S.pick[0] + .9;
    father.pose(dt, {
      walk: settled ? 0 : hold(t, [S.walk[0], S.walk[1] - .1], .25) + hold(t, S.step, .2),
      climb: settled ? 0 : hold(t, S.climb, .3), crouch: picking, reach: picking * (t < S.pick[1] ? 1 : .3),
      bow: bowing, hold: settled ? .4 : .5 * hold(t, [S.pick[1] - .5, S.settle + 1], .5),
      expression: t > S.stern[0] || settled ? 'sad' : 'smile', talking: bowing > .6 && t < S.bow[1] - .4,
    });

    // Dame Gothel steps out from behind the hedge with her lantern and folds her arms.
    const g = entrance.progress(settled ? 1 : smooth(span(t, S.appear)));
    gothel.object.position.set(...g.position);
    gothel.object.visible = settled || t > S.appear[0] - .05;
    const gFacing = settled || t > S.appear[1] - .3 ? WITCH_TO_FATHER : g.yaw;
    gothelHeading = settled ? WITCH_TO_FATHER : turnToward(gothelHeading, gFacing, dt, 3);
    gothel.object.rotation.y = gothelHeading;
    const replay = again < 0 ? 0 : hold(again, [1.2, 4.4], .6);
    const stern = Math.max(settled ? 0 : hold(t, [S.stern[0], S.settle + 1], .6), replay);
    const wag = Math.max(settled ? 0 : hold(t, [S.stern[0] + 1.2, S.stern[0] + 2.6], .5), again < 0 ? 0 : hold(again, [2, 3.6], .5));
    gothel.pose(dt, {
      walk: settled ? 0 : hold(t, [S.appear[0], S.appear[1] - .1], .3),
      cross: stern, wag, hold: (1 - stern) * .55,
      expression: stern > .3 ? 'angry' : undefined,
      talking: (t > S.stern[0] + .4 && t < S.stern[0] + 2.7 && !settled) || (again > 1.4 && again < 3.6),
    });
    lantern.visible = stern < .5;

    // Props: leaves wiggle, the scarecrow swings, the cat stretches, the bucket, the gate.
    const w = wiggle.update(dt);
    set.rosettes.forEach((rosette, i) => {
      const k = w < 0 ? 0 : hold(w, [0, 1.7], .4);
      rosette.rotation.y = .05 * Math.sin(idle * .8 + i) + .5 * k * Math.sin(w * 6 + i);
      rosette.scale.setScalar(1 + .25 * k);
    });
    const sc = scare.update(dt), scK = sc < 0 ? 0 : hold(sc, [0, 1.9], .45);
    set.scareArms.rotation.z = .35 * scK * Math.sin(sc * 5);
    set.scareHat.position.y = 1.95 + .25 * scK;
    set.crow.position.set(.08 + 1.2 * scK, .3 + .9 * scK, 0);
    set.crow.rotation.y = 2 * scK;
    const pr = purr.update(dt), prK = pr < 0 ? 0 : hold(pr, [0, 1.7], .45);
    set.catBody.position.y = .08 * prK;
    set.catHead.rotation.x = -.35 * prK;
    set.catTail.rotation.x = -.3 - .9 * prK + .15 * Math.sin(tail);
    const dr = draw.update(dt), drK = dr < 0 ? 0 : hold(dr, [0, 1.8], .6);
    set.bucket.position.y = 1.35 - .8 * drK;
    const sw = swing.update(dt), swK = sw < 0 ? 0 : hold(sw, [0, 1.9], .6);
    set.door.rotation.y = -1.4 * swK;
  }

  function reset() {
    idle = 0;
    tail = 0;
    fatherHeading = start.yaw;
    gothelHeading = first.yaw;
    for (const action of [clock, sternAgain, storyTap, wiggle, scare, purr, draw, swing]) action.reset();
    for (const actor of [mother, father, gothel]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...gothel, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      father, mother,
      prop('rapunzel-bed', set.rapunzel, 1.3, .2, wiggle, 'leaves'),
      prop('scarecrow', set.scarecrow, .8, 1.3, scare, 'scarecrow'),
      prop('wall-cat', set.cat, .55, .3, purr, 'meow'),
      prop('well', set.well, .9, 1, draw, 'well'),
      prop('garden-gate', set.gate, .8, .6, swing, 'gate'),
    ].map(toTapTarget),
  });
}
