import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createButterfly } from './butterfly.js';
import { milaPose } from './camera.js';
import { addCritters, addDew, addOtto } from './critters.js';
import { EGG, createEgg } from './egg.js';
import { PERCH, createGarden, gardenGround } from './garden.js';
import { metadata } from './metadata.js';
import { EGG_LEAF, PLANT, createMilkweed, leafRise } from './milkweed.js';
import { MUSIC } from './music.js';
import { TAU, chance, createInstances, createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 1, "The Tiny Egg": Mila's mother flies through the morning garden, holds on under a
// milkweed leaf, bends her abdomen up and leaves one egg. She flies to a flower, a ray of
// sun finds the egg, and for a moment baby Mila can be seen asleep inside. Every tap on the
// egg is the next wonder: the shell turns clear, a dewdrop makes rainbow rings, and the
// breeze swings the egg like a bell among petals.
const under = (u, v = 0) => PLANT.leafY + leafRise(u, v, EGG_LEAF) - .05;
const HANG = Object.freeze([0, under(.5), 0]), MIDDLE = Object.freeze([0, HANG[1] - EGG.height * .52, 0]);
/** Where Otto sits on his leaf, `u` of the way along it. */
const onStep = u => { const { y, yaw, size } = PLANT.step, r = u * EGG_LEAF.length * size; return [PLANT.x + Math.cos(yaw) * r, y + (leafRise(u, 0, EGG_LEAF) + .05) * size, PLANT.z - Math.sin(yaw) * r]; };
const OTTO = Object.freeze(onStep(.52));
export const EGG_LAYOUT = Object.freeze({
  hang: HANG, middle: MIDDLE, otto: OTTO, perch: PERCH,
  cling: Object.freeze([0, HANG[1] - 1.12, .5]), // where the mother holds on under the leaf
  eyes: Object.freeze({ eye: Object.freeze([OTTO[0], OTTO[1] + 1.15, OTTO[2]]), look: Object.freeze([MIDDLE[0], MIDDLE[1], MIDDLE[2]]) }), // what Otto sees
});
const L = EGG_LAYOUT;
export const EGG_STEPS = Object.freeze({ fly: [.1, 4.5], curl: [4.5, 5.6], lay: [5.7, 6.5], uncurl: [6.7, 7.6], leave: [7.5, 11.9], beam: [8.6, 9.8], swell: [8.8, 10.4], peek: [10, 12.4], cheer: [11.8, 13], settle: 13.9 });
const S = EGG_STEPS;
export const TINY = .3; // how small the egg looks while it is being laid
export const eggGround = gardenGround;
export const EGG_POSE = milaPose(MIDDLE, { orbitGround: eggGround });
export const EGG_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.6, 5, -3], angle: .5, distance: 8.6, height: 5.2 }, // the garden on a fresh morning
    { t: 2.4, look: [2, 4.7, -1.4], angle: .25, distance: 5, height: 1.7 }, // here she comes
    { t: 4.5, look: [.1, 4.2, .4], angle: .5, distance: 4.3, height: -.3 },
    { t: 5.8, look: [0, 4.6, .3], angle: 1.15, distance: 3.2, height: -.7 }, // her abdomen bends up to the leaf
    { t: 7.4, look: [0, 4.7, .2], angle: .95, distance: 2.9, height: -.7 }, // one tiny egg
    { t: 9.4, look: [0, 4.75, 0], angle: .6, distance: 2.6, height: -.6 },
    { t: 11.6, look: [0, 4.3, 0], angle: .2, distance: 3.2, height: -.25 }, // who is in there?
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['peek', 'rainbow', 'bell']),
  peek: Object.freeze({ end: 7, clear: [.3, 5.4], giggle: 2.4 }),
  rainbow: Object.freeze({ end: 7, swell: [.2, 1.8], rings: [1.7, 5.2], fall: [4.4, 5.1] }),
  bell: Object.freeze({ end: 6.4, swing: [.3, 4.8], petals: [.2, 5] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  peek: view(7.2, { t: 1.6, look: [0, 4.3, 0], angle: .15, distance: 2.9, height: -.1 }, { t: 5, look: [0, 4.3, 0], angle: -.25, distance: 2.8, height: -.2 }),
  rainbow: view(7.2, { t: 1.6, look: [.2, 4.5, .4], angle: .75, distance: 4.6, height: .1 }, { t: 5, look: [0, 4.3, 0], angle: .25, distance: 4.4, height: .5 }),
  bell: view(6.6, { t: 1.4, look: [0, 4.4, 0], angle: -.3, distance: 4.9, height: -.5 }, { t: 4.6, look: [0, 4.4, 0], angle: .35, distance: 4.9, height: -.3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const RINGS = Object.freeze([0xff6a6a, 0xffa84a, 0xffe45a, 0x7adc6a, 0x5ab4ff, 0xb48aff]);
const PETALS = 44, DROP = Object.freeze([.5, under(.57, .98) + .02, 2.12]); // where the big dewdrop hangs from the leaf's edge

export function createEggScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'egg'), ...EGG_POSE, renderScene: scene, intro: EGG_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xc4e8f4, fog: [30, 105], fogColor: 0xf2f0dc, hemisphere: [0xfffaea, 0xa8b878, 2.3], sun: { color: 0xffeab4, intensity: 2, position: [6, 9, 8] } });
  const sky = addSky(THREE, scene, { top: 0x4aa0e4, mid: 0xaedcf2, horizon: 0xffe6bc, sun: { direction: [.5, .4, -.77], color: 0xfff4c0, size: 5 } });
  const sound = createStorySound(audio), garden = createGarden(THREE, scene, kit), plant = createMilkweed(THREE, scene, kit);
  const local = ([x, y, z]) => [x - PLANT.x, y - PLANT.leafY, z - PLANT.z];
  const egg = createEgg(THREE, plant.leaf, kit, local(HANG)), mother = createButterfly(THREE, scene, kit, { name: 'Mother Monarch', size: .9 });
  const motherHit = createHitBox(THREE, mother.object, { radius: 1.5, y: .3, name: 'Mother Monarch hit area' }), motherTap = createReaction(() => sound('flutter'), { duration: 2.6 }), nudge = createReaction(() => sound('hello'), { duration: 1.8 });

  // Everybody who can be tapped. Dew and egg ride on the leaf, so they sway with it.
  const set = createPropSet(THREE, scene, sound), leafSet = createPropSet(THREE, plant.leaf, sound);
  addOtto(THREE, set, kit, OTTO, Math.atan2(MIDDLE[0] - OTTO[0], MIDDLE[2] - OTTO[2]) + .5); addCritters(THREE, scene, set, kit);
  const onLeaf = (u, v, r) => [u * EGG_LEAF.length, leafRise(u, v, EGG_LEAF) + .02, v * EGG_LEAF.width / 2 * .93, r];
  addDew(THREE, leafSet, kit, [onLeaf(.64, .86, .2), onLeaf(.7, .72, .13), onLeaf(.58, .7, .11), onLeaf(.76, .5, .16), onLeaf(.36, .84, .15), onLeaf(.3, -.8, .17), onLeaf(.66, -.84, .19), onLeaf(.84, -.4, .12), onLeaf(.5, -.86, .12)], onLeaf(.7, .5, 0).slice(0, 3));

  // The ray of sun, the rainbow rings, the big dewdrop and the petals.
  const beamLook = new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.75, 1.5, 15, 20, 1, true).translate(0, -7.5, 0), beamLook); beam.name = 'Ray of sun'; beam.position.set(...MIDDLE); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(.56, .2, -.8).normalize()); beam.renderOrder = 2; scene.add(beam);
  const rings = RINGS.map((tint, i) => { const ring = kit.mesh(new THREE.TorusGeometry(1.12 + i * .1, .05, 6, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: tint }), ...MIDDLE, 1, 1, 1); ring.name = 'Rainbow ring'; return ring; });
  const drop = addGroup(THREE, scene, 'Big dewdrop', ...DROP); kit.mesh(new THREE.SphereGeometry(.5, 18, 14).translate(0, -.5, 0), new THREE.MeshLambertMaterial({ color: 0xc8f0ff, emissive: 0x4a8ab0 }), 0, 0, 0, 1, 1, 1, drop); kit.mesh(kit.round, kit.matte(0xffffff), -.18, -.3, .36, .09, .12, .06, drop);
  const petals = createInstances(THREE, scene, 'Swirling petals', new THREE.CircleGeometry(.13, 7).scale(1, 1.5, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x4a2a3a, side: THREE.DoubleSide }), PETALS);
  for (let i = 0; i < PETALS; i++) petals.color(i, [0xffb4d2, 0xffffff, 0xff8abc, 0xffe48a][i % 4]);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 };
  const sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.2, tint }); };

  // The mother's ways: past the flowers and in under the leaf, then out in front, over the leaf and to her flower.
  const curve = points => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const comes = curve([[9.5, 8.4, -13], [7.2, 6.8, -8], [5.4, 4.6, -4.4], [2.6, 3.5, -3], [.5, 3.5, -1.4], L.cling]), leaves = curve([L.cling, [-.5, 3.3, 2.1], [-1.5, 4.4, 4.2], [-.6, 6.4, 3.8], [1.4, 7.4, .6], [3.6, 6.9, -4.4], PERCH]);
  const at = new THREE.Vector3(), way = new THREE.Vector3(), REST = -.55; // on her flower she looks toward the egg
  let heading = 0, next = 0, now = WONDERS.order[0], joy = 0, chime = 0;

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: settled });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  function calm() { egg.clear = egg.glow = egg.swing = plant.sway = joy = 0; for (const ring of rings) ring.visible = false; drop.visible = petals.mesh.visible = false; }
  function settled() { calm(); egg.grown = 1; Object.assign(mother, { flap: 0, spread: 1, curl: 0, pitch: 0, roll: 0 }); mother.object.position.set(...PERCH); heading = REST; }
  const ready = () => clock.settled && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    const going = t >= S.leave[0], path = going ? leaves : comes, u = smooth(part(t, going ? S.leave : S.fly));
    path.getPointAt(u, at); path.getTangentAt(u, way); mother.object.position.copy(at);
    const want = going ? (u > .93 ? REST : Math.atan2(way.x, way.z)) : u > .9 ? 0 : Math.atan2(way.x, way.z);
    heading = t < .05 ? want : turnToward(heading, want, dt, 3.6);
    mother.flap = 1 - smooth(span(t, [S.leave[1] - .6, S.leave[1] + .3]));
    // Close under the leaf she beats her wings only a little.
    mother.spread = 1 - smooth(span(t, [2.9, 3.7])) * (1 - smooth(span(t, [S.leave[0] + 1, S.leave[0] + 1.8])));
    mother.curl = smooth(span(t, S.curl)) * (1 - smooth(span(t, S.uncurl))); mother.pitch = .42 * mother.curl; mother.roll = going ? -.22 * hold(t, [S.leave[0] + .8, S.leave[1] - 1.2], .8) : .2 * hold(t, [.8, 2.6], .8);
    egg.grown = TINY * smooth(part(t, S.lay)) + (1 - TINY) * smooth(part(t, S.swell));
    egg.glow = hold(t, [S.beam[0], S.peek[1]], 1.2); egg.clear = hold(t, S.peek, .9); joy = hold(t, S.cheer, .6);
    plant.sway = -.012 * mother.curl;
    if (clock.passed(.1)) sound('morning');
    if (clock.passed(.6) || clock.passed(2.4) || clock.passed(S.leave[0] + .1)) sound('flutter');
    if (clock.passed(S.lay[0])) sound('lay');
    if (clock.passed(S.lay[1])) sparkle([0, HANG[1] - .4, .2], 0xfff0b0, 10);
    if (clock.passed(S.swell[0])) { sound('shimmer'); sparkle(MIDDLE, 0xffe07a, 16); }
    if (clock.passed(S.peek[0] + .8)) sound('hello');
    if (clock.passed(S.cheer[0])) sound('giggle');
  }

  function work(n, dt) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'peek') {
      egg.clear = hold(n, I.clear, .9); egg.glow = hold(n, I.clear, .8); joy = hold(n, [I.giggle, 4.4], .7);
      if (wonder.passed(.2)) { sound('shimmer'); sparkle(MIDDLE, 0xffe07a); }
      if (wonder.passed(I.giggle)) sound('giggle');
    } else if (now === 'rainbow') {
      const fallen = part(n, I.fall), size = smooth(part(n, I.swell));
      drop.visible = n > I.swell[0] && fallen < 1; drop.scale.set(Math.max(.01, size) * (1 - .12 * fallen), Math.max(.01, size) * (1 + .25 * smooth(fallen * 3)), Math.max(.01, size) * (1 - .12 * fallen)); drop.position.y = DROP[1] - 4.3 * fallen * fallen;
      rings.forEach((ring, i) => { const k = hold(n, [I.rings[0] + i * .12, I.rings[1] + i * .08], .9); ring.visible = k > .01; ring.scale.set(Math.max(.01, k), 1, Math.max(.01, k)); ring.position.y = MIDDLE[1] + .12 + .22 * Math.sin(n * 1.5 + i * .35); });
      egg.glow = joy = hold(n, [I.rings[0], I.rings[1]], .9);
      if (wonder.passed(I.swell[0])) sound('drip');
      if (wonder.passed(I.rings[0])) { sound('rainbow'); sparkle(MIDDLE, 0xffffff, 18); }
      if (wonder.passed(I.fall[1] - .05)) { sound('splash'); sparkle([DROP[0], .5, DROP[2]], 0xa8e8ff, 18); }
    } else {
      const amount = hold(n, I.swing, 1); chime += dt * 3; egg.swing = .3 * amount * Math.sin(chime); plant.sway = .022 * amount * Math.sin(chime + .5); joy = hold(n, [1, 4.6], .8);
      const blown = hold(n, I.petals, .9); petals.mesh.visible = blown > .01;
      for (let i = 0; i < PETALS; i++) { const a = i * 2.39996 + n * (1 + .5 * chance(i)), r = 1.35 + 1.1 * chance(i + 20), up = (chance(i + 50) + n * .13) % 1; petals.put(i, [Math.sin(a) * r, 2.5 + 2.4 * up, Math.cos(a) * r], Math.max(.001, blown * Math.sin(Math.PI * up)), [n * 1.4 + i, a, n + i]); }
      if (wonder.passed(I.petals[0])) sound('breeze');
      if (wonder.passed(1) || wonder.passed(2.8)) sound('bells');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    const flying = motherTap.step(step), touched = nudge.step(step);
    if (!clock.settled) opening(t, step);
    else {
      const n = wonder.update(step);
      if (wonder.active) work(n, step); else if (n >= 0) calm();
      // Tapped, she flutters up from her flower in a small loop and settles again.
      mother.flap = smooth(flying * 1.6); mother.object.position.set(PERCH[0] + .7 * flying * Math.sin(t * 2), PERCH[1] + 1.5 * smooth(flying), PERCH[2] + .5 * flying * Math.cos(t * 2)); mother.roll = .18 * flying * Math.sin(t * 2);
    }
    beamLook.opacity = .05 + .17 * smooth(egg.glow);
    mother.object.rotation.y = heading;
    const told = egg.swing; egg.swing += .12 * touched * Math.sin(t * 3); // a tap during a wonder rocks the egg a little
    for (const thing of [plant, egg, mother, garden, sky, sparkles]) thing.update(step);
    egg.swing = told;
    set.update(step, joy); leafSet.update(step, joy);
  }
  function reset() {
    for (const thing of [clock, wonder, plant, egg, mother, garden, sky, motherTap, nudge, set, leafSet]) thing.reset();
    sparkles.clear(); next = heading = chime = 0; now = WONDERS.order[0]; calm(); egg.grown = 0; update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: { targetIds: ['otto'], objects: [set.targets.find(target => target.id === 'otto').object], position: [...L.eyes.eye], target: [...L.eyes.look] },
    ...template.complete({ update, reset, music: MUSIC.egg, tapTargets: [
      { id: 'mila', object: egg.object, hit: egg.hit, cinematic: story.cinematic, onTap: story.onTap },
      { id: 'mother', object: mother.object, hit: motherHit, onTap: motherTap.onTap },
      ...set.targets, ...leafSet.targets,
    ].map(toTapTarget) }) };
}
