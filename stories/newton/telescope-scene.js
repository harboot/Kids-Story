import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { isaacPose } from './camera.js';
import { createEyepiece } from './eyepiece.js';
import { GARDEN, createGarden, gardenGround } from './garden.js';
import { metadata } from './metadata.js';
import { createMiller } from './miller.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { approach, createReaction, lambert, lerp, createKit } from './props.js';

// Scene 8, "The Little Telescope": Isaac polishes a tiny mirror, puts it in his short tube
// and aims it at the sky. Jupiter swells into view with its four moons. Every other tap on
// Isaac: he swings the telescope to Venus, a little crescent, and back again. A tap on the
// telescope shows the view through it: Jupiter, then Venus, then Saturn.
export const TELESCOPE_LAYOUT = Object.freeze({
  bench: Object.freeze([-1.5, .25]), stand: Object.freeze([.15, .05]), mount: Object.freeze([1.15, 1.35, -.35]), miller: Object.freeze({ x: -2.6, z: .65, yaw: .5 }),
  jupiter: Object.freeze([4.6, 9.4, -18]), venus: Object.freeze([-7, 8.4, -17]), saturn: Object.freeze([-.6, 11.2, -21]),
});
const L = TELESCOPE_LAYOUT;
export const TELESCOPE_STEPS = Object.freeze({ polish: [.4, 3], walk: [3.2, 4.8], fit: 5.2, aim: [5.6, 7], look: [6.8, 8.8], grow: [7.3, 8.6], hello: [9.2, 11], cheer: [11.2, 12.4], settle: 13.2 });
const S = TELESCOPE_STEPS;
export const telescopeGround = gardenGround;
export const TELESCOPE_POSE = isaacPose([L.stand[0], 1.2, L.stand[1]], { orbitGround: telescopeGround });
export const TELESCOPE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-1.5, 1.2, 0], angle: .2, distance: 4.6, height: 1.3 }, // the little mirror
    { t: 3.4, look: [-.6, 1.3, 0], angle: .05, distance: 5, height: 1.2 },
    { t: 5.8, look: [.6, 1.4, -.2], angle: -.15, distance: 4.6, height: .9 }, // the little tube
    { t: 8.4, look: [4.4, 7.8, -12], angle: -.12, distance: 14, height: -4.2 }, // Jupiter!
    { t: 10.4, look: [4.6, 7.8, -12], angle: -.2, distance: 13, height: -4.2 },
    { t: 12.4, look: [.6, 1.8, -.6], angle: .05, distance: 6, height: 1 },
  ],
});
export const VENUS_STORY = Object.freeze({ end: 9, turn: [.4, 2], look: [2, 4], grow: [2.4, 3.6], shrink: [5.8, 6.8], back: [6, 7.6], wave: [4, 5.6] });
export const VENUS_CINEMATIC = Object.freeze({ duration: 9, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [.4, 1.5, -.4], angle: .15, distance: 5, height: .9 }, { t: 3.8, look: [-5, 6.4, -12], angle: .12, distance: 14, height: -3.4 }, { t: 5.6, look: [-5.2, 6.4, -12], angle: .2, distance: 13, height: -3.4 }, { t: 7.8, look: [.6, 1.8, -.6], angle: .05, distance: 6, height: 1 }] });
export const PEEK = Object.freeze({ end: 11, open: [1.6, 3.8], zoom: [2.4, 6], close: [8, 9.6], planets: Object.freeze(['jupiter', 'venus', 'saturn']) });
/** The camera leans in slowly to the eyepiece, stays while he looks, and eases back. */
export const PEEK_CINEMATIC = Object.freeze({ duration: PEEK.end, fromPose: true, absolute: true,
  keys: [{ t: 2.8, look: [.9, 1.45, -.2], angle: .06, distance: 3.6, height: .7 }, { t: 8.4, look: [.9, 1.45, -.2], angle: -.04, distance: 3.4, height: .65 }] });
const SMALL = .14;

export function createTelescopeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'telescope'), ...TELESCOPE_POSE, renderScene: scene, intro: TELESCOPE_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x1a2250, fog: [44, 110], fogColor: 0x26305e, hemisphere: [0xc0ccff, 0x4a5a46, 1.7], sun: { color: 0xcfdcff, intensity: 1.3, position: [-5, 9, 7] } });
  const sound = createStorySound(audio), garden = createGarden(THREE, scene, kit, { sound });
  const isaac = createPerson(THREE, scene, kit, 'student', { x: L.bench[0], z: L.bench[1], sound });
  const miller = createMiller(THREE, scene, kit, { ...L.miller, sound });
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n);
  const brass = lambert(THREE, 0xe6b440, { emissive: 0x4a3000 }), tube = lambert(THREE, 0x9a5a3a, { emissive: 0x241008 }), dark = matte(0x4e3424);

  // The telescope: a short stout tube on a ball, with the eyepiece on its side.
  const [mx, my, mz] = L.mount;
  mesh(drum(.3, .38, .08), dark, mx, .04, mz); mesh(drum(.06, .08, my - .2, 8), dark, mx, (my - .2) / 2, mz); mesh(round, brass, mx, my - .16, mz, .15, .15, .15);
  const telescope = addGroup(THREE, scene, 'Telescope', mx, my, mz), body = addGroup(THREE, telescope, 'Telescope tube');
  mesh(drum(.17, .17, .9).rotateX(Math.PI / 2), tube, 0, 0, .12, 1, 1, 1, body);
  for (const z of [-.33, .12, .57]) mesh(new THREE.TorusGeometry(.172, .024, 6, 22), brass, 0, 0, z, 1, 1, 1, body);
  mesh(drum(.045, .045, .14, 10).rotateZ(Math.PI / 2), brass, -.22, 0, .42, 1, 1, 1, body); mesh(round, dark, -.3, 0, .42, .03, .05, .05, body);
  const scope = { id: 'telescope', object: telescope, hit: createHitBox(THREE, telescope, { y: 0, radius: .6, name: 'Telescope hit area' }) };
  const scopeReact = createReaction(() => sound('stop'));
  const aimAt = ([x, y, z]) => ({ yaw: Math.atan2(x - mx, z - mz), pitch: -Math.atan2(y - my, Math.hypot(x - mx, z - mz)) });
  const rest3 = { yaw: -.3, pitch: .1 }, toJupiter = aimAt(L.jupiter), toVenus = aimAt(L.venus);
  const aim = (a, b, k) => { telescope.rotation.set(lerp(a.pitch, b.pitch, k), lerp(a.yaw, b.yaw, k), 0, 'YXZ'); };

  // The planets, seen small until the telescope finds them.
  const planet = (id, name, position, build) => {
    const object = addGroup(THREE, scene, name, ...position), view = addGroup(THREE, object, `${name} view`), turn = build(view), react = createReaction(() => sound('wonder'));
    let time = 0, size = SMALL, amount = 0;
    return { id, object, view, hit: createHitBox(THREE, object, { y: 0, radius: 1.6, name: `${name} hit area` }), onTap: react.onTap,
      size(k) { size = lerp(SMALL, 1, k); },
      update(dt) { amount = react.step(dt); time += dt; view.scale.setScalar(size * (1 + .25 * amount * Math.sin(time * 4) ** 2)); turn?.(dt, amount); },
      reset() { react.reset(); time = amount = 0; size = SMALL; turn?.(0, 0); this.update(0); } };
  };
  const jupiter = planet('jupiter', 'Jupiter', L.jupiter, view => {
    mesh(new THREE.IcosahedronGeometry(1, 2), matte(0xf0d0a0, { emissive: 0x806040 }), 0, 0, 0, 1, .94, 1, view);
    for (const [y, r, tint] of [[.45, .895, 0xc07848], [.1, .995, 0xd89860], [-.28, .96, 0xb86c40], [-.62, .79, 0xd8a070]]) mesh(new THREE.TorusGeometry(r, .075, 5, 30).rotateX(Math.PI / 2), matte(tint, { emissive: 0x402010 }), 0, y * .94, 0, 1, 1, 1, view);
    mesh(round, matte(0xc85a3a, { emissive: 0x501800 }), .35, -.25, .91, .2, .13, .09, view);
    const moons = [0, 1, 2, 3].map(i => { const moon = addGroup(THREE, view, `Jupiter moon ${i + 1}`); mesh(new THREE.IcosahedronGeometry(1, 1), matte([0xfff0c0, 0xe8f0ff, 0xffe0d0, 0xe0d8c0][i], { emissive: 0x909080 }), 0, 0, 0, .16, .16, .16, moon); return moon; });
    let turn = 0;
    const place = () => moons.forEach((moon, i) => { const a = turn * (1 - i * .18) + i * 1.9, r = 1.45 + i * .38; moon.position.set(Math.cos(a) * r, Math.sin(a) * r * .12, Math.sin(a) * r * .7); });
    place();
    return (dt, amount) => { turn = dt ? turn + dt * (.35 + 1.4 * amount) : 0; place(); };
  });
  const venus = planet('venus', 'Venus', L.venus, view => {
    const shape = new THREE.Shape(); shape.absarc(0, 0, 1, -Math.PI / 2, Math.PI / 2, false); shape.absellipse(0, 0, .45, 1, Math.PI / 2, -Math.PI / 2, true);
    mesh(new THREE.ShapeGeometry(shape, 24), new THREE.MeshBasicMaterial({ color: 0xfff2c8, side: THREE.DoubleSide, fog: false }), 0, 0, 0, 1, 1, 1, view);
    mesh(new THREE.CircleGeometry(.98, 28), new THREE.MeshBasicMaterial({ color: 0x2a3466, side: THREE.DoubleSide, fog: false }), 0, 0, -.03, 1, 1, 1, view);
    return null;
  });
  const saturn = planet('saturn', 'Saturn', L.saturn, view => {
    mesh(new THREE.IcosahedronGeometry(.8, 2), matte(0xecd090, { emissive: 0x705830 }), 0, 0, 0, 1, .92, 1, view);
    const rings = addGroup(THREE, view, 'Saturn rings'); rings.rotation.set(.35, 0, .3);
    for (const [r, tint] of [[1.15, 0xf4dcae], [1.34, 0xc8a878]]) mesh(new THREE.TorusGeometry(r, .08, 4, 36).rotateX(Math.PI / 2), matte(tint, { emissive: 0x604828 }), 0, 0, 0, 1, .3, 1, rings);
    let turn = 0;
    return (dt, amount) => { turn = dt ? turn + dt * 2 * amount : 0; rings.rotation.y = turn + .12 * amount * Math.sin(turn * 3); };
  });
  const toSaturn = aimAt(L.saturn), towards = { jupiter: toJupiter, venus: toVenus, saturn: toSaturn };
  // The little mirror he polishes.
  const mirror = addGroup(THREE, scene, 'Little mirror');
  mesh(drum(.15, .15, .035, 22).rotateX(Math.PI / 2), brass, 0, 0, 0, 1, 1, 1, mirror); mesh(drum(.12, .12, .01, 22).rotateX(Math.PI / 2), lambert(THREE, 0xe8f4ff, { emissive: 0x7080a0 }), 0, 0, .024, 1, 1, 1, mirror);

  const way = createPathMover([[L.bench[0], 0, L.bench[1]], [(L.bench[0] + L.stand[0]) / 2, 0, .55], [L.stand[0], 0, L.stand[1]]]);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), point = { x: 0, y: 0, z: 0 }, left = new THREE.Vector3(), right = new THREE.Vector3();
  const sparkle = (x, y, z, color, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint: color });
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !isaac.busy || reducedMotion(), onSettle() { rest(); sky(1, 0, 0); } });
  const venusTurn = createActionClock(VENUS_STORY.end, { onEnd() { rest(); sky(1, 0, 0); } });
  const story = createStoryTap({ plan: VENUS_CINEMATIC, ready: () => clock.settled && !venusTurn.active && !peek.active && !isaac.busy, playing: () => venusTurn.active,
    start: () => venusTurn.start(), react: () => isaac.onTap() });
  let heading = 0, arms = 0;

  /** The planets' size (0 a dot, 1 full) and where the telescope points (0 Jupiter, 1 Venus). */
  function sky(big, small, swing) { jupiter.size(big); venus.size(small); saturn.size(small); aim(toJupiter, toVenus, swing); }
  /** As play goes on: Isaac beside his telescope. */
  function rest() {
    resetTravel(isaac.travel); miller.cheer = 0;
    if (!clock.settled) return;
    heading = .45; arms = 0; mirror.visible = false;
    Object.assign(isaac.travel, { weight: 1, x: L.stand[0], z: L.stand[1], yaw: heading });
  }

  function opening(t, dt) {
    const T = isaac.travel, at = way.progress(smooth(Math.max(0, Math.min(1, span(t, S.walk)))));
    heading = turnToward(heading, t < S.walk[0] ? .5 : t < S.walk[1] - .2 ? at.yaw : t < S.hello[0] ? 1.7 : .45, dt, 4.5);
    Object.assign(T, { weight: 1, x: at.position[0], z: at.position[2], yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .05], .3),
      lean: hold(t, S.look, .6), wave: hold(t, S.hello, .6), cheer: hold(t, S.cheer, .5), reach: hold(t, [S.fit - .3, S.aim[1] - .5], .5) });
    T.carry = smooth(arms = approach(arms, t < S.fit ? 1 : 0, 3 * dt));
    mirror.visible = t < S.fit;
    const turned = smooth(span(t, S.aim));
    jupiter.size(smooth(span(t, S.grow))); venus.size(0); saturn.size(0); aim(rest3, toJupiter, turned);
    miller.cheer = hold(t, [1, 2.8], .5) + hold(t, [8.4, 12.6], .7);
    if (clock.passed(S.polish[0]) || clock.passed(1.6)) sound('tools');
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.fit)) { sound('prism'); sparkle(mx, my, mz + .3, 0xffe07a); }
    if (clock.passed(S.aim[0])) sound('stop');
    if (clock.passed(S.grow[0])) sound('wonder');
    if (clock.passed(S.grow[1])) sparkle(L.jupiter[0], L.jupiter[1], L.jupiter[2] + 1.6, 0xfff0b0, 18);
    if (clock.passed(S.hello[0])) sound('giggle');
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n, dt) {
    const V = VENUS_STORY, T = isaac.travel;
    heading = turnToward(heading, n > V.turn[0] && n < V.look[1] ? 1.2 : .45, dt, 4.5);
    Object.assign(T, { weight: 1, x: L.stand[0], z: L.stand[1], yaw: heading, reach: hold(n, V.turn, .5) + hold(n, V.back, .5), lean: hold(n, V.look, .6), wave: hold(n, V.wave, .5) });
    sky(1, smooth(span(n, V.grow)) * (1 - smooth(span(n, V.shrink))), smooth(span(n, V.turn)) * (1 - smooth(span(n, V.back))));
    miller.cheer = hold(n, [3, 6], .6);
    if (venusTurn.passed(V.turn[0]) || venusTurn.passed(V.back[0])) sound('stop');
    if (venusTurn.passed(V.grow[0])) sound('wonder');
    if (venusTurn.passed(V.grow[1])) sparkle(L.venus[0], L.venus[1], L.venus[2] + .6, 0xfff0b0, 14);
    if (venusTurn.passed(V.wave[0])) sound('giggle');
  }

  // A tap on the telescope: he bends to it and the round view opens, a new planet each time.
  let turnIn = 0, looking = null, from = toJupiter;
  const peek = createActionClock(PEEK.end, { onEnd() { eyepiece.show(null); looking = null; rest(); sky(1, 0, 0); } });
  scope.cinematic = () => (clock.settled && !venusTurn.active && !peek.active ? PEEK_CINEMATIC : null);
  scope.onTap = () => {
    scopeReact.onTap();
    if (!clock.settled || venusTurn.active || peek.active) return;
    looking = PEEK.planets[turnIn % PEEK.planets.length]; turnIn++;
    from = toJupiter; peek.start();
  };
  function gaze(n) {
    const T = isaac.travel, part = span_ => smooth(Math.max(0, Math.min(1, span(n, span_))));
    const open = part(PEEK.open) * (1 - part(PEEK.close));
    Object.assign(T, { weight: 1, x: L.stand[0], z: L.stand[1], yaw: heading, lean: hold(n, [.6, PEEK.close[1]], 1), reach: hold(n, [.6, PEEK.close[1]], 1) });
    aim(from, towards[looking], part([.2, 2]) * (1 - part([PEEK.close[1], PEEK.end])));
    eyepiece.show(open > .001 ? looking : null, open, part(PEEK.zoom));
    for (const each of [jupiter, venus, saturn]) each.size(each.id === looking || each.id === 'jupiter' ? 1 : 0);
    miller.cheer = hold(n, [1.4, 3], .5);
    if (peek.passed(PEEK.open[0])) sound('wonder');
    if (peek.passed(PEEK.close[0])) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      const n = venusTurn.update(step), p = peek.update(step);
      if (venusTurn.active) work(n, step); else if (peek.active) gaze(p); else { rest(); sky(1, 0, 0); }
    }
    const tapped = scopeReact.step(step);
    body.position.z = .08 * tapped * Math.sin(tapped * 12); body.rotation.z = .5 * tapped;
    for (const each of [isaac, miller, garden, sparkles, jupiter, venus, saturn, eyepiece]) each.update(step);
    if (mirror.visible) {
      isaac.object.updateWorldMatrix(true, true);
      isaac.joint('leftWrist').getWorldPosition(left); isaac.joint('rightWrist').getWorldPosition(right);
      mirror.position.copy(left.add(right).multiplyScalar(.5)); mirror.position.y += .04; mirror.rotation.y = isaac.object.rotation.y;
    }
  }
  function reset() {
    for (const each of [clock, venusTurn, peek, story, isaac, miller, garden, jupiter, venus, saturn, eyepiece]) each.reset();
    turnIn = 0; looking = null;
    scopeReact.reset(); sparkles.clear(); heading = .5; arms = 1; rest();
    Object.assign(isaac.travel, { weight: 1, x: L.bench[0], z: L.bench[1], yaw: heading, carry: 1 });
    mirror.visible = true; aim(rest3, toJupiter, 0);
    update(0);
  }
  mergeRigidParts(THREE, scene);
  const eyepiece = createEyepiece(THREE, scene);
  reset();
  return template.complete({ update, reset, music: MUSIC.telescope, tapTargets: [
    { ...targetOf(isaac), id: 'isaac', cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(scope), cinematic: scope.cinematic },
    ...[miller, jupiter, venus, saturn, ...garden.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
