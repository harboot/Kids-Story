import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { BOWER, bowerGround, createBower, createFlock } from './bower.js';
import { cinderellaPose } from './camera.js';
import { createGuests } from './guests.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { HOLD, createPerson } from './people.js';
import { TAU, arc, createInstances, lambert, lerp } from './props.js';
import { addSky } from './sky.js';

// Scene 10, "Happily Ever After": the wedding in the palace garden on a golden afternoon.
// They come down the aisle in a rain of petals. The stepfamily says sorry, and Cinderella
// forgives them; the godmother floats down and fills the garden with stars. Every tap on her
// is the next of three wonders: she throws her bouquet, white doves make a heart, and
// everybody dances round the pair.
const FACING = Object.freeze([-.93, .32]), LENGTH = Math.hypot(...FACING), HOME = Object.freeze([0, .3]);
const spot = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const WEDDING_LAYOUT = Object.freeze({
  cinderella: spot(...HOME, .12), prince: spot(HOME[0] - FACING[0] / LENGTH * HOLD, HOME[1] - FACING[1] / LENGTH * HOLD, Math.atan2(...FACING)),
  stepmother: spot(-5, -2.6, 1.05), prunella: spot(-5.7, -1.1, 1.3), marigold: spot(-3.9, -4, .8), king: spot(3.9, -4, -.7), godmother: spot(5, -2.1, -1.1),
  sorry: Object.freeze({ stepmother: Object.freeze([-2.65, -1.05]), prunella: Object.freeze([-2.05, .35]), marigold: Object.freeze([-1.5, -1.15]) }),
});
const L = WEDDING_LAYOUT, FAMILY = ['stepmother', 'prunella', 'marigold'];
export const WEDDING_STEPS = Object.freeze({ bells: [.05, 3.2], aisle: [1.4, 5.4], petals: [1, 6], come: [5, 7], sorry: [6.8, 8.2], forgive: [7.8, 9.4], back: [9.6, 11.6], float: [9.7, 11.3], stars: [11.2, 12.8], cheer: [11.6, 13.2], settle: 13.8 });
const S = WEDDING_STEPS;
export const weddingGround = (x, z) => (Math.hypot(x - L.prince.x, z - L.prince.z) < .75 ? 2.35 : ['king', 'godmother', ...FAMILY].some(who => Math.hypot(x - L[who].x, z - L[who].z) < .75) ? 2 : bowerGround(x, z));
export const WEDDING_POSE = cinderellaPose(HOME, { orbitGround: weddingGround });
export const WEDDING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.6, -8], angle: -.05, distance: 8.6, height: 0 }, // under the roses
    { t: 2, look: [0, 1.8, -6.6], angle: -.03, distance: 6.6, height: .5 },
    { t: 5, look: [.2, 1.5, -.5], angle: .12, distance: 5.6, height: .9 }, // down the aisle
    { t: 7.4, look: [-1, 1.4, -.1], angle: .3, distance: 4.8, height: .9 }, // we are so sorry
    { t: 9.2, look: [-.8, 1.4, -.1], angle: .2, distance: 4.6, height: .8 },
    { t: 11.4, look: [2.2, 2, -.9], angle: .02, distance: 6.4, height: .6 }, // someone from the stars
    { t: 12.6, look: [.6, 1.8, -.3], angle: .1, distance: 6, height: .9 },
  ],
});
/** Her wonders, in the order the taps play them. */
export const WONDERS = Object.freeze({ order: Object.freeze(['bouquet', 'doves', 'round']),
  bouquet: Object.freeze({ end: 9.2, swing: [.3, 1.6], fly: [1.4, 3.2], home: [6.4, 8.2] }),
  doves: Object.freeze({ end: 9.8, come: [.2, 2.9], leave: [6.8, 9.6] }),
  round: Object.freeze({ end: 10.4, come: [.2, 2], ring: [2, 7.8], back: [7.9, 9.9] }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  bouquet: view(9.4, { t: 1.4, look: [-.6, 1.8, -.4], angle: .15, distance: 5.6, height: .7 }, { t: 3.4, look: [-2.4, 1.6, -1.6], angle: .3, distance: 6, height: .8 }, { t: 6, look: [-2, 1.5, -1.3], angle: .25, distance: 6, height: .9 }, { t: 8.2, look: [-.2, 1.4, .1], angle: .12, distance: 4.9, height: 1 }),
  doves: view(10, { t: 2, look: [0, 3, -.8], angle: .06, distance: 7.2, height: -.6 }, { t: 6.4, look: [0, 3, -.8], angle: -.06, distance: 7.2, height: -.6 }, { t: 8.6, look: [0, 1.8, 0], angle: .06, distance: 5.4, height: .6 }),
  round: view(10.6, { t: 1.8, look: [.2, 1.2, .1], angle: .12, distance: 7.4, height: 2.6 }, { t: 5, look: [.2, 1.1, .1], angle: -.12, distance: 7.4, height: 2.8 }, { t: 8.6, look: [.1, 1.3, .2], angle: .1, distance: 5.6, height: 1.6 }),
});
const PETALS = 90, RING = Object.freeze(['stepmother', 'prunella', 'marigold', 'king', 'godmother']);

export function createWeddingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'wedding'), ...WEDDING_POSE, renderScene: scene, intro: WEDDING_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xffdca8, fog: [46, 125], fogColor: 0xffe0b4, hemisphere: [0xfff0d4, 0xa88a5c, 2.2], sun: { color: 0xffd890, intensity: 1.9, position: [-7, 8, 7] } });
  const sky = addSky(THREE, scene, { top: 0x5fa4dc, mid: 0xffd49c, horizon: 0xfff0c4, sun: { direction: [-.62, .24, -.7], color: 0xfff6cc, size: 7 }, cloud: 0xffeedc, shade: 0xa8826c });
  const sound = createStorySound(audio), garden = createBower(THREE, scene, kit, { sound }), flock = createFlock(THREE, scene, [0, 4.5, -3]), person = (who, home = L[who]) => createPerson(THREE, scene, kit, who, { ...home, sound });
  const heroine = person('ball', L.cinderella), prince = person('prince'), others = Object.fromEntries(RING.map(who => [who, person(who)])), { stepmother, prunella, marigold, king, godmother } = others, people = [heroine, prince, ...Object.values(others)];
  const company = createGuests(THREE, scene, kit, { spots: BOWER.company, sound });
  const mice = createMice(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 180, fog: false }), petals = createInstances(THREE, scene, 'Falling petals', new THREE.IcosahedronGeometry(.075, 0).scale(1, .3, 1.4), kit.matte(0xf8a8c0), PETALS);
  const veil = dressBride(THREE, kit, heroine), bouquet = createBouquet(THREE, kit, scene);

  const home = L.cinderella, middle = [(home.x + L.prince.x) / 2, (home.z + L.prince.z) / 2];
  const atFeet = i => { const a = -.95 + i * .22, r = 1.2 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  const point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options), hand = new THREE.Vector3(), other = new THREE.Vector3();
  const headings = {}, face = (who, one, want, dt, speed = 3.4) => { headings[who] = turnToward(headings[who], want, dt, speed); one.travel.yaw = headings[who]; };
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !heroine.busy || reducedMotion(), onSettle() { rest(); } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let next = 0, now = WONDERS.order[0], time = 0, trail = 0, caught = 0, tossed = 0;
  const ready = () => clock.settled && !wonder.active && !heroine.busy;
  const homeward = () => { for (const who of ['cinderella', 'prince', ...RING]) headings[who] = L[who].yaw; };
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; homeward(); wonder.start();
    },
  };

  /** Everybody as they are during play. */
  function rest() {
    for (const one of people) { resetTravel(one.travel); one.object.position.y = 0; } heroine.travel.show = 1; prunella.travel.fan = .7; godmother.travel.cast = .3; godmother.object.visible = true; caught = tossed = 0;
    company.clap = company.wave = company.gaze = company.hop = 0; garden.arch.bloom = 0; garden.bells.ring = 0; garden.maypole.spin = .25; mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet); rain(0); flock.show(0, 0, 0);
  }
  function rain(amount) {
    petals.mesh.visible = amount > .01; if (!petals.mesh.visible) return; const { x, z } = heroine.object.position;
    for (let i = 0; i < PETALS; i++) { const u = (time * .2 + i * .618) % 1, a = i * 2.39996, r = 4.2 * Math.sqrt((i + .5) / PETALS); petals.put(i, [x + Math.sin(a) * r + .3 * Math.sin(time * 1.3 + i), 5.2 * (1 - u) + .04, z + Math.cos(a) * r + .3 * Math.cos(time * 1.1 + i)], amount * Math.min(1, u * 8), [time * 1.4 + i, i, time + i]); }
  }
  /** Walks one of the family between its own place (0) and `goal` (1); `out` is the way back. */
  function stroll(who, goal, k, moving, back, still, dt) {
    const one = others[who], from = L[who], away = Math.atan2(goal[0] - from.x, goal[1] - from.z); Object.assign(one.travel, { weight: 1, x: lerp(from.x, goal[0], k), z: lerp(from.z, goal[1], k), walk: moving }); face(who, one, moving > .25 ? (back ? away + Math.PI : away) : still, dt, 4);
  }

  function opening(t, dt) {
    const H = heroine.travel, P = prince.travel; if (t < .05) { homeward(); headings.cinderella = Math.PI / 2; headings.prince = -Math.PI / 2; }
    // Side by side down the aisle, from the arch to the middle.
    const k = smooth(span(t, S.aisle)), walking = hold(t, [S.aisle[0], S.aisle[1] - .4], .4), turned = smooth(span(t, [4.6, 5.6])), toFamily = t > S.come[0] + .4 && t < S.back[0], z = lerp(-8.1, home.z, k);
    Object.assign(H, { weight: 1, x: lerp(-.45, home.x, turned), z, walk: walking * .8, show: 1, wave: hold(t, [2.6, 4.2], .7), offer: hold(t, S.forgive, .6), curtsy: hold(t, [.3, 1], .4), laugh: .6 * hold(t, S.cheer, .5) });
    Object.assign(P, { weight: 1, x: lerp(.45, L.prince.x, turned), z: lerp(-8.1, L.prince.z, k), walk: walking * .8, bow: hold(t, [.3, 1], .4), clap: hold(t, [9.2, 10.2], .7), wave: hold(t, S.cheer, .7) });
    face('cinderella', heroine, t < 1.1 ? Math.PI / 2 : t < 5.2 ? 0 : toFamily ? -1.75 : t < 12.6 ? .9 : home.yaw, dt, 2.8); face('prince', prince, t < 1.1 ? -Math.PI / 2 : t < 5.2 ? 0 : t < 12.4 ? (t < S.back[0] ? L.prince.yaw : .9) : L.prince.yaw, dt, 2.8);
    // The three of them come with their heads down, and go back happy.
    const near = smooth(span(t, S.come)) * (1 - smooth(span(t, S.back))), moving = Math.max(hold(t, [S.come[0], S.come[1] - .4], .4), hold(t, [S.back[0], S.back[1] - .4], .4)); FAMILY.forEach((who, i) => { const [gx, gz] = L.sorry[who], toHer = Math.atan2(home.x - gx, home.z - gz); stroll(who, L.sorry[who], near, moving, t > S.back[0], t > S.come[0] && t < S.back[0] ? toHer : L[who].yaw, dt); Object.assign(others[who].travel, { droop: .9 * hold(t, [S.come[0] + .4, S.forgive[0] + .5], .6), curtsy: hold(t, [S.sorry[0] + .1 * i, S.sorry[1]], .45), clap: hold(t, S.cheer, .7), hop: i ? .7 * hold(t, [8.7, 9.4], .4) : 0, laugh: i ? 0 : .7 * hold(t, [8.6, 9.5], .5) }); });
    company.clap = Math.max(hold(t, [.6, 4.8], .7), hold(t, [8.8, 9.8], .5)); company.wave = Math.max(hold(t, [1.6, 4.8], .7), hold(t, S.cheer, .7)); company.gaze = .7 * hold(t, [S.float[0] + .2, S.stars[0]], .6); company.hop = .7 * hold(t, S.cheer, .5); prunella.travel.fan = .7 * (1 - hold(t, [4.4, 12], .7)); king.travel.clap = Math.max(hold(t, [.6, 4.8], .7), hold(t, S.cheer, .7)); king.travel.laugh = .6 * hold(t, [8.6, 10], .5);
    // The godmother floats down.
    const seen = t > S.float[0]; godmother.object.visible = seen; godmother.object.position.y = 3.4 * (1 - smooth(span(t, S.float))); Object.assign(godmother.travel, { cast: Math.max(.3, hold(t, S.stars, .5)), wave: hold(t, [10.2, 11.2], .7) });
    garden.bells.ring = Math.max(hold(t, S.bells, .7), hold(t, S.cheer, .7)); garden.arch.bloom = hold(t, [0, 3], .6); garden.maypole.spin = .25 + .75 * hold(t, [S.stars[0], 13], .6); mice.cheer = hold(t, S.cheer, .4); rain(Math.max(hold(t, S.petals, .8), hold(t, S.cheer, .6)));
    if (seen && t < S.stars[1] + .3) { trail += dt * 40; while (trail >= 1) { trail -= 1; const a = t * 6 + trail * 3, late = t > S.stars[0], r = late ? 1 + 2.6 * span(t, S.stars) : .7, [cx, cz] = late ? HOME : [L.godmother.x, L.godmother.z]; sparkle(cx + Math.sin(a) * r, late ? .5 + 1.8 * trail : godmother.object.position.y + .4 + trail, cz + Math.cos(a) * r, { amount: 2, spread: .4, speed: .3, size: .15, life: 1.2, tint: trail < .5 ? 0xffe08a : 0xfff6dc }); } }
    if (clock.passed(.05) || clock.passed(S.cheer[0])) sound('wedding');
    if (clock.passed(S.petals[0] + .4)) sound('petals');
    if (clock.passed(S.aisle[0])) sound('steps');
    if (clock.passed(3.2)) sound('applause');
    if (clock.passed(S.sorry[0])) sound('sorry');
    if (clock.passed(S.forgive[0] + .3)) { sound('kind'); sparkle(-.9, 1.5, .1, { amount: 20, spread: .8, size: .13, tint: 0xf8b4d4 }); }
    if (clock.passed(S.float[0])) sound('appear');
    if (clock.passed(S.stars[0] + .2)) sound('wand');
    if (clock.passed(S.cheer[0] + .6)) sound('hooray');
  }

  function work(n, dt) {
    const H = heroine.travel, P = prince.travel, W = WONDERS[now]; let want = home.yaw, his = L.prince.yaw;
    if (n >= W.end) { wonder.stop(); return; }
    Object.assign(H, { weight: 1, x: home.x, z: home.z }); Object.assign(P, { weight: 1, x: L.prince.x, z: L.prince.z });
    if (now === 'bouquet') { // over her shoulder: the stepsisters jump, and their mother has it
      tossed = smooth(span(n, W.fly)); caught = smooth(span(n, W.home)); const has = hold(n, [W.fly[1] - .4, W.home[0] + .1], .4); H.show = n < W.fly[0] ? 1 - hold(n, W.swing, .5) : smooth(span(n, [W.home[1] - .7, W.home[1] - .1])); H.cast = .8 * hold(n, W.swing, .5); want = n > 2 && n < 8 ? -2.05 : home.yaw; his = n > 2 && n < 6.4 ? -2 : L.prince.yaw;
      for (const one of [prunella, marigold]) { one.travel.hop = hold(n, [1.2, 3], .4); one.travel.reach = hold(n, [1.4, 3], .6); one.travel.laugh = .7 * hold(n, [4, 6], .6); } prunella.travel.fan = .7 * (1 - hold(n, [.1, 7.4], .7)); stepmother.travel.show = has; stepmother.travel.gasp = hold(n, [3.1, 4.4], .6); stepmother.travel.laugh = .7 * hold(n, [4.8, 6], .5); H.laugh = .7 * hold(n, [3.6, 5.6], .6); P.clap = hold(n, [3.6, 5.8], .7); king.travel.laugh = hold(n, [3.6, 5.6], .6); company.clap = company.wave = hold(n, [3.4, 5.8], .7); mice.cheer = hold(n, [3.4, 5.6], .5);
      if (wonder.passed(W.fly[0]) || wonder.passed(W.home[0])) sound('toss');
      if (wonder.passed(W.fly[1])) { sound('joy'); sparkle(L.stepmother.x, 1.6, L.stepmother.z + .3, { amount: 26, sphere: 1.6, size: .14, tint: 0xf8b4d4 }); }
      if (wonder.passed(4.6)) sound('hooray');
      if (wonder.passed(W.home[1])) sound('curtsy');
    } else if (now === 'doves') { // a heart of white wings
      want = n > .5 && n < 7.8 ? Math.PI - .3 : home.yaw; his = n > .5 && n < 7.8 ? -Math.PI + .3 : L.prince.yaw; const up = hold(n, [1, 7], .7); H.gaze = P.gaze = king.travel.gaze = up; for (const who of FAMILY) others[who].travel.gaze = up; company.gaze = up; company.wave = hold(n, [6.2, 8], .7); H.wave = hold(n, [6.2, 7.6], .7); garden.bells.ring = hold(n, [2.6, 6.6], .7); mice.cheer = hold(n, [2, 7], .5);
      if (wonder.passed(W.come[0]) || wonder.passed(W.leave[0])) sound('doves');
      if (wonder.passed(W.come[1])) { sound('wedding'); sparkle(0, 4.4, -2.9, { amount: 36, spread: 2.4, size: .16, tint: 0xf8b4d4 }); }
    } else { // everybody in a ring round the pair
      const k = smooth(span(n, W.come)) * (1 - smooth(span(n, W.back))), turned = TAU * smooth(span(n, W.ring)), going = Math.max(hold(n, [W.come[0], W.come[1] - .3], .3), hold(n, [W.back[0], W.back[1] - .4], .35)), dancing = hold(n, W.ring, .5), order = ['prunella', 'stepmother', 'marigold', 'king', 'godmother'];
      order.forEach((who, i) => { const one = others[who], a = -1.75 - i * 1.02 - turned, ring = [middle[0] + Math.sin(a) * 2.45, middle[1] + Math.cos(a) * 2.45], from = L[who], away = Math.atan2(ring[0] - from.x, ring[1] - from.z), T = one.travel; Object.assign(T, { weight: 1, x: lerp(from.x, ring[0], k), z: lerp(from.z, ring[1], k), walk: Math.max(going, .8 * dancing), hop: .5 * dancing, laugh: .5 * dancing }); face(who, one, n < W.come[1] - .3 ? away : n < W.back[0] ? a - Math.PI / 2 : n < W.back[1] - .4 ? away + Math.PI : from.yaw, dt, 4.4); });
      const spin = 2 * TAU * smooth(span(n, [2.2, 7.4])), held = hold(n, [.8, 7.4], .6), base = L.prince.yaw, on = n >= 2.2 && n < 7.4, a = base + (on ? spin : 0); for (const [T, s] of [[H, .5], [P, -.5]]) Object.assign(T, { x: middle[0] + Math.sin(a) * HOLD * s, z: middle[1] + Math.cos(a) * HOLD * s }); prunella.travel.fan = .7 * (1 - hold(n, [.1, 9], .7)); H.show = 1 - held; H.waltz = P.lead = held; H.curtsy = P.bow = hold(n, [8, 8.9], .4);
      if (on) { headings.cinderella = a + Math.PI; headings.prince = a; want = headings.cinderella; his = a; } else want = n > .5 && n < 8.8 ? base + Math.PI : home.yaw; garden.maypole.spin = .25 + .75 * dancing; mice.dance = company.hop = dancing; company.clap = Math.max(.8 * dancing, hold(n, [8, 9.2], .5)); rain(hold(n, [2, 8], .8));
      if (wonder.passed(W.come[0] + .1)) sound('merry');
      if (wonder.passed(2.4) || wonder.passed(5)) sound('round');
      if (wonder.passed(8)) sound('applause');
    }
    face('cinderella', heroine, want, dt, 3); face('prince', prince, his, dt, 3);
  }
  /** The bouquet: in her right hand, in the air, or in the hands of her stepmother. */
  function carry(n) {
    const grip = (one, into) => { const joint = one.joint('rightWrist'), yaw = one.object.rotation.y; joint.updateWorldMatrix(true, false); joint.getWorldPosition(into); into.x += .1 * Math.sin(yaw); into.y += .1; into.z += .1 * Math.cos(yaw); return into; };
    grip(heroine, hand); const away = tossed * (1 - caught); if (away > 0) grip(stepmother, other); else other.copy(hand);
    bouquet.position.lerpVectors(hand, other, away); bouquet.position.y += arc(tossed, 2.1) + arc(caught, 2.1); bouquet.rotation.set(TAU * (tossed - caught) * (now === 'bouquet' && n >= 0 ? 1 : 0), 0, 0);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step; let n = -1;
    if (!clock.settled) opening(t, step);
    else { n = wonder.update(step); if (wonder.active) work(n, step); }
    for (const thing of [...people, mice, company, garden, sky, sparkles]) thing.update(step);
    veil.rotation.x = .05 + .03 * Math.sin(time * 1.3) + .1 * Math.max(heroine.travel.walk, heroine.travel.waltz); carry(n);
    if (wonder.active && now === 'doves') flock.show(Math.max(0, Math.min(1, span(n, WONDERS.doves.come))), Math.max(0, Math.min(1, span(n, WONDERS.doves.leave))), time);
  }
  function reset() {
    for (const thing of [clock, wonder, ...people, garden, company, sky]) thing.reset();
    sparkles.clear(); next = time = trail = 0; now = WONDERS.order[0]; homeward(); rest(); mice.reset(); update(0);
  }
  reset();
  mergeColoredParts(THREE, scene); // many characters: fewer draw calls on phones
  return template.complete({ update, reset, music: MUSIC.wedding, tapTargets: [
    { ...targetOf(heroine), id: 'cinderella', cinematic: story.cinematic, onTap: story.onTap },
    ...[prince, ...Object.values(others), mice, company, ...garden.targets].map(targetOf),
  ].map(toTapTarget) });
}

/** A long veil and a wreath of roses over the ball gown; returns the veil. */
function dressBride(THREE, kit, bride) {
  const { mesh, round, matte } = kit, head = bride.joint('head'), k = bride.height / 1.82, s = k * 1.18, veil = addGroup(THREE, head, 'Bridal veil', 0, .225 * s, -.09 * s), cloth = lambert(THREE, 0xffffff, { side: THREE.DoubleSide, emissive: 0x3a3438 });
  mesh(new THREE.CylinderGeometry(.11 * s, .36 * s, 1.02 * s, 18, 1, true, Math.PI * .56, Math.PI * .88), cloth, 0, -.5 * s, .02 * s, 1, 1, .8, veil); for (let i = 0; i < 9; i++) { const a = Math.PI * (.58 + .105 * i); mesh(round, matte(0xf6cc58), Math.sin(a) * .36 * s, -1 * s, (.02 + Math.cos(a) * .29) * s, .022 * s, .022 * s, .022 * s, veil); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(round, matte([0xf49ab4, 0xfdf6ea, 0x7cbc68][i % 3]), Math.sin(a) * .115 * s, .222 * s, (-.02 + Math.cos(a) * .11) * s, .026 * s, .024 * s, .026 * s, head); }
  return veil;
}
/** Roses with ribbons. */
function createBouquet(THREE, kit, scene) {
  const { mesh, box, round, matte } = kit, bouquet = addGroup(THREE, scene, 'Bridal bouquet'), tints = [matte(0xf49ab4), matte(0xfdf6ea), matte(0xe0607c)], leaf = matte(0x7cbc68);
  mesh(new THREE.ConeGeometry(.07, .26, 8).rotateX(Math.PI), leaf, 0, -.08, 0, 1, 1, 1, bouquet); for (let i = 0; i < 11; i++) { const a = i * 2.39996, r = .15 * Math.sqrt(i / 11); mesh(round, tints[i % 3], Math.sin(a) * r, .1 - r * .35, Math.cos(a) * r, .062, .056, .062, bouquet); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, leaf, Math.sin(a) * .17, .02, Math.cos(a) * .17, .06, .02, .05, bouquet); } for (const s of [-1, 1]) mesh(box, matte(0xf6cc58), s * .04, -.24, .03, .03, .24, .01, bouquet).rotation.z = s * .2;
  return bouquet;
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
