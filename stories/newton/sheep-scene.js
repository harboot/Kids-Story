import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { createCow, createSheep } from './beasts.js';
import { isaacPose } from './camera.js';
import { FARM, createFarm, farmGround } from './farm.js';
import { metadata } from './metadata.js';
import { createMiller } from './miller.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { addSky } from './sky.js';

// Scene 4, "The Runaway Sheep": Isaac sits on a log with his book. One by one the sheep
// trot out through the open gate, the cow wanders into the corn, and his mother comes
// calling. Every other tap on Isaac: he calls, the sheep come back, and off they go again.
export const SHEEP_LAYOUT = Object.freeze({
  isaac: Object.freeze({ x: 0, z: .55, yaw: .15 }), miller: Object.freeze({ x: 1.5, z: 1.35, yaw: -.6 }),
  mother: Object.freeze({ x: -2.7, z: .5, yaw: 1 }), cow: Object.freeze({ home: [6.2, 0], corn: [4.7, -3.3] }),
  // Each sheep: where it grazes at first, and where it ends up beyond the gate.
  flock: Object.freeze([
    Object.freeze({ home: [-2.3, -1.6], away: [-1.9, -7] }), Object.freeze({ home: [1.8, -1.5], away: [1.7, -6.8] }),
    Object.freeze({ home: [-.4, -2.9], away: [-.3, -8.6] }), Object.freeze({ home: [2.9, .5], away: [3.4, -8.2] }),
  ]),
});
const L = SHEEP_LAYOUT;
export const SHEEP_STEPS = Object.freeze({ run: [2.6, 6.6], late: .55, cow: [5.6, 8.4], come: [6.8, 9.2], call: [8.8, 10.6], look: 9.4, stand: 10.2, point: [10.6, 12.6], settle: 13.8 });
const S = SHEEP_STEPS;
export const sheepGround = (x, z) => Math.max(farmGround(x, z), Math.hypot(x - L.mother.x, z - L.mother.z) < .8 ? 2.3 : 0);
export const SHEEP_POSE = isaacPose([L.isaac.x, 1.05, L.isaac.z], { orbitGround: sheepGround });
export const SHEEP_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1, .6], angle: .15, distance: 3.6, height: 1.1 }, // one more page
    { t: 3, look: [-.4, .8, -1.6], angle: -.18, distance: 6, height: 2.2 }, // off they go
    { t: 5.6, look: [.3, .8, -4], angle: .04, distance: 7, height: 2.8 },
    { t: 7.6, look: [4, 1, -2.4], angle: -.4, distance: 5.6, height: 2.2 }, // the cow in the corn
    { t: 9.4, look: [-1.5, 1.4, .4], angle: .25, distance: 5.2, height: 1.1 }, // Isaac!
    { t: 12, look: [0, 1.1, -.8], angle: .02, distance: 6.6, height: 2.4 },
  ],
});
export const HERD_STORY = Object.freeze({ end: 10, stand: [.3, 8.6], call: [.8, 2.6], back: [1.4, 4.6], cheer: [4.8, 6.2], off: [6.4, 9.2], late: .2 });
export const HERD_CINEMATIC = Object.freeze({ duration: 10.2, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [0, 1.3, .3], angle: .1, distance: 5, height: 1.2 }, { t: 4, look: [0, .9, -1.8], angle: -.1, distance: 7, height: 2.8 }, { t: 8, look: [0, .9, -2.6], angle: .1, distance: 7.4, height: 2.8 }] });

export function createSheepScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'sheep'), ...SHEEP_POSE, renderScene: scene, intro: SHEEP_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xcfe8fa, fog: [42, 108], fogColor: 0xe8f0e8, hemisphere: [0xfaf8ff, 0x8a9a5a, 2.1], sun: { color: 0xffe8c0, intensity: 2, position: [7, 9, 8] } });
  const sound = createStorySound(audio), sky = addSky(THREE, scene, { top: 0x6aace6, mid: 0xbfe0f6, horizon: 0xfdf0d8, sun: { direction: [-.7, .36, -.55], color: 0xfff2b0, size: 6 }, cloud: 0xffffff, shade: 0x9aa0a8 });
  const farm = createFarm(THREE, scene, kit, { sound });
  const isaac = createPerson(THREE, scene, kit, 'isaac', { ...L.isaac, sound }), mother = createPerson(THREE, scene, kit, 'hannah', { ...L.mother, sound });
  const miller = createMiller(THREE, scene, kit, { ...L.miller, sound });
  const flock = L.flock.map((spot, index) => {
    const out = createPathMover([[spot.home[0], 0, spot.home[1]], [spot.home[0] * .3, 0, Math.min(-3.6, spot.home[1] - .8)], [spot.away[0] * .25, 0, FARM.gate], [spot.away[0], 0, spot.away[1]]]);
    return { one: createSheep(THREE, scene, kit, { index, sound }), out, grazeYaw: [.6, 2.4, -.4, -2.2][index], last: 0 };
  });
  const cow = createCow(THREE, scene, kit, { sound }), cowPath = createPathMover([[L.cow.home[0], 0, L.cow.home[1]], [5.9, 0, -1.8], [L.cow.corn[0], 0, L.cow.corn[1]]]);
  const walkIn = createPathMover([[-7.2, 0, -1.2], [-4.4, 0, .9], [L.mother.x, 0, L.mother.z]]);
  // His book, held in both hands.
  const book = addGroup(THREE, isaac.object, 'Book');
  for (const s of [-1, 1]) { const half = addGroup(THREE, book, 'Book half'); half.rotation.z = s * .22; kit.mesh(kit.box, kit.matte(0x8a3a34), s * .16, -.02, 0, .34, .035, .42, half); kit.mesh(kit.box, kit.matte(0xfdf6e0), s * .155, .012, 0, .3, .035, .38, half); }
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 }, left = new THREE.Vector3(), right = new THREE.Vector3();
  const sparkle = (x, y, z, tint, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !isaac.busy && !mother.busy || reducedMotion(), onSettle() { rest(); place(1); } });
  const herd = createActionClock(HERD_STORY.end, { onEnd() { rest(); place(1); } });
  const story = createStoryTap({ plan: HERD_CINEMATIC, ready: () => clock.settled && !herd.active && !isaac.busy, playing: () => herd.active,
    start: () => herd.start(), react: () => isaac.onTap() });
  let heading = 0;

  /** As play goes on: Isaac on his log with the book, his mother beside him. */
  function rest() {
    resetTravel(isaac.travel); resetTravel(mother.travel); miller.cheer = 0;
    if (!clock.settled) return;
    Object.assign(isaac.travel, { weight: 1, ...L.isaac, sit: 1, read: 1 });
    Object.assign(mother.travel, { weight: 1, ...L.mother });
  }
  /** Sheep on their way: `gone` 0..1 (the same for all when the scene is at rest), or a function of the index. */
  function place(gone, dt = 0) {
    flock.forEach((sheep, i) => {
      const u = typeof gone === 'function' ? gone(i) : gone, way = sheep.out.progress(u), moving = Math.abs(u - sheep.last) > .0005 && dt > 0 ? 1 : 0;
      const back = u < sheep.last && moving;
      sheep.one.set(way.position[0], way.position[2], u <= 0 ? sheep.grazeYaw : u >= 1 ? sheep.grazeYaw + 2.2 : way.yaw - Math.PI / 2 + (back ? Math.PI : 0), moving);
      sheep.last = u;
    });
  }
  const cowTo = (u, moving) => { const way = cowPath.progress(smooth(u)); cow.set(way.position[0], way.position[2], u <= 0 ? Math.PI * .75 : way.yaw - Math.PI / 2, moving); };

  function opening(t, dt) {
    const up = smooth((t - S.stand) / .9);
    Object.assign(isaac.travel, { weight: 1, ...L.isaac, sit: 1 - up, read: 1 - smooth((t - S.look) / .6),
      think: hold(t, [S.look, S.stand], .5), point: hold(t, S.point, .6), yaw: t < S.point[0] - .6 ? L.isaac.yaw : turnToward(isaac.object.rotation.y, 2.9, dt, 2.6) });
    place(i => smooth(span(t, [S.run[0] + i * S.late, S.run[1] + i * S.late])), dt);
    cowTo(span(t, S.cow), t > S.cow[0] && t < S.cow[1] ? 1 : 0);
    miller.cheer = hold(t, [3, 9], .7);
    const way = walkIn.progress(smooth(span(t, S.come)));
    heading = t < S.come[0] + .1 ? way.yaw : turnToward(heading, t < S.come[1] - .5 ? way.yaw : L.mother.yaw, dt, 3);
    Object.assign(mother.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.come[0], S.come[1] - .3], .3),
      wave: hold(t, S.call, .7), heart: hold(t, [11, 12.8], .7) });
    if (clock.passed(.2)) sound('page');
    if (clock.passed(S.run[0])) sound('lamb');
    if (clock.passed(S.run[0] + 1.4)) sound('trot');
    if (clock.passed(S.run[0] + 2.6)) sound('lamb');
    if (clock.passed(S.cow[0] + 1)) sound('moo');
    if (clock.passed(S.come[0])) sound('steps');
    if (clock.passed(S.call[0])) sound('call');
    if (clock.passed(S.look)) { sound('gasp'); sparkle(L.isaac.x, 2.2, L.isaac.z, 0xffe07a); }
  }

  function work(n, dt) {
    const W = HERD_STORY, up = hold(n, W.stand, .8), turned = hold(n, [W.call[0] - .2, W.off[0]], .9);
    Object.assign(isaac.travel, { weight: 1, ...L.isaac, yaw: L.isaac.yaw + 2.75 * turned, sit: 1 - up, read: 1 - smooth((n - .1) / .5) * (1 - smooth((n - 8.8) / .8)),
      wave: hold(n, W.call, .7), cheer: hold(n, W.cheer, .7) });
    mother.travel.clap = hold(n, W.cheer, .7); miller.cheer = hold(n, [1, 8], .7);
    place(i => 1 - smooth(span(n, [W.back[0] + i * W.late, W.back[1] + i * W.late])) * (1 - smooth(span(n, [W.off[0] + i * W.late, W.off[1] + i * W.late]))), dt);
    if (herd.passed(W.call[0])) sound('call');
    if (herd.passed(W.back[0] + .2)) sound('trot');
    if (herd.passed(W.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffe07a); }
    if (herd.passed(W.off[0])) sound('lamb');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else { const n = herd.update(step); if (herd.active) work(n, step); else place(1, step); }
    for (const thing of [isaac, mother, miller, cow, farm, sky, sparkles]) thing.update(step);
    for (const { one } of flock) one.update(step);
    isaac.object.updateWorldMatrix(true, true);
    isaac.object.worldToLocal(isaac.joint('leftWrist').getWorldPosition(left)); isaac.object.worldToLocal(isaac.joint('rightWrist').getWorldPosition(right));
    book.position.copy(left).add(right).multiplyScalar(.5); book.position.y += .02; book.position.z += .08; book.rotation.x = -.6;
    book.visible = isaac.travel.read > .4;
  }
  function reset() {
    for (const thing of [clock, herd, story, isaac, mother, miller, farm, sky]) thing.reset();
    sparkles.clear(); heading = 0; rest();
    for (const sheep of flock) { sheep.one.reset(); sheep.last = 0; sheep.one.face(sheep.grazeYaw); }
    place(0); cow.reset(); cow.face(Math.PI * .75); cowTo(0, 0); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.sheep, tapTargets: [
    { ...targetOf(isaac), cinematic: story.cinematic, onTap: story.onTap },
    ...[mother, miller, cow, ...flock.map(sheep => sheep.one), ...farm.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
