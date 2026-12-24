import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { cinderellaPose } from './camera.js';
import { createGoldenCoach } from './golden-coach.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { POND, createPond, pondGround } from './pond.js';
import { TAU, arc, createInstances, lerp } from './props.js';
import { addSky } from './sky.js';
import { createSlipper } from './slipper.js';

// Scene 5, "The Glass Slippers": by the moonlit pond the godmother swings her wand again.
// Cinderella turns round and round in the stars and her old dress becomes the ball gown (two
// figures in one place change over in the whirl). Two glass slippers fly to her feet, and a
// clock of stars over the water says when the magic ends. Every tap on her is the next of
// three wonders: shining footsteps, silver wings of moths, and a heart made by two swans.
export const GOWN_LAYOUT = Object.freeze({ cinderella: Object.freeze({ x: 0, z: .3, yaw: .12 }), godmother: Object.freeze({ x: -1.95, z: -.25, yaw: 1.05 }), clock: Object.freeze([-.9, 5.3, -10]) });
const L = GOWN_LAYOUT;
export const GOWN_STEPS = Object.freeze({ sad: [-1, 1.7], cast: [1.7, 3.3], spin: [2.9, 6.3], change: 4.75, joy: [6.3, 7.5], slippers: [7.2, 9.5], wear: [8.9, 9.6], clock: [10, 12.5], curtsy: [12.4, 13.2], settle: 13.8 });
const S = GOWN_STEPS;
export const gownGround = (x, z) => (Math.hypot(x - L.godmother.x, z - L.godmother.z) < .8 ? 2 : pondGround(x, z));
export const GOWN_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: gownGround });
export const GOWN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.5, 1.3, .1], angle: .35, distance: 4.6, height: 1.1 }, // what about my dress?
    { t: 2.2, look: [-.7, 1.4, .1], angle: .2, distance: 4.6, height: .9 },
    { t: 4.7, look: [0, 1.3, .3], angle: -.15, distance: 4.5, height: .9 }, // round and round
    { t: 6.8, look: [0, 1.25, .3], angle: .1, distance: 3.7, height: .8 }, // the gown
    { t: 8.3, look: [.5, 1.2, 1], angle: .15, distance: 2.5, height: .6 }, // two slippers of glass
    { t: 9.7, look: [.1, .7, .4], angle: .15, distance: 3.3, height: 1 },
    { t: 11.2, look: [-.4, 2.9, -4], angle: .05, distance: 9, height: .1 }, // home before midnight
    { t: 12.7, look: [-.2, 1.6, 0], angle: .1, distance: 5, height: 1 },
  ],
});
/** Her wonders, in the order the taps play them. */
export const WONDERS = Object.freeze({ order: Object.freeze(['steps', 'moths', 'swans']),
  steps: Object.freeze({ end: 9, way: [.4, 6.8], fade: [7, 8.7], radius: 1.25 }),
  moths: Object.freeze({ end: 9, come: [.2, 2.2], turn: [2.6, 6.2], leave: [6.8, 8.7] }),
  swans: Object.freeze({ end: 9.4, come: [.2, 3], back: [6.4, 9.2], curtsy: [3.4, 4.6] }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  steps: view(9.2, { t: 1.6, look: [0, 1.1, .3], angle: .1, distance: 5, height: 1.9 }, { t: 5, look: [0, 1, .3], angle: -.2, distance: 5.2, height: 2.2 }, { t: 7.6, look: [0, 1.2, .3], angle: .1, distance: 4.7, height: 1.4 }),
  moths: view(9.2, { t: 1.6, look: [0, 1.6, .3], angle: .15, distance: 4.9, height: .7 }, { t: 4.4, look: [0, 1.5, .3], angle: -.2, distance: 4.7, height: .8 }, { t: 7.2, look: [0, 1.6, .3], angle: .1, distance: 4.9, height: .8 }),
  swans: view(9.6, { t: 1.8, look: [-.2, 1.2, -2.6], angle: .3, distance: 6.4, height: 1.5 }, { t: 4.4, look: [-.2, 1.1, -3.2], angle: .28, distance: 6, height: 1.4 }, { t: 7.4, look: [0, 1.2, -1], angle: .15, distance: 5.6, height: 1.3 }),
});
const PRINTS = 16, MOTHS = 34, DOTS = 60;

export function createGownScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'gown'), ...GOWN_POSE, renderScene: scene, intro: GOWN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x26386e, fog: [42, 125], fogColor: 0x4a5c94, hemisphere: [0xc8d4ff, 0x64688c, 2.1], sun: { color: 0xe8ecff, intensity: 1.6, position: [-5, 11, 9] } });
  const sky = addSky(THREE, scene, { top: 0x142058, mid: 0x30488e, horizon: 0x7484b8, sun: { direction: [-.3, .42, -.86], color: 0xfff6d4, size: 7.5 }, cloud: 0x7084bc, shade: 0x1a2a54 });
  const sound = createStorySound(audio), pond = createPond(THREE, scene, kit, { sound }), coach = createGoldenCoach(THREE, scene, kit, { ...POND.coach, sound }), home = L.cinderella, fairy = L.godmother;
  const ragged = createPerson(THREE, scene, kit, 'cinderella', { ...home, sound }), ball = createPerson(THREE, scene, kit, 'ball', { ...home, sound }), godmother = createPerson(THREE, scene, kit, 'godmother', { ...fairy, sound }), both = [ragged, ball];
  const mice = createMice(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 160, fog: false });
  // The slippers on their way, her footsteps of light, the moths and the clock of stars.
  const pair = [-1, 1].map(() => { const hang = addGroup(THREE, scene, 'Flying slipper'); createSlipper(THREE, kit, hang, 1.5); return hang; });
  const basic = color => new THREE.MeshBasicMaterial({ color, fog: false }), prints = createInstances(THREE, scene, 'Shining footsteps', new THREE.CylinderGeometry(1, 1, .02, 12), basic(0xb8f0ff), PRINTS), moths = createInstances(THREE, scene, 'Silver moths', new THREE.OctahedronGeometry(1, 0), basic(0xf0f2ff), MOTHS), dial = createInstances(THREE, scene, 'Star clock', new THREE.OctahedronGeometry(1, 0), basic(0xffeaa0), DOTS);

  const atFeet = i => { const a = .3 + i * .28, r = 1.3 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  const point = { x: 0, y: 0, z: 0 }, foot = new THREE.Vector3(), sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !ball.busy || reducedMotion(), onSettle() { rest(); } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let next = 0, now = WONDERS.order[0], heading = 0, trail = 0, time = 0;
  const ready = () => clock.settled && !wonder.active && !ball.busy;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start();
    },
  };
  const dressed = yes => { ragged.object.visible = !yes; ball.object.visible = yes; };

  /** Everybody as they are during play: Cinderella in her gown, the coach waiting. */
  function rest() {
    for (const one of [...both, godmother]) resetTravel(one.travel); godmother.travel.cast = .3; dressed(true); coach.grow = coach.awake = 1; for (const hang of pair) hang.visible = false;
    mice.eat = mice.dance = mice.cheer = 0; mice.go(atFeet); pond.swans.heart = pond.lilies.glow = 0; showPrints(-1, 1); showMoths(0, 0); showClock(0);
  }
  function showPrints(walked, shine) {
    prints.mesh.visible = walked > 0 && shine > 0; if (!prints.mesh.visible) return;
    for (let i = 0; i < PRINTS; i++) { const a = home.yaw + (i + .5) / PRINTS * TAU, r = WONDERS.steps.radius + (i % 2 ? .13 : -.13), born = Math.max(0, Math.min(1, walked * PRINTS - i)), s = born * shine * (1 + .15 * Math.sin(time * 4 + i)) + .001; prints.put(i, [home.x + Math.sin(a) * r - Math.sin(home.yaw) * WONDERS.steps.radius, .035, home.z + Math.cos(a) * r - Math.cos(home.yaw) * WONDERS.steps.radius], [.09 * s, 1, .17 * s], [0, a + Math.PI / 2, 0]); }
  }
  /** `come` 0..1 brings the moths from the willow, `leave` 0..1 sends them up; between, they are wings on her back. */
  function showMoths(come, leave) {
    moths.mesh.visible = come > 0 && leave < 1; if (!moths.mesh.visible) return;
    const yaw = ball.object.rotation.y, flap = .28 * Math.sin(time * 2.6);
    for (let i = 0; i < MOTHS; i++) {
      const side = i % 2 ? 1 : -1, u = Math.floor(i / 2) / (MOTHS / 2), lobe = u < .6 ? u / .6 : (u - .6) / .4, a = lobe * TAU, upper = u < .6, wx = side * (upper ? .62 + .42 * Math.cos(a) : .46 + .26 * Math.cos(a)), wy = upper ? 1.95 + .5 * Math.sin(a) : 1.15 + .3 * Math.sin(a), bx = wx * Math.cos(flap), bz = -.34 - Math.abs(wx) * Math.sin(.35 + flap);
      const k = smooth(come * 1.5 - u * .5), out = smooth(leave * 1.4 - u * .4), whirl = i * 2.4 + time * 1.8, tx = home.x + bx * Math.cos(yaw) + bz * Math.sin(yaw), tz = home.z - bx * Math.sin(yaw) + bz * Math.cos(yaw), loose = Math.sin(Math.PI * k) + 1.6 * out;
      moths.put(i, [lerp(POND.willow[0], tx, k) + loose * Math.sin(whirl), lerp(3.4, wy, k) + .5 * loose * Math.cos(whirl * .7) + 3 * out, lerp(POND.willow[1], tz, k) + loose * Math.cos(whirl)], [(.05 + .06 * Math.abs(Math.sin(time * 7 + i))) * (1 - out) + .001, .03 * (1 - out) + .001, .08 * (1 - out) + .001], [0, whirl * (1 - k) + yaw, 0]);
    }
  }
  /** A clock face of stars over the pond, a few minutes before twelve. */
  function showClock(amount) {
    dial.mesh.visible = amount > .01; if (!dial.mesh.visible) return; const [x, y, z] = L.clock, size = 1.9;
    for (let i = 0; i < DOTS; i++) { let a, r, s = .07; if (i < 36) { a = i / 36 * TAU; r = 1; } else if (i < 48) { a = (i - 36) / 12 * TAU; r = .8; s = i % 3 ? .08 : .14; } else { const minute = i < 55; a = minute ? -.5 : -.05; r = ((minute ? i - 47 : i - 54) / (minute ? 8 : 6)) * (minute ? .72 : .5); s = .1; } const k = smooth(amount * 1.6 - i / DOTS * .6); dial.put(i, [x + Math.sin(a) * r * size, y + Math.cos(a) * r * size + 1.2 * (1 - k), z], s * k * (1 + .25 * Math.sin(time * 5 + i * 1.7)) + .001); }
  }
  /** Drops of starlight in a ring that climbs round her. */
  function whirl(dt, rate, height, turn) { trail += dt * rate; while (trail >= 1) { trail -= 1; const a = turn + trail * 2; sparkle(home.x + Math.sin(a) * 1.05, height, home.z + Math.cos(a) * 1.05, { amount: 2, spread: .25, speed: .3, size: .14, life: 1, tint: trail < .5 ? 0xffe08a : 0xe8f0ff }); } }

  function opening(t, dt) {
    const F = godmother.travel, turned = smooth(span(t, S.spin)), spinning = t > S.spin[0] && t < S.spin[1];
    heading = t < .05 ? -.6 : spinning ? -.6 + (TAU * 2 + .9) * turned : t <= S.spin[0] ? -.6 : turnToward(heading, t > S.clock[0] && t < S.clock[1] - .4 ? 2.6 : t < S.clock[0] ? .3 : -.5 * hold(t, S.curtsy, .3) + home.yaw, dt, 2.8);
    const pose = { weight: 1, x: home.x, z: home.z, yaw: heading, droop: .8 * hold(t, S.sad, .6), gasp: hold(t, [S.joy[0] + .1, S.joy[1]], .6), curtsy: hold(t, S.curtsy, .45), gaze: .5 * hold(t, S.clock, .7) };
    Object.assign(ragged.travel, pose); Object.assign(ball.travel, pose, { waltz: hold(t, [S.change - .6, S.spin[1]], .6) }); dressed(t >= S.change);
    Object.assign(F, { cast: Math.max(.3, hold(t, S.cast, .5), hold(t, [S.slippers[0] - .3, S.slippers[0] + 1], .5)), laugh: hold(t, [S.joy[0], S.joy[1] + .3], .6), point: hold(t, [S.clock[0], S.clock[1] - .3], .7), weight: 1, x: fairy.x, z: fairy.z, yaw: fairy.yaw + .5 * hold(t, S.clock, .8) });
    if (t > 2.4 && t < 6) whirl(dt, 46, .2 + 2 * Math.min(1, span(t, [2.4, 5.4])), t * 6);
    // The slippers come out of the light, turn before our eyes, and fly to her feet.
    const shown = smooth(span(t, [S.slippers[0], S.slippers[0] + .5])), away = smooth(span(t, S.wear)); pair.forEach((hang, i) => {
      const s = i ? 1 : -1, joint = ball.joint(`${i ? 'right' : 'left'}Ankle`); hang.visible = t > S.slippers[0] && t < S.wear[1]; if (!hang.visible) return; joint.updateWorldMatrix(true, false); joint.getWorldPosition(foot);
      hang.position.set(lerp(.55 + s * .17, foot.x, away), lerp(1.22 + .04 * Math.sin(t * 3 + i), foot.y, away) + arc(away, .3), lerp(1.15, foot.z + .05, away)); hang.rotation.set(.25 * (1 - away), lerp((t - S.slippers[0]) * 1.7 - .8, heading, away), 0); hang.scale.setScalar(Math.max(.02, shown * lerp(1, .55, away)));
    });
    showClock(hold(t, S.clock, .8)); pond.lilies.glow = hold(t, [S.change, 13], .8); mice.cheer = Math.max(hold(t, [S.change, S.joy[1]], .4), hold(t, S.slippers, .4));
    if (clock.passed(.05)) sound('night');
    if (clock.passed(.5)) sound('sigh');
    if (clock.passed(S.cast[0] + .4) || clock.passed(S.slippers[0] - .1)) sound('wand');
    if (clock.passed(S.spin[0])) sound('spin');
    if (clock.passed(S.change)) { sound('gown'); sparkle(home.x, 1.1, home.z, { amount: 60, sphere: 2, size: .18, tint: 0xfff0b0 }); }
    if (clock.passed(S.joy[0] + .2)) sound('kind');
    if (clock.passed(S.slippers[0] + .3)) { sound('glass'); sparkle(.55, 1.25, 1.1, { amount: 18, spread: .5, size: .1, tint: 0xc8f0ff }); }
    if (clock.passed(S.wear[1])) { sound('curtsy'); sparkle(home.x, .15, home.z + .3, { amount: 22, ring: .9, size: .12, tint: 0xc8f0ff }); }
    if (clock.passed(S.clock[0] + .3)) sound('twelve');
    if (clock.passed(S.curtsy[0])) sound('merry');
  }

  function work(n, dt) {
    const T = ball.travel, F = godmother.travel, W = WONDERS[now]; let want = home.yaw, x = home.x, z = home.z;
    if (n >= W.end) { wonder.stop(); return; }
    if (now === 'steps') { // round in a ring, and every step stays on the grass as light
      const k = smooth(span(n, W.way)), a = home.yaw + k * TAU, walking = hold(n, [W.way[0], W.way[1] - .4], .4); x += (Math.sin(a) - Math.sin(home.yaw)) * W.radius; z += (Math.cos(a) - Math.cos(home.yaw)) * W.radius;
      want = walking > .05 ? a + Math.PI / 2 : home.yaw; T.walk = walking; T.waltz = .8 * walking; T.curtsy = hold(n, [7.2, 8.1], .5); showPrints(k, 1 - smooth(span(n, W.fade))); mice.speed = 3.4; mice.go(i => { const m = 1.9 - n * .5 + i * .3; return { x: home.x + Math.sin(m) * 2.9, z: home.z - 1.2 + Math.cos(m) * 2.9, yaw: m - Math.PI / 2 }; }); if (n > 6.6) mice.go(atFeet); mice.cheer = hold(n, [7, 8.6], .4); F.laugh = hold(n, [2.6, 6], .7);
      for (let i = 0; i < 8; i++) if (wonder.passed(1.2 + i * .72)) { if (i % 2 === 0) sound('glass'); sparkle(x, .15, z, { amount: 6, spread: .4, size: .1, tint: 0xc8f0ff }); }
    } else if (now === 'moths') { // silver moths settle on her back as a pair of wings
      const turned = smooth(span(n, W.turn)); heading = want = home.yaw + TAU * turned; T.gaze = .7 * hold(n, [.4, 2.2], .6); T.waltz = hold(n, [2.4, 6.2], .7); T.reach = .9 * hold(n, [6.8, 8.2], .6); mice.cheer = hold(n, [1.6, 7.6], .5); pond.lilies.glow = hold(n, [1, 7.6], .8); F.wave = hold(n, [3, 5.4], .8);
      if (wonder.passed(W.come[0]) || wonder.passed(W.leave[0])) sound('moths');
      if (wonder.passed(2.2)) { sound('dream'); sparkle(home.x, 1.7, home.z - .3, { amount: 24, spread: 1.2, size: .12, tint: 0xe8f0ff }); }
      if (wonder.passed(W.turn[0] + .2)) sound('waltz');
    } else { // two swans swim to the shore and make a heart
      pond.swans.heart = smooth(span(n, W.come)) * (1 - smooth(span(n, W.back))); want = n > .3 && n < 6.6 ? 2.75 : home.yaw; T.curtsy = hold(n, W.curtsy, .5); T.gasp = hold(n, [2, 3.2], .6); pond.lilies.glow = hold(n, [2, 7.4], .8); mice.cheer = hold(n, [2.6, 7], .5); F.laugh = hold(n, [3.4, 6], .7);
      if (wonder.passed(W.come[0] + .2) || wonder.passed(W.back[0] + .4)) sound('swans');
      if (wonder.passed(W.come[1])) { sound('kind'); sparkle(POND.heart[0], 1.5, POND.heart[1], { amount: 24, spread: .8, size: .15, tint: 0xf8b4d4 }); }
    }
    if (now !== 'moths') heading = turnToward(heading, want, dt, 3); Object.assign(T, { weight: 1, x, z, yaw: heading });
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step; let n = -1;
    if (!clock.settled) opening(t, step);
    else { n = wonder.update(step); if (wonder.active) work(n, step); }
    for (const thing of [ragged, ball, godmother, coach, mice, pond, sky, sparkles]) thing.update(step);
    if (wonder.active && now === 'moths') showMoths(Math.max(0, Math.min(1, span(n, WONDERS.moths.come))), Math.max(0, Math.min(1, span(n, WONDERS.moths.leave))));
  }
  function reset() {
    for (const thing of [clock, wonder, ...both, godmother, coach, pond, sky]) thing.reset();
    sparkles.clear(); next = heading = trail = time = 0; now = WONDERS.order[0]; rest(); mice.reset(); mice.crew.forEach(({ mouse }, i) => { mouse.visible = i > 1; }); dressed(false); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.gown, tapTargets: [
    { ...targetOf(ball), id: 'cinderella', cinematic: story.cinematic, onTap: story.onTap },
    ...[godmother, coach, coach.horses, mice, ...pond.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
