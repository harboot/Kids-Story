import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createArm } from './arm.js';
import { createStorySound } from './audio.js';
import { FESTIVAL_POSE } from './camera.js';
import { createCarrier } from './carrier.js';
import { createDrone } from './drone.js';
import { createFestivalFriends } from './festival-friends.js';
import { SCREENS, STAGE, createFestival } from './festival.js';
import { createFox } from './fox.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createFarmRobot } from './picker.js';
import { TAU, createKit, lerp } from './props.js';
import { createRaka, rakaView } from './raka.js';
import { createRov } from './rov.js';
import { createRover } from './rover.js';
import { createSnake } from './snake.js';
import { createTobo } from './tobo.js';
import { createVacuum } from './vacuum.js';
import { createWalker } from './walker.js';

// Scene 10, "The Walking Robot": the stage lights up, the walking robot wobbles and finds its
// balance, asks Tobo to dance, the other nine robots join, and Raka hugs Tobo.
export const FESTIVAL_LAYOUT = Object.freeze({
  walker: Object.freeze([-.6, -.7]), enter: Object.freeze([-.6, -3.2]), tobo: Object.freeze({ x: 1.6, z: 1.5, yaw: -.2 }),
  raka: Object.freeze({ x: 3.65, z: 1.6, yaw: -.35 }), hug: Object.freeze([3, 1.55]), five: Object.freeze([1.22, -.25]), pass: Object.freeze([3.1, -.2]),
});
const L = FESTIVAL_LAYOUT;
export const FESTIVAL_STEPS = Object.freeze({ lights: [.2, 1.4], walk: [1.4, 3.6], wobble: [2.8, 4.4], ask: [4.4, 5.8], join: [5.2, 7.6], dance: [6.4, 10.4], hug: [10, 11], hearts: 11.1, back: [11.8, 12.6], cheer: [12.7, 13.5], settle: 13.5 });
const S = FESTIVAL_STEPS;
export const RAKA_VIEW = rakaView(L.raka);
export const festivalGround = (x, z) => (x > .8 && x < 4.2 && z > .5 && z < 2.6 ? 2.1 : 1.1);
export const PLAYS = Object.freeze({ order: Object.freeze(['balance', 'dance', 'five']),
  balance: Object.freeze({ end: 8 }), dance: Object.freeze({ end: 10 }),
  five: Object.freeze({ end: 9, go: [.4, 2.4], high: [2.6, 4.8], back: [5.6, 8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const PLAY_CINEMATICS = Object.freeze({
  balance: view(8.1, { t: 2, look: [-.6, 1.6, -.6], angle: .45, distance: 6.4, height: 1.2 }, { t: 6, look: [-.6, 1.6, -.6], angle: -.35, distance: 6.4, height: 1.2 }),
  dance: view(10.1, { t: 2.4, look: [0, 1.6, -1], angle: .2, distance: 11, height: 3.4 }, { t: 8, look: [0, 1.6, -1], angle: -.2, distance: 11, height: 3.4 }),
  five: view(9.1, { t: 2.2, look: [.1, 1.6, -.3], angle: -.15, distance: 5.8, height: 1.4 }, { t: 6, look: [.1, 1.6, -.3], angle: .15, distance: 5.8, height: 1.4 }),
});
export const FESTIVAL_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.6, -3], angle: 0, distance: 11, height: 2.4 }, // the lights come on
    { t: 1.8, look: [-.6, 1.6, -2], angle: .1, distance: 8, height: 2 },
    { t: 3.6, look: [-.6, 1.6, -.8], angle: .3, distance: 6.2, height: 1.4 }, // wobble
    { t: 5, look: [.4, 1.3, .3], angle: -.15, distance: 6.6, height: 2 }, // dance with me
    { t: 7.4, look: [0, 1.8, -1.6], angle: 0, distance: 12.4, height: 4 }, // all the robots
    { t: 9.8, look: [0, 1.6, -1], angle: .15, distance: 11.4, height: 3.6 },
    { t: 11.6, look: [1.9, 1.2, 1.5], angle: -.1, distance: 5.4, height: 2 }, // a hug
    { t: 12.6, look: [1.9, 1.2, 1.5], angle: -.15, distance: 5.6, height: 2.1 },
  ],
});
/** The nine friends: where each stands, how big, and when it arrives. */
export const GUESTS = Object.freeze([
  { id: 'vacuum', x: -4, z: 1.3, scale: .62 }, { id: 'arm', x: -6, z: -3.4, scale: .42 }, { id: 'carrier', x: -4.3, z: -1.5, scale: .85 },
  { id: 'farm', x: 4.5, z: -1.6, scale: .85 }, { id: 'drone', x: 2, z: -2.9, scale: .9, y: 3 }, { id: 'fox', x: 5.3, z: 1.1, scale: .75, y: .5 },
  { id: 'rov', x: SCREENS[0][0], z: STAGE.back + 1.05, scale: .55, y: SCREENS[0][1] - .35 }, { id: 'snake', x: -2.6, z: -3.6, scale: .85 }, { id: 'rover', x: SCREENS[1][0], z: STAGE.back + 1.25, scale: .55, y: SCREENS[1][1] - .6 },
].map(Object.freeze));
const RING = .75;
const circle = { at(s, out = [0, 0, 0]) { const a = s / RING; out[0] = Math.sin(a) * RING; out[1] = .2; out[2] = Math.cos(a) * RING; return out; } };

export function createFestivalScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'humanoid'), ...FESTIVAL_POSE, orbitGround: festivalGround, renderScene: scene, intro: FESTIVAL_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x141a3a, hemisphere: [0xe8e0ff, 0x6a5878, 2.2], sun: { color: 0xfff0d8, intensity: 1.8, position: [-3, 9, 7] } });
  const sound = createStorySound(audio);
  createFestival(THREE, scene, kit);
  const friends = createFestivalFriends(THREE, scene, kit, { sound });
  // Spotlights from above, and the lamps of the string, which twinkle.
  const cone = new THREE.ConeGeometry(1.3, 6, 20, 1, true);
  const spots = [[-3, 0xfff0a0], [.2, 0xa0e0ff], [3.2, 0xffb0d0]].map(([x, tint], i) => {
    const spot = kit.group(scene, `Spotlight ${i + 1}`, x, 6.6, -1.6), m = new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .09, depthWrite: false, side: THREE.DoubleSide });
    kit.mesh(cone, m, 0, -3, 0, 1, 1, 1, spot);
    return spot;
  });
  const lamps = Array.from({ length: 16 }, (_, i) => {
    const lamp = kit.group(scene, `String lamp ${i + 1}`, -7.5 + i, 6.1 - .45 * Math.sin((i % 8) / 7 * Math.PI), STAGE.back + .75), m = new THREE.MeshBasicMaterial({ color: 0xffe06a }); m.userData.recolors = true;
    kit.mesh(kit.round, m, 0, 0, 0, .12, .15, .12, lamp);
    return { lamp, m, tint: [0xff5a6a, 0xffd23a, 0x5ce08a, 0x6fb0f0][i % 4] };
  });
  const walker = createWalker(THREE, scene, kit), tobo = createTobo(THREE, scene, kit, L.tobo), raka = createRaka(THREE, scene, kit, L.raka);
  // The guests, each in its own stand so that it can arrive and dance.
  const stands = GUESTS.map(({ id, x, z, scale, y = 0 }) => {
    const stand = kit.group(scene, `Guest ${id}`, x, y, z), inner = kit.group(stand, 'Guest inner');
    stand.scale.setScalar(scale);
    return { id, stand, inner, y, scale };
  });
  const stage = Object.fromEntries(stands.map(guest => [guest.id, guest]));
  const podium = (x, z, r, h, tint) => { const s = kit.shapes(kit.group(scene, 'Podium', x, 0, z)); s.pipe(tint, 0, h / 2, 0, r, r + .08, h, 24); s.ring(0xffd23a, 0, h - .02, 0, r, .035, 32).rotation.x = Math.PI / 2; };
  podium(5.3, 1.1, .62, .5, 0x5a3a86);
  const vacuum = createVacuum(THREE, stage.vacuum.inner, kit, { name: 'Guest vacuum', hitArea: false });
  const arm = createArm(THREE, stage.arm.inner, kit, { name: 'Guest arm', hitArea: false });
  const carrier = createCarrier(THREE, stage.carrier.inner, kit, { name: 'Guest carrier', hitArea: false });
  const farm = createFarmRobot(THREE, stage.farm.inner, kit, { name: 'Guest farm robot', hitArea: false });
  const drone = createDrone(THREE, stage.drone.inner, kit, { name: 'Guest drone', hitArea: false });
  const fox = createFox(THREE, stage.fox.inner, kit, { name: 'Guest fox', hitArea: false });
  const rov = createRov(THREE, stage.rov.inner, kit, { name: 'Guest diver', hitArea: false });
  const snake = createSnake(THREE, stage.snake.inner, kit, { name: 'Guest snake', hitArea: false });
  const rover = createRover(THREE, stage.rover.inner, kit, { name: 'Guest rover', hitArea: false });
  const sparkles = createSparkles(THREE, scene, { count: 140 });
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 10, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: .5, tint, ...options });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const play = createActionClock(Math.max(...PLAYS.order.map(key => PLAYS[key].end)), { onEnd: calm });
  let next = 0, now = PLAYS.order[0], time = 0, turn = 0, slither = 0;
  const ready = () => clock.settled && !play.active;
  const story = {
    cinematic: () => (ready() ? PLAY_CINEMATICS[PLAYS.order[next]] : null),
    onTap() { if (!ready()) { sound('beep'); return; } now = PLAYS.order[next]; next = (next + 1) % PLAYS.order.length; play.start(); },
  };
  const reaction = (duration, variations, cue) => {
    let variation = 0, wanted = 0, amount = 0;
    const tap = createTapReaction({ duration, variations, apply(t, v) { variation = v; wanted = hold(t * duration, [.02, duration - .8], .6); }, rest() { wanted = 0; } });
    return {
      get variation() { return variation; },
      onTap() { sound(cue); tap.trigger(); },
      step(dt) { tap.update(dt); amount += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - amount)); return amount; },
      reset() { tap.reset(); variation = 0; wanted = amount = 0; },
    };
  };
  const toboTap = reaction(2.4, 2, 'toot'), rakaTap = reaction(2.4, 2, 'hello');

  const walkerAt = (x, z, yaw = 0) => { walker.object.position.set(x, 0, z); walker.object.rotation.y = yaw; };
  const rakaAt = (x, z, yaw) => { raka.object.position.set(x, 0, z); raka.object.rotation.y = yaw; };
  const toboDance = k => { tobo.object.rotation.y = L.tobo.yaw + .6 * k * Math.sin(time * 4); tobo.object.position.y = .18 * k * Math.abs(Math.sin(time * 5.2)); };
  const mix = (a, b, u) => [lerp(a[0], b[0], smooth(u)), lerp(a[1], b[1], smooth(u))];
  const arrive = k => stands.forEach(({ stand, scale }, i) => { const s = k(i); stand.visible = s > .02; stand.scale.setScalar(scale * Math.max(.01, s)); });
  /** The guests move to the music, `k` 0..1; `dt` keeps the wheels and rotors going. */
  function guests(k, dt) {
    const beat = Math.sin(time * 5.2);
    turn += dt * k; slither += dt * (.3 + 1.2 * k);
    for (const { id, inner } of stands) if (id !== 'snake') inner.position.y = id === 'drone' ? .25 * Math.sin(time * 2) + .15 * k * beat : id === 'rov' || id === 'rover' ? .06 * k * Math.abs(beat) : .2 * k * Math.abs(Math.sin(time * 5.2 + (id.length % 3)));
    vacuum.set({}); vacuum.object.rotation.y = TAU * smooth((turn % 3) / 3) * (k > 0 ? 1 : 0);
    arm.aim(1.6 * Math.sin(turn * 2.2), 3.5 + .9 * k * beat, 1.7);
    carrier.place(0, 0, { lift: k * Math.abs(beat), turn: turn * 1.4 });
    farm.place(0, 0, { yaw: .35 * k * Math.sin(time * 2.6), h: .8 + .2 * k * beat, grip: .5 + .5 * k * beat, fan: k, look: k });
    drone.place(.5 * k * Math.sin(time * 1.6), 0, 0, { spin: 1, yaw: k * Math.sin(time * 1.3) });
    fox.set({ joy: k, turn: .5 * k * Math.sin(time * 2.6) });
    rov.place(0, 0, 0, { lamps: k, spin: .4 + .6 * k, yaw: .4 * k * Math.sin(time * 2) });
    snake.place(circle, slither, { wiggle: .6, lamp: k });
    rover.place(0, 0, { look: .9 * k * Math.sin(time * 2.6) });
  }
  const light = k => spots.forEach((spot, i) => { spot.visible = k > .02; spot.scale.setScalar(Math.max(.01, k)); spot.rotation.z = .25 * Math.sin(time * .9 + i * 2.1); });
  function calm() {
    walkerAt(...L.walker); rakaAt(L.raka.x, L.raka.z, L.raka.yaw); toboDance(0); arrive(() => 1); walker.set({}); tobo.set({}); raka.set({}); raka.mood = 'smile';
  }

  let groove = 0;
  function opening(t) {
    const joy = hold(t, S.cheer, .4), danced = hold(t, S.dance, .6);
    const [x, z] = mix(L.enter, L.walker, span(t, S.walk)); walkerAt(x, z);
    walker.set({ walk: hold(t, S.walk, .3), wobble: hold(t, S.wobble, .3), wave: hold(t, S.ask, .4), dance: danced });
    arrive(i => smooth(span(t, [S.join[0] + i * .2, S.join[0] + i * .2 + .7])));
    toboDance(hold(t, [S.ask[1] - .6, S.hug[0]], .5));
    tobo.set({ wave: hold(t, [4.8, 6], .4), cheer: Math.max(danced, joy) });
    // Raka goes to Tobo for a hug, and back to their place.
    const near = smooth(span(t, S.hug)) - smooth(span(t, S.back)), [rx, rz] = mix([L.raka.x, L.raka.z], L.hug, near);
    rakaAt(rx, rz, lerp(L.raka.yaw, -Math.PI / 2, near));
    raka.set({ cheer: danced, give: hold(t, [10.4, 12.4], .5) });
    groove = danced;
    if (clock.passed(S.lights[0])) sound('click');
    if (clock.passed(S.walk[0])) sound('servo');
    if (clock.passed(S.wobble[0])) sound('uhoh');
    if (clock.passed(S.ask[0])) sound('hello');
    for (let i = 0; i < GUESTS.length; i++) if (clock.passed(S.join[0] + i * .2 + .1)) { sound('pop'); sparkle(GUESTS[i].x, (GUESTS[i].y ?? 0) + .6, GUESTS[i].z, 0xffe06a, 6); }
    if (clock.passed(S.dance[0])) sound('cheer');
    if (clock.passed(S.hearts)) { sound('giggle'); sparkle(2.1, 1.8, 1.9, 0xff7aa0, 18, { speed: .3, size: .22, life: 1.6 }); }
  }

  function work(n) {
    if (n >= PLAYS[now].end) { play.stop(); return; }
    const I = PLAYS[now];
    arrive(() => 1); toboDance(0); walkerAt(...L.walker); rakaAt(L.raka.x, L.raka.z, L.raka.yaw);
    if (now === 'balance') { // on one leg
      walker.set({ oneLeg: hold(n, [.6, 6], .8), wobble: hold(n, [1.6, 2.6], .4) });
      raka.set({ point: hold(n, [2, 4.6], .6), cheer: hold(n, [5, 6.6], .5) }); tobo.set({ dizzy: hold(n, [2.4, 5], .5) });
      if (play.passed(.6)) sound('servo');
      if (play.passed(5)) sound('cheer');
    } else if (now === 'dance') { // it dances and everyone copies
      const k = hold(n, [.6, 8.4], .8); groove = k;
      walker.set({ dance: k }); toboDance(k); tobo.set({ cheer: k }); raka.set({ cheer: k });
      if (play.passed(.4) || play.passed(4.6)) sound('cheer');
    } else { // a high five with Raka
      const near = smooth(span(n, I.go)) - smooth(span(n, I.back)), [rx, rz] = near < .5 ? mix([L.raka.x, L.raka.z], L.pass, near * 2) : mix(L.pass, L.five, near * 2 - 1), face = smooth(span(n, [I.go[1] - .6, I.go[1]])) - smooth(span(n, I.back));
      rakaAt(rx, rz, lerp(L.raka.yaw, -Math.PI / 2, near)); walkerAt(...L.walker, (Math.PI / 2) * Math.max(0, face));
      walker.set({ five: hold(n, I.high, .6) }); raka.set({ point: hold(n, I.high, .6), cheer: hold(n, [4.6, 5.8], .4) }); tobo.set({ cheer: hold(n, [3.6, 5.4], .5) });
      if (play.passed(3.4)) { sound('pop'); sparkle((L.walker[0] + L.five[0]) / 2, 1.8, (L.walker[1] + L.five[1]) / 2, 0xffe06a, 20); }
      if (play.passed(4.6)) sound('cheer');
    }
  }

  function update(dt) {
    const d = dt > 0 ? dt : 0, t = clock.update(d), tb = toboTap.step(d), rk = rakaTap.step(d);
    time += d; groove = 0;
    if (!clock.settled) opening(t);
    else if (play.update(d) >= 0 && play.active) work(play.t);
    else {
      tobo.set(toboTap.variation === 0 ? { wave: tb } : { dizzy: tb, cheer: tb * .4 });
      raka.set(rakaTap.variation === 0 ? { wave: rk } : { cheer: rk });
    }
    guests(groove, d);
    light(clock.settled ? 1 : smooth(span(t, S.lights)));
    lamps.forEach(({ m, tint }, i) => m.color.set(tint).multiplyScalar(.7 + .3 * Math.sin(time * 4 + i * 1.7)));
    for (const thing of [walker, tobo, raka, vacuum, arm, carrier, farm, drone, fox, rov, snake, rover, friends, sparkles]) thing.update(d);
  }
  function reset() {
    for (const thing of [clock, play, toboTap, rakaTap, walker, tobo, raka, vacuum, farm, drone, fox, rov, snake, rover, carrier, friends]) thing.reset?.();
    sparkles.clear(); next = time = turn = slither = 0; now = PLAYS.order[0]; arm.rest(); calm(); update(0);
  }
  calm(); arm.rest(); guests(1, 0); light(1); walker.update(0); tobo.update(0); raka.update(0);
  for (const thing of [vacuum, arm, fox, drone, rov, rover, farm, carrier]) thing.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return template.complete({ update, reset, music: MUSIC.humanoid, tapTargets: [
    { id: 'robot', object: walker.object, hit: walker.hit, cinematic: story.cinematic, onTap: story.onTap },
    { ...tobo, onTap: toboTap.onTap },
    { ...raka, onTap: rakaTap.onTap, cinematic: () => (ready() ? RAKA_VIEW : null) },
    ...friends.targets,
  ].map(toTapTarget) });
}
