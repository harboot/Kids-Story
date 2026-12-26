import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { OCEAN_POSE } from './camera.js';
import { createDoctor } from './doctor.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createKit, lerp } from './props.js';
import { createRaka, rakaView } from './raka.js';
import { ROV, createOctopus, createRov } from './rov.js';
import { createSeaFriends } from './sea-friends.js';
import { createSeaLife } from './sea-life.js';
import { CRANE, SEA, createSea } from './sea.js';
import { createTobo } from './tobo.js';

// Scene 7, "The Deep-Sea Robot": Raka, Tobo and the captain stay on the boat while the
// diving robot goes down on its cable, turns on its lamps and takes an octopus's photo.
export const OCEAN_LAYOUT = Object.freeze({
  raka: Object.freeze({ x: -3.5, y: SEA.deck, z: -3, yaw: .35 }), tobo: Object.freeze({ x: -2.1, z: -3, yaw: .25 }), captain: Object.freeze({ x: -4.7, z: -3.2, yaw: .35 }),
  screen: Object.freeze([-6, -2.9]), octopus: Object.freeze([2.9, -1.2]), shell: Object.freeze([-2, .9]), top: 5.2, home: Object.freeze([-.2, 2.3, -.2]),
});
const L = OCEAN_LAYOUT;
export const OCEAN_STEPS = Object.freeze({ wait: [.3, 2], dive: [2, 6.2], lamps: [3.6, 4.4], glow: [4.6, 6.5], turn: [8, 9.4], click: 10.4, wave: [10.8, 12.8], cheer: [11, 12.8], settle: 13.4 });
const S = OCEAN_STEPS;
export const RAKA_VIEW = rakaView(L.raka, { pace: 1.7 });
export const oceanGround = (x, z) => (z < -2.2 && x < -.6 ? 8 : Math.hypot(x - L.octopus[0], z - L.octopus[1]) < 1.6 ? 1.8 : 1.1);
export const PLAYS = Object.freeze({ order: Object.freeze(['light', 'shell', 'photo']),
  light: Object.freeze({ end: 8 }),
  shell: Object.freeze({ end: 11, go: [.3, 2.4], down: [2.4, 3.8], grip: [3.8, 4.3], up: [4.3, 5.7], put: [7, 8.2], open: [8.2, 8.6], back: [8.8, 10.6] }),
  photo: Object.freeze({ end: 9, turn: [.4, 2], click: 3.2, wave: [3.6, 7], back: [6.8, 8.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const PLAY_CINEMATICS = Object.freeze({
  light: view(8.1, { t: 2, look: [0, 2.4, -.6], angle: .35, distance: 7.6, height: 1.6 }, { t: 6, look: [0, 2.4, -.6], angle: -.35, distance: 7.6, height: 1.6 }),
  shell: view(11.1, { t: 2.4, look: [-1.8, 1.2, .5], angle: -.3, distance: 6, height: 2 }, { t: 7.6, look: [-1.8, 1.4, .5], angle: .1, distance: 5.6, height: 1.8 }),
  photo: view(9.1, { t: 2.2, look: [1.6, 1.8, -.8], angle: -.15, distance: 6.6, height: 1.6 }, { t: 6.6, look: [1.6, 1.7, -.8], angle: -.35, distance: 6.4, height: 1.6 }),
});
export const OCEAN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3, 7.6, -2.6], angle: .2, distance: 8, height: 1.6 }, // on the boat
    { t: 2, look: [-1.6, 7, -2], angle: .15, distance: 8.6, height: 1.6 },
    { t: 4.4, look: [-.2, 4, -.4], angle: 0, distance: 8, height: 1.4 }, // down, down
    { t: 6.6, look: [0, 2.4, -.6], angle: -.1, distance: 8.6, height: 1.6 }, // the lamps and the glow
    { t: 9, look: [1.6, 1.8, -.8], angle: -.25, distance: 6.6, height: 1.6 }, // the octopus
    { t: 11.6, look: [1.8, 1.7, -.8], angle: -.3, distance: 6.4, height: 1.6 },
    { t: 12.8, look: [-.6, 4, -1], angle: 0, distance: 13.4, height: 2 },
  ],
});

export function createOceanScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'ocean'), ...OCEAN_POSE, orbitGround: oceanGround, renderScene: scene, intro: OCEAN_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x123a70, hemisphere: [0xbfe0ff, 0x45608a, 2.3], sun: { color: 0xe8f4ff, intensity: 1.6, position: [-2, 10, 6] } });
  const sound = createStorySound(audio);
  createSea(THREE, scene, kit);
  const friends = createSeaFriends(THREE, scene, kit, { sound }), life = createSeaLife(THREE, scene, kit);
  const rov = createRov(THREE, scene, kit), octopus = createOctopus(THREE, scene, kit);
  octopus.object.position.set(L.octopus[0], 0, L.octopus[1]); octopus.object.rotation.y = -.7;
  const shell = kit.group(scene, 'Shell'), sh = kit.shapes(shell);
  sh.ball(0xffd0b8, 0, 0, 0, .23, .11, .2); for (let i = -2; i <= 2; i++) sh.ball(0xff9a8a, i * .075, .085, .02, .028, .035, .16).rotation.y = i * .25; sh.ball(0xffd0b8, 0, -.02, -.19, .09, .05, .06);
  // The cable: a unit rod stretched from the crane to the robot.
  const cable = kit.group(scene, 'Cable'); kit.shapes(cable).pipe(0x1d222b, 0, .5, 0, .025, .025, 1, 7);
  const up = new THREE.Vector3(0, 1, 0), along = new THREE.Vector3();
  const tobo = createTobo(THREE, scene, kit, L.tobo), raka = createRaka(THREE, scene, kit, L.raka), captain = createDoctor(THREE, scene, kit, { ...L.captain, captain: true });
  for (const who of [tobo, raka, captain]) who.object.position.y = SEA.deck;
  const float = kit.shapes(kit.group(tobo.object, 'Lifebuoy', 0, .72, 0)); float.ring(0xff6a3a, 0, 0, 0, .66, .12, 30).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; float.ball(0xffffff, Math.sin(a) * .66, 0, Math.cos(a) * .66, .135, .135, .135); }
  // The boat's screen: it shows what the robot's camera sees.
  const [sx, sz] = L.screen, screen = kit.group(scene, 'Screen', sx, SEA.deck, sz, .5), sc = kit.shapes(screen);
  sc.pipe(0x333b49, 0, .5, 0, .07, .1, 1, 10); sc.box(0x333b49, 0, 1.4, 0, 1.3, .95, .14); sc.box(0x123a70, 0, 1.4, .075, 1.14, .8, .015);
  const picture = kit.group(screen, 'Screen picture', 0, 1.36, .1), pc = kit.shapes(picture);
  pc.ball(0xf2705a, 0, .04, 0, .2, .23, .02); for (const x of [-.07, .07]) { pc.ball(0xffffff, x, .07, .025, .05, .06, .012); pc.ball(0x1d222b, x, .065, .037, .025, .03, .008); } for (let i = -3; i <= 3; i++) pc.ball(0xf2705a, i * .085, -.19 - (i % 2) * .03, 0, .035, .09, .015);
  const sparkles = createSparkles(THREE, scene, { count: 120 });
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 10, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: .5, tint, ...options });
  const bubbles = () => sparkle(at.x, at.y + .7, at.z - .4, 0xcfefff, 3, { spread: .3, speed: .5, size: .14, life: 1.4, gravity: -1.4 });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const play = createActionClock(Math.max(...PLAYS.order.map(key => PLAYS[key].end)), { onEnd: calm });
  let next = 0, now = PLAYS.order[0], beat = 0;
  const ready = () => clock.settled && !play.active;
  const story = {
    cinematic: () => (ready() ? PLAY_CINEMATICS[PLAYS.order[next]] : null),
    onTap() { if (!ready()) { sound('beep'); return; } now = PLAYS.order[next]; next = (next + 1) % PLAYS.order.length; beat = 0; play.start(); },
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
  const toboTap = reaction(2.4, 2, 'toot'), rakaTap = reaction(2.4, 2, 'hello'), captainTap = reaction(2.4, 1, 'honk'), octoTap = reaction(2.4, 1, 'giggle');

  const at = { x: L.home[0], y: L.home[1], z: L.home[2] };
  const drive = ([x, y, z], options = {}) => {
    Object.assign(at, { x, y, z }); rov.place(x, y, z, { lamps: 1, spin: .6, ...options });
    along.set(x - CRANE[0], y + ROV.top - CRANE[1], z - CRANE[2]); const length = along.length();
    cable.position.set(CRANE[0], CRANE[1], CRANE[2]); cable.quaternion.setFromUnitVectors(up, along.normalize()); cable.scale.set(1, length, 1);
  };
  const way = (a, b, u) => a.map((v, i) => lerp(v, b[i], smooth(u)));
  const lay = () => shell.position.set(L.shell[0], .12, L.shell[1]);
  const show = k => { picture.scale.setScalar(Math.max(.01, k)); picture.visible = k > .02; };
  let octo = { wave: 0, joy: 0 }, shine = 1;
  function calm() {
    drive(L.home); lay(); show(1); tobo.set({}); raka.set({}); raka.mood = 'smile'; captain.set({}); octo = { wave: 0, joy: 0 }; shine = 1;
  }

  function opening(t) {
    const joy = hold(t, S.cheer, .4);
    const top = [-.2, L.top, -.6], y = way(top, L.home, span(t, S.dive));
    const look = smooth(span(t, S.turn)) * (1 - smooth(span(t, [12, 13.2])));
    drive(y, { lamps: smooth(span(t, S.lamps)), spin: hold(t, [1.8, 12.8], .6), yaw: 1.85 * look, flash: hold(t, [S.click, S.click + .25], .1) });
    captain.set({ wave: hold(t, S.wait, .4), cheer: joy });
    raka.set({ give: hold(t, [1.6, 6.4], .6), point: hold(t, [8.2, 10], .5), cheer: joy });
    raka.mood = t > 7 && t < 8.6 ? 'surprised' : 'smile';
    tobo.set({ wave: hold(t, [.6, 2], .4), dizzy: hold(t, [3, 5], .5), cheer: joy });
    octo = { wave: hold(t, S.wave, .5), joy: hold(t, S.wave, .5) };
    shine = smooth(span(t, S.glow)); show(smooth(span(t, [8.8, 9.4])));
    lay();
    if (t > S.dive[0] && t < S.dive[1] && Math.floor(t * 3) !== beat) { beat = Math.floor(t * 3); bubbles(); }
    if (clock.passed(S.wait[0])) sound('honk');
    if (clock.passed(S.dive[0])) sound('spray');
    if (clock.passed(S.lamps[0])) sound('click');
    if (clock.passed(S.glow[0])) sound('sparkle');
    if (clock.passed(S.click)) { sound('click'); sparkle(L.octopus[0] - .9, 1.6, L.octopus[1] + .3, 0xffffff, 18); }
    if (clock.passed(S.wave[0])) sound('giggle');
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= PLAYS[now].end) { play.stop(); return; }
    const I = PLAYS[now];
    lay(); show(1); octo = { wave: 0, joy: 0 };
    if (now === 'light') { // it looks round with bright lamps; the sea answers with its own glow
      const turn = Math.sin(Math.PI * 2 * smooth(span(n, [.6, 6.6]))), off = hold(n, [3.3, 3.9], .25);
      drive(L.home, { yaw: .9 * turn, lamps: 1 - off }); shine = 1 - .75 * hold(n, [.4, 3.2], .5) 
      raka.set({ point: hold(n, [3.8, 6.4], .6) }); tobo.set({ cheer: hold(n, [4, 6], .5) });
      if (play.passed(3.3) || play.passed(3.9)) sound('click');
      if (play.passed(4.2)) sound('sparkle');
    } else if (now === 'shell') { // down to the shell, pick it up, show it, put it back
      const over = [L.shell[0], 1.5, L.shell[1] - ROV.arm[2]];
      const pos = n < I.back[0] ? way(L.home, over, span(n, I.go)) : way(over, L.home, span(n, I.back));
      const down = smooth(span(n, I.down)) * (1 - smooth(span(n, I.up))) + smooth(span(n, I.put)) * (1 - smooth(span(n, [I.open[1], I.open[1] + .6])));
      const grip = smooth(span(n, I.grip)) * (1 - smooth(span(n, I.open)));
      const reach = lerp(ROV.rest, ROV.reach, down);
      drive(pos, { reach, grip });
      if (n > I.grip[1] && n < I.open[0]) shell.position.set(pos[0], pos[1] + ROV.arm[1] - reach - .17, pos[2] + ROV.arm[2]);
      raka.set({ give: hold(n, [.4, 8], .6), cheer: hold(n, [5.6, 7], .5) }); captain.set({ wave: hold(n, [5.8, 7.6], .5) }); tobo.set({ wave: hold(n, [6, 7.6], .5) });
      if (play.passed(I.go[0]) || play.passed(I.back[0])) sound('spray');
      if (play.passed(I.down[0]) || play.passed(I.put[0])) sound('servo');
      if (play.passed(I.grip[0])) sound('clunk');
      if (play.passed(5.6)) { sound('sparkle'); sparkle(over[0], 1, L.shell[1], 0xffd24a); }
    } else { // say cheese, octopus
      const look = smooth(span(n, I.turn)) * (1 - smooth(span(n, I.back)));
      drive(L.home, { yaw: 1.85 * look, flash: hold(n, [I.click, I.click + .25], .1) });
      octo = { wave: hold(n, I.wave, .6), joy: hold(n, I.wave, .6) };
      raka.set({ point: hold(n, [1.4, 3], .5), giggle: hold(n, [4, 6.4], .5) }); captain.set({ cheer: hold(n, [4, 6], .5) }); tobo.set({ wave: hold(n, [3.8, 6.4], .5) });
      show(1 - hold(n, [I.click, I.click + .3], .2));
      if (play.passed(I.click)) { sound('click'); sparkle(L.octopus[0] - .9, 1.6, L.octopus[1] + .3, 0xffffff, 18); }
      if (play.passed(I.wave[0])) sound('giggle');
    }
  }

  function update(dt) {
    const d = dt > 0 ? dt : 0, t = clock.update(d), tb = toboTap.step(d), rk = rakaTap.step(d), cp = captainTap.step(d), oc = octoTap.step(d);
    if (!clock.settled) opening(t);
    else if (play.update(d) >= 0 && play.active) work(play.t);
    else {
      tobo.set(toboTap.variation === 0 ? { wave: tb } : { dizzy: tb, cheer: tb * .4 });
      raka.set(rakaTap.variation === 0 ? { wave: rk } : { cheer: rk }); captain.set({ wave: cp }); octo = { wave: oc, joy: oc };
    }
    octopus.update(d, octo); life.update(d, shine);
    for (const thing of [rov, tobo, raka, captain, friends, sparkles]) thing.update(d);
  }
  function reset() {
    for (const thing of [clock, play, toboTap, rakaTap, captainTap, octoTap, rov, octopus, life, tobo, raka, captain, friends]) thing.reset();
    sparkles.clear(); next = beat = 0; now = PLAYS.order[0]; calm(); update(0);
  }
  calm(); life.update(0); octopus.update(0); tobo.update(0); raka.update(0); captain.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  const octoHit = createHitBox(THREE, octopus.object, { radius: .9, y: .8, name: 'Octopus hit area' });
  return template.complete({ update, reset, music: MUSIC.ocean, tapTargets: [
    { id: 'robot', object: rov.object, hit: rov.hit, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'octopus', object: octopus.object, hit: octoHit, onTap: octoTap.onTap },
    { ...tobo, onTap: toboTap.onTap },
    { ...raka, onTap: rakaTap.onTap, cinematic: () => (ready() ? RAKA_VIEW : null) },
    { ...captain, onTap: captainTap.onTap },
    ...friends.targets,
  ].map(toTapTarget) });
}
