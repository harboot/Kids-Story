import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { drape } from '../../core/cloth.js';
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
import { createPart, playCues, stride, withCloseUps } from './blocking.js';
import { BOWER, bowerGround, createBower, createFlock, createRosePainter } from './bower.js';
import { cinderellaPose } from './camera.js';
import { createGuests } from './guests.js';
import { WEDDING_FILM as F, WEDDING_STEPS as S, createWeddingFilm } from './wedding-watch.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { HOLD, createPerson } from './people.js';
import { TAU, arc, createInstances, lambert, lerp } from './props.js';
import { addSky } from './sky.js';

// Scene 10, "Happily Ever After": the wedding in the palace garden on a golden afternoon.
// They come down the aisle in a rain of petals. The stepfamily says sorry, and Cinderella
// forgives them; the godmother floats down and fills the garden with stars (wedding-watch.js). Every tap on her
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
export const weddingGround = (x, z) => (Math.hypot(x - L.prince.x, z - L.prince.z) < .75 ? 2.35 : ['king', 'godmother', ...FAMILY].some(who => Math.hypot(x - L[who].x, z - L[who].z) < .75) ? 2 : bowerGround(x, z));
export const WEDDING_POSE = cinderellaPose(HOME, { orbitGround: weddingGround });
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
/** Close-ups of who and what is small or far away. */
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: WEDDING_POSE, ...more }), person = (who, side = 0, more) => near([L[who].x, 1.45, L[who].z], L[who].yaw + side, 3, .3, more), thing = (id, y, distance, height, side = 0, more) => { const [x, z] = BOWER[id]; return near([x, y, z], Math.atan2(-x, -z) + side, distance, height, more); };
export const WEDDING_CLOSE_UPS = Object.freeze({
  stepmother: person('stepmother'), prunella: person('prunella'), marigold: person('marigold'), king: person('king', .6, { lift: 1.2 }), godmother: person('godmother', .7, { lift: 1.4 }), mice: near([-.2, .35, 1.35], .1, 2.5, 1.2), company: near([7.8, 1.4, -2.4], -1.1, 4, .7, { lift: 1.9 }),
  arch: near([0, 2.5, -8.4], -.3, 4.2, .5, { lift: .8 }), cake: thing('cake', 1.7, 3.6, .7, .3), dovecote: thing('dovecote', 2.9, 3.8, .1), bells: thing('bells', 2.3, 4, .2, .25), gifts: thing('gifts', .7, 3, 1.2), maypole: thing('maypole', 2.9, 4.4, .4, -.2, { lift: 1 }), peacock: thing('peacock', 1, 3.1, .8), roses: thing('roses', .6, 3, 1.2),
});
const PETALS = 90, RING = Object.freeze(['stepmother', 'prunella', 'marigold', 'king', 'godmother']);

export function createWeddingScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'wedding'), ...WEDDING_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  scene.userData.renderProfile = 'daylight';
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xffdca8, fog: [46, 125], fogColor: 0xffe0b4, hemisphere: [0xfff0d4, 0xa88a5c, 2.2], sun: { color: 0xffd890, intensity: 1.9, position: [-7, 8, 7] } });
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
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let storyTime = 0, passed = () => false;
  const film = createWeddingFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  // Who stands and walks where in the film.
  const closeUps = createCloseUps(), layout = who => ({ x: L[who].x, z: L[who].z, yaw: L[who].yaw }), parts = {
    ball: createPart([{ at: 0, x: -.45, z: -8.1, yaw: Math.PI / 2 }, { at: S.aisle[0], to: S.aisle[1], x: home.x, z: home.z, via: [[-.45, -6.5], [-.45, -1.6]], yaw: .3 }, { at: F.come + .6, yaw: -1.7 }, { at: F.fairy + .4, yaw: 1.3 }, { at: F.after, x: home.x, z: home.z, yaw: .3 }, { at: F.after + 6.2, yaw: L.prince.yaw + Math.PI }]),
    prince: createPart([{ at: 0, x: .45, z: -8.1, yaw: -Math.PI / 2 }, { at: S.aisle[0], to: S.aisle[1], x: L.prince.x, z: L.prince.z, via: [[.45, -6.5], [.5, -1.6]], yaw: -.3 }, { at: F.come + .9, yaw: -1.5 }, { at: F.fairy + .6, yaw: 1.5 }, { at: F.after, x: L.prince.x, z: L.prince.z, yaw: -.1 }, { at: F.after + 6, yaw: L.prince.yaw }]),
    ...Object.fromEntries(FAMILY.map((who, i) => { const [x, z] = L.sorry[who]; return [who, createPart([{ at: 0, ...layout(who) }, { at: S.come[0] + .35 * i, to: S.come[1] + .35 * i, x, z, yaw: Math.atan2(home.x - x, home.z - z) }, { at: S.back[0] + .2 * i, to: S.back[1] + .2 * i, ...layout(who) }])]; })),
  };
  let shadows = null, next = 0, now = WONDERS.order[0], time = 0, trail = 0, caught = 0, tossed = 0;
  const ready = () => !film.playing && !wonder.active && !heroine.busy && !closeUps.active;
  const homeward = () => { for (const who of ['cinderella', 'prince', ...RING]) headings[who] = L[who].yaw; };
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; homeward(); wonder.start(); closeUps.block(WONDER_CINEMATICS[now].duration);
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
  const ORDER = ['prunella', 'stepmother', 'marigold', 'king', 'godmother'], CUES = [
    [.2, () => sound('wedding')], [3.4, () => sound('wedding')], [F.arch + .5, () => sound('petals')], [F.arch + 2.4, () => sound('kind')], [S.aisle[0], () => sound('steps')], [F.aisle + 1.6, () => sound('petals')], [F.king + .4, () => sound('applause')], [F.king + 3.4, () => sound('hooray')], [S.come[0] + .2, () => sound('steps')], [S.sorry[0], () => sound('sorry')],
    [S.forgive[0] + .6, () => { sound('kind'); sparkle(-.9, 1.5, .1, { amount: 20, spread: .8, size: .13, tint: 0xf8b4d4 }); }], [F.fairy - .8, () => sound('joy')], [S.float[0], () => sound('appear')], [S.stars[0] + .2, () => sound('wand')], [S.stars[0] + 2.6, () => sound('glass')], [F.dance + .2, () => sound('merry')], [F.dance + 2.6, () => sound('round')], [F.dance + 5.2, () => sound('round')],
    [S.doves[0] + .4, () => sound('doves')], [S.doves[1], () => { sound('wedding'); sparkle(0, 4.4, -2.9, { amount: 36, spread: 2.4, size: .16, tint: 0xf8b4d4 }); }], [F.after + 5.2, () => sound('hooray')],
  ];
  function act(t, dt) {
    const during = (a, b, edge = .7) => between(t, a, b, edge), ring = t >= F.dance && t < F.after, end = F.end + 1;
    for (const one of people) { resetTravel(one.travel); one.object.position.y = 0; }
    const play = one => { const { x, z, yaw, walk } = parts[one.id].move(t, dt); return Object.assign(one.travel, { weight: 1, x, z, yaw, walk }); }, H = play(heroine), P = play(prince), sorry = during(S.come[0] + .4, S.forgive[0] + 1), merry = during(F.after + 1, end);
    // Under the arch he holds out his hand; side by side they come down the aisle.
    Object.assign(H, { walk: H.walk * .85, show: 1, curtsy: .8 * during(F.arch + .5, F.arch + 2, .5), offer: .7 * during(F.arch + 2.6, F.aisle + .2) + .8 * during(...S.forgive), wave: Math.max(during(F.aisle + 2, F.king, .7), during(F.after + 2.4, F.after + 5.8)), joy: during(-1, F.come + 1) + during(F.forgive, end), nod: .6 * during(F.sorry + 3, F.forgive), talk: during(F.forgive + 1.4, F.forgive + 3.2, .3), lean: .3 * during(F.sorry, F.forgive + 3.5), gaze: .5 * during(F.fairy + .8, S.float[1]) + .6 * during(F.stars + 1.6, F.dance - .2), wow: during(F.stars + 1, F.dance - 1) });
    Object.assign(P, { walk: P.walk * .85, bow: .7 * during(F.arch + .4, F.arch + 1.9, .5), offer: .8 * during(F.arch + 2.2, F.aisle + .2), joy: 1, clap: .7 * during(F.forgive + 3, F.fairy + .6), gaze: .5 * during(F.fairy + 1, S.float[1]) + .6 * during(F.stars + 1.8, F.dance - .2), wave: during(F.after + 2.8, F.after + 5.6) });
    // The three of them come with their heads down, and go back happy.
    FAMILY.forEach((who, i) => { const T = play(others[who]); Object.assign(T, { droop: .9 * sorry, sad: sorry, curtsy: .8 * during(S.sorry[0] + .25 * i, S.sorry[1], .6), talk: i ? 0 : during(S.sorry[0], S.sorry[1], .3), plead: i ? 0 : .8 * during(S.sorry[1] - .2, F.forgive + .6, .5), joy: during(S.forgive[0] + 1.4, end), hop: i ? .6 * during(S.forgive[0] + 2, S.back[0] - .2, .5) : 0, laugh: i ? 0 : .6 * during(S.forgive[0] + 1.8, S.back[0], .5), clap: .8 * during(-1, F.come) + .7 * during(F.stars + 2, F.dance), gaze: .6 * merry, wow: during(F.fairy + .6, F.stars + 2) }); });
    Object.assign(king.travel, { weight: 0, clap: Math.max(during(F.aisle, F.come + .6), .8 * during(S.forgive[0] + 2, F.fairy)), laugh: .6 * during(F.king + 2, F.come, .6), joy: 1, gaze: .6 * merry });
    // The godmother floats down, swinging a little, and waves her wand.
    const seen = t >= S.float[0], down = stride(span(t, S.float), .35); godmother.object.visible = seen; Object.assign(godmother.travel, { weight: 1, x: L.godmother.x + .35 * Math.sin(t * 1.1) * (1 - down), z: L.godmother.z, yaw: L.godmother.yaw, cast: Math.max(.3, during(...S.stars, .6)), wave: during(F.fairy + 1.6, F.fairy + 4.6), joy: 1, gaze: .5 * merry }); godmother.object.position.y = 3.6 * (1 - down);
    if (ring) { // everybody in a ring round the pair, who waltz in the middle
      const u = span(t, S.ring), a = L.prince.yaw + 2 * TAU * stride(u, .12), way = TAU * .8 * stride(u, .08); for (const [T, s] of [[H, .5], [P, -.5]]) Object.assign(T, { x: middle[0] + Math.sin(a) * HOLD * s, z: middle[1] + Math.cos(a) * HOLD * s, walk: 0 }); H.yaw = a + Math.PI; P.yaw = a; H.waltz = P.lead = 1; H.show = 0;
      ORDER.forEach((who, i) => { const b = -1.75 - i * TAU / 5 - way; Object.assign(others[who].travel, { weight: 1, x: middle[0] + Math.sin(b) * 2.45, z: middle[1] + Math.cos(b) * 2.45, yaw: b - Math.PI / 2, walk: .85, hop: .35, laugh: .5, joy: 1, clap: 0, cast: 0 }); });
    }
    company.clap = Math.max(during(F.aisle, F.come + .6), during(S.forgive[0] + 2, F.fairy), .8 * during(F.dance, F.after)); company.wave = Math.max(during(F.aisle + 1.4, F.king + 2), during(F.after + 2, end)); company.gaze = .7 * Math.max(during(F.fairy + .6, F.stars), merry); company.hop = .7 * during(F.stars + 2, F.after);
    garden.bells.ring = Math.max(during(-1, F.arch + 2), during(F.after, end)); garden.arch.bloom = during(F.arch, F.aisle + 2); garden.maypole.spin = .25 + .75 * during(F.stars + 1, end); rain(Math.max(during(F.aisle + .4, F.king + 3, .9), during(F.dance, end, .9)));
    mice.speed = 3; mice.go(i => { if (t < F.sorry - 2 || !ring && t > F.forgive) return atFeet(i); if (!ring) return { x: .9 + .3 * (i % 3), z: 1 + .3 * (i >> 1), yaw: -1.9 }; const b = i / 6 * TAU + 1.1 * (t - F.dance); return { x: middle[0] + Math.sin(b) * 1.4, z: middle[1] + Math.cos(b) * 1.4, yaw: b + Math.PI }; }); mice.dance = ring ? 1 : 0; mice.cheer = merry;
    if (t >= S.doves[0]) flock.show(Math.max(0, Math.min(1, span(t, S.doves))), 0, time); else flock.show(0, 0, 0);
    if (seen && t < F.after) { trail += dt * (t > S.stars[0] ? 46 : 26); while (trail >= 1) { trail -= 1; const a = t * 6 + trail * 3, late = t > S.stars[0], r = late ? 1 + 3.4 * Math.min(1, span(t, S.stars)) : .7, [cx, cz] = late ? [1.2, -.3] : [godmother.travel.x, L.godmother.z]; sparkle(cx + Math.sin(a * 1.7) * r, late ? .4 + 2.6 * Math.abs(Math.sin(a * 2.3)) : godmother.object.position.y + .2 + trail, cz + Math.cos(a * 1.7) * r, { amount: 2, spread: .4, speed: .3, size: .15, life: 1.3, tint: trail < .5 ? 0xffe08a : 0xfff6dc }); } }
    playCues(CUES, passed);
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
    const step = dt > 0 ? dt : 0; time += step; let n = -1;
    if (film.playing) { act(storyTime, step); passed = () => false; }
    else { n = wonder.update(step); if (wonder.active) work(n, step); }
    closeUps.update(step);
    for (const thing of [...people, mice, company, garden, sky, sparkles]) thing.update(step);
    veil.rotation.x = .05 + .03 * Math.sin(time * 1.3) + .1 * Math.max(heroine.travel.walk, heroine.travel.waltz); carry(n);
    if (wonder.active && now === 'doves') flock.show(Math.max(0, Math.min(1, span(n, WONDERS.doves.come))), Math.max(0, Math.min(1, span(n, WONDERS.doves.leave))), time);
    shadows?.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [wonder, closeUps, ...Object.values(parts), ...people, garden, company, sky]) thing.reset(); shadows?.reset();
    sparkles.clear(); next = time = trail = 0; now = WONDERS.order[0]; homeward(); rest(); mice.reset(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene); // many characters: fewer draw calls on phones
  shadows = createSunShadows({ THREE, scene }, sun, { center: [0, -1.5], half: 9, intensity: .5 });
  const target = withCloseUps(closeUps, WEDDING_CLOSE_UPS, () => film.playing || wonder.active);
  return Object.assign(template.complete({ update, reset, music: MUSIC.wedding, tapTargets: [
    { id: 'cinderella', object: heroine.object, hit: heroine.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[prince, ...Object.values(others), mice, company, ...garden.targets].map(target),
  ].map(toTapTarget) }), { watch: film });
}

/** A long veil and a wreath of roses over the ball gown; returns the veil. */
function dressBride(THREE, kit, bride) {
  const { mesh, round, matte } = kit, head = bride.joint('head'), k = bride.height / 1.82, s = k * 1.18, veil = addGroup(THREE, head, 'Bridal veil', 0, .225 * s, -.09 * s), cloth = lambert(THREE, 0xffffff, { side: THREE.DoubleSide, emissive: 0x3a3438 });
  const half = { from: Math.PI * .56, to: Math.PI * 1.44, segments: 34, folds: 11, taper: true };
  mesh(drape(THREE, [[-1.16, .42, .36, -.05], [-.8, .34, .27, -.03], [-.35, .24, .18, 0], [-.05, .15, .12, .02], [.04, .09, .08, .04]].map(row => row.map(n => n * s)), { ...half, amp: .07 }), cloth, 0, 0, 0, 1, 1, 1, veil); mesh(drape(THREE, [[-.52, .3, .25, -.01], [-.25, .23, .18, .01], [.05, .1, .09, .04]].map(row => row.map(n => n * s)), { ...half, amp: .06 }), cloth, 0, 0, 0, 1, 1, 1, veil);
  for (let i = 0; i < 15; i++) { const a = Math.PI * (.57 + .86 * i / 14); mesh(round, matte(0xf6cc58), Math.sin(a) * .43 * s, -1.16 * s, (-.05 + Math.cos(a) * .37) * s, .018 * s, .018 * s, .018 * s, veil); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(round, matte([0xf49ab4, 0xfdf6ea, 0x7cbc68][i % 3]), Math.sin(a) * .115 * s, .222 * s, (-.02 + Math.cos(a) * .11) * s, .026 * s, .024 * s, .026 * s, head); }
  return veil;
}
/** Roses with ribbons. */
function createBouquet(THREE, kit, scene) {
  const bouquet = addGroup(THREE, scene, 'Bridal bouquet'), paint = createRosePainter(THREE), tints = [0xf49ab4, 0xfff4ec, 0xe0607c];
  paint.add(paint.tip, 0x7cbc68, { at: [0, -.08, 0], turn: [Math.PI, 0, 0], scale: [.07, .26, .07] }); for (let i = 0; i < 11; i++) { const a = i * 2.39996, r = .15 * Math.sqrt(i / 11); paint.rose([Math.sin(a) * r, .1 - r * .35, Math.cos(a) * r], .075, tints[i % 3], a); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; paint.add(paint.gem, i % 2 ? 0x7cbc68 : 0x62a45a, { at: [Math.sin(a) * .18, .02, Math.cos(a) * .18], turn: [.4, a, 0], scale: [.05, .02, .09] }); } paint.add(paint.rod, 0xf6cc58, { at: [0, -.05, 0], scale: [.05, .05, .05] }); for (const s of [-1, 1]) paint.add(paint.cube, 0xf6cc58, { at: [s * .05, -.22, .03], turn: [.1, 0, s * .22], scale: [.03, .3, .008] });
  paint.mesh('Bouquet roses', bouquet);
  return bouquet;
}
