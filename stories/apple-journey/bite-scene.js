import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createBiteFilm } from './bite-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { pipoPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { ORCHARD_PLACES, RIPE, createOrchardFriends, friendsGround } from './orchard-friends.js';
import { STUMP, createApples, createOrchard, createSky } from './orchard.js';
import { createRaka } from './people.js';
import { createBlossom, createEnergy, juggleAt } from './pipo-magic.js';
import { createPipo } from './pipo.js';
import { TAU, arc, lerp } from './props.js';

// Scene 1, "The First Bite": Raka picks a ripe apple, washes it in the tub and takes a bite.
// Out pops Pipo, who lands on the tree stump, waves and cheers. Every tap on Pipo is the next
// trick: juggling apples, the blossom every apple comes from, and shining with energy.
const TOP = STUMP.height;
export const BITE_LAYOUT = Object.freeze({
  pipo: Object.freeze({ x: 0, y: TOP, z: 0, yaw: .1 }), raka: Object.freeze({ x: -1.95, z: -.35, yaw: .5 }),
  pick: Object.freeze({ x: -6.2, z: -7.2, yaw: .3 }), wash: Object.freeze({ x: -3, z: -2.6, yaw: .77 }),
  mouth: Object.freeze([-1.72, 1.65, 0]), // where the apple is when he bites, at his own spot
});
const L = BITE_LAYOUT;
export const BITE_STEPS = Object.freeze({ reach: [.4, 2.2], snap: 1.9, run: [2.7, 4.8], dip: [4.8, 5.8], walk: [6.3, 7.4], bite: [7.3, 8.8], crunch: 8.4, pop: [8.5, 9.7], greet: [10.1, 11.1], hop: [11.4, 12.3], cheer: [11.4, 12.7], settle: 13.9 });
const S = BITE_STEPS;
export const biteGround = (x, z) => Math.max(friendsGround(x, z), Math.hypot(x - L.raka.x, z - L.raka.z) < .8 ? 2.2 : 0);
export const BITE_POSE = pipoPose([0, TOP, 0], { orbitGround: biteGround });
export const BITE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-6.3, 2.5, -7.4], angle: .75, distance: 6.4, height: .9 }, // under the apple tree
    { t: 2, look: [-6, 1.9, -7.1], angle: .6, distance: 3.8, height: .5 }, // the ripest one of all
    { t: 4.9, look: [-2.7, 1.1, -2.5], angle: -.3, distance: 4.4, height: 1.5 }, // first a wash
    { t: 7.8, look: [-1.9, 1.55, -.3], angle: .5, distance: 3.2, height: .5 }, // crunch!
    { t: 9.6, look: [-.6, 1.5, 0], angle: .12, distance: 5, height: .9 }, // somebody jumps out
    { t: 11.2, look: [0, 1.4, 0], angle: -.12, distance: 4.1, height: .75 }, // hello, Pipo
    { t: 12.6, look: [-.2, 1.5, 0], angle: .06, distance: 4.9, height: .9 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['juggle', 'blossom', 'energy']),
  juggle: Object.freeze({ end: 8.6, come: [.2, 1.6], go: [6.4, 7.8], cheer: [7.4, 7.9], apples: 5 }),
  blossom: Object.freeze({ end: 9, grow: [.2, 1.5], open: [2, 3.8], away: [5.8, 8], peek: [2.4, 5.2], cheer: [6.2, 7.6] }),
  energy: Object.freeze({ end: 8.8, glow: [.3, 7.2], hops: [[1.4, 2.2, .5], [2.4, 3.3, .8], [3.5, 4.6, 1.2]], spin: [4.8, 7], turns: 2, cheer: [6.9, 7.7] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  juggle: view(8.8, { t: 1.6, look: [0, 2, 0], angle: .15, distance: 5.6, height: .6 }, { t: 6, look: [0, 2.1, 0], angle: -.3, distance: 5.8, height: .5 }),
  blossom: view(9.2, { t: 1.6, look: [0, 1.4, 0], angle: .1, distance: 5.6, height: 1.7 }, { t: 4.2, look: [0, 1.2, 0], angle: -.2, distance: 5, height: 2.2 }, { t: 7, look: [0, 2, 0], angle: .15, distance: 6, height: 1 }),
  energy: view(9, { t: 1.4, look: [0, 1.6, 0], angle: .12, distance: 4.8, height: .6 }, { t: 4.4, look: [0, 2, 0], angle: -.15, distance: 6, height: .5 }, { t: 6.8, look: [0, 1.6, 0], angle: .1, distance: 5, height: .8 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createBiteScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'bite'), ...BITE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xd8effa, fog: [40, 112], hemisphere: [0xf6fbff, 0x7a9a5a, 2.1], sun: { color: 0xfff0cc, intensity: 2.1, position: [6, 10, 8] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene);
  createOrchard(THREE, scene, kit, { keep: [...Object.entries(ORCHARD_PLACES).filter(([id]) => id !== 'sun').map(([id, [x, z]]) => [x, z, { 'apple-tree': 2, windmill: 5, pony: 2.1, cat: 1.6, wheelbarrow: 1.6 }[id] ?? 1]), [L.raka.x, L.raka.z, .5]] });
  const friends = createOrchardFriends(THREE, scene, kit, { sound }), pipo = createPipo(THREE, scene, kit, { sound }), raka = createRaka(THREE, scene, kit, { ...L.raka, sound });
  const flying = createApples(THREE, scene, 'Flying apples', TRICKS.juggle.apples), blossom = createBlossom(THREE, scene, { y: TOP }), energy = createEnergy(THREE, scene, { y: TOP }), sparkles = createSparkles(THREE, scene, { count: 60 });
  const run = createPathMover([[L.pick.x, 0, L.pick.z], [L.wash.x, 0, L.wash.z]]), walk = createPathMover([[L.wash.x, 0, L.wash.z], [-2.95, 0, -1.6], [L.raka.x, 0, L.raka.z]]);

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createBiteFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = L.pick.yaw;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() {
    flying.hide(); blossom.hide(); energy.hide(); resetTravel(raka.travel); raka.surprised = false;
    if (!film.playing) { raka.holding = 'bitten'; Object.assign(friends.state, { shake: 0, wash: 0, picked: true }); }
  }
  const stand = channels => pipo.set({ ...L.pipo, ...channels, y: TOP + (channels?.hop ?? 0) });

  function opening(t, dt) {
    // Raka: under the tree, to the tub, to the stump.
    const running = t < S.dip[0], way = running ? run.progress(smooth(part(t, S.run))) : walk.progress(smooth(part(t, S.walk))), moving = hold(t, [S.run[0], S.run[1] - .3], .3) + hold(t, [S.walk[0], S.walk[1] - .3], .3);
    const facing = t < S.run[0] ? L.pick.yaw : t < S.run[1] - .3 ? way.yaw : t < S.walk[0] ? L.wash.yaw : t < S.walk[1] - .3 ? way.yaw : L.raka.yaw;
    heading = turnToward(heading, facing, dt);
    const cheer = hold(t, S.cheer, .7);
    Object.assign(raka.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: moving, pick: hold(t, [S.reach[0], S.reach[1]], .9), dip: hold(t, S.dip, .5), bite: hold(t, [S.bite[0], S.bite[1]], .9), wave: hold(t, [10.3, 11], .7), cheer });
    raka.holding = t < S.snap ? 'nothing' : t < S.crunch ? 'whole' : 'bitten'; raka.surprised = t > S.pop[0] && t < 10;
    Object.assign(friends.state, { picked: t >= S.snap, shake: hold(t, [S.snap - .1, 2.6], .3), wash: hold(t, [S.dip[0] + .4, S.dip[1]], .4) });
    // Pipo: out of the bite, over to the stump, growing as he flies.
    const u = part(t, S.pop), fly = smooth(u), landed = hold(t, [S.pop[1], S.pop[1] + .1], .14), arms = hold(t, [S.pop[0] + .1, S.pop[1] - .3], .5);
    if (t < S.pop[0]) stand({ size: 0 });
    else pipo.set({ x: lerp(L.mouth[0], 0, fly), y: lerp(L.mouth[1], TOP, fly) + arc(u, 1.1) + arc(part(t, S.hop), .8), z: lerp(L.mouth[2], 0, fly), yaw: L.pipo.yaw + TAU * (fly - 1), size: lerp(.1, 1, smooth(u * 1.25)),
      squash: .16 * landed, left: Math.max(arms, cheer), right: Math.max(arms, cheer), wave: hold(t, S.greet, .7), open: Math.max(arms, hold(t, S.greet, .3), cheer) });
    if (passed(.1)) sound('morning');
    if (passed(S.snap)) { sound('pick'); sparkle(...RIPE, 0xffe07a); }
    if (passed(S.run[0]) || passed(S.walk[0])) sound('steps');
    if (passed(S.dip[0] + .3)) sound('splash');
    if (passed(S.dip[1])) sparkle(ORCHARD_PLACES.tub[0], 1, ORCHARD_PLACES.tub[1], 0xd8f6ff);
    if (passed(S.crunch)) { sound('crunch'); sparkle(...L.mouth, 0xfff0c4); }
    if (passed(S.pop[0] + .1)) sound('pop');
    if (passed(S.pop[1])) { sound('land'); sparkle(0, TOP + .3, .3, 0xffe07a); }
    if (passed(S.greet[0])) sound('hello');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffa8a0); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7), pal = { cheer: .9 * cheer };
    if (now === 'juggle') { // five apples from the basket, hand to hand, and home again
      const busy = hold(n, [I.come[0] + .5, I.go[0] + .3], .7), beat = Math.sin(n * TAU * .42 * I.apples / 2), [bx, bz] = ORCHARD_PLACES.basket;
      stand({ left: Math.max(cheer, busy * (.3 + .12 * beat)), right: Math.max(cheer, busy * (.3 - .12 * beat)), open: Math.max(cheer, .5 * busy), roll: .05 * busy * beat, step: busy });
      for (let i = 0; i < I.apples; i++) {
        const late = i * .16, k = smooth(part(n, [I.come[0] + late, I.come[1] + late - .5])) * (1 - smooth(part(n, [I.go[0] + late, I.go[1] + late - .5]))), [x, y, z] = juggleAt(i, I.apples, n, { y: TOP });
        flying.put(i, [lerp(bx, x, k), lerp(.7, y, k) + 1.2 * Math.sin(Math.PI * k), lerp(bz, z, k)], .0001 + .24 * smooth(k * 5), n * 2 + i);
      }
      if (trick.passed(I.come[0]) || trick.passed(I.go[0])) sound('basket');
      if (trick.passed(1.6)) sound('juggle');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, .4, 0xffe07a); }
    } else if (now === 'blossom') { // every apple was a flower once
      const inside = hold(n, [I.grow[0], I.open[0] - .4], .7), peek = hold(n, I.peek, .7);
      blossom.show(smooth(part(n, I.grow)), smooth(part(n, I.open)), part(n, I.away));
      stand({ squash: .12 * inside, left: Math.max(.65 * peek, cheer), right: Math.max(.65 * peek, cheer), open: Math.max(peek, cheer), yaw: L.pipo.yaw + .3 * peek * Math.sin((n - I.peek[0]) * 1.6), hop: arc(part(n, [6.3, 7.2]), .5) });
      if (trick.passed(I.grow[0])) sound('petals');
      if (trick.passed(I.open[0] + .8)) { sound('hello'); sparkle(0, 2.2, 0, 0xffd0de); }
      if (trick.passed(I.away[0])) sound('flutter');
      if (trick.passed(I.cheer[0] + .3)) sound('cheer');
    } else { // the sweet energy inside him: higher and higher, then a pirouette
      const glow = hold(n, I.glow, .9), hop = I.hops.reduce((sum, [a, b, high]) => sum + arc(part(n, [a, b]), high), 0), bend = I.hops.reduce((sum, [a, b]) => sum + hold(n, [a - .1, a - .06], .1) + hold(n, [b, b + .04], .1), 0), spin = hold(n, I.spin, .7);
      energy.show(glow, n);
      stand({ glow, hop, squash: .1 * Math.min(1, bend) - .05 * spin, yaw: L.pipo.yaw + TAU * I.turns * smooth(part(n, I.spin)), left: Math.max(cheer, .55 * spin, .7 * Math.min(1, hop)), right: Math.max(cheer, .55 * spin, .7 * Math.min(1, hop)), open: Math.max(cheer, Math.min(1, hop * 1.5), spin) });
      if (trick.passed(I.glow[0])) sound('glow');
      for (const [a, b] of I.hops) { if (trick.passed(a)) sound('boing'); if (trick.passed(b)) { sound('land'); sparkle(0, TOP + .2, .3, 0xffe07a, 8); } }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.2, 0, 0xffd23a); }
    }
    Object.assign(raka.travel, pal);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t, step);
    else { stand(); if (trick.update(step) >= 0 && trick.active) work(trick.t); }
    passed = () => false;
    for (const thing of [pipo, raka, friends, sky, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, pipo, raka, friends, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = L.pick.yaw; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.bite, tapTargets: [
    { ...targetOf(pipo), cinematic: story.cinematic, onTap: story.onTap },
    ...[raka, ...friends.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
