import { createMarketFilm } from './market-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { farmerPose } from './camera.js';
import { childView, createCharacter } from './cast.js';
import { MARKET, createDishes, createMarket, createRiceArcs, marketGround as cityGround } from './city.js';
import { createCrowd } from './crowd.js';
import { metadata } from './metadata.js';
import { arc } from './props.js';
import { createRiceSack, createSackPile } from './sacks.js';
import { createSeeds } from './seeds.js';
import { addSky } from './sky.js';
import { createTraffic, createVehicle } from './vehicles.js';
import { createEgrets } from './village.js';

// Scene 8, "The City Market": the truck arrives between the tall towers, Pak Tani empties a
// sack into the wooden box of his stall, and Mum chooses a bag to take home. Every tap on
// him is the next surprise: arcs of red, white and black rice fly over his head, dishes made
// of rice float round him, and he throws a bag to everybody. A tap on the puffed-rice
// machine shows it at work, with a bang.
export const MARKET_LAYOUT = Object.freeze({
  hero: Object.freeze({ x: 0, z: 0, yaw: .12 }), wait: Object.freeze([1.4, .5]), pour: Object.freeze([0, -.72]),
  shania: Object.freeze({ x: -1.55, z: 1.05, yaw: .5 }), mum: Object.freeze({ x: -2.75, z: -.25, yaw: .55 }), choose: Object.freeze([-1.45, -.62]), from: Object.freeze([-8.6, 1]),
  shopkeeper: Object.freeze({ x: -4.1, z: -1.5, yaw: .3 }), grandpa: Object.freeze({ x: 5.7, z: -1.5, yaw: -.6 }), truckFrom: 17,
  eyes: Object.freeze({ eye: Object.freeze([-1.65, 1.36, 2.5]), look: Object.freeze([.1, 1.7, -1.6]) }),
});
const L = MARKET_LAYOUT;
export const MARKET_STEPS = Object.freeze({ arrive: [0, 2.6], toss: [2.6, 3.7], walk: [3.8, 4.9], tip: [4.9, 5.6], pour: [5.4, 7], away: [7.1, 7.7], mum: [4.6, 7.4], point: [7.5, 8.7], scoop: [7.9, 8.8], bag: [8.9, 9.8], home: [9.9, 11], leave: [10.6, 11.9], cheer: [12.5, 13.1], settle: 13.9 });
const S = MARKET_STEPS;
export const marketGround = (x, z) => (Math.hypot(x - L.shania.x, z - L.shania.z) < .8 ? 1.6 : [L.mum, L.shopkeeper, L.grandpa].some(p => Math.hypot(x - p.x, z - p.z) < .8) ? 2 : cityGround(x, z));
export const MARKET_POSE = farmerPose([L.hero.x, L.hero.z], { orbitGround: marketGround });
export const MARKET_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [2, 4.6, -3], angle: -.3, distance: 13, height: -1.6 }, // towers, the metro, and here comes the truck
    { t: 2.4, look: [2.6, 1.8, .3], angle: -.2, distance: 8.4, height: 1.4 },
    { t: 4.6, look: [.4, 1.5, -.6], angle: .4, distance: 5.2, height: 1.4 },
    { t: 6.4, look: [.1, 1.1, -1.4], angle: .85, distance: 3.7, height: 1.4 }, // white rice into the box
    { t: 8.4, look: [-.8, 1.2, -1.1], angle: .5, distance: 4.2, height: 1.4 }, // Mum chooses
    { t: 10, look: [-1.4, 1.1, -.6], angle: -.25, distance: 4.6, height: 1.2 },
    { t: 12.6, look: [-.4, 1.4, 0], angle: .05, distance: 5.2, height: 1.2 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['arcs', 'dishes', 'bags']),
  arcs: Object.freeze({ end: 7, run: [.5, 6], raise: [.2, 1.6], cheer: [2, 4.8] }),
  dishes: Object.freeze({ end: 8.4, run: [.4, 7.2], show: [.3, 5.6], cheer: [6.2, 7] }),
  bags: Object.freeze({ end: 7.6, first: 1.1, gap: 1.35, fly: .95, gone: [6.4, 7.2], clap: [5.3, 6.3] }) });
/** A tap on the puffed-rice machine. */
export const MACHINE = Object.freeze({ end: 7.6, run: [.1, 3.2], heat: [.2, 3.3], bang: 3.5, clap: [4.2, 6.2] });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  arcs: view(7.2, { t: 1.6, look: [0, 2.3, -.4], angle: .3, distance: 5.8, height: .3 }, { t: 5, look: [0, 2.3, -.4], angle: -.3, distance: 5.8, height: .3 }),
  dishes: view(8.6, { t: 1.6, look: [0, 1.8, 0], angle: -.2, distance: 5.4, height: .8 }, { t: 6, look: [0, 1.8, 0], angle: .25, distance: 5.4, height: .8 }),
  bags: view(7.8, { t: 1.4, look: [-.6, 1.5, 0], angle: .3, distance: 5.8, height: 1 }, { t: 5.2, look: [-1.2, 1.4, -.2], angle: .1, distance: 6.6, height: 1.2 }),
});
export const MACHINE_CINEMATIC = view(7.8, { t: 1.3, look: [4, 1, -2], angle: -.35, distance: 4, height: 1 }, { t: 3.1, look: [3.7, 1.1, -1.9], angle: -.2, distance: 3.8, height: .9 }, { t: 4.4, look: [3, 1.4, -1.5], angle: -.15, distance: 5.4, height: 1.1 }, { t: 6.2, look: [2.6, 1.1, -1.4], angle: 0, distance: 4.8, height: 1.4 });
const lerp = (a, b, k) => a + (b - a) * k, part = (t, window) => Math.max(0, Math.min(1, span(t, window))), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

export function createMarketScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'market'), ...MARKET_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xc4e6fa, fog: [44, 110], fogColor: 0xdcecf4, hemisphere: [0xf4fbff, 0xb0a498, 2.2], sun: { color: 0xfff2d8, intensity: 2, position: [6, 10, 9] } });
  const sky = addSky(THREE, scene, { top: 0x3f98e8, mid: 0x9cd6f8, horizon: 0xf4f4e8, sun: { direction: [.5, .62, .5], color: 0xfff6d0, size: 5 } });
  const sound = createStorySound(audio), market = createMarket(THREE, scene, kit, { sound }), { stall, popper } = market, traffic = createTraffic(THREE, scene, kit, sound), birds = createEgrets(THREE, scene);
  const truck = createVehicle(THREE, scene, kit, 'truck', sound), cargo = createSackPile(THREE, truck.object, 8, 'Truck sacks'); truck.object.rotation.y = -Math.PI / 2; for (let i = 0; i < 8; i++) cargo.put(i, [i % 2 ? .34 : -.34, .7 + (i > 5 ? .4 : 0), -1.62 + (i > 5 ? .5 : (i >> 1) * .98)], Math.PI / 2, .98);
  const person = who => createCharacter(THREE, scene, kit, who, { ...L[who === 'pak-tani' ? 'hero' : who], sound }), hero = person('pak-tani'), shania = person('shania'), mum = person('mum'), shopkeeper = person('shopkeeper'), grandpa = person('grandpa'), crowd = [shania, mum, shopkeeper, grandpa];
  // Mum's shopping trolley, always at her left hand.
  const trolley = addGroup(THREE, scene, 'Shopping trolley'), { mesh, box, matte } = kit; { mesh(box, matte(0xe8504a), 0, .46, 0, .42, .5, .34, trolley); mesh(box, matte(0xfff2dc), 0, .5, .175, .3, .2, .02, trolley); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.11, .11, .05, 14).rotateZ(Math.PI / 2), matte(0x343a46), s * .2, .11, -.12, 1, 1, 1, trolley); mesh(box, matte(0xc8d0d8), s * .17, .82, -.2, .03, .5, .03, trolley); } mesh(box, matte(0x343a46), 0, 1.08, -.2, .4, .05, .05, trolley); }
  const sack = createRiceSack(THREE, scene, kit), bags = Array.from({ length: 4 }, () => createRiceSack(THREE, scene, kit)), [bought, ...thrown] = bags, stream = createSeeds(THREE, scene, { count: 100, color: 0xffffff, emissive: 0x606068 }), arcs = createRiceArcs(THREE, scene), dishes = createDishes(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 56 }), popperHit = createHitBox(THREE, popper.object, { y: 1, radius: 1.1, name: 'Popper hit area' });

  const mumIn = createPathMover([[L.from[0], 0, L.from[1]], [-4.4, 0, 1.2], [-3, 0, .1], [L.choose[0], 0, L.choose[1]]]), mumOut = createPathMover([[L.choose[0], 0, L.choose[1]], [L.mum.x, 0, L.mum.z]]);
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1, tint });
  let storyTime = 0, passed = () => false;
  const film = createMarketFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(MACHINE.end, ...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); rest(); } });
  const ready = () => !film.playing && !trick.active && !hero.busy, together = createCrowd(crowd), { ask, join } = together, everybody = amount => { for (const one of crowd) ask(one, 'cheer', amount); };
  let next = 0, now = TRICKS.order[0], heading = 0, mumHeading = 0, time = 0, pouring = 0, inTrolley = false;
  function rest() { arcs.hide(); dishes.show(0, 0, [0, 0, 0]); for (const bag of thrown) bag.size = 0; Object.assign(popper, { heat: 0, spin: 0, burst: -1 }); }
  function settled() { stall.fill = 1; sack.size = pouring = 0; inTrolley = true; truck.object.position.set(MARKET.truck[0], 0, MARKET.truck[1]); rest(); }
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.hero.yaw; trick.start(); },
  };
  const machine = { cinematic: () => (ready() ? MACHINE_CINEMATIC : null), onTap() { if (!ready()) { sound('ding'); return; } now = 'machine'; heading = L.hero.yaw; trick.start(); } };
  /** In his arms, tipped by `k` over the box (0 upright). */
  const inArms = (T, k = 0) => { const out = .52 + .02 * k, high = 1.02 + .3 * smooth(k); return { at: [T.x + Math.sin(T.yaw) * out, high, T.z + Math.cos(T.yaw) * out], tip: 2 * smooth(k) }; };
  const place = (one, [x, y, z], yaw = 0, tip = 0) => { one.object.position.set(x, y, z); one.object.rotation.set(tip, yaw, 0); };

  function opening(t, dt) {
    const T = hero.travel, G = mum.travel, come = part(t, S.arrive), k = 1 - (1 - come) ** 2; truck.object.position.set(lerp(L.truckFrom, MARKET.truck[0], k), 0, MARKET.truck[1]);
    const walk = smooth(part(t, S.walk)), home = smooth(part(t, S.home)), [x, z] = t < S.home[0] ? mix(L.wait, L.pour, walk) : mix(L.pour, [L.hero.x, L.hero.z], home);
    const want = t < S.walk[0] ? 1.35 : t < S.walk[1] - .3 ? -2.3 : t < 7.7 ? Math.PI : t < S.bag[1] ? -2.3 : t < S.home[1] - .4 ? -.9 : L.hero.yaw; heading = t < .05 ? 1.35 : turnToward(heading, want, dt, 4);
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: Math.max(hold(t, [S.walk[0], S.walk[1] - .3], .3), hold(t, [S.home[0], S.home[1] - .3], .3)), wave: hold(t, [.4, 1.7], .7), carry: hold(t, [S.toss[0] + .3, S.away[0]], .5), scoop: hold(t, [S.scoop[0], S.scoop[1] - .3], .4), palm: hold(t, [S.bag[0], S.bag[1]], .4), cheer: hold(t, S.cheer, .69) });
    // The sack flies from the truck into his arms, and he empties it into the middle box.
    const tip = part(t, S.tip) * (1 - .5 * part(t, S.away)), arms = inArms(T, tip), fly = part(t, S.toss), bed = [MARKET.truck[0] + .65, 1.1, MARKET.truck[1]];
    sack.size = .88 * smooth(part(t, [S.toss[0] - .4, S.toss[0]])) * (1 - smooth(part(t, S.away))); sack.fill = 1 - part(t, S.pour); sack.closed = t < S.tip[0]; place(sack, fly < 1 ? mix(bed, arms.at, smooth(fly)).map((v, i) => (i === 1 ? v + arc(fly, 1.9) : v)) : arms.at, heading, arms.tip);
    pouring = hold(t, S.pour, .25); stall.fill = part(t, [S.pour[0] + .3, S.pour[1]]);
    const way = t < S.leave[0] ? mumIn.progress(smooth(part(t, S.mum))) : mumOut.progress(smooth(part(t, S.leave))), [mx, , mz] = way.position; mumHeading = t < .05 ? way.yaw : turnToward(mumHeading, t < S.mum[1] - .4 ? way.yaw : t < S.leave[0] ? 2.75 : t < S.leave[1] - .5 ? way.yaw : L.mum.yaw, dt, 3.4);
    Object.assign(G, { weight: 1, x: mx, z: mz, yaw: mumHeading, walk: Math.max(hold(t, [S.mum[0], S.mum[1] - .4], .4), hold(t, [S.leave[0], S.leave[1] - .4], .3)), palm: hold(t, S.point, .5) });
    // Her bag: from the box into the trolley.
    const u = part(t, S.bag), goal = basket(); bought.size = .46 * smooth(part(t, [S.scoop[0] + .5, S.bag[0]])); inTrolley = u >= 1; if (!inTrolley) place(bought, mix([MARKET.boxes[0][0], .9, MARKET.boxes[0][1]], goal, smooth(u)).map((v, i) => (i === 1 ? v + arc(u, 1.1) : v)), mum.object.rotation.y);
    ask(shania, 'wave', hold(t, [.6, 2], .7)); ask(shopkeeper, 'wave', hold(t, [1, 2.6], .7)); ask(shania, 'clap', hold(t, [5.6, 7], .6)); ask(shopkeeper, 'wave', hold(t, [5.4, 6.6], .7)); ask(mum, 'clap', hold(t, [9.8, 10.6], .5)); ask(shania, 'cheer', hold(t, [9.8, 10.8], .6)); ask(mum, 'wave', hold(t, [12, 13.1], .7)); for (const one of [shania, shopkeeper, grandpa]) ask(one, 'cheer', hold(t, S.cheer, .6));
    if (passed(.1)) sound('metro');
    if (passed(1.9)) sound('honk');
    if (passed(S.toss[0])) sound('whoosh');
    if (passed(S.toss[1])) sound('thump');
    if (passed(S.walk[0] + .1) || passed(S.mum[0] + 1)) sound('steps');
    if (passed(S.pour[0])) sound('whitepour');
    if (passed(S.scoop[0] + .2)) sound('scoop');
    if (passed(S.bag[1])) { sound('coins'); sparkle(goal[0], goal[1] + .4, goal[2], 0xffe07a, 8); }
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.2, .2, 0xffffff); }
  }
  /** The inside of the trolley, wherever it is. */
  const basket = () => [trolley.position.x, .56, trolley.position.z];

  function work(n, dt) {
    const T = hero.travel, I = now === 'machine' ? MACHINE : TRICKS[now], home = L.hero; let want = home.yaw;
    if (n >= I.end) { trick.stop(); return; }
    if (now === 'arcs') {
      arcs.show(hold(n, I.run, .8), n); stall.hop = Math.max(stall.hop, hold(n, I.run, .6)); T.palm = hold(n, I.raise, .4); T.cheer = hold(n, I.cheer, .69); everybody(hold(n, [2, 4.6], .6));
      if (trick.passed(I.run[0])) { sound('seeds'); sound('rainbow'); }
      if (trick.passed(2.6) || trick.passed(4)) sound('seeds');
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'dishes') {
      dishes.show(part(n, [I.run[0], I.run[0] + 1.4]) * (1 - part(n, [I.run[1] - .2, I.run[1] + .8])), n * .75, [home.x, 1.25, home.z]); T.palm = hold(n, I.show, .5); T.cheer = hold(n, I.cheer, .6); ask(shania, 'clap', hold(n, [1.6, 5], .6)); ask(mum, 'clap', hold(n, [2, 5], .6)); ask(shopkeeper, 'cheer', hold(n, [2.4, 4], .6)); everybody(hold(n, I.cheer, .6));
      if (trick.passed(I.run[0])) sound('dishes');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.4, .2, 0xffe07a, 20); }
    } else if (now === 'bags') {
      const goals = [[shania, L.shania], [mum, L.mum], [shopkeeper, L.shopkeeper]];
      thrown.forEach((bag, i) => {
        const [who, at] = goals[i], start = I.first + i * I.gap, u = part(n, [start, start + I.fly]), from = [home.x + Math.sin(heading) * .55, 1.25, home.z + Math.cos(heading) * .55], land = [at.x + Math.sin(at.yaw) * .62, .02, at.z + Math.cos(at.yaw) * .62];
        bag.size = .46 * smooth(part(n, [start - .7, start - .35])) * (1 - smooth(part(n, I.gone))); if (u <= 0) place(bag, from, at.yaw); else place(bag, mix(bag.from ?? from, land, smooth(u)).map((v, m) => (m === 1 ? v + arc(u, 1.5) : v)), at.yaw); if (u <= 0) bag.from = from;
        if (n > start - .8 && n < start + .3) want = Math.atan2(at.x - home.x, at.z - home.z);
        ask(who, 'cheer', hold(n, [start + .3, start + 1.4], .5)); if (trick.passed(start)) sound('whoosh'); if (trick.passed(start + I.fly)) { sound('pop'); sparkle(land[0], .9, land[2], 0xffe07a, 8); }
      });
      T.carry = Math.max(...thrown.map((_, i) => hold(n, [I.first + i * I.gap - .7, I.first + i * I.gap], .3))); T.clap = hold(n, I.clap, .6); everybody(hold(n, I.clap, .6)); if (trick.passed(I.clap[0])) sound('cheer');
    } else {
      if (n < I.end - 1.2) want = 1.9; Object.assign(popper, { heat: hold(n, I.heat, .6), spin: hold(n, I.run, .5), burst: n - I.bang }); T.brim = hold(n, [2.2, 3.7], .5); T.clap = hold(n, I.clap, .6); ask(grandpa, 'wave', hold(n, [.6, 2.4], .7)); ask(shania, 'cheer', hold(n, [3.7, 5], .5)); ask(mum, 'clap', hold(n, I.clap, .6)); ask(grandpa, 'cheer', hold(n, [4, 5.6], .6));
      if (trick.passed(I.run[0]) || trick.passed(1.9)) sound('crank');
      if (trick.passed(I.bang)) { sound('boom'); sparkle(MARKET.popper[0] - .7, 1.4, MARKET.popper[1] + .3, 0xffe07a, 20); }
      if (trick.passed(I.clap[0])) sound('cheer');
    }
    heading = turnToward(heading, want, dt, 3.2); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }

  function update(dt) {
    const frame = dt > 0 ? dt : 0, t = storyTime; time += frame;
    for (const thing of [market, truck, traffic, birds, sky]) thing.update(frame);
    if (film.playing) opening(t, frame); else { const n = trick.update(frame); if (trick.active) work(n, frame); }
    passed = () => false;
    join(frame); for (const thing of [hero, ...crowd, sparkles]) thing.update(frame);
    const { position: { x, z }, rotation: { y } } = mum.object; trolley.position.set(x + Math.cos(y) * .62, 0, z - Math.sin(y) * .62); trolley.rotation.y = y; if (inTrolley) { bought.size = .46; place(bought, basket(), y); }
    for (const one of [sack, ...bags]) one.show(); stream.pour(pouring, pouring > .01 ? mouth() : [0, 0, 0], [MARKET.boxes[1][0], .72, MARKET.boxes[1][1]], time);
  }
  /** Where the rice leaves the tipped sack. */
  function mouth() { const { x: a, y: yaw } = sack.object.rotation, high = .72 * sack.size, { x, y, z } = sack.object.position; return [x + Math.sin(yaw) * Math.sin(a) * high, y + Math.cos(a) * high, z + Math.cos(yaw) * Math.sin(a) * high]; }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, hero, ...crowd, together, market, truck, traffic, birds, sky]) thing.reset();
    sparkles.clear(); next = heading = mumHeading = time = pouring = 0; inTrolley = false; now = TRICKS.order[0]; for (const bag of bags) Object.assign(bag, { fill: 1, closed: true, size: 0, from: null }); rest(); stream.hide(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childView(shania, L.eyes), ...template.complete({ update, reset, music: MUSIC.market, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap }, { id: 'popper', object: popper.object, hit: popperHit, ...machine }, ...[...crowd, truck, ...market.targets, ...traffic.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
