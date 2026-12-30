import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createHatchFilm } from './hatch-watch.js';
import { milaPose } from './camera.js';
import { MILA, createCaterpillar } from './caterpillar.js';
import { addCritters, addOtto } from './critters.js';
import { HOLE, createEatenShell } from './egg.js';
import { createGarden, gardenGround } from './garden.js';
import { metadata } from './metadata.js';
import { PLANT, createMilkweed, onStep, underAt, underLeaf } from './milkweed.js';
import { MUSIC } from './music.js';
import { KEEP, addPicnic } from './picnic.js';
import { arc, chance, createInstances, createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 2, "Hello, World!": noon, a few days later. The egg rocks, somebody nibbles a hole in
// it from inside, and Mila looks out. She eats most of her own shell, creeps out and along
// the under side of the leaf, and leans down to say hello. Every tap on her is the next
// wonder: a snack of leaf, a swing on a silk thread, and a song played on her own body.
const TURN = 1.05; // the garden is seen from another side than in scene 1
const HANG = Object.freeze([0, underLeaf(.5), 0]), CLING = MILA.radius + .03;
const inShell = ([x, y, z]) => [x, HANG[1] + y, z], onLeaf = (x, z) => [x, underAt(x, z) - CLING, z];
/** The way she goes: curled up in the shell, out of the hole, up to the leaf and along it. */
export const TRACK = Object.freeze([
  ...[[.05, -.62, -.22], [.28, -.85, -.2], [.16, -1.15, -.26], [-.16, -1.24, -.1], [0, -1.27, .3], HOLE, [-.06, -1.42, 1.02], [-.5, -1.25, 1.42], [-1, -.8, 1.52]].map(inShell),
  onLeaf(-1.32, 1.3), onLeaf(-.75, 1.22), onLeaf(0, 1.25), onLeaf(.75, 1.25), onLeaf(1.55, 1.15),
]);
const MIDDLE = Object.freeze([.75, HANG[1] - .85, 1.25]);
export const HATCH_LAYOUT = Object.freeze({ hang: HANG, middle: MIDDLE, otto: Object.freeze(onStep(.58)), thread: Object.freeze([.6, underAt(.6, 1.3), 1.3]) });
const L = HATCH_LAYOUT;
export const HATCH_STEPS = Object.freeze({ rock: [.4, 3.4], nibble: [2, 4], peek: [3.8, 5], hello: [5, 5.9], feast: [6, 8.2], creep: [7.6, 11.6], rear: [11.2, 12.4], cheer: [12, 13.2], settle: 13.9 });
const S = HATCH_STEPS;
export const BITTEN = Object.freeze({ hole: .29, left: .74 }); // how much of the shell is gone when she looks out, and in the end
export const hatchGround = (x, z) => gardenGround(x * Math.cos(TURN) - z * Math.sin(TURN), x * Math.sin(TURN) + z * Math.cos(TURN));
export const HATCH_POSE = milaPose(MIDDLE, { orbitGround: hatchGround });
export const HATCH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4.5, 0], angle: .6, distance: 5.4, height: -.2 }, // the same leaf at noon
    { t: 2.6, look: [0, 4.25, .1], angle: .3, distance: 3.2, height: -.1 }, // crack!
    { t: 5, look: [0, 4.05, .5], angle: .12, distance: 2.7, height: .05 }, // hello
    { t: 7.4, look: [-.1, 4.1, .6], angle: -.3, distance: 3.1, height: -.1 }, // the shell tastes good
    { t: 9.6, look: [-.4, 4.4, 1], angle: -.2, distance: 3.6, height: -.4 }, // up to the leaf
    { t: 11.8, look: [.6, 4.4, 1.25], angle: .1, distance: 3.7, height: -.35 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['snack', 'thread', 'song']),
  snack: Object.freeze({ end: 6.8, come: [.2, 1.4], bites: Object.freeze([1.7, 2.5, 3.3, 4.1]), gulp: [4.3, 5.9] }),
  thread: Object.freeze({ end: 7.4, down: [.2, 5.7], swing: [1.4, 5.2] }),
  song: Object.freeze({ end: 6, notes: [.4, 2.8], again: [3, 5.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  snack: view(7, { t: 1.6, look: [1.15, 4.1, 1.6], angle: .2, distance: 2.9, height: 0 }, { t: 5, look: [.8, 4.4, 1.4], angle: -.2, distance: 3.3, height: -.2 }),
  thread: view(7.6, { t: 1.7, look: [.6, 3.4, 1.3], angle: .15, distance: 4.9, height: .3 }, { t: 5.2, look: [.6, 3.4, 1.3], angle: -.3, distance: 4.9, height: .4 }),
  song: view(6.2, { t: 1.4, look: [.4, 4.4, 1.3], angle: -.35, distance: 3.9, height: -.2 }, { t: 4.6, look: [.4, 4.4, 1.3], angle: .35, distance: 3.9, height: -.1 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), NOTES = MILA.parts;
const RAINBOW = Object.freeze([0xff6a6a, 0xff9a4a, 0xffc84a, 0xf4ec5a, 0xa8e45a, 0x5ad47a, 0x5ad4c8, 0x5ab4ff, 0x7a8cff, 0xa87aff, 0xff7ad0]);

export function createHatchScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'hatch'), ...HATCH_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xaee0fa, fog: [34, 115], fogColor: 0xdcf0f4, hemisphere: [0xffffff, 0xa4c078, 2.4], sun: { color: 0xfffae0, intensity: 2.2, position: [4, 13, 7] } });
  const sky = addSky(THREE, scene, { top: 0x2f8fe8, mid: 0x86ccf6, horizon: 0xe4f6fa, sun: { direction: [-.42, .72, -.55], color: 0xfffbe0, size: 5.4 } });
  const land = addGroup(THREE, scene, 'Turned garden', 0, 0, 0, TURN), sound = createStorySound(audio), garden = createGarden(THREE, land, kit, { keep: KEEP }), plant = createMilkweed(THREE, scene, kit);
  // Shell and caterpillar ride on the leaf; `carried` holds world spots inside the leaf's own space.
  const carried = addGroup(THREE, plant.leaf, 'On the leaf', -PLANT.x, -PLANT.leafY, -PLANT.z), rocking = addGroup(THREE, carried, 'Rocking shell', ...HANG);
  const shell = createEatenShell(THREE, rocking, kit, [0, 0, 0]), track = new THREE.CatmullRomCurve3(TRACK.map(p => new THREE.Vector3(...p)), false, 'centripetal'), mila = createCaterpillar(THREE, carried, kit, track, { grip: underAt });
  const full = track.getLength(), lookOut = (() => { let best = 0, near = Infinity; for (let i = 0; i <= 300; i++) { const p = track.getPointAt(i / 300), d = Math.hypot(p.x - HOLE[0], p.y - HANG[1] - HOLE[1] + .06, p.z - HOLE[2] - .28); if (d < near) { near = d; best = i / 300 * full; } } return best; })();

  const set = createPropSet(THREE, scene, sound), landSet = createPropSet(THREE, land, sound), nudge = createReaction(() => sound('hello'), { duration: 1.8 });
  addOtto(THREE, set, kit, L.otto, Math.atan2(MIDDLE[0] - L.otto[0], MIDDLE[2] - L.otto[2]) + .3);
  addCritters(THREE, landSet, kit, ['ants', 'mushrooms', 'bluebells', 'pillbug']); addPicnic(THREE, landSet, kit);

  // Her snack (a piece of leaf that loses a bite at a time), the silk thread and the notes.
  const snack = addGroup(THREE, carried, 'Snack'), slices = Array.from({ length: 5 }, (_, i) => { const slice = addGroup(THREE, snack, 'Snack slice'); kit.mesh(new THREE.CylinderGeometry(.42, .42, .07, 5, 1, false, i / 5 * Math.PI * 2, Math.PI * 2 / 5).rotateX(Math.PI / 2), kit.matte(i % 2 ? 0x74c450 : 0x66b646), 0, 0, 0, 1, 1, 1, slice); return slice; });
  const thread = kit.mesh(new THREE.CylinderGeometry(.014, .014, 1, 5).translate(0, -.5, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), ...L.thread, 1, 1, 1, carried); thread.name = 'Silk thread';
  const notes = createInstances(THREE, scene, 'Notes', new THREE.IcosahedronGeometry(.13, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a3a3a }), NOTES * 2); for (let i = 0; i < NOTES * 2; i++) notes.color(i, RAINBOW[i % NOTES]);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 }, face = new THREE.Vector3(), toThread = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
  const sparkle = ([x, y, z], tint, amount = 12) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1, tint }); };

  let next = 0, now = WONDERS.order[0], joy = 0, rock = 0;
  let storyTime = 0, elapsed = 0, passed = () => false;
  const film = createHatchFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  function calm() { joy = 0; Object.assign(mila, { chew: 0, bulge: null, bounce: null, look: 0, rear: 1 }); Object.assign(mila.hang, { weight: 0, swing: 0 }); snack.visible = thread.visible = notes.mesh.visible = false; }
  function settled() { calm(); mila.object.visible = true; mila.head = full; mila.long = MILA.length; shell.eat(BITTEN.left); rocking.rotation.z = 0; }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    rock += dt * 7; rocking.rotation.z = .1 * hold(t, S.rock, .6) * Math.sin(rock);
    shell.eat(BITTEN.hole * part(t, S.nibble) + (BITTEN.left - BITTEN.hole) * part(t, S.feast));
    mila.object.visible = t >= S.nibble[0]; // before that the whole shell hides her
    const out = smooth(part(t, S.peek)), gone = smooth(part(t, S.creep)), tucked = lookOut - .5;
    mila.head = tucked + (lookOut - tucked) * out + (full - lookOut) * gone;
    mila.long = .9 + .45 * out + (MILA.length - 1.35) * smooth(part(t, [S.creep[0], S.creep[0] + 2.4]));
    mila.chew = Math.max(hold(t, S.nibble, .4), hold(t, [S.feast[0], S.feast[1] - .3], .4)); mila.bulge = null;
    mila.look = .45 * hold(t, [4.8, 5.1], .4) - .45 * hold(t, [5.5, 5.8], .4) - .4 * hold(t, [S.creep[0], 9], .8) + .5 * hold(t, [9.6, 11], .8);
    mila.rear = smooth(part(t, S.rear)); joy = hold(t, S.cheer, .6);
    if (passed(.5) || passed(2) || passed(3)) sound('crack');
    if (passed(S.peek[0] + .3)) { sound('pop'); sparkle([0, HANG[1] + HOLE[1], .9], 0xffe89a, 16); }
    if (passed(S.hello[0] + .1)) sound('hello');
    if (passed(S.feast[0]) || passed(S.feast[0] + 1.3)) sound('munch');
    if (passed(S.creep[0] + .5)) sound('crawl');
    if (passed(S.cheer[0])) { sound('giggle'); sparkle(MIDDLE, 0xb8ff8a, 16); }
  }

  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'snack') {
      const come = smooth(part(n, I.come)), eaten = I.bites.filter(bite => n >= bite).length;
      carried.worldToLocal(mila.headGroup.getWorldPosition(face));
      snack.visible = eaten < 4 || n < I.bites[3] + .3; snack.position.set(face.x + .06 + .9 * (1 - come), face.y - .16 - 1.2 * (1 - come), face.z + .5); snack.rotation.z = .8 * (1 - come) - .2 + .12 * Math.sin(n * 2);
      slices.forEach((slice, i) => { const gone = i === 4 ? part(n, [I.bites[3], I.bites[3] + .25]) : i < 4 ? part(n, [I.bites[i], I.bites[i] + .25]) : 0; slice.scale.setScalar(Math.max(.001, come * (1 - smooth(gone)))); });
      mila.chew = hold(n, [I.bites[0] - .1, 4.6], .3); mila.bulge = n > I.gulp[0] && n < I.gulp[1] ? -.3 + 1.6 * part(n, I.gulp) : null; joy = hold(n, [4.8, 5.8], .6);
      if (wonder.passed(I.come[0])) sound('shimmer');
      if (wonder.passed(I.bites[0]) || wonder.passed(I.bites[2])) sound('munch');
      if (wonder.passed(4.8)) { sound('giggle'); sparkle(MIDDLE, 0xb8ff8a); }
    } else if (now === 'thread') {
      const [x, y, z] = L.thread, low = hold(n, I.down, 1.6), swing = .5 * hold(n, I.swing, 1) * Math.sin((n - I.swing[0]) * 2.4);
      Object.assign(mila.hang, { weight: low, x, y: y - .8 - .7 * low, z, swing }); thread.visible = low > .02; joy = hold(n, [1.6, 5.2], .8);
      if (wonder.passed(I.down[0])) sound('silk');
      if (wonder.passed(2.2) || wonder.passed(4.2)) sound('giggle');
    } else {
      const run = (t, window, back) => { const at = part(t, window); return at <= 0 || at >= 1 ? -1 : back ? 1 - at : at; }, first = run(n, I.notes, false), second = run(n, I.again, true);
      mila.bounce = back => { let up = 0; for (const at of [first, second]) if (at >= 0) up = Math.max(up, Math.exp(-(((back - (at * 1.4 - .2)) * 6) ** 2))); return .3 * up; };
      notes.mesh.visible = true; joy = hold(n, [.6, 5], .8);
      for (let i = 0; i < NOTES * 2; i++) { const again = i >= NOTES, k = i % NOTES, u = part(n, again ? [I.again[0] + (NOTES - 1 - k) * .2, I.again[0] + (NOTES - 1 - k) * .2 + 1.3] : [I.notes[0] + k * .2, I.notes[0] + k * .2 + 1.3]), x = 1.5 - k * .27; notes.put(i, [x + .3 * Math.sin(u * 5 + k), HANG[1] - .7 - arc(u, .4) - .9 * u, 1.75 + .5 * u + .3 * chance(i)], Math.max(.001, Math.sin(Math.PI * u) * 1.2)); }
      if (wonder.passed(I.notes[0])) sound('scale');
      if (wonder.passed(I.again[0])) sound('bells');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), touched = nudge.step(step);
    if (film.playing) opening(t, step); else { const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm(); }
    passed = () => false;
    const look = mila.look; mila.look += .3 * touched * Math.sin(t * 2.5);
    for (const thing of [plant, mila, garden, sky, sparkles]) thing.update(step);
    mila.look = look;
    if (thread.visible) { toThread.copy(mila.headGroup.position).sub(thread.position); const long = toThread.length(); thread.scale.set(1, Math.max(.01, long), 1); thread.quaternion.setFromUnitVectors(down, toThread.normalize()); }
    set.update(step, joy); landSet.update(step, joy);
  }
  function resetPose() {
    storyTime = elapsed = 0; passed = () => false;
    for (const thing of [ wonder, plant, mila, garden, sky, nudge, set, landSet]) thing.reset();
    sparkles.clear(); next = rock = 0; now = WONDERS.order[0]; calm(); mila.update(0); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.hatch, tapTargets: [
    { id: 'mila', object: mila.object, hit: mila.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...set.targets, ...landSet.targets,
  ].map(toTapTarget) }), watch: film };
}
