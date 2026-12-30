import { createWarehouseFilm } from './warehouse-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { farmerPose } from './camera.js';
import { childView, createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { REACH, createForklift } from './forklift.js';
import { metadata } from './metadata.js';
import { arc } from './props.js';
import { LYING, createRiceSack, createSackPile, stackSpot } from './sacks.js';
import { createSeeds } from './seeds.js';
import { addSky } from './sky.js';
import { createTraffic } from './vehicles.js';
import { createEgrets, createVillage } from './village.js';
import { STORE, createStore, storeGround as hallGround } from './warehouse.js';

// Scene 5, "Into the Sacks": Pak Tani holds a sack under the spout until the dial says it is
// full. It rides along the belt, is sewn shut, and the forklift lays it on the stack. Every
// tap on him is the next trick: sacks fly in under his feet and lift him high up, he juggles
// three little sacks, and the whole line fills three more by itself.
export const WAREHOUSE_LAYOUT = Object.freeze({
  hero: Object.freeze({ x: 0, z: 0, yaw: .12 }), hold: Object.freeze([STORE.fill[0], STORE.fill[2] + .95]), follow: Object.freeze([STORE.sew - .1, -1.5]),
  shania: Object.freeze({ x: -1.7, z: 1, yaw: .5 }), watch: Object.freeze([-3.85, -1.3]), packer: Object.freeze({ x: STORE.sew + .7, z: -3.75, yaw: 0 }),
  park: Object.freeze([5.25, 1.7, -2.5]), pick: Object.freeze([STORE.end, STORE.belt.z + REACH, -Math.PI]), clear: Object.freeze([3.2, .3, -Math.PI]), place: Object.freeze([STORE.stack[0] - .5, STORE.stack[1] + .33 + REACH, -Math.PI]),
  eyes: Object.freeze({ eye: Object.freeze([-1.9, 1.36, 2.2]), look: Object.freeze([.1, 1.7, -1]) }),
});
const L = WAREHOUSE_LAYOUT;
export const WAREHOUSE_STEPS = Object.freeze({ pour: [1.7, 3.8], ding: 3.9, hop: [4.2, 4.8], ride: [4.8, 6], sew: [6, 7.2], out: [7.2, 8.2], follow: [4.5, 5.9], home: [7.4, 9], girl: [5.8, 8], drive: [5.9, 8.3], lift: [8.4, 8.9], reverse: [8.9, 9.8], carry: [9.8, 11], lay: [11.1, 11.8], park: [11.8, 13.2], cheer: [12.4, 13.1], settle: 13.9 });
const S = WAREHOUSE_STEPS, FULL = 1.12;
export const warehouseGround = (x, z) => (Math.hypot(x - L.park[0], z - L.park[1]) < 1.5 ? 2.7 : Math.hypot(x - L.packer.x, z - L.packer.z) < .7 ? 2 : Math.hypot(x - L.shania.x, z - L.shania.z) < .8 ? 1.6 : hallGround(x, z));
export const WAREHOUSE_POSE = farmerPose([L.hero.x, L.hero.z], { orbitGround: warehouseGround, turnLimit: .8 });
export const WAREHOUSE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4.1, 3], angle: -.32, distance: 13, height: 1.3 }, // the warehouse by the road
    { t: 2.3, look: [-2.1, 1.4, -1.9], angle: .4, distance: 4.5, height: 1.3 }, // white rice into the sack
    { t: 4.2, look: [-2.5, 1.5, -2.3], angle: .5, distance: 4, height: 1.1 },
    { t: 6.4, look: [.4, 1.2, -2.3], angle: .3, distance: 4, height: 1.3 }, // sewn shut
    { t: 8.2, look: [2.3, 1.1, -1.9], angle: -.2, distance: 5, height: 1.8 }, // here comes the forklift
    { t: 10.8, look: [4, 1.2, -2.8], angle: -.45, distance: 6, height: 2 }, // onto the stack
    { t: 12.8, look: [0, 1.4, 0], angle: .1, distance: 5, height: 1.3 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['tower', 'juggle', 'line']),
  tower: Object.freeze({ end: 9, sacks: 5, up: .5, step: .5, wave: [3.4, 4.6], cheer: [4.7, 5.5], down: 5.9, wide: .62 }),
  juggle: Object.freeze({ end: 6.6, play: [.5, 5], toss: .8, cheer: [5.3, 5.9] }),
  line: Object.freeze({ end: 8.6, clear: [0, .6], first: .5, gap: 1.35, fill: [0, .9], hop: [.9, 1.3], ride: [1.3, 1.9], sew: [1.9, 2.4], out: [2.4, 3], leap: [3, 3.9], clap: [7.2, 8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  tower: view(9.2, { t: 1.2, look: [0, 1.6, 0], angle: .3, distance: 5.4, height: .6 }, { t: 3.6, look: [0, 3.1, 0], angle: -.1, distance: 5.6, height: -.3 }, { t: 5.8, look: [0, 3.1, 0], angle: -.3, distance: 5.6, height: -.3 }, { t: 8, look: [0, 1.6, 0], angle: 0, distance: 5.2, height: 1 }),
  juggle: view(6.8, { t: 1.4, look: [0, 1.95, .1], angle: -.25, distance: 4.4, height: .4 }, { t: 4.6, look: [0, 1.95, .1], angle: .3, distance: 4.4, height: .4 }),
  line: view(8.8, { t: 1.2, look: [-1.2, 1.3, -1.8], angle: .3, distance: 5.6, height: 1.6 }, { t: 3.6, look: [.9, 1.2, -2], angle: .1, distance: 5.8, height: 1.7 }, { t: 6, look: [2.6, 1.3, -2.2], angle: -.2, distance: 6.2, height: 1.9 }),
});
const lerp = (a, b, k) => a + (b - a) * k, part = (t, window) => Math.max(0, Math.min(1, span(t, window))), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), BELT = x => [x, STORE.belt.y, STORE.belt.z];
/** The forklift from one pose to another, turning the short way. */
const between = (a, b, u) => { const k = smooth(u), turn = Math.atan2(Math.sin(b[2] - a[2]), Math.cos(b[2] - a[2])); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), a[2] + turn * k]; };

export function createWarehouseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'warehouse'), ...WAREHOUSE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe2f6, fog: [40, 112], fogColor: 0xe4eef0, hemisphere: [0xf4faff, 0xa8a090, 2.3], sun: { color: 0xfff2d8, intensity: 1.9, position: [-5, 10, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3f98e4, mid: 0x98d2f4, horizon: 0xf4f4e4, sun: { direction: [-.5, .6, .5], color: 0xfff6d0, size: 5 } });
  const sound = createStorySound(audio), village = createVillage(THREE, scene, kit, { yard: 13 }), store = createStore(THREE, scene, kit, { sound }), { line, sizes } = store, traffic = createTraffic(THREE, scene, kit, sound), egrets = createEgrets(THREE, scene);
  const person = who => createCharacter(THREE, scene, kit, who, { ...L[who === 'pak-tani' ? 'hero' : who], sound }), hero = person('pak-tani'), shania = person('shania'), packer = person('packer'), forklift = createForklift(THREE, scene, kit, { sound, pose: L.park }), crowd = [shania, packer];
  const riders = Array.from({ length: 3 }, () => createRiceSack(THREE, scene, kit)), small = Array.from({ length: 3 }, () => createRiceSack(THREE, scene, kit)), lifted = createSackPile(THREE, scene, TRICKS.tower.sacks, 'Lifting sacks'), stream = createSeeds(THREE, scene, { count: 110, color: 0xffffff, emissive: 0x606068 }), sparkles = createSparkles(THREE, scene, { count: 56 });

  const go = createPathMover([[...L.hold].toSpliced(1, 0, 0), [...L.follow].toSpliced(1, 0, 0)]), homeward = createPathMover([[L.follow[0], 0, L.follow[1]], [L.hero.x, 0, L.hero.z]]), girlWay = createPathMover([[L.watch[0], 0, L.watch[1]], [-3, 0, 0], [L.shania.x, 0, L.shania.z]]);
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1, tint });
  let storyTime = 0, passed = () => false;
  const film = createWarehouseFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); Object.assign(line, { pour: 0, weight: 0, sew: 0, speed: 0 }); high = 0; clearSacks(); } });
  const ready = () => !film.playing && !trick.active && !hero.busy, together = createCrowd(crowd), { ask, join } = together, everybody = amount => { for (const one of crowd) ask(one, 'cheer', amount); };
  let next = 0, now = TRICKS.order[0], heading = 0, girlHeading = 0, time = 0, high = 0, stacked = STORE.stacked + 1, clearing = false;
  const clearSacks = () => { for (const sack of [...riders, ...small]) sack.size = 0; for (let i = 0; i < TRICKS.tower.sacks; i++) lifted.put(i, [0, -3, 0], 0, 0); };
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; }
      now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.hero.yaw; trick.start();
      if (now === 'line') { clearing = stacked === STORE.room; if (clearing) stacked -= riders.length; }
    },
  };
  function settled() { Object.assign(line, { pour: 0, weight: 0, sew: 0, speed: 0 }); riders[0].size = 0; sizes[STORE.stacked] = 1; forklift.pose = [...L.park]; forklift.fork = .16; }
  /** Puts a sack somewhere: `tilt` 0 stands, 1 lies on its side as in the stack. */
  const put = (sack, [x, y, z], yaw = 0, tilt = 0) => { sack.object.position.set(x + .48 * tilt * sack.size, y + .2 * tilt, z); sack.object.rotation.set(0, yaw, tilt * Math.PI / 2); };
  const leapTo = (sack, from, n, u, tall) => { const k = smooth(u); put(sack, mix(from, stackSpot(STORE.stack, n), k).map((v, i) => (i === 1 ? v + arc(u, tall) : v)), 0, k); sack.size = lerp(FULL, 1, k); };

  function opening(t, dt) {
    const T = hero.travel, G = shania.travel, way = t < S.home[0] ? go.progress(smooth(span(t, S.follow))) : homeward.progress(smooth(span(t, S.home))), [x, , z] = way.position;
    const want = t < S.follow[0] ? Math.PI : t < S.follow[1] - .3 ? way.yaw : t < S.home[0] ? Math.PI : t < S.home[1] - .4 ? way.yaw : t < 12 ? 1.9 : L.hero.yaw; heading = t < .05 ? Math.PI : turnToward(heading, want, dt, 4);
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: Math.max(hold(t, [S.follow[0], S.follow[1] - .4], .3), hold(t, [S.home[0], S.home[1] - .4], .3)), carry: hold(t, [-1, S.hop[0]], .4), palm: hold(t, [S.sew[0], S.sew[1] - .2], .5), wave: hold(t, [9.2, 10.4], .7), cheer: hold(t, S.cheer, .69) });
    const walk = girlWay.progress(smooth(span(t, S.girl))), [gx, , gz] = walk.position; girlHeading = t < .05 ? 2.5 : turnToward(girlHeading, t < S.girl[0] ? 2.5 : t < S.girl[1] - .4 ? walk.yaw : t < 12 ? 1.7 : L.shania.yaw, dt, 3.4);
    Object.assign(G, { weight: 1, x: gx, z: gz, yaw: girlHeading, walk: hold(t, [S.girl[0], S.girl[1] - .4], .3) });
    // One sack goes all the way down the line.
    const sack = riders[0], fork = lerp(.16, STORE.belt.y - .02, smooth(part(t, [S.drive[0], S.drive[0] + 1]))) + .75 * smooth(part(t, S.lift)); sack.size = FULL; sack.fill = part(t, S.pour); sack.closed = t > S.sew[0] + .7;
    line.pour = hold(t, S.pour, .25); line.weight = part(t, S.pour) * (1 - part(t, S.hop)); line.speed = Math.max(hold(t, S.ride, .3), hold(t, S.out, .3)); line.sew = hold(t, [S.sew[0], S.sew[1] - .2], .2);
    forklift.pose = t < S.lift[0] ? between(L.park, L.pick, part(t, S.drive)) : t < S.carry[0] ? between(L.pick, L.clear, part(t, S.reverse)) : t < S.park[0] ? between(L.clear, L.place, part(t, S.carry)) : between(L.place, L.park, part(t, S.park)); forklift.fork = t < S.park[0] ? fork : lerp(fork, .16, smooth(part(t, S.park)));
    const [fx, fz, yaw] = forklift.pose, forks = [fx + Math.sin(yaw) * REACH, forklift.fork + .02, fz + Math.cos(yaw) * REACH], stops = [STORE.start, STORE.sew, STORE.end];
    if (t < S.ride[0]) put(sack, mix(STORE.fill, BELT(stops[0]), smooth(part(t, S.hop))).map((v, i) => (i === 1 ? v + arc(part(t, S.hop), .35) : v))); else if (t < S.lift[0]) put(sack, BELT(t < S.out[0] ? lerp(stops[0], stops[1], smooth(part(t, S.ride))) : lerp(stops[1], stops[2], smooth(part(t, S.out))))); else if (t < S.lay[0]) put(sack, forks, yaw + Math.PI); else { leapTo(sack, forks, STORE.stacked, part(t, S.lay), .15); if (t >= S.lay[1]) { sack.size = 0; sizes[STORE.stacked] = 1; } }
    ask(shania, 'clap', hold(t, [2.4, 4.4], .6)); ask(packer, 'wave', hold(t, [4.2, 5.4], .7)); ask(shania, 'wave', hold(t, [9, 10.4], .7)); ask(packer, 'clap', hold(t, [10.8, 12], .6)); everybody(hold(t, [S.cheer[0] - .2, S.cheer[1]], .6));
    if (passed(.1)) sound('morning');
    if (passed(S.pour[0])) sound('whitepour');
    if (passed(S.ding)) { sound('ding'); sparkle(STORE.dial[0], 2.4, STORE.dial[1] + .3, 0xffe07a, 8); }
    if (passed(S.hop[1])) sound('thump');
    if (passed(S.ride[0] + .1) || passed(S.out[0])) sound('belt');
    if (passed(S.follow[0] + .1) || passed(S.home[0] + .1)) sound('steps');
    if (passed(S.sew[0] + .1)) sound('sew');
    if (passed(S.lift[0])) sound('lift');
    if (passed(S.reverse[0])) sound('beep');
    if (passed(S.lay[1])) { sound('thump'); sparkle(...stackSpot(STORE.stack, STORE.stacked), 0xffffff); }
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.2, .2, 0xffffff); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const T = hero.travel, I = TRICKS[now], home = L.hero; let want = home.yaw;
    if (now === 'tower') {
      // Each sack flies in from the shelf while he hops; later they fly back, the top one first.
      high = 0; for (let i = 0; i < I.sacks; i++) {
        const a = I.up + i * I.step, b = I.down + (I.sacks - 1 - i) * I.step, come = part(n, [a, a + I.step]), leave = part(n, [b, b + I.step]), there = smooth(come) * (1 - smooth(leave)), y = i * LYING.height;
        high += LYING.height * smooth(come * 1.25) * (1 - smooth(leave)) + arc(come, .22);
        const from = [-5.6, 2 + .2 * i, -1.4 - .4 * i], u = come < 1 ? come : 1 - leave; lifted.put(i, mix(from, [home.x + .02 * Math.sin(n * 2 + i) * i, y, home.z], smooth(u)).map((v, m) => (m === 1 ? v + arc(u, .5) : v)), home.yaw + (1 - there) * 1.6 + .12 * (i % 2 ? 1 : -1), I.wide + (1.05 - I.wide) * there * Number(n < I.end) - (come <= 0 || leave >= 1 ? 9 : 0));
        if (trick.passed(a + I.step) || trick.passed(b)) sound('thump');
      }
      T.wave = hold(n, I.wave, .7); T.cheer = hold(n, I.cheer, .69); ask(shania, 'cheer', hold(n, [2.6, 5.6], .7)); ask(packer, 'clap', hold(n, [2.4, 5.6], .7)); T.brim = .5 * hold(n, [.6, 2.6], .6);
      if (trick.passed(I.up)) sound('hops');
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(home.x, 4.4, home.z, 0xffe07a, 20); }
    } else if (now === 'juggle') {
      const on = hold(n, I.play, .5), sx = Math.cos(heading), sz = -Math.sin(heading); T.carry = .85 * hold(n, [.1, I.play[1]], .5); T.cheer = hold(n, I.cheer, .6); T.nod = .5 * on;
      small.forEach((sack, i) => {
        const u = n / I.toss + i * 2 / 3, toss = Math.floor(u), k = u - toss, side = lerp(-1, 1, k) * (toss % 2 ? -1 : 1) * .4, front = .62 + .06 * Math.sin(k * Math.PI);
        sack.size = .42 * on; put(sack, [home.x + sx * side + Math.sin(heading) * front, 1.32 + arc(k, 1.35) * on, home.z + sz * side + Math.cos(heading) * front], heading); sack.object.rotation.z = Math.sin(u * Math.PI) * .5;
      });
      ask(shania, 'clap', hold(n, [1.2, 4.6], .7)); ask(packer, 'clap', hold(n, [1.6, 4.6], .7)); everybody(hold(n, I.cheer, .6));
      if (trick.passed(I.play[0] + .2)) sound('juggle');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(home.x, 2.4, home.z + .3, 0xffe07a, 20); }
    } else {
      line.pour = line.sew = line.speed = line.weight = 0; if (n < I.clap[0] - .5) want = n < 2.6 ? -2.4 : n < 4.6 ? Math.PI * .98 : 2.3;
      if (clearing) for (let m = 0; m < riders.length; m++) if (n < I.first) { sizes[STORE.room - 1 - m] = 1 - part(n, I.clear); }
      riders.forEach((sack, i) => {
        const at = I.first + i * I.gap, u = n - at, slot = stacked + i, on = window => u >= window[0] && u < window[1]; sack.size = u < 0 || u >= I.leap[1] ? 0 : FULL * smooth(u / .2); sack.fill = part(u, I.fill); sack.closed = u > I.sew[0] + .25;
        if (u >= 0 && u < I.leap[1]) {
          if (u < I.ride[0]) put(sack, mix(STORE.fill, BELT(STORE.start), smooth(part(u, I.hop))).map((v, m) => (m === 1 ? v + arc(part(u, I.hop), .35) : v))); else if (u < I.leap[0]) put(sack, BELT(u < I.out[0] ? lerp(STORE.start, STORE.sew, smooth(part(u, I.ride))) : lerp(STORE.sew, STORE.end, smooth(part(u, I.out))))); else leapTo(sack, BELT(STORE.end), slot, part(u, I.leap), 1.5);
          line.pour = Math.max(line.pour, hold(u, I.fill, .15)); line.weight = Math.max(line.weight, part(u, I.fill) * Number(u < I.hop[1])); line.sew = Math.max(line.sew, hold(u, I.sew, .12)); if (on(I.ride) || on(I.out)) line.speed = 1;
        }
        if (trick.passed(at)) sound('whitepour');
        if (trick.passed(at + I.hop[0])) sound('ding');
        if (trick.passed(at + I.sew[0])) sound('sew');
        if (trick.passed(at + I.leap[0])) sound('whoosh');
        if (trick.passed(at + I.leap[1])) { sizes[slot] = 1; sound('thump'); sparkle(...stackSpot(STORE.stack, slot), 0xffffff, 8); }
      });
      T.palm = hold(n, [.3, 2.2], .5); T.wave = hold(n, [2.8, 4.8], .7); T.clap = hold(n, I.clap, .6); ask(shania, 'clap', hold(n, [1.4, 5], .6)); ask(packer, 'wave', hold(n, [3, 5], .7)); everybody(hold(n, I.clap, .6));
      if (trick.passed(I.clap[0])) { sound('cheer'); stacked = Math.min(STORE.room, stacked + riders.length); }
    }
    heading = turnToward(heading, want, dt, 2.6); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }

  function update(dt) {
    const frame = dt > 0 ? dt : 0, t = storyTime; time += frame;
    if (film.playing) opening(t, frame); else { const n = trick.update(frame); if (trick.active) work(n, frame); }
    passed = () => false;
    join(frame);
    for (const thing of [hero, ...crowd, forklift, store, traffic, village, egrets, sky, sparkles]) thing.update(frame);
    hero.object.position.y = high; for (const sack of [...riders, ...small]) sack.show();
    stream.pour(line.pour, [STORE.fill[0], 1.45, STORE.fill[2]], [STORE.fill[0], STORE.fill[1] + .72, STORE.fill[2]], time);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, hero, ...crowd, together, forklift, store, traffic, village, egrets, sky]) thing.reset();
    sparkles.clear(); next = heading = girlHeading = time = high = 0; stacked = STORE.stacked + 1; clearing = false; now = TRICKS.order[0]; for (const sack of small) Object.assign(sack, { fill: 1, closed: true }); clearSacks(); stream.hide(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childView(shania, L.eyes), ...template.complete({ update, reset, music: MUSIC.warehouse, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap }, ...[...crowd, forklift, ...store.targets, ...traffic.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
