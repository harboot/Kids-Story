import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { childrenView, createChild, createWorker } from './cast.js';
import { KITCHEN, createKitchen, kitchenGround } from './kitchen.js';
import { metadata } from './metadata.js';
import { createJoinIn } from './people.js';
import { createDough, createJuggle, createPizza } from './pizza.js';
import { addSky } from './sky.js';

// Scene 7, "The Chef": the order bell rings in the pizzeria. The chef spins the dough on his
// hands, tosses it high and catches it; sauce, cheese and vegetables dance down onto it; he
// carries the pizza to the brick oven, and back it comes, golden and steaming, while everybody
// cheers. Every tap on him is the next trick: tossing dough twice, a pizza with a new picture
// (a smile, a heart, the classic one), and juggling three tomatoes.
const [TX, TZ, , , TH] = KITCHEN.table;
export const CHEF_LAYOUT = Object.freeze({
  eyes: Object.freeze({ eye: Object.freeze([-2.3, 1.45, 3.4]), look: Object.freeze([.3, 1.9, -.55]) }), // what the children see
  hero: Object.freeze({ x: TX, z: -.55, yaw: 0 }), oven: Object.freeze([KITCHEN.oven[0], -1.45]), pizza: Object.freeze({ x: TX, y: TH + .02, z: TZ - .02 }),
  girl: Object.freeze({ x: -1.95, z: .8, yaw: 1.25 }), boy: Object.freeze({ x: -3, z: 1.6, yaw: 1.3 }), helper: Object.freeze({ x: -2.3, z: -3.38, yaw: 2.8 }),
  mum: Object.freeze({ x: KITCHEN.guests[0] - .65, z: KITCHEN.guests[1] - .85, yaw: .5 }), grandma: Object.freeze({ x: KITCHEN.guests[0] + .75, z: KITCHEN.guests[1] - .85, yaw: .35 }),
});
const L = CHEF_LAYOUT;
export const CHEF_STEPS = Object.freeze({ bell: [1.3, 2], raise: [1.9, 2.6], toss: [2.6, 4], lower: [4, 4.7], spread: [4.7, 5.6], fall: [5, 7], lift: [7.1, 7.6], go: [7.6, 8.9], push: [9, 9.5], bake: [9.3, 10.4], pull: [10.2, 10.7], back: [10.8, 12.1], put: [12.1, 12.6], cheer: [12.5, 13.3], settle: 14 });
const S = CHEF_STEPS;
export const chefGround = kitchenGround;
export const CHEF_POSE = Object.freeze({ position: [.7, 3.4, 9.4], target: [.3, 1.9, 0], turnLimit: .7 });
export const CHEF_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 5.2, 4.6], angle: -.12, distance: 16, height: .6 }, // the pizzeria from outside
    { t: 1.9, look: [.3, 1.8, -.2], angle: .05, distance: 6.4, height: .9 },
    { t: 3.3, look: [.3, 3, -.3], angle: .12, distance: 6.6, height: -.9 }, // up it flies
    { t: 4.8, look: [.3, 1.6, .1], angle: 0, distance: 5, height: 1.7 },
    { t: 6.6, look: [.3, 1.5, .2], angle: -.12, distance: 4.6, height: 1.7 }, // toppings
    { t: 8.9, look: [2.9, 1.6, -1.6], angle: -.2, distance: 6, height: 1 }, // into the oven
    { t: 10.6, look: [3.1, 1.5, -1.8], angle: -.25, distance: 5.4, height: .9 },
    { t: 12.5, look: [.3, 1.6, .1], angle: 0, distance: 5.8, height: 1.2 }, // dinner is ready
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['toss', 'picture', 'juggle']), pictures: Object.freeze(['smile', 'heart', 'classic']),
  toss: Object.freeze({ end: 6.4, raise: [.2, 1], first: [1, 2.4], second: [2.7, 4.5], lower: [4.6, 5.4] }), picture: Object.freeze({ end: 6.8, clear: [.4, 1], base: [1.1, 1.7], spread: [1.6, 2.5], fall: [2, 4.4], bake: [4.4, 5.1] }), juggle: Object.freeze({ end: 6.6, air: [.7, 5] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  toss: view(6.6, { t: 1.4, look: [.3, 2.9, -.3], angle: .12, distance: 7.4, height: -.6 }, { t: 4.8, look: [.3, 2.9, -.3], angle: -.1, distance: 7.4, height: -.6 }),
  picture: view(7, { t: 1.4, look: [.3, 1.5, .2], angle: .1, distance: 4.8, height: 1.9 }, { t: 5.4, look: [.3, 1.35, .3], angle: -.05, distance: 4.4, height: 2.3 }),
  juggle: view(6.8, { t: 1.2, look: [.3, 2.2, -.3], angle: -.1, distance: 5.8, height: .4 }, { t: 5, look: [.3, 2.2, -.3], angle: .12, distance: 5.8, height: .4 }),
});
const UP = 2.17, OUT = .42, lerp = (a, b, k) => a + (b - a) * k; // where his raised hands hold the dough: height, and how far in front of him
const arc = (t, window, high) => { const u = Math.max(0, Math.min(1, span(t, window))); return high * 4 * u * (1 - u); };

export function createChefScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'chef'), ...CHEF_POSE, renderScene: scene, intro: CHEF_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xf4e4cc, fog: [36, 98], fogColor: 0xf6e8d0, hemisphere: [0xfffaf0, 0xc0a488, 2.2], sun: { color: 0xffe6b8, intensity: 2, position: [-5, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x4a9ee8, mid: 0xa8d8f4, horizon: 0xffe6c0, sun: { direction: [-.6, .4, -.7], color: 0xfff0b0, size: 5 } });
  const sound = createStorySound(audio), kitchen = createKitchen(THREE, scene, kit, { sound });
  const hero = createWorker(THREE, scene, kit, 'chef', { ...L.hero, sound }), helper = createWorker(THREE, scene, kit, 'kitchen-helper', { ...L.helper, sound }), mum = createWorker(THREE, scene, kit, 'mum', { ...L.mum, sound }), grandma = createWorker(THREE, scene, kit, 'grandma', { ...L.grandma, sound });
  const girl = createChild(THREE, scene, kit, 'girl', { ...L.girl, hat: 'chef', copies: 'cheer', sound }), boy = createChild(THREE, scene, kit, 'boy', { ...L.boy, hat: 'chef', copies: 'clap', sound }), crowd = [girl, boy, helper, mum, grandma];
  const pizza = createPizza(THREE, scene, kit, L.pizza), dough = createDough(THREE, scene, kit), juggle = createJuggle(THREE, scene, kit);
  const sparkles = createSparkles(THREE, scene, { count: 44 }), spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount: 14, spread: 1, tint }); };
  const toOven = createPathMover([[L.hero.x, 0, L.hero.z], [2.1, 0, -.85], [L.oven[0], 0, L.oven[1]]]);

  const sitDown = () => { mum.travel.sit = grandma.travel.sit = 1; };
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(), onSettle() { for (const one of [hero, ...crowd]) resetTravel(one.travel); settled(); } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); joining.rest(); settled(); } }), joining = createJoinIn(crowd);
  const ready = () => clock.settled && !trick.active && !hero.busy;
  let next = 0, now = 'toss', drawn = 0, heading = 0, time = 0, spin = 0, stirring = 1;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { sound('hello'); if (!ready()) return; now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  function settled() { sitDown(); Object.assign(pizza, { spread: 1, fall: 1, baked: 1, size: 1 }); pizza.object.position.set(L.pizza.x, L.pizza.y, L.pizza.z); pizza.object.rotation.y = 0; Object.assign(kitchen, { fire: 0, ring: 0, steam: .5, hot: [L.pizza.x, L.pizza.y + .15, L.pizza.z] }); dough.show(0, 0, 0, 0, 0); juggle.show(0, 0, 0, 0, 0); }
  const everybody = k => { girl.travel.cheer = mum.travel.cheer = k; boy.travel.clap = grandma.travel.clap = helper.travel.clap = k; };

  function opening(t, step) {
    const T = hero.travel, there = smooth(span(t, S.go)), back = smooth(span(t, S.back)), way = toOven.progress(there * (1 - back)), [x, , z] = way.position;
    const want = t < S.go[0] - .1 ? 0 : t < S.go[1] - .35 ? way.yaw : t < S.back[0] ? Math.PI : t < S.back[1] - .45 ? way.yaw - Math.PI : 0;
    heading = t < .05 ? 0 : turnToward(heading, want, step, 5);
    const lifted = smooth(span(t, S.lift)), placed = smooth(span(t, S.put));
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: Math.max(hold(t, [S.go[0], S.go[1] - .3], .25), hold(t, [S.back[0], S.back[1] - .3], .25)), carry: .95 * smooth(span(t, [S.lift[0] - .3, S.lift[1]])) * (1 - placed) + .7 * hold(t, [S.lower[1] - .3, S.fall[1] - .8], .6), raise: hold(t, [S.raise[0], S.toss[1]], .7), cheer: hold(t, S.cheer, .69) });
    // The dough: up from the table, onto his hands, high into the air, and down again as a pizza base.
    const up = smooth(span(t, S.raise)) * (1 - smooth(span(t, S.lower))), grown = smooth(span(t, [S.raise[0], S.toss[1]])); spin += step * 7 * hold(t, [S.raise[0], S.toss[1]], .5);
    const flying = t < S.lower[1]; dough.show(flying ? lerp(.28, .64, grown) : 0, L.pizza.x, lerp(L.pizza.y + .04, UP, up) + arc(t, S.toss, 2.3), lerp(L.pizza.z, L.hero.z + OUT, up), spin);
    // The pizza: on the table, in his arms, in the oven, and back.
    pizza.size = flying ? 0 : 1; pizza.spread = Math.max(0, Math.min(1, span(t, S.spread))); pizza.fall = Math.max(0, Math.min(1, span(t, S.fall))); pizza.baked = smooth(span(t, S.bake));
    const inside = smooth(span(t, S.push)) * (1 - smooth(span(t, S.pull))), away = lifted * (1 - placed), arms = [x + Math.sin(heading) * .8, 1.5 - .3 * inside, z + Math.cos(heading) * .8]; pizza.object.position.set(lerp(L.pizza.x, arms[0], away), lerp(L.pizza.y, arms[1], away) + .12 * Math.sin(away * Math.PI), lerp(L.pizza.z, arms[2], away) - 1.15 * inside);
    kitchen.fire = hold(t, [S.go[1], S.pull[1]], .7); kitchen.ring = hold(t, S.bell, .3); kitchen.steam = smooth(span(t, S.pull)); const p = pizza.object.position; kitchen.hot = [p.x, p.y + .15, p.z];
    if (clock.passed(S.bell[0])) sound('orderBell');
    if (clock.passed(S.toss[0]) || clock.passed(S.raise[0])) sound('whoosh');
    if (clock.passed(S.toss[1])) sound('dough');
    if (clock.passed(S.lower[1])) { sound('dough'); sparkle(L.pizza.x, 1.4, L.pizza.z, 0xffffff); }
    if (clock.passed(S.fall[0]) || clock.passed(S.fall[0] + 1)) sound('toppings');
    if (clock.passed(S.push[0])) sound('fire');
    if (clock.passed(S.bake[1])) sound('ding');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(L.pizza.x, 1.8, L.pizza.z, 0xffd24a); }
    everybody(hold(t, S.cheer, .69)); girl.travel.cheer = Math.max(girl.travel.cheer, hold(t, [S.toss[0], S.toss[1] - .4], .7)); sitDown();
  }

  function work(n, step) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const T = hero.travel, I = TRICKS[now]; Object.assign(T, { weight: 1, x: L.hero.x, z: L.hero.z, yaw: 0 });
    if (now === 'toss') { // two throws, the second one higher
      const up = smooth(span(n, I.raise)) * (1 - smooth(span(n, I.lower))), wide = smooth(span(n, [.1, .7])) * (1 - smooth(span(n, [I.lower[0] + .2, I.lower[1]]))); spin += step * 8 * hold(n, [I.raise[0], I.second[1]], .5); T.raise = hold(n, [I.raise[0], I.second[1] + .1], .8);
      dough.show(wide * lerp(.45, .8, smooth(span(n, [I.first[0], I.second[1]]))), L.hero.x, lerp(1.45, UP, up) + arc(n, I.first, 1.9) + arc(n, I.second, 3.1), lerp(L.hero.z + .5, L.hero.z + OUT, up), spin); everybody(hold(n, [I.second[1], I.second[1] + .9], .7));
      if (trick.passed(I.first[0]) || trick.passed(I.second[0])) sound('whoosh');
      if (trick.passed(I.first[1]) || trick.passed(I.second[1])) sound('dough');
      if (trick.passed(I.second[1] + .1)) { sound('cheer'); sparkle(L.hero.x, 3, L.hero.z, 0xffffff); }
    } else if (now === 'picture') { // a fresh pizza, and the toppings make a new picture
      if (trick.passed(I.clear[1])) { pizza.layout = TRICKS.pictures[drawn % 3]; drawn++; }
      const fresh = n >= I.clear[1]; pizza.size = fresh ? smooth(span(n, I.base)) : 1 - smooth(span(n, I.clear)); pizza.spread = fresh ? Math.max(0, Math.min(1, span(n, I.spread))) : 1; pizza.fall = fresh ? Math.max(0, Math.min(1, span(n, I.fall))) : 1; pizza.baked = fresh ? smooth(span(n, I.bake)) : 1; kitchen.steam = fresh ? .5 * pizza.baked : .5 * pizza.size;
      T.carry = .7 * hold(n, [1, 3.6], .6); T.clap = hold(n, [I.bake[0], 5.6], .7); everybody(hold(n, [I.bake[0] + .1, 5.6], .7));
      if (trick.passed(I.clear[0])) sound('pop');
      if (trick.passed(I.base[0])) sound('dough');
      if (trick.passed(I.fall[0]) || trick.passed(I.fall[0] + 1.2)) sound('toppings');
      if (trick.passed(I.bake[0])) { sound('ding'); sparkle(L.pizza.x, 1.6, L.pizza.z, 0xffd24a); }
    } else { // three tomatoes from hand to hand
      const air = hold(n, I.air, .6); T.carry = (.9 + .07 * Math.sin(n * 7)) * hold(n, [.1, I.air[1]], .7); juggle.show(air, n / 1.6, L.hero.x, 1.62, L.hero.z + .52); everybody(hold(n, [2.6, 4.8], .7));
      if (trick.passed(I.air[0]) || trick.passed(I.air[0] + 1.6) || trick.passed(I.air[0] + 3.2)) sound('juggle');
      if (trick.passed(I.air[1])) { sound('cheer'); sparkle(L.hero.x, 2.6, L.hero.z + .4, 0xff8a6a); }
    }
    sitDown(); joining.soften();
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step;
    if (!clock.settled) opening(t, step); else { const n = trick.update(step); joining.update(step); if (trick.active) work(n, step); }
    // The helper stirs the soup unless she claps or was tapped.
    const calm = helper.busy && (helper.pose('clap') > .02 || helper.pose('wave') > .02 || helper.pose('cheer') > .02) ? 0 : 1; stirring += Math.max(-1.2 * step, Math.min(1.2 * step, calm - stirring)); helper.travel.reach = .9 * smooth(stirring); helper.aim = [-2.03 + .05 * Math.sin(time * 3), .54 + .09 * Math.cos(time * 3), -.22, .77];
    for (const thing of [hero, ...crowd, kitchen, pizza, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, hero, ...crowd, kitchen, pizza, sky, joining]) thing.reset();
    sparkles.clear(); mum.object.position.y = -.4; grandma.object.scale.setScalar(1.04); grandma.object.position.y = -.36; settled(); next = drawn = heading = time = spin = 0; stirring = 1; now = 'toss';
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childrenView([girl, boy], L.eyes), ...template.complete({ update, reset, music: MUSIC.chef, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    ...[girl, boy, helper, mum, grandma, ...kitchen.targets].map(targetOf),
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
