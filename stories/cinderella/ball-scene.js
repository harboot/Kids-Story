import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { BALLROOM, ballroomGround, createBallroom, createFireworks, stairY } from './ballroom.js';
import { cinderellaPose } from './camera.js';
import { mount } from './horse.js';
import { createGuests } from './guests.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { HOLD, createPerson } from './people.js';
import { TAU, createInstances, lerp } from './props.js';
import { addSky } from './sky.js';

// Scene 6, "The Royal Ball": the hall falls silent as Cinderella comes down the stairs. The
// prince bows and asks for a dance, and they waltz from the stairs to the middle of the
// floor. Every tap on her is the next of three wonders: a waltz of the whole hall in a rain
// of petals, fireworks over the glass dome, and mice that join the dance.
const FACING = Object.freeze([-.93, .32]); // from the prince to Cinderella when they stand still
const LENGTH = Math.hypot(...FACING), HOME = Object.freeze([0, .3]);
export const BALL_LAYOUT = Object.freeze({
  cinderella: Object.freeze({ x: HOME[0], z: HOME[1], yaw: .12 }), prince: Object.freeze({ x: HOME[0] - FACING[0] / LENGTH * HOLD, z: HOME[1] - FACING[1] / LENGTH * HOLD, yaw: Math.atan2(...FACING) }),
  stepmother: Object.freeze({ x: -4.5, z: -3.6, yaw: .95 }), prunella: Object.freeze({ x: -5.5, z: -2.5, yaw: 1.15 }), marigold: Object.freeze({ x: -3.4, z: -4.6, yaw: .7 }),
});
const L = BALL_LAYOUT, FAMILY = ['stepmother', 'prunella', 'marigold'];
export const BALL_STEPS = Object.freeze({ down: [.2, 4], hush: [.2, 6.6], meet: [2.4, 4.3], bow: [4.2, 5.5], curtsy: [5, 6], take: [6, 6.7], dance: [6.6, 12.3], thanks: [12.4, 13.3], settle: 13.8 });
const S = BALL_STEPS, FOOT = Object.freeze([0, -5.7]);
export const ballGround = (x, z) => (FAMILY.some(who => Math.hypot(x - L[who].x, z - L[who].z) < .8) ? 2.1 : Math.hypot(x - L.prince.x, z - L.prince.z) < .6 ? 2.35 : ballroomGround(x, z));
export const BALL_POSE = cinderellaPose(HOME, { orbitGround: ballGround });
export const BALL_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3.6, -12.4], angle: .16, distance: 8.6, height: .2 }, // at the top of the stairs
    { t: 2.4, look: [0, 2.6, -10], angle: .24, distance: 7, height: .5 },
    { t: 4.4, look: [.2, 1.4, -6.3], angle: .4, distance: 5, height: .9 }, // may I have this dance?
    { t: 6.4, look: [0, 1.4, -5.7], angle: .15, distance: 4.6, height: .9 },
    { t: 9, look: [.1, 1.4, -3], angle: -.25, distance: 5.6, height: 1.4 }, // round and round
    { t: 11.6, look: [.3, 1.3, -.1], angle: .1, distance: 5.2, height: 1.4 },
  ],
});
/** Her wonders, in the order the taps play them. */
export const WONDERS = Object.freeze({ order: Object.freeze(['petals', 'fireworks', 'mice']),
  petals: Object.freeze({ end: 9.6, take: [.1, .8], dance: [.8, 7.8], thanks: [8, 8.9], turns: 3, radius: 1.3 }),
  fireworks: Object.freeze({ end: 9, show: 1, gaze: [.4, 6.9] }),
  mice: Object.freeze({ end: 9.6, out: .3, ring: [2.6, 7], back: 7.1 }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  petals: view(9.8, { t: 1.6, look: [.2, 1.5, .1], angle: .15, distance: 5.4, height: 1.5 }, { t: 4.8, look: [.3, 1.5, -.4], angle: -.3, distance: 6, height: 1.9 }, { t: 8, look: [.3, 1.4, .1], angle: .1, distance: 5, height: 1.3 }),
  fireworks: view(9.2, { t: 1.5, look: [.2, 3.9, -.3], angle: .08, distance: 5.3, height: -1.7 }, { t: 6.4, look: [.2, 4.1, -.3], angle: -.06, distance: 5.4, height: -1.8 }),
  mice: view(9.8, { t: 1.8, look: [-.6, 1, .2], angle: .2, distance: 5.2, height: 1.7 }, { t: 5, look: [.3, 1, .1], angle: -.1, distance: 5, height: 1.9 }, { t: 7.8, look: [0, 1.1, .2], angle: .1, distance: 4.8, height: 1.6 }),
});
const PETALS = 90;

export function createBallScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'ball'), ...BALL_POSE, renderScene: scene, intro: BALL_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x1c2458, fog: [45, 130], fogColor: 0xd8a888, hemisphere: [0xfff0da, 0xa87c78, 2.2], sun: { color: 0xffe0a8, intensity: 1.5, position: [4, 12, 8] } });
  const sky = addSky(THREE, scene, { top: 0x141c50, mid: 0x26347c, horizon: 0x5a5a98, cloud: 0x5a68a8, shade: 0x161e48 });
  const sound = createStorySound(audio), hall = createBallroom(THREE, scene, kit, { sound }), fireworks = createFireworks(THREE, scene);
  const person = (who, home = L[who]) => createPerson(THREE, scene, kit, who, { ...home, sound });
  const heroine = person('ball', L.cinderella), prince = person('prince'), king = person('king', { x: 0, z: 0, yaw: 0 }), family = FAMILY.map(who => person(who)), [stepmother, prunella, marigold] = family;
  const seat = new THREE.Group(); seat.name = 'King seat'; seat.position.set(BALLROOM.throne.x, 1, BALLROOM.throne.z); seat.rotation.y = BALLROOM.throne.yaw; scene.add(seat); mount(THREE, seat, king);
  const company = createGuests(THREE, scene, kit, { spots: BALLROOM.company, sound });
  const mice = createMice(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 100, fog: false }), petals = createInstances(THREE, scene, 'Falling petals', new THREE.IcosahedronGeometry(.075, 0).scale(1, .3, 1.4), kit.matte(0xf8a8c0), PETALS);

  const home = L.cinderella, [bx, bz] = BALLROOM.buffet;
  // At rest two mice peep out from under the cloth of the buffet, two sit in front of it.
  const hiding = i => ({ x: bx + 1 + .2 * (i % 2), z: bz + 1.1 - i * .42, yaw: Math.PI / 2 });
  const middle = [(home.x + L.prince.x) / 2, (home.z + L.prince.z) / 2];
  const inRing = turn => i => { const a = turn + i / 4 * TAU; return { x: middle[0] + Math.sin(a) * 1.75, z: middle[1] + Math.cos(a) * 1.75, yaw: a - Math.PI / 2 }; };
  const point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);
  /** Places the two dancers round (x, z); `angle` points from the prince to her. */
  const couple = { heading: home.yaw, his: L.prince.yaw };
  const place = (x, z, angle) => { for (const [one, s] of [[heroine, .5], [prince, -.5]]) Object.assign(one.travel, { weight: 1, x: x + Math.sin(angle) * HOLD * s, z: z + Math.cos(angle) * HOLD * s }); };
  const face = (her, him) => { heroine.travel.yaw = couple.heading = her; prince.travel.yaw = couple.his = him; };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !heroine.busy || reducedMotion(), onSettle() { rest(); } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let next = 0, now = WONDERS.order[0], time = 0;
  const ready = () => clock.settled && !wonder.active && !heroine.busy;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; couple.heading = home.yaw; couple.his = L.prince.yaw; wonder.start();
    },
  };

  /** Everybody as they are during play. */
  function rest() {
    for (const one of [heroine, prince, king, ...family]) resetTravel(one.travel); king.travel.ride = 1; prunella.travel.fan = .7; heroine.object.position.y = 0; company.clap = company.wave = company.gaze = company.hop = 0;
    hall.guests.dance = .55; hall.guests.hush = 0; mice.eat = mice.dance = mice.cheer = 0; mice.speed = 4.4; mice.go(hiding); fireworks.show(-1); rain(0);
  }
  function rain(amount) {
    petals.mesh.visible = amount > .01; if (!petals.mesh.visible) return;
    for (let i = 0; i < PETALS; i++) { const u = (time * .16 + i * .618) % 1, a = i * 2.39996, r = 5.6 * Math.sqrt((i + .5) / PETALS); petals.put(i, [Math.sin(a) * r + .35 * Math.sin(time * 1.3 + i), 7.5 * (1 - u) + .04, Math.cos(a) * r + .35 * Math.cos(time * 1.1 + i)], amount * Math.min(1, u * 8), [time * 1.4 + i, i, time + i]); }
  }

  function opening(t, dt) {
    const H = heroine.travel, P = prince.travel, k = smooth(span(t, S.down)), turned = smooth(span(t, S.dance)), start = Math.PI, end = L.prince.yaw + TAU + 2 * TAU, before = -13.1;
    if (t < S.dance[0]) { // she comes down the stairs, he walks to meet her
      const her = [0, lerp(before, FOOT[1] - HOLD / 2, k)], m = smooth(span(t, S.meet)), him = [lerp(3.4, 0, m), lerp(-4.2, FOOT[1] + HOLD / 2, m)], walking = hold(t, [S.meet[0], S.meet[1] - .3], .3);
      Object.assign(H, { weight: 1, x: her[0], z: her[1], yaw: 0, walk: .7 * hold(t, [S.down[0], S.down[1] - .4], .4) }); Object.assign(P, { weight: 1, x: him[0], z: him[1], walk: walking });
      couple.heading = 0; couple.his = t < .05 ? -2.6 : turnToward(couple.his, walking > .1 ? Math.atan2(-3.4, FOOT[1] + HOLD / 2 + 4.2) : t < S.meet[0] ? -2.6 : -Math.PI, dt, 3.4); P.yaw = couple.his;
    } else if (t < S.dance[1]) { const angle = lerp(start, end, turned); place(lerp(FOOT[0], middle[0], turned) + .7 * Math.sin(Math.PI * turned) * Math.sin(turned * TAU), lerp(FOOT[1], middle[1], turned), angle); face(angle + Math.PI, angle); H.walk = P.walk = 0; }
    else { place(middle[0], middle[1], L.prince.yaw); if (t - dt < S.dance[1]) face(L.prince.yaw + Math.PI, L.prince.yaw); face(turnToward(couple.heading, t > S.thanks[1] - .4 ? home.yaw : L.prince.yaw + Math.PI, dt, 3), L.prince.yaw); }
    heroine.object.position.y = stairY(H.z);
    const held = hold(t, [S.take[0], S.dance[1] - .1], .6); H.waltz = P.lead = held; P.bow = Math.max(hold(t, S.bow, .5), hold(t, S.thanks, .4)); H.curtsy = Math.max(hold(t, S.curtsy, .45), hold(t, S.thanks, .4));
    hall.guests.hush = hold(t, S.hush, .4); hall.guests.dance = .55 + .45 * hold(t, [S.dance[0] + .8, S.dance[1]], .8) - .55 * hold(t, [-1, S.dance[0]], .8);
    company.clap = Math.max(.8 * hold(t, [S.dance[0] + .6, 8.6], .7), hold(t, S.thanks, .5)); company.hop = .6 * hold(t, [S.dance[0] + .8, S.dance[1]], .8); company.wave = hold(t, S.thanks, .5); king.travel.clap = hold(t, [S.dance[0] + .6, 13], .7); marigold.travel.gasp = hold(t, [.6, 5], .7); prunella.travel.gasp = hold(t, [1, 4.6], .7); prunella.travel.fan = .7 * hold(t, [5.4, 20], .6); stepmother.travel.gasp = hold(t, [1.4, 5.4], .7); stepmother.travel.hips = hold(t, [7.4, 12], .7);
    if (t > .3 && t < S.down[1] && Math.floor(t * 5) !== Math.floor((t - dt) * 5)) sparkle(H.x, heroine.object.position.y + .3, H.z, { amount: 3, spread: .9, speed: .3, size: .11, tint: 0xfff0b0 });
    if (clock.passed(.05)) sound('sparkle');
    if (clock.passed(.6)) sound('crowd');
    if (clock.passed(S.meet[0])) sound('steps');
    if (clock.passed(S.bow[0] + .1)) sound('gentle');
    if (clock.passed(S.curtsy[0] + .2)) sound('curtsy');
    if (clock.passed(S.dance[0])) sound('waltz');
    if (clock.passed(9)) sparkle(H.x, .6, H.z, { amount: 16, ring: 1.2, tint: 0xffe08a });
    if (clock.passed(S.thanks[0])) { sound('applause'); sparkle(middle[0], .6, middle[1], { amount: 20, ring: 1.4, tint: 0xffe08a }); }
  }

  function work(n, dt) {
    const H = heroine.travel, P = prince.travel, W = WONDERS[now];
    if (n >= W.end) { wonder.stop(); return; }
    if (now === 'petals') { // the whole hall waltzes, and petals fall from the dome
      const turned = smooth(span(n, W.dance)), base = L.prince.yaw, held = hold(n, [W.take[0], W.dance[1]], .6), way = turned * TAU; place(middle[0] - W.radius * Math.sin(way) * .8, middle[1] - W.radius * (1 - Math.cos(way)) * .8, base + W.turns * TAU * turned);
      if (n < W.dance[0]) face(turnToward(couple.heading, base + Math.PI, dt, 4), base); else if (n < W.dance[1]) face(base + Math.PI + W.turns * TAU * turned, base + W.turns * TAU * turned); else face(turnToward(couple.heading, n > W.thanks[1] - .3 ? home.yaw : base + Math.PI, dt, 3), base);
      H.waltz = P.lead = held; H.curtsy = P.bow = hold(n, W.thanks, .4); hall.guests.dance = .55 + .45 * hold(n, W.dance, .8); rain(hold(n, [.8, 8], 1)); company.hop = hold(n, W.dance, .8); company.clap = hold(n, [7.8, 9], .5); king.travel.clap = hold(n, [1.4, 7.6], .7); marigold.travel.hop = hold(n, [2, 6.6], .5); prunella.travel.fan = .7;
      if (wonder.passed(.7) || wonder.passed(4.2)) sound('waltz');
      if (wonder.passed(1)) sound('petals');
      if (wonder.passed(W.thanks[0])) sound('applause');
    } else { // for the other two they stand side by side
      let want = home.yaw; place(middle[0], middle[1], L.prince.yaw); let his = L.prince.yaw;
      if (now === 'fireworks') { // everybody looks up through the dome
        const up = hold(n, W.gaze, .7); want = up > .1 ? Math.PI - .5 : home.yaw; his = up > .1 ? Math.PI + .3 : L.prince.yaw; H.gaze = P.gaze = up; for (const one of family) one.travel.gaze = up; H.gasp = hold(n, [1.6, 3.4], .7); P.point = hold(n, [1.4, 3.2], .7); king.travel.gaze = up; king.travel.clap = hold(n, [3.6, 7.4], .7); hall.guests.dance = .55 * (1 - up); hall.guests.hush = up; company.gaze = up; company.wave = hold(n, [3.6, 7.4], .7); fireworks.show(n - W.show);
        for (let i = 0; i < 5; i++) if (wonder.passed(W.show + i * .9)) sound('firework'); if (wonder.passed(7.2)) sound('applause');
      } else { // the mice slip out from under the buffet and dance round the pair
        want = hold(n, [.6, 7.6], .2) > .5 ? -.35 : home.yaw; if (n > W.out && n < W.ring[0]) mice.go(inRing(-1.6)); else if (n >= W.ring[0] && n < W.ring[1]) { mice.speed = 3.4; mice.go(inRing(-1.6 - 1.1 * (n - W.ring[0]))); } else if (n >= W.back) { mice.speed = 5; mice.go(hiding); }
        mice.dance = hold(n, W.ring, .4); H.laugh = hold(n, [2.4, 4.4], .7); H.curtsy = hold(n, [6.6, 7.5], .45); P.clap = company.clap = hold(n, [2.6, 6.6], .7); marigold.travel.hop = hold(n, [1.4, 4.6], .4); marigold.travel.gasp = hold(n, [1.4, 4.6], .7); stepmother.travel.wag = hold(n, [2, 4.6], .7); king.travel.laugh = hold(n, [2.4, 6.6], .7);
        if (wonder.passed(W.out) || wonder.passed(W.back)) sound('scurry');
        if (wonder.passed(1.6)) sound('squeak');
        if (wonder.passed(W.ring[0])) { sound('tower'); sparkle(middle[0], .4, middle[1], { amount: 18, ring: 1.5, tint: 0xffe08a }); }
        if (wonder.passed(5)) sound('hooray');
      }
      face(turnToward(couple.heading, want, dt, 2.6), turnToward(couple.his, his, dt, 2.6));
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step;
    if (!clock.settled) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    for (const thing of [heroine, prince, king, ...family, mice, company, hall, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, wonder, heroine, prince, king, ...family, hall, company, sky]) thing.reset();
    sparkles.clear(); next = time = 0; now = WONDERS.order[0]; couple.heading = home.yaw; couple.his = L.prince.yaw; rest(); mice.reset(); mice.crew.forEach(({ mouse }, i) => { mouse.visible = i < 4; }); update(0);
  }
  reset();
  mergeColoredParts(THREE, scene); // many guests: fewer draw calls on phones
  return template.complete({ update, reset, music: MUSIC.ball, tapTargets: [
    { ...targetOf(heroine), id: 'cinderella', cinematic: story.cinematic, onTap: story.onTap },
    ...[prince, king, ...family, mice, company, ...hall.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
