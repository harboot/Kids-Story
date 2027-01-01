import { addGroup } from '../../core/geometry.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { aimKey, heroPose, mix3 } from './camera-track.js';
import { restless } from './idle.js';
import { createLake, LAKE, lakeGround } from './lake.js';
import { createDeer, createFeather, createFish, createLeafFall, createOtter } from './lake-life.js';
import { leafShape } from './leaves.js';
import { metadata } from './metadata.js';
import { createNightfall } from './nightfall.js';
import { createSwansFilm, SWANS_FILM as F, SWANS_STEPS as S } from './swans-watch.js';
import { addSkyDome } from './sky.js';
import { createRipples, createSplash, createWake } from './water-effects.js';

// Scene 6: a quiet lake at the forest's edge, one late-autumn evening under a pink and violet
// sky. Watch: he swims alone, hears a call, the swans fly low over him into the sunset, he
// paddles after them, and a white feather floats down to him. In Play a tap on him (or on the
// swans) brings the flock over once more.
export const SWANS_LAYOUT = Object.freeze({
  swim: [[4.6, 0, -1.5], [3.2, 0, -2], [1.4, 0, -2.4], [-.6, 0, -2.4]],
  // The flock's way on a tap: in from the east behind the camera, low over him, into the sunset.
  sky: { from: [14, 2.4, 5.4], to: [-26, 7.8, -16.4] },
  vee: [[0, 0], [-2.4, -1.9], [2.4, -1.9], [-4.8, -3.8], [4.8, -3.8]], // room for their wide wings
  // ... and in the film, one stretch for each shot (never further in a frame than they fly).
  legs: [[F.flock, [33, 8.6, 15.6], [13.5, 5.4, 5]], [F.wings, [8.6, 4.5, 2.6], [-5, 4.5, -4.8]], [F.over, [-4.6, 4.7, -4.6], [-16, 6, -10.8]], [F.sunset, [-12.4, 5.2, -9], [-22.5, 7, -14.5]]],
  chase: [[-.6, 0, -2.4], [-2.6, 0, -3.1], [-4.4, 0, -3.9]],
  feather: [.42, -2.35],
  leaf: [-1.62, -2.42],
  fish: [1.8, -4.6],
  leaves: [-.4, -2],
  watch: [.9, 1.9, 3.4], // where the camera stands while it turns after the flock
});
const L = SWANS_LAYOUT;
const swimPath = createPathMover(L.swim), chasePath = createPathMover(L.chase);
const SPOT = L.swim.at(-1);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const SKY_YAW = yawTo(L.sky.from, L.sky.to);
const WATER = .014;
const part = (t, window) => Math.min(1, Math.max(0, span(t, window)));
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** The lead swan at flight progress k (0…1) of a tap. */
const leadAt = k => lerp3(L.sky.from, L.sky.to, Math.min(1, Math.max(0, k)));
/** The lead swan at film time t. */
const filmLead = t => {
  const i = Math.max(0, L.legs.findLastIndex(([from]) => t >= from)), [from, a, b] = L.legs[i];
  return lerp3(a, b, Math.min(1, Math.max(0, (t - from) / ((L.legs[i + 1]?.[0] ?? F.chase) - from))));
};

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
// The grey duckling's story tap: the swans fly over once more and the camera turns after them.
export const WISH_REPLAY = Object.freeze({
  duration: 7.4, fromPose: true, absolute: true,
  keys: [
    ...flockKeys([[1.2, .75], [2, .65], [2.8, .58], [3.6, .52], [4.4, .5], [5.2, .5]], 0),
    { t: 6.4, look: [SPOT[0], .82, SPOT[2]], angle: SETTLE_YAW + .4, distance: 2.3, height: .55 },
  ],
});
// Close-ups of what is small or across the water (core/close-ups.js).
const near = plan => closeUpPlan({ from: SWANS_POSE, arrive: 1.5, ...plan });
export const SWANS_CLOSE_UPS = Object.freeze({
  fish: near({ look: [L.fish[0], .6, L.fish[1]], angle: .5, distance: 3, height: 1 }),
  otter: near({ look: [LAKE.driftwood.x, .45, LAKE.driftwood.z], angle: .7, distance: 2.6, height: 1.3, stay: 2.8 }),
  deer: near({ look: [LAKE.deer.x, 1.2, LAKE.deer.z], angle: 2.1, distance: 3.6, height: .7, stay: 2.8 }),
  feather: near({ look: [L.feather[0], .4, L.feather[1]], angle: .8, distance: 1.9, height: 1.15, stay: 2.8 }),
});
export const swansGround = lakeGround;

export function createSwansScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'swans'),
    renderScene: scene, ...SWANS_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xe8a0b0, fog: [26, 80], fogColor: 0xd8a0b8,
    hemisphere: [0xffd0e0, 0xa890b0, 1.6],
    sun: { color: 0xff9a8a, intensity: 2, position: [-12, 4.2, -6] },
  });
  // Late-autumn evening: violet overhead, pink and peach at the horizon, the sun low in the west.
  const sky = addSkyDome(THREE, scene, { top: 0x5a4c9a, horizon: 0xffa0a8, below: 0xd8a0b8,
    sun: { direction: [-1, .07, -.55], color: 0xfff0dc, glow: 0xff7c8c, size: 5.5 } });
  // Dusk deepens a little when the swans have gone: the first stars come out.
  const night = createNightfall(THREE, scene, { sky, lights, sink: 6 });
  const sound = createStorySound(audio);
  const set = createLake(THREE, scene, kit);

  const grey = createBird(THREE, scene, kit, 'ugly', L.swim[0][0], L.swim[0][2], 0, sound, { tapSound: 'cheep' });
  const flock = addGroup(THREE, scene, 'Swans');
  const swans = L.vee.map(() => createBird(THREE, scene, kit, 'swan', 0, 0, 0, sound, { tapSound: 'trumpet', parent: flock }));
  // Their pale reflections gliding over the water below them.
  const mirror = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff4f4, transparent: true, opacity: .3, depthWrite: false }), swans.length);
  mirror.name = 'Swan reflections on the water';
  mirror.frustumCulled = false;
  scene.add(mirror);

  const otter = createOtter(THREE, scene, kit, LAKE.driftwood), deer = createDeer(THREE, scene, kit, { ...LAKE.deer, yaw: 1.3 });
  const fish = createFish(THREE, scene, kit, { x: L.fish[0], z: L.fish[1] }), leaves = createLeafFall(THREE, scene, kit, { x: L.leaves[0], z: L.leaves[1] });
  const feather = createFeather(THREE, scene, kit, { x: L.feather[0], z: L.feather[1] });
  const life = [otter, deer, fish, leaves, feather];
  // The golden leaf he nudges, his rings and wake, and the splashes of his chase.
  const toy = addGroup(THREE, scene, 'Golden leaf');
  mesh(leafShape(THREE, kit, 'heart'), new THREE.MeshLambertMaterial({ color: 0xe8a830, side: THREE.DoubleSide, flatShading: true }), 0, 0, 0, .3, .34, .3, toy).rotation.x = -Math.PI / 2 + .1;
  const rings = createRipples(THREE, kit, scene, { count: 3, size: 1.3 }), leafRings = createRipples(THREE, kit, scene, { name: 'Leaf ripples', count: 2, size: .6 });
  const wake = createWake(THREE, kit, scene), kicks = [0, 1].map(() => createSplash(THREE, kit, scene, { size: .6, drops: 7 }));

  let time = 0, shadows = null;
  const film = createSwansFilm({ layout: { ...L, settle: SETTLE_YAW }, setTime: value => { time = value; }, resetPose, sound });
  const closeUps = createCloseUps();
  const wishAgain = createActionClock(WISH_REPLAY.duration), pass = createActionClock(WISH_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: WISH_REPLAY,
    ready: () => !film.playing && !wishAgain.active && !closeUps.active,
    playing: () => wishAgain.active,
    start() { wishAgain.start(); pass.start(); closeUps.block(WISH_REPLAY.duration); sound('trumpet'); },
    react() { grey.onTap(); },
  });
  let heading = 0, idle = 0, shot = 0;
  const at4 = new THREE.Matrix4(), flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), SKY_YAW), spot3 = new THREE.Vector3(), size3 = new THREE.Vector3();

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    set.air.update(dt);
    const settled = !film.playing, t = settled ? S.settle : time, again = wishAgain.update(dt), p = pass.update(dt);
    const act = (window, edge = .5) => (settled ? 0 : hold(t, window, edge));
    const now = F.cuts.filter(cut => t >= cut).length, fresh = now !== shot;
    shot = now;
    // The flock in a V, at a steady speed: in the film shot by shot, on a tap right across the sky.
    const flying = settled ? (p >= 0 ? span(p, [0, 6.6]) : 1) : t < F.flock ? 0 : t >= F.chase ? 1 : .5;
    const lead = settled ? leadAt(flying) : t < F.flock ? L.legs[0][1] : filmLead(t);

    // He swims out on the lake, plays with a leaf, looks up, turns after the swans, paddles
    // after them, and is alone again with a white feather.
    let x = SPOT[0], z = SPOT[2], facing = SETTLE_YAW;
    const chasing = !settled && t >= F.chase && t < F.wish;
    if (settled) { if (p > .3 && p < 6.4) facing = yawTo(SPOT, lead); }
    else if (t < S.swim[1]) { const q = swimPath.progress(smooth(span(t, S.swim))); [x, , z] = q.position; facing = q.yaw; }
    else if (t < S.turn) facing = -Math.PI / 2;
    else if (t < F.chase) facing = t < F.flock ? 1.25 : yawTo(SPOT, lead);
    else if (chasing) { const q = chasePath.progress(smooth(span(t, S.chase))); [x, , z] = q.position; facing = q.yaw; }
    grey.object.position.set(x, WATER, z);
    heading = (t === 0 && !settled) || fresh ? facing : turnToward(heading, facing, dt, 2.4);
    grey.object.rotation.y = heading;
    const replay = again < 0 ? 0 : hold(again, [.6, 6.2], .6), mine = settled ? restless(idle, 0, { peck: 0, strength: .8 * (1 - replay) }) : {};
    const gaze = act(S.watch, .6), hear = act(S.hear, .5), rush = act([S.chase[0] + .2, S.chase[1] - 1.6], .7), notice = act(S.notice, .7), nudge = act(S.nudge, .35), glance = act([S.drift[0], S.nudge[0] - .5], .6);
    const going = settled ? 0 : between(t, ...S.swim, 1) + between(t, ...S.chase, 1);
    grey.pose(dt, {
      swim: 1, pace: 1 + 1.1 * rush, lookUp: settled ? .35 + .5 * replay : Math.max(.95 * gaze, .55 * act([S.hear[0] + 1.6, S.hear[1]], .7), .3 * rush, .35 * smooth(span(t, [S.notice[1], S.settle])), .5 * act([S.feather[0], S.notice[0]], .6), .5 * glance * (1 - part(t, S.drift))),
      look: settled ? mine.look : .6 * hear * Math.sin((t - S.hear[0]) * 1.5) + .35 * act([S.swim[0] + 1, S.swim[1] - 1], 1) * Math.sin(t * .8) + .55 * notice,
      tilt: settled ? mine.tilt + .15 : .35 * act([S.hear[0] + 1, S.hear[1] - 1], .6) + .35 * notice + .25 * glance, shake: mine.shake ?? 0,
      bow: .35 * act([S.swim[0] + 2, S.swim[1] - 1], 1) + .45 * notice, peck: .55 * nudge, lean: .2 * rush, stretch: .9 * rush + .25 * gaze + .4 * replay, flap: .9 * rush, huddle: .5 * act(S.duck, .8),
      quack: act([S.chase[0] + .5, S.chase[0] + 1.3], .2) + act([64.6, 65.4], .2),
      expression: settled ? 'happy' : t < S.drift[0] ? 'sad' : t < S.hear[0] ? 'happy' : t < F.wings ? 'surprised' : t < F.wish ? 'happy' : t < S.notice[0] ? 'sad' : 'happy',
      closed: act([S.notice[1] + 1, S.notice[1] + 2.4], .2) > .5,
    });
    rings.show(idle, Math.max(.4, .9 * Math.min(1, going)), x, z);
    wake.show(Math.min(1, going) * (chasing ? 1 : .8), x - Math.sin(heading) * .35, z - Math.cos(heading) * .35, heading, idle);
    kicks.forEach((kick, i) => {
      const beat = (t * .9 + i * .5) % 1;
      kick.show(rush > .5 ? beat : 1, x - Math.sin(heading) * .5 + Math.cos(heading) * (i ? .35 : -.35), z - Math.cos(heading) * .5 - Math.sin(heading) * (i ? .35 : -.35));
    });
    // The golden leaf rocks down before his bill; he nudges it and it spins away.
    const down = settled ? 1 : part(t, S.drift), gone = settled ? 1 : smooth(span(t, S.float));
    toy.visible = !settled && t > S.drift[0] && t < F.flock;
    toy.position.set(L.leaf[0] + .5 * (1 - down) * Math.sin(t * 2.3) - 1.1 * gone, .085 + 2.8 * (1 - down), L.leaf[1] - .1 * gone);
    toy.rotation.set(.5 * (1 - down) * Math.sin(t * 2.3), .4 * t + 3 * gone, .4 * (1 - down) * Math.cos(t * 2.1));
    leafRings.show(idle, settled || down < 1 || t > F.flock ? 0 : .8, toy.position.x, toy.position.z);

    flock.visible = settled || t >= F.flock && t < F.chase;
    const across = [Math.cos(SKY_YAW), 0, -Math.sin(SKY_YAW)], along = [Math.sin(SKY_YAW), 0, Math.cos(SKY_YAW)];
    swans.forEach((swan, i) => {
      const [side, back] = L.vee[i], sway = .14 * Math.sin(idle * 1.1 + i * 1.7);
      swan.object.position.set(lead[0] + across[0] * side + along[0] * back, lead[1] - .15 * Math.abs(side) + sway, lead[2] + across[2] * side + along[2] * back);
      swan.object.rotation.set(0, SKY_YAW, .05 * Math.sin(idle * .8 + i), 'YXZ');
      const call = settled ? (p >= 0 ? hold(p, [.6, 1.6], .2) : 0) : hold(t, [28 + i * .5, 28.8 + i * .5], .2) + hold(t, [53 + i * .4, 53.8 + i * .4], .2);
      swan.pose(dt, { fly: 1, spread: .5, quack: call, look: i === 0 && !settled ? .5 * act([F.wings + 1.5, F.wings + 6], .8) : 0, lookUp: i === 0 && !settled ? -.25 * act([F.wings + 1.5, F.wings + 6], .8) : 0 });
      const { x: sx, y: sy, z: sz } = swan.object.position, low = Math.max(0, 1 - (sy - 3) / 4) * (((sx + 2) / 10.5) ** 2 + ((sz + 5) / 7.5) ** 2 < 1 ? 1 : 0);
      mirror.setMatrixAt(i, at4.compose(spot3.set(sx, .04, sz), flat, size3.set(1.15 * low, 1, .5 * low)));
    });
    mirror.visible = flock.visible;
    mirror.instanceMatrix.needsUpdate = true;

    feather.fall(settled ? 1 : part(t, S.feather));
    for (const one of life) one.update(dt);
    night.set(settled ? .3 : .3 * smooth(span(t, [F.sunset, S.settle - 2])));
    shadows?.update(dt);
  }

  function resetPose() {
    time = idle = shot = 0;
    heading = swimPath.progress(0).yaw;
    for (const action of [wishAgain, pass, storyTap, closeUps, set.air, ...life]) action.reset();
    shadows?.reset();
    grey.reset();
    swans.forEach((swan, i) => { swan.reset(); swan.pose(i * .19, { fly: 1, spread: .5 }); }); // no two beat as one
    update(0);
  }
  function reset() {
    film.reset();
    resetPose();
  }
  reset();
  mergeRigidParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [-1.5, -2], half: 9, intensity: .42, keep: node => !/drops|Shore|leaf|leaves|vane/i.test(node.name) });
  // (a tap while the reaction still plays only sounds again)
  const prop = (id, one, radius, y, cue) => {
    const react = () => { if (!one.active) one.start(); sound(cue); };
    return { id, object: one.object, hit: createHitBox(THREE, one.object, { radius, y }), ...(SWANS_CLOSE_UPS[id] ? closeUps.target(SWANS_CLOSE_UPS[id], react) : { onTap: react }) };
  };
  return Object.assign(template.complete({
    update, reset, music: MUSIC.swans,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'swans', object: flock, hit: swans[0].hit, onTap() { pass.start(); sound('trumpet'); swans.forEach(swan => swan.react()); } },
      prop('leaves', leaves, 1.3, 2.4, 'rustle'),
      prop('fish', fish, .8, .3, 'splash'),
      prop('otter', otter, .9, .4, 'giggle'),
      prop('deer', deer, 1, 1.1, 'hello'),
      prop('feather', feather, .45, .1, 'bloom'),
    ].map(toTapTarget),
  }), { watch: film });
}
