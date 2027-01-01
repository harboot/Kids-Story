import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { createPart, playCues, withCloseUps } from './blocking.js';
import { cinderellaPose } from './camera.js';
import { createGoldenCoach } from './golden-coach.js';
import { GOWN_FILM as F, GOWN_STEPS as S, createGownFilm } from './gown-watch.js';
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
// clock of stars over the water says when the magic ends (the film is in gown-watch.js). Every tap on her is the next of
// three wonders: shining footsteps, silver wings of moths, and a heart made by two swans.
export const GOWN_LAYOUT = Object.freeze({ cinderella: Object.freeze({ x: 0, z: .3, yaw: .12 }), godmother: Object.freeze({ x: -1.95, z: -.25, yaw: 1.05 }), clock: Object.freeze([-.9, 5.3, -10]) });
const L = GOWN_LAYOUT;
export const gownGround = (x, z) => (Math.hypot(x - L.godmother.x, z - L.godmother.z) < .8 ? 2 : pondGround(x, z));
export const GOWN_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: gownGround });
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
/** Close-ups of what is small or far away. */
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: GOWN_POSE, ...more });
export const GOWN_CLOSE_UPS = Object.freeze({
  coach: near([7.7, 1.7, -8.2], -.5, 5.6, 1.1, { lift: .8 }), horses: near([10.8, 1.3, -10.5], .2, 4.8, 1.8, { lift: 2.4 }), lilies: near([-4.4, .3, -7], .3, 3.7, 1.7, { lift: 1.5 }), frogs: near([-2.3, .4, -5.9], .2, 2.7, 1.3, { lift: 1.4 }), boat: near([3, .6, -6.2], .1, 3.6, 1.7, { lift: .5 }),
  willow: near([-9.6, 3, -2.6], 1.1, 5.4, .2), lamp: near([5, 2.6, -7], -.5, 3, .3), bench: near([-7.2, 1, 3.4], 1.5, 3.1, .9), hedgehogs: near([6.6, .35, 4.9], -.9, 2.8, 1.2), mushrooms: near([-.4, .4, 8.6], .3, 3.5, 1.5, { lift: .4 }), mice: near([.95, .35, 1.2], .5, 2.4, 1.2),
});
const PRINTS = 16, MOTHS = 34, DOTS = 60;

export function createGownScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'gown'), ...GOWN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  scene.userData.renderProfile = 'night';
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x26386e, fog: [42, 125], fogColor: 0x4a5c94, hemisphere: [0xc8d4ff, 0x64688c, 2.1], sun: { color: 0xe8ecff, intensity: 1.6, position: [-5, 11, 9] } });
  const sky = addSky(THREE, scene, { top: 0x142058, mid: 0x30488e, horizon: 0x7484b8, sun: { direction: [-.3, .42, -.86], color: 0xfff6d4, size: 7.5 }, cloud: 0x7084bc, shade: 0x1a2a54 });
  const sound = createStorySound(audio), pond = createPond(THREE, scene, kit, { sound }), coach = createGoldenCoach(THREE, scene, kit, { ...POND.coach, sound }), home = L.cinderella, fairy = L.godmother;
  const ragged = createPerson(THREE, scene, kit, 'cinderella', { ...home, sound }), ball = createPerson(THREE, scene, kit, 'ball', { ...home, sound }), godmother = createPerson(THREE, scene, kit, 'godmother', { ...fairy, sound }), both = [ragged, ball];
  const mice = createMice(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 160, fog: false });
  // The slippers on their way, her footsteps of light, the moths and the clock of stars.
  const pair = [-1, 1].map(() => { const hang = addGroup(THREE, scene, 'Flying slipper'); createSlipper(THREE, kit, hang, 1.5); return hang; });
  const basic = color => new THREE.MeshBasicMaterial({ color, fog: false }), prints = createInstances(THREE, scene, 'Shining footsteps', new THREE.CylinderGeometry(1, 1, .02, 12), basic(0xb8f0ff), PRINTS), moths = createInstances(THREE, scene, 'Silver moths', new THREE.OctahedronGeometry(1, 0), basic(0xf0f2ff), MOTHS), dial = createInstances(THREE, scene, 'Star clock', new THREE.OctahedronGeometry(1, 0), basic(0xffeaa0), DOTS);

  const atFeet = i => { const a = .3 + i * .28, r = 1.3 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  const point = { x: 0, y: 0, z: 0 }, foot = new THREE.Vector3(), sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let storyTime = 0, passed = () => false;
  const film = createGownFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const closeUps = createCloseUps();
  const part = createPart([{ at: 0, x: 2.6, z: 1.7, yaw: -1.9 }, { at: S.come[0], to: S.come[1], x: home.x, z: home.z, yaw: .35 }, { at: F.kind, yaw: -.75 }, { at: F.cast, yaw: -.5 }, { at: F.mirror, x: 1.1, z: -1.1, yaw: -2.4 }, { at: S.shore[0], to: S.shore[1], x: -.75, z: -2.7, yaw: 3.1 }, { at: F.slippers, x: home.x, z: home.z, yaw: .5 }, { at: F.wear, yaw: .3 }, { at: F.clock, x: home.x, z: home.z, yaw: 2.9 }, { at: F.promise, yaw: -1 }, { at: S.leave[0], to: F.end + .8, x: 3.9, z: -4.1 }]);
  let next = 0, now = WONDERS.order[0], heading = 0, trail = 0, time = 0, turned = fairy.yaw, moonlight = null;
  const ready = () => !film.playing && !wonder.active && !ball.busy && !closeUps.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start(); closeUps.block(WONDER_CINEMATICS[now].duration);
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
  function whirl(dt, rate, height, turn, x, z) { trail += dt * rate; while (trail >= 1) { trail -= 1; const a = turn + trail * 2; sparkle(x + Math.sin(a) * 1.05, height, z + Math.cos(a) * 1.05, { amount: 2, spread: .25, speed: .3, size: .14, life: 1, tint: trail < .5 ? 0xffe08a : 0xe8f0ff }); } }

  const gownStars = [0, 1.1, 0], CUES = [
    [.05, () => sound('night')], [F.pond + 4.6, () => sound('sigh')], [F.kind + .6, () => sound('merry')], [S.cast[0] + .4, () => sound('wand')], [S.stars[0], () => sound('appear')], [S.spin[0] + .4, () => sound('spin')], [F.spin + 3, () => sound('dream')],
    [S.change, () => { sound('gown'); sparkle(...gownStars, { amount: 70, sphere: 2.2, size: .18, tint: 0xfff0b0 }); }], [S.joy[0], () => sound('kind')], [S.joy[0] + 2, () => sparkle(...gownStars, { amount: 20, ring: 1, size: .13, tint: 0xe8f0ff })], [S.shore[1] + .4, () => sound('swans')], [S.shore[1] + 1.4, () => sound('sigh')],
    [S.slippers[0], () => { sound('glass'); sparkle(.55, 1.25, 1.1, { amount: 22, spread: .5, size: .11, tint: 0xc8f0ff }); }], [S.slippers[0] + 2.6, () => sound('glass')], [S.wear[0], () => sound('wand')], [S.wear[1], () => { sound('curtsy'); sparkle(home.x, .15, home.z + .3, { amount: 26, ring: .9, size: .12, tint: 0xc8f0ff }); }],
    [S.ring[0], () => sound('waltz')], [S.ring[0] + 3, () => sound('scurry')], [S.clock[0] + .3, () => sound('twelve')], [S.curtsy[0], () => sound('curtsy')], [S.leave[0], () => sound('merry')], [S.leave[0] + 1.6, () => sound('scurry')],
  ];
  function act(t, dt) {
    const G = godmother.travel, during = (a, b, edge = .7) => between(t, a, b, edge), pose = { weight: 1, walk: 0, waltz: 0, ...part.move(t, dt) };
    for (const one of both) { resetTravel(one.travel); one.broomAway = true; }
    if (t >= S.spin[0] && t < F.mirror) { // three times round, in one place
      const u = smooth(span(t, S.spin)); pose.yaw = -.5 + (TAU * 3 + .75) * u; pose.waltz = .8 * hold(t, S.spin, .9);
    } else if (t >= F.dance && t < F.clock) { // a wide ring over the grass, with a turn of her own
      const u = span(t, S.ring), v = u * u * (3 - 2 * u), a = .3 + v * TAU, r = .95; pose.x = home.x + (Math.sin(a) - Math.sin(.3)) * r; pose.z = home.z + (Math.cos(a) - Math.cos(.3)) * r - .1; pose.yaw = .3 + v * TAU * 2; pose.waltz = .8 * hold(t, S.ring, .8); pose.walk = .5 * hold(t, S.ring, .6);
    }
    Object.assign(pose, {
      droop: .8 * during(F.pond + 3.6, F.kind + 2.2, .9), sad: during(-1, F.kind + 3), gaze: Math.max(.6 * during(S.stars[0], S.spin[0] + .4, .8), .55 * during(S.clock[0], F.promise - .2, .8)), wow: Math.max(during(S.stars[0], F.gown), during(S.slippers[0], F.wear), during(S.clock[0], F.promise)),
      gasp: Math.max(during(S.joy[0] + .2, S.joy[0] + 2.2, .6), during(S.slippers[0] + .4, S.slippers[0] + 2.6, .6)), bow: Math.max(.2 * during(S.shore[1] + .2, F.slippers, .9), .24 * during(F.wear, F.dance, .7)), joy: during(S.change, S.clock[0]) + during(F.promise, F.end + 1), plead: .9 * during(S.shore[1] + 1, F.slippers, .7), look: .35 * during(S.joy[0] + 2, F.mirror, .6),
      curtsy: Math.max(during(S.joy[1] - 2.2, S.joy[1], .6), hold(t, S.curtsy, .55)), nod: during(F.clock + 4.4, F.promise, .5), talk: during(S.shore[1] + 1.4, F.slippers - .6, .3) + during(F.promise + .4, F.promise + 1.8, .3), reach: .6 * during(S.slippers[0] + 2.8, F.wear, .6),
    });
    Object.assign(ragged.travel, pose); Object.assign(ball.travel, pose); dressed(t >= S.change); gownStars[0] = pose.x; gownStars[2] = pose.z;
    turned = turnToward(turned, t > F.clock && t < F.promise - .4 ? 2.5 : t > F.mirror && t < F.slippers ? 2.3 : fairy.yaw, dt, 2);
    Object.assign(G, { weight: 1, x: fairy.x, z: fairy.z, yaw: turned, joy: 1, talk: during(F.kind + .4, F.kind + 4, .3) + during(F.clock + .8, F.clock + 5, .3), wag: .8 * during(F.kind + .6, F.kind + 2.8, .6), lean: .5 * during(F.kind + .3, F.cast - .5, .9), nod: during(F.pond + 4, F.kind, .5), laugh: Math.max(during(S.change + .6, F.mirror, .6), during(F.dance + 1, F.clock, .7)), clap: 0,
      cast: Math.max(.3, hold(t, S.cast, .6), during(S.spin[0] + 1, S.change, .8), during(F.slippers - .2, S.slippers[0] + 1, .5), during(S.wear[0] - .5, S.wear[1], .5), during(S.clock[0] - .4, S.clock[0] + 1.6, .5)), point: during(S.clock[0] + 1.4, F.promise - .5, .7), wave: during(S.leave[0], F.end + 1, .7) });
    // Stars come down, close in on her and climb round her while she turns.
    if (t > S.stars[0] && t < F.spin) { trail += dt * 34; while (trail >= 1) { trail -= 1; const a = t * 3 + trail * 4, u = span(t, [S.stars[0], F.spin]); sparkle(home.x + Math.sin(a) * (1.7 - .6 * u), 3.3 - 2.7 * u, home.z + Math.cos(a) * (1.7 - .6 * u), { amount: 2, spread: .4, speed: .3, size: .13, life: 1.1, tint: trail < .5 ? 0xffe08a : 0xe8f0ff }); } }
    if (t > F.spin && t < S.stars[1]) whirl(dt, 46, .2 + 2 * ((t - F.spin) / 2.6 % 1), t * 5, pose.x, pose.z);
    if (t > S.ring[0] && t < S.ring[1]) whirl(dt, 12, .15, t * 2.6, pose.x, pose.z);
    // The slippers come out of the light, turn before our eyes, and fly to her feet.
    const shown = smooth(span(t, [S.slippers[0], S.slippers[0] + .7])), away = smooth(span(t, S.wear)), low = smooth(span(t, [F.wear - .2, F.wear + .5])); pair.forEach((hang, i) => {
      const s = i ? 1 : -1, joint = ball.joint(`${i ? 'right' : 'left'}Ankle`); hang.visible = t > S.slippers[0] && t < S.wear[1]; if (!hang.visible) return; joint.updateWorldMatrix(true, false); joint.getWorldPosition(foot);
      hang.position.set(lerp(.55 + s * .17, foot.x, away), lerp(1.3 - .45 * low + .04 * Math.sin(t * 3 + i), foot.y, away) + arc(away, .3), lerp(1.15, foot.z + .05, away)); hang.rotation.set(.25 * (1 - away), lerp((t - S.slippers[0]) * 1.1 - .8, pose.yaw, away), 0); hang.scale.setScalar(Math.max(.02, shown * lerp(1, .55, away)));
    });
    showClock(hold(t, [S.clock[0], F.promise + .2], 1)); pond.lilies.glow = Math.max(during(S.change, F.slippers, 1), during(F.dance, F.end + 1, 1));
    mice.cheer = Math.max(during(S.change, F.mirror, .5), during(S.wear[1], F.dance, .5)); mice.dance = during(S.ring[0], F.clock, .5); mice.speed = 2.6;
    if (t > S.leave[0] + .6) mice.go(i => ({ x: pose.x - 1.1 - .35 * i, z: pose.z + .9 + .3 * (i % 2), yaw: 2.3 })); else mice.go(atFeet);
    playCues(CUES, passed);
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
    const step = dt > 0 ? dt : 0; time += step; let n = -1;
    if (film.playing) { act(storyTime, step); passed = () => false; }
    else { n = wonder.update(step); if (wonder.active) work(n, step); }
    closeUps.update(step);
    for (const thing of [ragged, ball, godmother, coach, mice, pond, sky, sparkles]) thing.update(step);
    if (wonder.active && now === 'moths') showMoths(Math.max(0, Math.min(1, span(n, WONDERS.moths.come))), Math.max(0, Math.min(1, span(n, WONDERS.moths.leave))));
    moonlight?.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    turned = fairy.yaw; for (const thing of [wonder, closeUps, part, ...both, godmother, coach, pond, sky]) thing.reset();
    moonlight?.reset(); sparkles.clear(); next = heading = trail = time = 0; now = WONDERS.order[0]; rest(); if (film.playing) dressed(false); mice.reset(); mice.crew.forEach(({ mouse }, i) => { mouse.visible = i > 1; }); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  moonlight = createSunShadows({ THREE, scene }, sun, { center: [0, -1.5], half: 8, intensity: .5 });
  const target = withCloseUps(closeUps, GOWN_CLOSE_UPS, () => film.playing || wonder.active);
  return Object.assign(template.complete({ update, reset, music: MUSIC.gown, tapTargets: [
    { id: 'cinderella', object: ball.object, hit: ball.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[godmother, coach, coach.horses, mice, ...pond.targets].map(target),
  ].map(toTapTarget) }), { watch: film });
}
