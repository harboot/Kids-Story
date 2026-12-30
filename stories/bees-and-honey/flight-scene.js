import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createFlightFilm } from './flight-watch.js';
import { BIBI, TITI, createBee, crowdBeeShape, footing } from './bee.js';
import { bibiPose } from './camera.js';
import { NEST } from './hivetree.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPath, glide } from './path.js';
import { TAU, arc, chance, createInstances, createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';
import { HIVE, addYardLife, atHive, createYard, yardGround } from './yard.js';

// Scene 2, "The First Flight": Bibi walks out of her hive, which hangs in a great tree, onto
// the wax ledge and looks down. So high! She counts with three little hops and jumps, drops a little, finds her
// wings and flies one wide round over the valley to the middle of the sky, where she plays.
// Titi follows on a dandelion seed. Every tap on Bibi is the next wonder: two loops with a
// rainbow behind her, a cloud to bounce on, and her sisters who fly a flower round her.
const HIGH = 7, FRONT = .12, HOVER = .5;
const inside = atHive(0, NEST.board + footing(), 2.6), edge = atHive(0, NEST.board + footing(), 6.2);
export const FLIGHT_LAYOUT = Object.freeze({ inside, edge, middle: Object.freeze([0, HIGH, 0]), titiStart: Object.freeze(atHive(1.9, NEST.board + footing(TITI.size, .8), 5.2)), titi: Object.freeze([-2.5, HIGH - .7, -.7]) });
const L = FLIGHT_LAYOUT;
export const FLIGHT_STEPS = Object.freeze({ walk: [.9, 3], look: [3.1, 4.1], hops: Object.freeze([4.3, 4.85, 5.4]), jump: 6, fly: [6, 12], titi: [7, 12.4], cheer: [12.1, 13.1], settle: 13.9 });
const S = FLIGHT_STEPS;
export const ROUTE = createPath([edge, [-6.7, 5.9, -6], [-5.2, 4.7, -3.6], [-4.3, 4.9, 1.4], [0, 5.6, 5], [4.4, 6.6, 3], [5.2, 7.6, -1.6], [2.5, 8.2, -5], [-.4, 7.7, -3.4], L.middle]);
const DRIFT = createPath([L.titiStart, [-8, 9, -5.6], [-5.6, 9.2, -2.6], [-3.4, 7.6, -1], L.titi]);
/** Where Bibi is on her round, `t` seconds into the opening. */
export const flightAt = t => ROUTE.at(glide(span(t, S.fly)));
export { yardGround };
export const FLIGHT_POSE = bibiPose(L.middle, { orbitGround: yardGround });
const round2 = v => Math.round(v * 100) / 100;
/** During her round the camera stays near the middle of the garden and looks out at her. */
const follow = t => { const [x, y, z] = flightAt(t); return { t, look: [x, y, z].map(round2), angle: round2(Math.atan2(-x, -z)), distance: 4.9, height: .7 }; };
export const FLIGHT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-10.6, 9.4, -9.8], angle: HIVE.yaw - .18, distance: 11.5, height: -.4 }, // the hives in the great tree
    { t: 2.8, look: [-8.6, 5.8, -8], angle: HIVE.yaw + .12, distance: 4.6, height: .7 }, // out she comes
    { t: 4.2, look: [-8.3, 5.7, -7.7], angle: HIVE.yaw + .2, distance: 3.6, height: .5 }, // one, two, three
    { t: 5.8, look: [-8.2, 5.8, -7.6], angle: HIVE.yaw + .05, distance: 4.8, height: .8 },
    ...[7.2, 8, 8.8, 9.6, 10.4].map(follow),
    { t: 11.6, look: [0, 7.1, -.6], angle: .02, distance: 5.2, height: .7 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['loops', 'bounce', 'friends']),
  loops: Object.freeze({ end: 7, turn: [.1, .9], fly: [.7, 5], radius: 1.45, trail: [.8, 5.8] }),
  bounce: Object.freeze({ end: 6.8, cloud: [.1, 5.6], hops: Object.freeze([1.2, 2.3, 3.4, 4.5]), hop: 1.1 }),
  friends: Object.freeze({ end: 7.2, form: [.1, 5.9] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  loops: view(7.2, { t: 1.4, look: [0, 8.2, 0], angle: .1, distance: 6, height: .1 }, { t: 5, look: [0, 8.2, 0], angle: -.3, distance: 6, height: .3 }),
  bounce: view(7, { t: 1.4, look: [0, 7.3, 0], angle: -.3, distance: 5.8, height: .5 }, { t: 5, look: [0, 7.3, 0], angle: .35, distance: 5.8, height: .4 }),
  friends: view(7.4, { t: 1.6, look: [0, 7, 0], angle: 0, distance: 6.1, height: .3 }, { t: 5.2, look: [0, 7, 0], angle: .25, distance: 6.1, height: .6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const RAINBOW = Object.freeze([0xff6a7a, 0xffa84a, 0xffe45a, 0x8ae06a, 0x5ac4ff, 0xb48aff]), PUFFS = 40, FRIENDS = 25;

export function createFlightScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'flight'), ...FLIGHT_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xb8e2f6, fog: [42, 120], fogColor: 0xd4ecf0, hemisphere: [0xffffff, 0x8aa878, 2.3], sun: { color: 0xfff0c0, intensity: 2.1, position: [6, 10, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3a94e2, mid: 0x9cd6f4, horizon: 0xf4f4dc, sun: { direction: [.55, .55, -.62], color: 0xfff6cc, size: 6 } });
  const sound = createStorySound(audio), yard = createYard(THREE, scene, kit), set = createPropSet(THREE, scene, sound);
  addYardLife(THREE, set, kit);

  // Three birds that glide in a wide ring under the clouds.
  set.prop('birds', 'Swallows', [7, 14, 6], 0, { y: -30, radius: .1 }, 'tweet', object => {
    const birds = [0, 1, 2].map(i => {
      const bird = addGroup(THREE, object, 'Swallow'), blue = kit.matte(0x3f62b8), touch = kit.mesh(new THREE.SphereGeometry(1.8, 7, 5), new THREE.MeshBasicMaterial({ visible: false }), 0, 0, 0, 1, 1, 1, bird); touch.name = 'Swallow touch area';
      kit.mesh(kit.round, blue, 0, 0, 0, .36, .32, .8, bird); kit.mesh(kit.round, kit.matte(0xfff4e4), 0, -.1, .1, .3, .26, .68, bird); kit.mesh(kit.round, blue, 0, .16, .7, .3, .28, .3, bird); kit.mesh(kit.round, kit.matte(0xf08050), 0, .04, .84, .2, .14, .16, bird); kit.mesh(new THREE.ConeGeometry(.08, .26, 5).rotateX(Math.PI / 2), kit.matte(0xffc040), 0, .14, 1.08, 1, 1, 1, bird);
      for (const s of [-1, 1]) { kit.mesh(kit.round, kit.matte(0x241c28), s * .2, .22, .88, .055, .07, .05, bird); const tail = kit.mesh(kit.round, blue, s * .18, 0, -1.05, .08, .03, .5, bird); tail.rotation.y = s * -.3; }
      const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Swallow wing', s * .25, .1, .1); const feather = kit.mesh(kit.round, blue, s * .75, 0, -.12, .8, .04, .26, wing); feather.rotation.y = s * .3; return { wing, s }; });
      return { bird, wings, i };
    });
    let flown = 0, before = 0;
    return (k, time) => { flown = time ? flown + Math.max(0, time - before) * (.16 + .22 * k) : 0; before = time; for (const { bird, wings, i } of birds) { const a = -flown - i * .34, r = 13 + i % 2 * 1.6; bird.position.set(Math.sin(a) * r, .8 * Math.sin(time * .7 + i) + i * .5 + 1.2 * k * Math.sin(time * 2 + i), Math.cos(a) * r); bird.rotation.set(0, a - Math.PI / 2, .25); for (const { wing, s } of wings) wing.rotation.z = s * (.08 + (.2 + .3 * k) * Math.sin(time * 5 + i)); } };
  });

  const bibi = createBee(THREE, scene, kit, BIBI), titi = createBee(THREE, scene, kit, TITI);
  bibi.object.rotation.order = 'YXZ';
  const seed = addGroup(THREE, scene, 'Dandelion seed'), silk = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a6a6a, flatShading: true });
  kit.mesh(new THREE.CylinderGeometry(.025, .03, 1.7, 5), kit.matte(0xe8d8a8), 0, 1.15, 0, 1, 1, 1, seed); kit.mesh(kit.round, kit.matte(0xb08050), 0, .3, 0, .08, .17, .08, seed);
  for (let i = 0; i < 22; i++) { const thread = kit.mesh(new THREE.CylinderGeometry(.045, .01, 1.05, 4).translate(0, .52, 0), silk, 0, 1.95, 0, 1, 1, 1, seed), a = i * 2.39996; thread.rotation.set(0, a, -(.35 + .9 * Math.sqrt(i / 21)), 'YXZ'); }
  const hits = { bibi: createHitBox(THREE, bibi.object, { radius: 1.05, y: .1, name: 'Bibi hit area' }), titi: createHitBox(THREE, titi.object, { radius: 1.3, y: .5, name: 'Titi hit area' }) };
  const taps = { nudge: createReaction(() => sound('giggle'), { duration: 1.8 }), titi: createReaction(() => sound('hello')) };

  // The rainbow behind her loops, the cloud to bounce on, and her sisters.
  const trail = createInstances(THREE, scene, 'Rainbow trail', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x303030 }), PUFFS * 6);
  for (let i = 0; i < PUFFS; i++) for (let n = 0; n < 6; n++) trail.color(i * 6 + n, RAINBOW[n]);
  const cloud = addGroup(THREE, scene, 'Bouncy cloud'), white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x5a6470, flatShading: true });
  for (const [x, y, z, s] of [[0, -.75, 0, 1], [-1.1, -.85, .1, .8], [1.1, -.85, -.1, .85], [.5, -.8, .75, .75], [-.5, -.82, -.75, .75], [-1.9, -1, 0, .5], [1.95, -1, 0, .55]]) kit.mesh(kit.round, white, x, y, z, s, s * .7, s, cloud);
  const friends = createInstances(THREE, scene, 'Sister bees', crowdBeeShape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), FRIENDS);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 };
  const sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.4, tint }); };

  let heading = HIVE.yaw, tumble = 0, turn = 0, next = 0, now = WONDERS.order[0], joy = 0, glideOn = 0, lift = 0, away = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createFlightFilm({ flightAt, hiveYaw: HIVE.yaw, resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const still = Object.freeze({ rear: HOVER, flap: 1, walk: 0, sleep: 0, open: 0, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 });
  function calm() { joy = tumble = turn = lift = away = 0; Object.assign(bibi, still); for (const node of [trail.mesh, cloud, friends.mesh]) node.visible = false; }
  function settled() { calm(); heading = FRONT; glideOn = 1; Object.assign(titi, { ...still, rear: .9, flap: 0, cheer: .9 }); }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { taps.nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    const walked = smooth(part(t, S.walk)), flown = glide(span(t, S.fly)), flying = t >= S.jump;
    if (flying) bibi.object.position.set(...ROUTE.at(flown));
    else { const hop = S.hops.reduce((sum, start) => sum + arc((t - start) / .42, .42), 0); bibi.object.position.set(...inside.map((v, i) => v + (edge[i] - v) * walked)); bibi.object.position.y += hop; }
    const wanted = !flying ? HIVE.yaw : flown > .97 ? FRONT : ROUTE.yaw(flown); heading = t < .05 ? wanted : turnToward(heading, wanted, dt, 4.6);
    const down = hold(t, S.look, .4), air = smooth(span(t, [S.hops[0], S.jump + .2])), up = smooth(span(t, [S.fly[1] - .9, S.fly[1]]));
    Object.assign(bibi, { walk: hold(t, S.walk, .25), flap: air, pitch: .28 * down + .25 * hold(t, [S.jump, S.jump + .9], .4), nod: .25 * down, open: Math.max(.8 * down, hold(t, [S.jump + .1, S.jump + 1.6], .3)), rear: HOVER * up, roll: .28 * hold(t, [S.jump + 1.4, S.fly[1] - 1.3], .7), cheer: hold(t, S.cheer, .5) });
    glideOn = smooth(part(t, S.titi)); const hold2 = smooth(span(t, [S.titi[0] - 1.2, S.titi[0] - .3])); Object.assign(titi, { ...still, flap: 0, rear: .8 + .1 * hold2, cheer: .9 * hold2, wave: hold(t, [3, 4.6], .7) });
    joy = hold(t, S.cheer, .6);
    if (passed(.2)) sound('dawn'); if (passed(1.2)) sound('patter'); if (passed(S.look[0])) sound('gulp');
    S.hops.forEach((at, i) => { if (passed(at)) sound(['one', 'two', 'three'][i]); });
    if (passed(S.jump)) sound('takeoff'); if (passed(S.jump + 1.3)) sound('soar'); if (passed(S.titi[0])) sound('breeze');
    if (passed(S.cheer[0])) { sound('giggle'); sparkle(L.middle, 0xffe07a, 18); }
  }

  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'loops') {
      const a = TAU * 2 * smooth(part(n, I.fly)), side = hold(n, [I.turn[0], I.fly[1] - .1], .8); turn = (Math.PI / 2 - FRONT) * side; tumble = -a; lift = I.radius * (1 - Math.cos(a)); away = I.radius * Math.sin(a);
      bibi.rear = HOVER * (1 - side); joy = side; bibi.cheer = hold(n, [5.4, 6.2], .5); trail.mesh.visible = n > I.trail[0]; const fade = 1 - smooth(span(n, [I.trail[1] - .3, I.trail[1] + .8]));
      for (let i = 0; i < PUFFS; i++) { const b = (i + .5) / PUFFS * TAU, drawn = smooth((a - b - .5) * 3) * fade; for (let k = 0; k < 6; k++) { const r = I.radius + .42 - k * .17; trail.put(i * 6 + k, [r * Math.sin(b), HIGH + I.radius - r * Math.cos(b), -.12], Math.max(.001, .13 * drawn)); } }
      if (wonder.passed(I.fly[0])) sound('loop'); if (wonder.passed(I.fly[0] + 2.1)) sound('loop'); if (wonder.passed(5.3)) sparkle([0, HIGH + 1.4, 0], 0xffffff, 20);
    } else if (now === 'bounce') {
      const there = hold(n, I.cloud, .7); cloud.visible = there > .01; bibi.rear = HOVER + .4 * there; bibi.flap = 1 - .75 * there; let hop = 0, press = 0;
      for (const start of I.hops) { hop += arc((n - start) / I.hop, 1.5); press += hold(n, [start - .12, start + .02], .12) * .5; }
      lift = hop; turn = TAU * smooth(part(n, [I.hops[1], I.hops[3]])); bibi.cheer = Math.min(1, hop); joy = hold(n, [1.4, 5.4], .6);
      cloud.position.set(0, HIGH - footing(1, .9) + .35 - 3 * (1 - there), 0); cloud.scale.set(there * (1 + .12 * press) + .001, there * (1 - .3 * press) + .001, there * (1 + .12 * press) + .001);
      if (wonder.passed(.2)) sound('puff'); for (const start of I.hops) if (wonder.passed(start)) sound('boing');
    } else {
      const k = hold(n, I.form, 1.1); friends.mesh.visible = k > .01; joy = bibi.cheer = k; turn = 0;
      for (let i = 0; i < FRIENDS; i++) { const a = i / FRIENDS * TAU + n * .55, r = (1.95 + .38 * Math.cos(5 * (a - n * .2))) + 5 * (1 - k); friends.put(i, [Math.sin(a) * r, HIGH + Math.cos(a) * r, -.3 - 2.5 * (1 - k)], Math.max(.001, .62 * k), [-Math.PI / 2, Math.PI + .25 * Math.sin(n * 2 + i), 0]); }
      if (wonder.passed(.2)) sound('buzz'); if (wonder.passed(1.4)) sound('formation'); if (wonder.passed(5.6)) sparkle(L.middle, 0xffe07a, 20);
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), nudged = taps.nudge.step(step), cheerful = taps.titi.step(step);
    if (film.playing) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm(); bibi.object.position.set(away, HIGH + lift, 0); }
    passed = () => false;
    bibi.object.position.y += .12 * smooth(t - S.fly[1]) * Math.sin((t - S.fly[1]) * 1.4); bibi.object.rotation.set(tumble, heading + turn, 0);
    const told = bibi.look; bibi.look += .3 * nudged * Math.sin(t * 5);
    // Titi hangs under her seed; tapped, the wind takes her up in a little swing.
    const [x, y, z] = DRIFT.at(glideOn), free = smooth(glideOn * 6), swing = free * (.12 * Math.sin(t * 1.1) + .35 * cheerful * Math.sin(t * 2.4));
    titi.object.position.set(x + .25 * free * Math.sin(t * .7) + .9 * Math.sin(swing), y + .2 * free * Math.sin(t * 1.2) + .9 * cheerful, z); titi.object.rotation.set(0, (1 - free) * HIVE.yaw + free * .35 + .6 * cheerful * Math.sin(t * 1.6), swing); if (!film.playing) titi.open = Math.max(cheerful, .7 * joy);
    seed.position.copy(titi.object.position); seed.rotation.set(0, t * .15 * free, swing);
    for (const thing of [yard, sky, bibi, titi, sparkles]) thing.update(step);
    bibi.look = told; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ wonder, yard, sky, bibi, titi, set, ...Object.values(taps)]) thing.reset();
    sparkles.clear(); next = glideOn = 0; heading = HIVE.yaw; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.flight, tapTargets: [
    { id: 'bibi', object: bibi.object, hit: hits.bibi, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'titi', object: titi.object, hit: hits.titi, onTap: taps.titi.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
