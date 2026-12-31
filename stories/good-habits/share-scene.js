import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createShareFilm } from './share-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { momoPose } from './camera.js';
import { metadata } from './metadata.js';
import { createMomo } from './momo.js';
import { MUSIC } from './music.js';
import { PEOPLE, createPerson } from './people.js';
import { SLICES, bitten, createCake, createCups, createGuestBirds, createTreatsToShare } from './picnic-food.js';
import { PICNIC_PLACES, createPicnicFriends, meadowGround } from './picnic-friends.js';
import { createPicnic } from './picnic.js';
import { createPlaymate } from './playmates.js';
import { TAU, arc, createKit, lerp } from './props.js';
import { createRoute } from './slide.js';

// Scene 8, "A Slice for Everyone": Momo hugs a whole cake. A hedgehog he does not know opens an empty
// lunch box. Momo looks at the cake, looks at him, and cuts it so that everybody gets a slice.
// Every tap on Momo is the next game: a new cake in six slices, birds who come to eat from his
// hands, and a toast with juice.
const seat = (at, yaw, mouth, cup, plate) => Object.freeze({ at: Object.freeze(at), yaw, mouth, cup, plate }); // plate: where a slice lies while it is eaten
export const SHARE_LAYOUT = Object.freeze({ alone: Object.freeze([-4.4, -.45]), tray: Object.freeze([0, .12, 1.95]), seats: Object.freeze({
  momo: seat([0, 0], .1, [.25, .72, 1.4], [1.05, .02, 1.5], [0, .5, 1.5]), kirana: seat([2.3, .1], -.35, [2.1, 1.12, .55], [2, .02, 1], [2.05, .8, .75]), hedgehog: seat([-2.3, .5], .45, [-2.1, .9, 1.1], [-1.75, .02, 1.45], [-2, .42, 1.3]),
  bunny: seat([-3.4, 1.75], .7, [-3, .85, 2.2], [-2.6, .02, 2.1], [-2.8, .42, 2.3]), duck: seat([3.7, 1.15], -.7, [3.3, .85, 1.6], [2.9, .02, 1.75], [3.1, .42, 1.8]),
}) });
const L = SHARE_LAYOUT, SEATS = L.seats, GUESTS = ['momo', 'kirana', 'hedgehog', 'bunny', 'duck'], MATES = ['hedgehog', 'bunny', 'duck'];
export const SHARE_STEPS = Object.freeze({ hug: [-1, 3], arrive: [.7, 2.9], empty: [3.1, 6.6], look: [3.7, 4.8], think: [4.8, 5.4], cut: [5.4, 6], sit: [6.2, 7.4], serve: [6.4, 9.6], eat: [10, 11.4], share: [10.9, 12.2], bloom: [12.1, 12.8], cheer: [12.7, 13.2], settle: 13.95 });
const S = SHARE_STEPS;
export const shareGround = (x, z) => Math.max(meadowGround(x, z), ...GUESTS.slice(1).map(id => (Math.hypot(x - SEATS[id].at[0], z - SEATS[id].at[1]) < .7 ? 1.9 : 0)));
export const SHARE_POSE = momoPose([0, 0, 0], { orbitGround: shareGround, turnLimit: .7 });
export const SHARE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.1, .6], angle: .1, distance: 4.8, height: 1.1 }, // all mine
    { t: 1.8, look: [-.8, 1.2, .3], angle: 0, distance: 6.4, height: 1.1 },
    { t: 3.8, look: [-3.6, 1, 0], angle: .1, distance: 5.6, height: 1.1 }, // an empty box
    { t: 5.6, look: [-.4, 1.1, .7], angle: .1, distance: 5.4, height: 1.2 }, // one cake, six slices
    { t: 7.9, look: [-.3, 1, .8], angle: .02, distance: 8, height: 1.8 }, // one for each friend
    { t: 10.6, look: [-.6, 1.1, .5], angle: 0, distance: 6.8, height: 1.2 }, // together
    { t: 12.7, look: [0, 1.6, 0], angle: .08, distance: 4.9, height: .8 }, // his eighth flower
  ],
});
export const SHARE_GAMES = Object.freeze({ order: Object.freeze(['cake', 'birds', 'juice']),
  cake: Object.freeze({ end: 8, grow: [.3, 1.3], cut: [1.6, 2.1], serve: [2.2, 3.8], eat: [4, 5.6], cheer: [6.3, 7] }),
  birds: Object.freeze({ end: 8.2, come: [.5, 2.3], peck: [2.5, 5], leave: [5.3, 6.9], cheer: [6.7, 7.2] }),
  juice: Object.freeze({ end: 7.6, lift: [.4, 1.5], clinks: [1.7, 2.4, 3.1], sip: [3.4, 4.2], back: [5.2, 6], cheer: [6, 6.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const SHARE_GAME_CINEMATICS = Object.freeze({
  cake: view(8.1, { t: 1.5, look: [0, 1.1, .6], angle: .1, distance: 5.2, height: 1.2 }, { t: 5, look: [0, 1.1, .5], angle: 0, distance: 7.6, height: 1.6 }),
  birds: view(8.3, { t: 1.7, look: [.4, 1.6, 0], angle: .12, distance: 6.4, height: .7 }, { t: 5, look: [.5, 1.3, .2], angle: -.12, distance: 5.8, height: .7 }),
  juice: view(7.7, { t: 1.5, look: [0, 1.4, .7], angle: .1, distance: 6, height: 1.2 }, { t: 5.2, look: [0, 1.2, .6], angle: -.08, distance: 7, height: 1.3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const flat = ([x, z]) => [x, 0, z];
// Which guest gets slice i: the five friends and, last, the ants.
const ORDER = Object.freeze([2, 0, 5, 4, 1, 3]), PLATES = Object.freeze([...GUESTS.map(id => SEATS[id].plate), Object.freeze([PICNIC_PLACES.ants[0], .08, PICNIC_PLACES.ants[1]])]);
const COME = createRoute([{ at: S.arrive, path: [[-9, 0, -1.6], [-6, 0, -1], flat(L.alone)], hops: 7, high: .16 }, { at: S.sit, path: [flat(L.alone), flat(SEATS.hedgehog.at)], hops: 3, high: .4 }]);

export function createShareScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'share'), ...SHARE_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xb4e4f6, hemisphere: [0xfffaf0, 0xb8cc80, 2.2], sun: { color: 0xffe8b4, intensity: 2.1, position: [6, 9, 7] } });
  const sound = createStorySound(audio);
  createPicnic(THREE, scene, kit);
  const friends = createPicnicFriends(THREE, scene, kit, { sound }), cake = createCake(THREE, scene, kit), treats = createTreatsToShare(THREE, scene, kit, [[-4, 2.2], [3.2, 2.1], [1.95, .85]], L.tray), cups = createCups(THREE, scene, kit, [0x6fcfbe, 0xf2705a, 0x8ccf6a, 0x58b4d8, 0xffd24a]), birds = createGuestBirds(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 100 });
  const momo = createMomo(THREE, scene, kit, { sound }), kirana = createPerson(THREE, scene, kit, 'kirana', { x: SEATS.kirana.at[0], z: SEATS.kirana.at[1], yaw: SEATS.kirana.yaw, sound, look: PEOPLE['kirana-day'] }), mates = Object.fromEntries(MATES.map(id => [id, createPlaymate(THREE, scene, kit, id, { sound })]));
  const hands = ['Momo left arm', 'Momo right arm'].map(name => momo.object.getObjectByName(name)), perches = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(SEATS.kirana.at[0], 1.9, SEATS.kirana.at[1])];

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createShareFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...SHARE_GAMES.order.map(key => SHARE_GAMES[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = SHARE_GAMES.order[0], turned = SEATS.momo.yaw, facing = 1, guests = 0;
  const story = {
    cinematic: () => (ready() ? SHARE_GAME_CINEMATICS[SHARE_GAMES.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = SHARE_GAMES.order[next]; next = (next + 1) % SHARE_GAMES.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint, ...options });
  const sitting = (id, channels = {}) => { const { at: [x, z], yaw } = SEATS[id]; mates[id].set({ x, z, yaw, ...channels }); };
  const chew = (t, window) => hold(t, window, .15) * (.5 + .5 * Math.sin((t - window[0]) * 14));
  function calm() {
    momo.set({ x: 0, z: 0, yaw: SEATS.momo.yaw, flowers: 8 }); momo.update(0); resetTravel(kirana.travel); kirana.update(0); for (const id of MATES) { sitting(id); mates[id].update(0); }
    for (let i = 0; i < SLICES; i++) cake.put(i, [0, 0, 0], 0); treats.show(1); GUESTS.forEach((id, i) => cups.put(i, SEATS[id].cup)); guests = friends.state.box = friends.state.feast = 0;
  }
  /** Where Momo holds the cake: in front of his hands. */
  const held = () => { const { x, y, z, yaw } = momo.pose; return [x + Math.sin(yaw) * 1.85, y + .4, z + Math.cos(yaw) * 1.85]; };

  function opening(t, dt) {
    const h = COME.at(t), joy = hold(t, S.cheer, .4), hug = hold(t, S.hug, .4), carry = hold(t, [-1, 6.2], .5), think = hold(t, S.think, .3), open = smooth(part(t, S.cut)), eat = chew(t, S.eat);
    turned = turnToward(turned, t > S.look[0] && t < S.look[1] ? -.75 : SEATS.momo.yaw + .2 * hug * Math.sin(t * 2.4), dt, 4);
    momo.set({ flowers: 7 + smooth(part(t, S.bloom)), yaw: turned, front: Math.max(carry, .8 * hold(t, [9.9, 11.3], .5)), left: joy, right: joy, roll: .07 * hug * Math.sin(t * 2.4) + .1 * think, lean: .06 * think,
      joy: Math.max(joy, hug, hold(t, [7, 9.6], .4), hold(t, [11.4, 12], .2)), open: Math.max(.6 * joy, .5 * hold(t, [3.9, 4.6], .2), eat) });
    // Six slices: one for each of the five friends and one for the ants.
    const [cx, cy, cz] = held(), left = 1.15 * bitten(part(t, S.eat));
    for (let i = 0; i < SLICES; i++) {
      const to = PLATES[ORDER[i]], at = S.serve[0] + i * .46, u = smooth(part(t, [at, at + .9])), [ox, oz] = cake.out(i);
      cake.put(i, [lerp(cx + ox * .16 * open, to[0] - ox * .3, u), lerp(cy + .1 * Math.sin(Math.PI * open), to[1], u) + arc(u, 1), lerp(cz + oz * .16 * open, to[2] - oz * .3, u)], left);
      if (passed(at)) sound(i % 2 ? 'hop' : 'pop');
    }
    // The hedgehog: all alone, then a big surprise.
    const sad = hold(t, [3.2, 5.6], .5), glad = hold(t, [7.8, 8.8], .3); facing = turnToward(facing, h.moving ? h.yaw : t < S.sit[0] ? .5 : SEATS.hedgehog.yaw, dt, 5);
    mates.hedgehog.set({ x: h.x, y: h.y + .25 * glad * Math.sin(t * 9) ** 2, z: h.z, yaw: facing, step: h.moving ? 1 : 0, lean: .16 * sad, squash: .05 * sad + .06 * chew(t, S.eat), arms: Math.max(glad, joy) });
    sitting('bunny', { arms: joy, squash: .05 * hold(t, [.5, 2.6], .3) * Math.sin(t * 9) }); sitting('duck', { arms: joy, squash: .05 * hold(t, [.2, 2.4], .3) * Math.sin(t * 9 + 1) });
    friends.state.box = hold(t, S.empty, .5); friends.state.feast = hold(t, [9.4, 12.4], .5); treats.show(part(t, S.share));
    Object.assign(kirana.travel, { weight: 1, x: SEATS.kirana.at[0], z: SEATS.kirana.at[1], yaw: SEATS.kirana.yaw, wave: hold(t, [2, 2.8], .6), cheer: hold(t, [8.3, 9.1], .7) + hold(t, [12.6, 13], .5), point: hold(t, [6.4, 7.4], .6), weave: hold(t, [10.4, 11.6], .6) });

    if (passed(.1)) sound('hello');
    if (passed(S.arrive[0])) sound('steps');
    if (passed(S.empty[0])) sound('lid');
    if (passed(3.7)) sound('uhoh');
    if (passed(S.cut[0])) { sound('slice'); sparkle(cx, cy + .5, cz, 0xffd24a, 14, { spread: .8 }); }
    if (passed(S.sit[0])) sound('hop');
    if (passed(S.serve[1] - .4)) { sound('shine'); sparkle(0, 1.6, 1.2, 0xff8fb4, 20); }
    if (passed(S.eat[0]) || passed(10.7)) sound('munch');
    if (passed(S.share[0] + .1)) sound('grow');
    if (passed(S.bloom[0] + .1)) { sound('bloom'); sparkle(0, 2, .5, 0xc8a0f0, 22); }
    if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= SHARE_GAMES[now].end) { trick.stop(); return; }
    const I = SHARE_GAMES[now], joy = hold(n, I.cheer, .5), pose = { x: 0, z: 0, yaw: SEATS.momo.yaw, flowers: 8, left: joy, right: joy, joy, open: .7 * joy }, party = { arms: joy };
    if (now === 'cake') { // six slices: five friends and the ants
      const grown = smooth(part(n, I.grow)), cut = smooth(part(n, I.cut)), eating = chew(n, I.eat), middle = [.18, .45, 1.85]; pose.front = Math.max(hold(n, [.4, 2.2], .6), .8 * hold(n, [3.2, 5.4], .6)); pose.open = Math.max(pose.open, eating, .5 * hold(n, I.grow, .3)); pose.joy = Math.max(joy, hold(n, [1.4, 3.6], .3)); party.squash = .07 * eating;
      for (let i = 0; i < SLICES; i++) { const to = PLATES[ORDER[i]], u = smooth(part(n, [I.serve[0] + i * .16, I.serve[0] + .8 + i * .16])), [ox, oz] = cake.out(i), size = 1.15 * grown * bitten(part(n, I.eat)); cake.put(i, [lerp(middle[0] + ox * .16 * cut, to[0] - ox * .3, u), lerp(middle[1], to[1], u) + arc(u, 1), lerp(middle[2] + oz * .16 * cut, to[2] - oz * .3, u)], size); if (trick.passed(I.serve[0] + i * .16)) sound(i % 2 ? 'hop' : 'pop'); }
      friends.state.feast = hold(n, [3.8, 6.4], .5); kirana.travel.weave = hold(n, [1.4, 5.8], .8);
      if (trick.passed(I.grow[0])) sound('grow'); if (trick.passed(I.cut[0])) { sound('slice'); sparkle(middle[0], 1, middle[2], 0xffd24a, 14); } if (trick.passed(I.eat[0]) || trick.passed(I.eat[0] + .8)) sound('munch');
    } else if (now === 'birds') { // hold still, they trust him
      const still = hold(n, [.6, 5.6], .8); guests = smooth(part(n, I.come)) * (1 - smooth(part(n, I.leave))); pose.left = pose.right = Math.max(joy, .34 * still); pose.joy = Math.max(joy, hold(n, [2.6, 5], .3)); pose.open = Math.max(pose.open, .4 * hold(n, [.8, 1.8], .3)); party.arms = Math.max(joy, .5 * hold(n, [2.6, 5], .5));
      if (trick.passed(I.come[0]) || trick.passed(I.leave[0])) sound('flutter'); if (trick.passed(I.come[1]) || trick.passed(3.8)) sound('chirp'); if (trick.passed(I.peck[0] + .4)) { sound('munch'); for (const at of perches) sparkle(at.x, at.y + .2, at.z + .2, 0xffe0a0, 6, { spread: .4, size: .09, life: .7 }); }
    } else { // cheers!
      const up = smooth(part(n, I.lift)), sip = smooth(part(n, I.sip)), back = smooth(part(n, I.back)), clink = Math.max(...I.clinks.map(at => hold(n, [at - .02, at + .02], .22))), drink = hold(n, [I.sip[1], I.back[0]], .4); pose.right = Math.max(joy, .5 * hold(n, [.6, 3.2], .6)); pose.open = Math.max(pose.open, .4 * drink); pose.joy = Math.max(joy, hold(n, [1.6, 3.4], .3)); party.arms = Math.max(joy, hold(n, [.6, 3.2], .4));
      GUESTS.forEach((id, i) => { const { cup, mouth } = SEATS[id], a = [0, 1.25, -1.25, -2.5, 2.5][i], ring = [Math.sin(a) * (.5 - .2 * clink), 1.62 + .08 * clink, 1.75 - Math.cos(a) * (.42 - .17 * clink)], path = axis => lerp(lerp(lerp(cup[axis], ring[axis], up), mouth[axis] - (axis === 1 ? .28 : 0), sip), cup[axis], back); cups.put(i, [path(0), path(1), path(2)], -.6 * drink); });
      for (const at of I.clinks) if (trick.passed(at)) { sound('clink'); sparkle(0, 1.9, 1.75, 0xffe68a, 12, { spread: .6 }); } if (trick.passed(I.lift[0])) sound('grow'); if (trick.passed(I.sip[1])) sound('gargle'); kirana.travel.point = hold(n, [.6, 5.4], .8);
    }
    momo.set(pose); for (const id of MATES) sitting(id, party);
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd24a); }
  }

  let time = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step); time += step;
    if (film.playing) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    passed = () => false;
    for (const thing of [momo, kirana, ...Object.values(mates), friends, sparkles]) thing.update(step);
    if (guests > 0) hands.forEach((hand, i) => { hand.updateWorldMatrix(true, false); hand.localToWorld(perches[i].set(0, -.44, 0)).y += .14; });
    for (const i of [0, 1, 2]) birds.show(i, guests, perches[i], time, Math.max(0, guests - .9) * 10);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, momo, kirana, ...Object.values(mates), friends]) thing.reset();
    sparkles.clear(); next = time = 0; now = SHARE_GAMES.order[0]; turned = SEATS.momo.yaw; facing = 1.2; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); momo.set({ yaw: SEATS.momo.yaw, flowers: 10, wrap: .5, foam: 1, grin: 1, mud: 1, suds: 1 }); momo.update(0); for (let i = 0; i < SLICES; i++) cake.put(i, [0, .4, 1.8]); for (const i of [0, 1, 2]) birds.show(i, 1, perches[i], 0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return { ...template.complete({ update, reset, music: MUSIC.share, tapTargets: [
    { id: 'momo', object: momo.object, hit: momo.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[kirana, ...Object.values(mates), ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), watch: film };
}
