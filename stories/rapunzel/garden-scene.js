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
import { addSkyDome } from './sky.js';

// Scene 1: the witch's walled garden at dusk. Mother points at the rapunzel leaves,
// Father climbs over the low wall (his face toward the camera) and picks a bundle,
// looks up surprised, and Dame Gothel steps out from behind the tall hedge with her
// glowing lantern and folds her arms (her stern face, about 3 s). Father turns to her
// and bows, sorry; then she points over the wall to Mother, who now holds their baby
// girl ("one day she took their baby girl"). The camera stands on one spot inside the
// garden and turns in place; the opening's camera visits each beat close up.
export const GARDEN_STEPS = Object.freeze({
  point: [.3, 2.4], walk: [.9, 2.4], climb: [2.4, 3.8], step: [3.8, 4.3], pick: [4.3, 5.7], notice: [5.5, 6.6],
  appear: [5.6, 7.1], stern: [7, 9.4], bow: [8.3, 9.7], claim: [9.5, 10.9], baby: 7.2, settle: 12,
});
const S = GARDEN_STEPS;
export const GARDEN_LAYOUT = Object.freeze({
  mother: { x: -2.5, z: -.35, yaw: 1.75, wall: [-.85, 0, -4.2] },
  father: { walk: [[-1.4, 0, -.25], [.2, 0, -.85], [1, 0, -1.25]], over: [1.15, 0, -2.15], pick: [2, 0, -2.35] },
  gothel: { path: [[4.9, 0, -5.8], [5.4, 0, -4.7], [4.4, 0, -4.1], [3.3, 0, -4.3]] },
});
const L = GARDEN_LAYOUT;
const approach = createPathMover(L.father.walk);
const entrance = createPathMover(L.gothel.path);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const turnPart = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const GOTHEL_SPOT = L.gothel.path.at(-1);

export const GARDEN_POSE = {
  position: [5.3, 1.8, -2.7], target: [2.4, 1.15, -3.75],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 60,
};
// Father and the witch face each other, each turned a little toward the camera's
// spot so both faces read (three-quarter) in the closing two-shot.
const FATHER_TO_WITCH = turnPart(yawTo(L.father.pick, GOTHEL_SPOT), yawTo(L.father.pick, GARDEN_POSE.position), .45);
const WITCH_TO_FATHER = turnPart(yawTo(GOTHEL_SPOT, L.father.pick), yawTo(GOTHEL_SPOT, GARDEN_POSE.position), .45);
const WITCH_TO_MOTHER = yawTo(GOTHEL_SPOT, L.mother.wall);
const MOTHER_TO_GARDEN = yawTo(L.mother.wall, [4, 0, -2.9]);
export const GARDEN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Mother points at the garden beside Father, both faces toward the camera.
    { t: 0, look: [-1.95, 1.35, -.3], angle: 1.2, distance: 3, height: .3 },
    // Father sets off toward the wall; the camera waits ahead of him.
    { t: 1.6, look: [.1, 1.4, -.9], angle: 1.75, distance: 2.8, height: 1.1 },
    // It rises over the wall as he climbs, and looks back at his face from the garden.
    { t: 2.9, look: [1.1, 1.9, -1.9], angle: 2.75, distance: 2.1, height: .9 },
    { t: 3.9, look: [1.6, 1.25, -2.3], angle: 2.85, distance: 2.5, height: .55 },
    // He crouches at the rapunzel bed: the leaves and his happy face.
    { t: 4.9, look: [2, .85, -2.55], angle: 2.95, distance: 1.8, height: .8 },
    // He looks up, surprised...
    { t: 5.9, look: [2, 1.05, -2.4], angle: 2.8, distance: 1.6, height: .6 },
    // ...and Dame Gothel steps out with her lantern: her stern face, three-quarter.
    { t: 6.8, look: [3.75, 1.55, -4.35], angle: -1, distance: 2.5, height: .15 },
    { t: 8.1, look: [3.3, 1.6, -4.3], angle: -.9, distance: 1.9, height: .4 },
    // Father bows to her and she points over the wall: both in one shot.
    { t: 8.55, look: [3.15, 1.5, -4.05], angle: 0, distance: 1.25, height: .45 },
    { t: 9, look: [3, 1.45, -3.8], angle: .9, distance: 1.4, height: .45 },
    { t: 9.7, look: [2.65, 1.2, -3.35], angle: 1.35, distance: 3.1, height: .6 },
    // Mother, over the wall, holds their baby girl; the camera draws back between
    // Father and the witch to its spot.
    { t: 10.5, look: [-.85, 1.3, -4.2], angle: 1.33, distance: 1.9, height: .35 },
    { t: 10.9, look: [-.85, 1.3, -4.2], angle: 1.33, distance: 2.1, height: .35 },
  ],
});
// Dame Gothel's story tap: a close-up while she folds her arms and wags a finger again.
export const STERN_REPLAY = Object.freeze({
  duration: 5.4, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [3.3, 1.6, -4.3], angle: .7, distance: 1.8, height: .35 },
    { t: 3.8, look: [3.3, 1.6, -4.3], angle: .72, distance: 1.8, height: .35 },
  ],
});
export const gardenSceneGround = gardenGround;

export function createGardenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'garden'),
    renderScene: scene, ...GARDEN_POSE, intro: GARDEN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, facet, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xf6b98a, fog: [26, 80], fogColor: 0xf0b48c,
    hemisphere: [0xffd2b0, 0x6f6a72, 1.5],
    sun: { color: 0xffa868, intensity: 1.9, position: [-10, 4.5, 2] },
  });
  // A dusk sky: violet overhead, warm orange at the horizon, the sun low in the west.
  addSkyDome(THREE, scene, { top: 0x7d7ab8, horizon: 0xffb47a, below: 0xf0b48c,
    sun: { direction: [-1, .1, .2], color: 0xfff0c0, glow: 0xffb060, size: 4.5 } });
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
  // The witch's lantern: in her hand while she walks, then set down by her feet when
  // she folds her arms. A warm light and a soft halo follow whichever one shows.
  const buildLantern = (parent, name, x, y, z) => {
    const group = addGroup(THREE, parent, name, x, y, z);
    mesh(box, matte(0x3a3340), 0, .14, 0, .02, .1, .02, group);
    mesh(box, new THREE.MeshBasicMaterial({ color: 0xffc75a }), 0, 0, 0, .085, .12, .085, group);
    mesh(new THREE.ConeGeometry(.1, .08, 4), matte(0x3a3340), 0, .11, 0, 1, 1, 1, group).rotation.y = Math.PI / 4;
    return group;
  };
  const lantern = buildLantern(gothel.grip, 'Witch’s lantern', 0, -.12, 0);
  const setDown = buildLantern(scene, 'Lantern on the ground', GOTHEL_SPOT[0] - .35, .07, GOTHEL_SPOT[2] + .25);
  const lanternLight = new THREE.PointLight(0xffb45a, 0, 4.5, 1.6);
  lanternLight.name = 'Lantern light';
  scene.add(lanternLight);
  const halo = new THREE.Mesh(round, new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .28, depthWrite: false }));
  halo.name = 'Lantern halo';
  scene.add(halo);
  const lanternSpot = new THREE.Vector3();
  // Mother's baby girl, wrapped in a cream blanket, held in her folded arms.
  const baby = addGroup(THREE, mother.object, 'Baby girl', 0, 1.14, .24);
  mesh(round, matte(0xf4ead6), 0, 0, 0, .2, .11, .11, baby);
  mesh(round, matte(0xf0c4a0), .13, .04, 0, .07, .07, .07, baby);
  mesh(round, matte(0xe8a8b8), .15, .08, 0, .065, .045, .065, baby);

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
      if (clock.passed(S.claim[0] + .6)) sound('cradle');
    }
    // Mother points at the garden and asks for the leaves. Later (out of sight while the
    // camera is on the witch) she stands by the wall holding their baby girl.
    const withBaby = settled || t >= S.baby;
    baby.visible = withBaby;
    if (withBaby) { mother.object.position.set(L.mother.wall[0], 0, L.mother.wall[2]); mother.object.rotation.y = MOTHER_TO_GARDEN; }
    else { mother.object.position.set(L.mother.x, 0, L.mother.z); mother.object.rotation.y = L.mother.yaw; }
    const pointing = withBaby ? 0 : hold(t, S.point, .6);
    mother.pose(dt, withBaby
      ? { cross: 1, bow: .35, expression: 'smile', talking: !settled && t > S.claim[0] + .4 && t < S.claim[1] }
      : { point: pointing, talking: pointing > .5, expression: 'smile', cheek: .3 * hold(t, [S.pick[0], S.settle], .6) });

    // Father walks to the wall, climbs over, steps to the bed, crouches and picks.
    let spot, facing;
    if (settled || t >= S.step[1]) { spot = L.father.pick; facing = t >= S.bow[0] - .5 || settled ? FATHER_TO_WITCH : Math.PI * .92; }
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
    const noticing = settled ? 0 : hold(t, S.notice, .4);
    father.pose(dt, {
      walk: settled ? 0 : hold(t, [S.walk[0], S.walk[1] - .1], .25) + hold(t, S.step, .2),
      climb: settled ? 0 : hold(t, S.climb, .3), crouch: picking, reach: picking * (t < S.pick[1] - .3 ? 1 : .3),
      bow: bowing, hold: settled ? .4 : .5 * hold(t, [S.pick[1] - .5, S.settle + 1], .5),
      lookUp: .5 * noticing, look: -.35 * noticing,
      expression: noticing > .3 && t < S.stern[0] ? 'surprised' : t > S.stern[0] || settled ? 'sad' : 'smile',
      talking: bowing > .6 && t < S.bow[1] - .4,
    });

    // Dame Gothel steps out from behind the hedge with her lantern and folds her arms.
    const g = entrance.progress(settled ? 1 : smooth(span(t, S.appear)));
    gothel.object.position.set(...g.position);
    gothel.object.visible = settled || t > S.appear[0] - .05;
    const claiming = settled ? 0 : hold(t, S.claim, .5);
    const gFacing = settled ? WITCH_TO_FATHER : claiming > .2 ? WITCH_TO_MOTHER : t > S.appear[1] - .3 ? WITCH_TO_FATHER : g.yaw;
    gothelHeading = settled ? WITCH_TO_FATHER : turnToward(gothelHeading, gFacing, dt, 3);
    gothel.object.rotation.y = gothelHeading;
    const replay = again < 0 ? 0 : hold(again, [1.2, 4.4], .6);
    const stern = Math.max(settled ? 1 : hold(t, [S.stern[0], S.settle + 1], .6), replay);
    const wag = Math.max(settled ? 0 : hold(t, [S.stern[0] + 1.1, S.stern[0] + 2.4], .5), again < 0 ? 0 : hold(again, [2, 3.6], .5));
    gothel.pose(dt, {
      walk: settled ? 0 : hold(t, [S.appear[0], S.appear[1] - .1], .3),
      cross: stern * (1 - claiming), wag, point: claiming, hold: (1 - stern) * .55,
      expression: stern > .3 && claiming < .5 ? 'angry' : undefined,
      talking: (t > S.stern[0] + .4 && t < S.stern[0] + 2.4 && !settled) || (claiming > .6) || (again > 1.4 && again < 3.6),
    });
    const inHand = stern < .5;
    lantern.visible = inHand;
    setDown.visible = !inHand && gothel.object.visible;
    (inHand ? lantern : setDown).getWorldPosition(lanternSpot);
    const shine = gothel.object.visible ? 1 : 0;
    lanternLight.position.copy(lanternSpot);
    lanternLight.intensity = 1.8 * shine * (1 + .06 * Math.sin(idle * 7));
    halo.position.copy(lanternSpot);
    halo.visible = shine > 0;
    halo.scale.setScalar(.2 + .015 * Math.sin(idle * 5));

    // Smoke curls from the chimneys, birds fly home, fireflies wake by the hedge.
    for (const { puff, origin, phase } of set.puffs) {
      const k = (idle * .18 + phase) % 1;
      puff.position.set(origin.x + .5 * k + .1 * Math.sin(k * 9), origin.y + 2.2 * k, origin.z - .3 * k);
      puff.scale.setScalar(.18 + .4 * k);
    }
    set.birds.forEach(({ bird, wings, phase }) => {
      const a = idle * .07 + phase * .3;
      bird.position.set(-14 + ((idle * 1.1 + phase * 6) % 30), 7.5 + phase + .4 * Math.sin(a * 5), -10 - phase * 2);
      bird.rotation.y = Math.PI / 2;
      wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * .45 * Math.sin(idle * 6 + phase); });
    });
    const glow = settled ? 1 : smooth(span(t, [S.appear[0], S.stern[0]]));
    set.fireflies.forEach(({ fly, phase, x, z }) => {
      fly.visible = glow > .05;
      fly.position.set(x + .3 * Math.sin(idle * .7 + phase), .5 + .6 * glow + .25 * Math.sin(idle * 1.1 + phase * 2), z + .3 * Math.cos(idle * .6 + phase));
    });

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
