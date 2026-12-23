import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { aimKey, heroPose, mix3 } from './camera-track.js';
import { createLake, LAKE, lakeGround } from './lake.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';

// Scene 6: a quiet lake at the forest's edge, one late-autumn evening under a pink and
// violet sky. The grey duckling swims alone while gold and red leaves fall round him.
// A call and the sound of wings come from the sky: a flock of white swans flies low over
// the lake, right over him, and on into the setting sun (the main moment, about 3.5 s,
// seen from behind him looking up). Then his face: he stretches his neck after them and
// flaps a little, wishing he could be like them. The camera stands on one spot and turns
// in place.
export const SWANS_STEPS = Object.freeze({
  swim: [.3, 3.6], call: 3.4, hear: [3.4, 4.6], flight: [3.2, 9.8], watch: [4.4, 9.8],
  reach: [8.6, 11], wish: [10.6, 12.6], settle: 12.6,
});
const S = SWANS_STEPS;
export const SWANS_LAYOUT = Object.freeze({
  swim: [[5.2, 0, -1.2], [3.4, 0, -2], [1.4, 0, -2.4], [-.6, 0, -2.4]],
  // The flock's way: in from the east behind the camera, low right over him, on into the sunset.
  sky: { from: [14, 2.4, 5.4], to: [-26, 7.8, -16.4] },
  vee: [[0, 0], [-2.4, -1.9], [2.4, -1.9], [-4.8, -3.8], [4.8, -3.8]], // room for their wide wings
  fish: [1.8, -4.6],
  leaves: [.8, -1.4],
  // Where the camera stands (south of him, low over the water) while it turns after the flock.
  watch: [.9, 1.9, 3.4],
});
const L = SWANS_LAYOUT;
const swimPath = createPathMover(L.swim);
const SPOT = L.swim.at(-1);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const SKY_YAW = yawTo(L.sky.from, L.sky.to);
const WATER = .014;
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** The lead swan at flight progress k (0…1). */
const leadAt = k => lerp3(L.sky.from, L.sky.to, Math.min(1, Math.max(0, k)));

// The camera orbits freely through 360° around the main character.
export const SWANS_POSE = heroPose([SPOT[0], .45, SPOT[2]], [2.3, 1.5, .5], { distance: 5.5, height: 1.5, orbitGround: lakeGround });
// When the swans have gone he turns three-quarters toward the camera and gazes up after them.
const SETTLE_YAW = yawTo(SPOT, SWANS_POSE.position) - 1.05;
const HEAD = [SPOT[0], .7, SPOT[2]];
// The camera turns after the flock from one spot: it aims between his head and the lead swan.
// The weight blends the two directions (not the points), so .5 frames both evenly even when
// the swans are far: in narrow portrait he stays in frame as they fly away.
const toward = to => { const d = to.map((v, i) => v - L.watch[i]), n = Math.hypot(...d); return d.map(v => v / n); };
const flockKeys = (times, start) => times.map(([t, weight]) => {
  const dir = toward(mix3(toward(HEAD).map((v, i) => v + L.watch[i]), toward(leadAt((t - start) / 6.6)).map((v, i) => v + L.watch[i]), weight));
  return aimKey(t, L.watch, dir.map((v, i) => L.watch[i] + 2 * v));
});
const swimLook = t => { const [x, , z] = swimPath.progress(smooth(span(t, S.swim))).position; return [x, .5, z]; };
const SWIM_YAW = yawTo(L.swim[0], SPOT);
export const SWANS_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // He swims alone toward the camera; leaves fall round him.
    { t: 0, look: swimLook(0), angle: SWIM_YAW + .55, distance: 3.2, height: .95 },
    { t: 1.8, look: swimLook(1.8), angle: SWIM_YAW + .55, distance: 3, height: .95 },
    // He stops and hears a call from the sky: he turns toward it (his face).
    { t: 3.5, look: HEAD, angle: yawTo(SPOT, L.sky.from) + .6, distance: 2.4, height: .6 },
    // The swans fly in from the east, low right over him, and on into the sunset:
    // the camera turns after them with his upturned head low in the frame.
    ...flockKeys([[4.6, .75], [5.3, .65], [6, .58], [6.7, .52], [7.4, .5], [8.1, .5], [8.8, .5], [9.5, .48]], S.flight[0]),
    // His face as he stretches after them and flaps, wishing.
    { t: 10.6, look: [SPOT[0], .78, SPOT[2]], angle: SETTLE_YAW + .25, distance: 2.1, height: .55 },
    { t: 11.8, look: [SPOT[0], .82, SPOT[2]], angle: SETTLE_YAW + .5, distance: 2.4, height: .6 },
  ],
});
// The grey duckling's story tap: the swans fly over once more and the camera turns after them.
export const WISH_REPLAY = Object.freeze({
  duration: 7.4, fromPose: true, absolute: true,
  keys: [
    ...flockKeys([[1.2, .75], [2, .65], [2.8, .58], [3.6, .52], [4.4, .5], [5.2, .5]], 0),
    { t: 6.4, look: [SPOT[0], .82, SPOT[2]], angle: SETTLE_YAW + .4, distance: 2.3, height: .55 },
  ],
});
export const swansGround = lakeGround;

export function createSwansScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'swans'),
    renderScene: scene, ...SWANS_POSE, intro: SWANS_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box, facet } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xe8a0b0, fog: [26, 80], fogColor: 0xd8a0b8,
    hemisphere: [0xffd0e0, 0xa890b0, 1.6],
    sun: { color: 0xff9a8a, intensity: 2, position: [-12, 3, -6] },
  });
  // Late-autumn evening: violet overhead, pink and peach at the horizon, the sun low in the west.
  addSkyDome(THREE, scene, { top: 0x5a4c9a, horizon: 0xffa0a8, below: 0xd8a0b8,
    sun: { direction: [-1, .07, -.55], color: 0xfff0dc, glow: 0xff7c8c, size: 5.5 } });
  const sound = createStorySound(audio);
  createLake(THREE, scene, kit);

  const grey = createBird(THREE, scene, kit, 'ugly', L.swim[0][0], L.swim[0][2], 0, sound, { tapSound: 'cheep' });
  const flock = addGroup(THREE, scene, 'Swans');
  const swans = L.vee.map(() => createBird(THREE, scene, kit, 'swan', 0, 0, 0, sound, { tapSound: 'trumpet', parent: flock }));

  // Mist lying low over the water.
  const mist = new THREE.MeshBasicMaterial({ color: 0xffe6f0, transparent: true, opacity: .22, depthWrite: false });
  for (const [x, z, s] of [[-6, -6, 3.4], [2, -9, 3], [-9, -2, 2.6], [5, -5.6, 2.4], [-3, -10.6, 3.2]])
    mesh(new THREE.CylinderGeometry(1, 1, .02, 14), mist, x, .25, z, s, 1, s * .5, scene).name = 'Mist';

  // Falling leaves round him: each drifts down at its own steady pace and starts again.
  const leafGroup = addGroup(THREE, scene, 'Falling leaves', L.leaves[0], 0, L.leaves[1]);
  const leafColors = [0xe0a33a, 0xd2702e, 0xc9b046, 0xb8502a];
  const leaves = Array.from({ length: 14 }, (_, i) => {
    const leaf = mesh(round, matte(leafColors[i % 4]), 0, 0, 0, .14, .02, .09, leafGroup);
    leaf.name = 'Falling leaf';
    const a = i * 2.4;
    return { leaf, x: Math.sin(a) * (.6 + (i % 4) * .55), z: Math.cos(a) * (.6 + (i % 3) * .6), phase: i * .37, speed: .32 + (i % 3) * .05 };
  });
  const UP = new THREE.Vector3(0, 1, 0);
  const leafHit = createHitBox(THREE, leafGroup, { radius: 1.3, y: 1.5 });

  // A fish that leaps out of the water and back in, leaving a ring.
  const fishSpot = addGroup(THREE, scene, 'Fish pool', L.fish[0], 0, L.fish[1], -.6);
  const fish = addGroup(THREE, fishSpot, 'Fish', 0, -.4, 0);
  const scales = matte(0xd8a060);
  mesh(facet, scales, 0, 0, 0, .14, .16, .36, fish);
  mesh(new THREE.ConeGeometry(.16, .22, 4), matte(0xc88848), 0, 0, -.42, 1, 1, .3, fish).rotation.x = -Math.PI / 2;
  mesh(round, matte(0x2a2420), .08, .04, .2, .03, .03, .03, fish);
  mesh(round, matte(0x2a2420), -.08, .04, .2, .03, .03, .03, fish);
  const ring = mesh(new THREE.TorusGeometry(.4, .018, 4, 18), new THREE.MeshBasicMaterial({ color: 0xc8b0d0 }), 0, .03, 0, 1, 1, 1, fishSpot);
  ring.rotation.x = Math.PI / 2;
  ring.name = 'Ripple';

  // Driftwood with a little otter on it.
  const D = LAKE.driftwood;
  const drift = addGroup(THREE, scene, 'Driftwood', D.x, WATER, D.z, D.yaw);
  mesh(new THREE.CylinderGeometry(.18, .22, 2.2, 7), matte(0x8a7a66), 0, .06, 0, 1, 1, 1, drift).rotation.z = Math.PI / 2;
  mesh(box, matte(0x8a7a66), .5, .26, .05, .06, .4, .06, drift).rotation.z = -.6;
  const otter = addGroup(THREE, drift, 'Otter', -.35, .2, 0, Math.PI / 2);
  const fur = matte(0x6a4a32);
  const otterBody = addGroup(THREE, otter, 'Otter body', 0, .16, 0);
  mesh(round, fur, 0, 0, 0, .17, .15, .34, otterBody);
  mesh(round, matte(0xc8a88a), 0, -.02, .12, .12, .1, .2, otterBody);
  mesh(round, fur, 0, .1, .32, .14, .13, .14, otterBody);
  mesh(round, matte(0xd8c0a8), 0, .07, .43, .08, .06, .06, otterBody);
  mesh(round, matte(0x1f1a18), 0, .1, .48, .03, .025, .025, otterBody);
  for (const side of [-1, 1]) {
    mesh(round, matte(0x1f1a18), side * .06, .15, .43, .022, .022, .022, otterBody);
    mesh(round, fur, side * .1, .21, .3, .04, .04, .03, otterBody);
  }
  mesh(new THREE.ConeGeometry(.07, .4, 5), fur, 0, -.04, -.42, 1, 1, 1, otterBody).rotation.x = -Math.PI / 2;

  // A deer at the forest's edge.
  const deer = addGroup(THREE, scene, 'Deer', LAKE.deer.x, 0, LAKE.deer.z, -2.4);
  const hide = matte(0xa86a3e), pale = matte(0xe8d8c0), dark = matte(0x3a2a20);
  mesh(round, hide, 0, 1, 0, .3, .3, .62, deer);
  mesh(round, pale, 0, .9, 0, .22, .18, .5, deer);
  mesh(round, pale, 0, 1.08, -.58, .1, .1, .06, deer);
  for (const [x, z] of [[-.16, .4], [.16, .4], [-.16, -.4], [.16, -.4]]) {
    mesh(box, hide, x, .45, z, .07, .9, .07, deer);
    mesh(box, dark, x, .04, z, .08, .08, .08, deer);
  }
  const deerNeck = addGroup(THREE, deer, 'Deer neck', 0, 1.15, .45);
  mesh(facet, hide, 0, .22, .06, .12, .3, .12, deerNeck).rotation.x = .4;
  const deerHead = addGroup(THREE, deerNeck, 'Deer head', 0, .48, .18);
  mesh(round, hide, 0, 0, .05, .14, .14, .2, deerHead);
  mesh(round, pale, 0, -.04, .22, .09, .08, .1, deerHead);
  mesh(round, dark, 0, -.02, .32, .04, .035, .03, deerHead);
  const ears = [-1, 1].map(side => {
    mesh(round, dark, side * .08, .06, .16, .025, .025, .025, deerHead);
    const ear = addGroup(THREE, deerHead, 'Deer ear', side * .1, .1, -.02);
    mesh(round, hide, side * .08, .04, 0, .1, .05, .04, ear);
    return { ear, side };
  });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !grey.busy });
  const wishAgain = createActionClock(WISH_REPLAY.duration);
  const pass = createActionClock(WISH_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: WISH_REPLAY,
    ready: () => clock.settled && !wishAgain.active,
    playing: () => wishAgain.active,
    start() { wishAgain.start(); pass.start(); sound('trumpet'); },
    react() { grey.onTap(); },
  });
  const gust = createActionClock(2.4), leap = createActionClock(2.2), roll = createActionClock(2.4), graze = createActionClock(2.6);
  let heading = 0, idle = 0;
  const swanHeadings = swans.map(() => SKY_YAW);

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), again = wishAgain.update(dt), p = pass.update(dt), settled = clock.settled;
    const at = step => settled || t >= step;
    if (!reducedMotion()) {
      if (clock.passed(S.swim[0] + .2)) sound('rustle');
      if (clock.passed(S.call)) sound('trumpet');
      if (clock.passed(S.flight[0] + 1.4)) sound('flutter');
      if (clock.passed(S.reach[0] + .2)) sound('cheep');
      if (clock.passed(S.wish[0])) sound('longing');
    }
    // The flock in a V: low over him and on into the sunset (once more on a tap).
    // A steady speed: they fly in from out of sight and on out of sight.
    const flying = Math.min(1, Math.max(0, p >= 0 ? span(p, [0, 6.6]) : settled ? 1 : span(t, S.flight)));
    const lead = leadAt(flying);
    // He swims across the lake toward the camera, stops, turns after the swans as they
    // pass, then turns three-quarters to the camera, gazing up after them.
    let x, z, facing;
    const following = p >= 0 ? p > .3 && p < 6.4 : !settled && t >= S.hear[0] && t < S.watch[1];
    if (!at(S.swim[1])) { const q = swimPath.progress(smooth(span(t, S.swim))); [x, , z] = q.position; facing = q.yaw; }
    else { [x, , z] = SPOT; facing = following ? yawTo(SPOT, lead) : SETTLE_YAW; }
    grey.object.position.set(x, WATER, z);
    heading = t === 0 && !settled ? facing : turnToward(heading, facing, dt, 2.6);
    grey.object.rotation.y = heading;
    const replay = again < 0 ? 0 : hold(again, [.6, 6.2], .6);
    const watching = settled ? .35 : Math.max(hold(t, S.watch, .5), .35 * smooth(span(t, [S.watch[1], S.settle])));
    const reach = settled ? 0 : hold(t, S.reach, .5);
    grey.pose(dt, {
      swim: 1, lookUp: Math.max(watching, .9 * replay) * (1 - .4 * reach), stretch: .9 * reach + .4 * replay,
      flap: .55 * reach, look: settled ? 0 : .4 * hold(t, S.hear, .4), tilt: settled ? .15 : .3 * hold(t, S.hear, .4),
      quack: .6 * reach, expression: at(S.hear[0]) && !at(S.watch[0] + .4) ? 'surprised' : at(S.watch[0]) ? 'happy' : 'sad',
    });

    flock.visible = settled || (flying > .001 && flying < .999);
    const across = [Math.cos(SKY_YAW), 0, -Math.sin(SKY_YAW)], along = [Math.sin(SKY_YAW), 0, Math.cos(SKY_YAW)];
    swans.forEach((swan, i) => {
      const [side, back] = L.vee[i];
      swan.object.position.set(lead[0] + across[0] * side + along[0] * back, lead[1] - .15 * Math.abs(side), lead[2] + across[2] * side + along[2] * back);
      swanHeadings[i] = SKY_YAW;
      swan.object.rotation.y = swanHeadings[i];
      swan.pose(dt, { fly: 1, spread: .5, quack: p >= 0 ? hold(p, [.6, 1.6], .2) : settled ? 0 : hold(t, [S.call, S.call + 1], .2) });
    });

    // Props: leaves fall (a gust swirls them), the fish leaps, the otter rolls, the deer looks up.
    const g = gust.update(dt), gK = g < 0 ? 0 : hold(g, [0, 2], .5), swirl = g < 0 ? 0 : 2 * Math.PI * smooth(span(g, [0, 2.2]));
    for (const { leaf, x: lx, z: lz, phase, speed } of leaves) {
      const fall = (idle * speed + phase) % 1;
      const a = swirl + phase * 6;
      leaf.position.set(lx * (1 + .6 * gK) + .3 * Math.sin(idle * 1.3 + phase * 9), 3.2 * (1 - fall) + .04 + 1.2 * gK, lz * (1 + .6 * gK) + .3 * Math.cos(idle * 1.1 + phase * 7));
      leaf.position.applyAxisAngle(UP, a - phase * 6);
      const grow = Math.min(1, fall * 12, (1 - fall) * 12);
      leaf.scale.set(.14 * grow, .02 * grow, .09 * grow);
      leaf.rotation.set(.6 * Math.sin(idle * 2 + phase * 5), idle * .8 + phase * 4, .5 * Math.cos(idle * 1.7 + phase * 3));
    }
    const f = leap.update(dt);
    const jump = f < 0 ? 0 : smooth(span(f, [.2, 1.6]));
    fish.position.set(0, -.4 + 1.5 * Math.sin(Math.PI * jump), (jump - .5) * 1.4 * (f < 0 ? 0 : 1));
    fish.rotation.x = -.9 + 2 * Math.PI * jump; // a happy somersault
    fish.visible = jump > .02 && jump < .98;
    const wave = f < 0 ? (idle * .5) % 1 : Math.min(1, f / 1.8);
    ring.scale.setScalar(.6 + 1.2 * wave);
    const o = roll.update(dt);
    otterBody.rotation.z = o < 0 ? 0 : 2 * Math.PI * smooth(span(o, [.3, 1.9]));
    otterBody.position.y = .16 + (o < 0 ? .015 * Math.sin(idle * 2) : .12 * Math.sin(Math.PI * smooth(span(o, [.3, 1.9]))));
    const d = graze.update(dt), dK = d < 0 ? 0 : hold(d, [0, 2.2], .5);
    deerNeck.rotation.x = .5 * (1 - dK) - .1 * dK;
    deerHead.rotation.y = .5 * dK;
    for (const { ear, side } of ears) ear.rotation.z = side * (.15 + .35 * dK * Math.abs(Math.sin((d < 0 ? 0 : d) * 3)));
  }

  function reset() {
    idle = 0;
    heading = swimPath.progress(0).yaw;
    swanHeadings.fill(SKY_YAW);
    for (const action of [clock, wishAgain, pass, storyTap, gust, leap, roll, graze]) action.reset();
    for (const actor of [grey, ...swans]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, hit, action, cue) => ({ id, object, hit, onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music: MUSIC.swans,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'swans', object: flock, hit: swans[0].hit, onTap() { pass.start(); sound('trumpet'); swans.forEach(swan => swan.react()); } },
      prop('leaves', leafGroup, leafHit, gust, 'rustle'),
      prop('fish', fishSpot, createHitBox(THREE, fishSpot, { radius: .8, y: .3 }), leap, 'splash'),
      prop('otter', drift, createHitBox(THREE, drift, { radius: .9, y: .4 }), roll, 'giggle'),
      prop('deer', deer, createHitBox(THREE, deer, { radius: 1, y: 1.1 }), graze, 'hello'),
    ].map(toTapTarget),
  });
}
