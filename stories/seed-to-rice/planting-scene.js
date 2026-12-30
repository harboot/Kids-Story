import { createPlantingFilm } from './planting-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBuffalo } from './buffalo.js';
import { farmerPose } from './camera.js';
import { childView, createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { metadata } from './metadata.js';
import { PADDY, createPaddy, extraAt, hillAt, paddyGround } from './paddy.js';
import { bladesOf } from './plants.js';
import { lambert } from './props.js';
import { addSky } from './sky.js';
import { createTraffic } from './vehicles.js';
import { createButterflies, createEgrets, createVillage } from './village.js';
import { createShower } from './weather.js';

// Scene 2, "Planting the Rice": Shania runs along the bank with the tray. Pak Tani takes a
// bundle, wades into the field and sets the first row by hand; then row after row springs up
// behind it. Every tap on him is the next thing a rice farmer needs: he throws a bundle that
// plants itself in a row, the buffalo levels the mud round him, and a short shower makes the
// rice grow, with a rainbow after it.
export const PLANTING_LAYOUT = Object.freeze({
  hero: Object.freeze({ x: 0, z: 0, yaw: .12 }), take: Object.freeze([-1.4, .4]), stand: PADDY.first - .45,
  shania: Object.freeze({ x: PADDY.path, z: .5, yaw: 1.35 }), neighbour: Object.freeze({ x: -5.2, z: -2.2, yaw: 0 }),
  eyes: Object.freeze({ eye: Object.freeze([-2.7, 1.66, .7]), look: Object.freeze([.1, 1.5, 0]) }),
});
const L = PLANTING_LAYOUT;
export const PLANTING_STEPS = Object.freeze({ carry: [.1, 2.8], set: [2.9, 3.5], take: [3.5, 4], wade: [4, 5.7], dips: 5.8, dip: .8, leave: [9, 10.2], rows: [9.3, 11.1], home: [10.2, 11.7], cheer: [12.4, 13.1], settle: 13.9 });
const S = PLANTING_STEPS, DIPS = 4;
/** Where he stands for dip `i`: his right hand sets hills 2i and 2i + 1. */
const standAt = i => (hillAt(0, i * 2)[0] + hillAt(0, i * 2 + 1)[0]) / 2 + .3;
export const plantingGround = (x, z) => (Math.hypot(x - L.shania.x, z - L.shania.z) < .8 ? 2 : paddyGround(x, z));
export const PLANTING_POSE = farmerPose([L.hero.x, L.hero.z], { orbitGround: plantingGround });
export const PLANTING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.4, -2.4], angle: .55, distance: 11.5, height: 4.2 }, // the wide wet field in the morning
    { t: 2.2, look: [-2.3, 1.3, 1.2], angle: .55, distance: 4.8, height: 1.3 }, // here comes Shania
    { t: 3.8, look: [-2, 1.2, .4], angle: .4, distance: 3.9, height: 1.1 },
    { t: 5.6, look: [-1, .95, -3.4], angle: .15, distance: 4, height: 1.2 }, // the first little plants
    { t: 8.8, look: [1.2, .9, -3.4], angle: -.15, distance: 3.8, height: 1.2 },
    { t: 10.5, look: [.7, .8, -4], angle: .25, distance: 6.6, height: 3 }, // row after row
    { t: 12.4, look: [0, 1.4, -.2], angle: .1, distance: 5, height: 1.4 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['toss', 'buffalo', 'rain']),
  toss: Object.freeze({ end: 6.4, clear: [0, .8], show: [.1, 1], up: [1.2, 2.6], first: 1.8, gap: .16, air: 1.2, clap: [4.2, 5.1] }),
  buffalo: Object.freeze({ end: 10.6, call: [.1, .9], lap: [.8, 9.6], point: [1.6, 8], clap: [9, 9.8] }),
  rain: Object.freeze({ end: 9.6, cloud: [.1, 1.2], look: [.4, 1.4], rain: [1.3, 4.6], brim: [1.3, 4], grow: [1.8, 4.6], gone: [4.8, 5.8], bow: [4.9, 8.3], cheer: [5.4, 6.8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  toss: view(6.6, { t: 1.4, look: [.5, 1.6, .1], angle: -.25, distance: 5, height: .9 }, { t: 3.4, look: [2.3, .9, .7], angle: -.3, distance: 5, height: 1.8 }),
  buffalo: view(10.8, { t: 1.6, look: [1, 1, -.3], angle: .2, distance: 6.4, height: 2.3 }, { t: 5, look: [.3, 1, 0], angle: -.25, distance: 6.6, height: 2 }, { t: 8.4, look: [1, 1, -.3], angle: .15, distance: 6.4, height: 2.3 }),
  rain: view(9.8, { t: 1.6, look: [0, 2.3, -.3], angle: .15, distance: 6.6, height: .6 }, { t: 4.4, look: [0, 1.5, -.8], angle: -.1, distance: 5.6, height: 1.3 }, { t: 6.2, look: [0, 2.9, -.6], angle: 0, distance: 6.6, height: .3 }),
});
const AT_ROWS = Math.atan2(3.5, 1.6), lerp = (a, b, k) => a + (b - a) * k, part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createPlantingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'planting'), ...PLANTING_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xc4e6f4, fog: [38, 112], fogColor: 0xf4ecdc, hemisphere: [0xfff4e0, 0x8a9c74, 2.15], sun: { color: 0xffe6b0, intensity: 2.2, position: [-7, 9, 7] } });
  const sky = addSky(THREE, scene, { top: 0x4a9ee4, mid: 0xaedcf2, horizon: 0xffe2b4, sun: { direction: [-.42, .2, -.85], color: 0xfff0b0, size: 6 } });
  const sound = createStorySound(audio), village = createVillage(THREE, scene, kit, { yard: 10.6 }), paddy = createPaddy(THREE, scene, kit, { sound }), { rice, ripples } = paddy, traffic = createTraffic(THREE, scene, kit, sound);
  const person = who => createCharacter(THREE, scene, kit, who, { ...L[who === 'pak-tani' ? 'hero' : who], sound }), hero = person('pak-tani'), shania = person('shania'), neighbour = person('neighbour'), crowd = [shania, neighbour];
  const buffalo = createBuffalo(THREE, scene, kit, { sound, ripples }), shower = createShower(THREE, scene, { ripples, floor: PADDY.water });
  const egrets = createEgrets(THREE, scene), dragonflies = createButterflies(THREE, scene, [[-1.2, 2.2], [3.6, 1.6], [-5, 1], [2.2, -4.4], [-4.6, 3.4], [5, -4]]), splash = createSplash(THREE, scene, { count: 90, color: 0xd8f0f4 }), sparkles = createSparkles(THREE, scene, { count: 48 });
  const bundle = addGroup(THREE, scene, 'Rice bundle'), stalks = []; for (let i = 0; i < 9; i++) stalks.push([Math.sin(i * 2.4) * .05 * Math.sqrt(i / 3), Math.cos(i * 2.4) * .05 * Math.sqrt(i / 3)]);
  kit.mesh(bladesOf(THREE, stalks, { height: .5, width: .03, leaves: 3, bend: .3 }), lambert(THREE, 0x8fdc4a, { side: THREE.DoubleSide, emissive: 0x1c3a08 }), 0, -.08, 0, 1, 1, 1, bundle); kit.mesh(new THREE.CylinderGeometry(.075, .085, .07, 9), kit.matte(0xe8c070), 0, .02, 0, 1, 1, 1, bundle);

  const wade = createPathMover([[L.take[0], 0, L.take[1]], [-1.35, 0, -1.6], [standAt(0), 0, L.stand]]), leave = createPathMover([[standAt(DIPS - 1), 0, L.stand], [2.55, 0, -3.5], [2.45, 0, -2.3]]), homeward = createPathMover([[2.45, 0, -2.3], [L.hero.x, 0, L.hero.z]]), bank = createPathMover([[-3.2, 0, 6.1], [L.shania.x, 0, 4.4], [L.shania.x, 0, L.shania.z]]);
  const point = new THREE.Vector3(), spot = { x: 0, y: 0, z: 0 };
  const hand = side => { hero.joint(`${side}Wrist`).getWorldPosition(point); return [point.x + Math.sin(hero.object.rotation.y) * .06, point.y - .06, point.z + Math.cos(hero.object.rotation.y) * .06]; };
  const plop = (x, z, amount = 6) => { splash.emit(Object.assign(spot, { x, y: PADDY.water, z }), { amount, speed: 1.7, spread: .3, size: .05 }); ripples.emit(x, z, .45); };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1, tint });

  let storyTime = 0, passed = () => false;
  const film = createPlantingFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); buffalo.lap = 0; shower.cloud = shower.rain = shower.bow = rice.wave = 0; } });
  const ready = () => !film.playing && !trick.active && !hero.busy, together = createCrowd(crowd), { ask, join } = together;
  const everybody = amount => { ask(shania, 'cheer', amount); ask(neighbour, 'cheer', amount); };
  let next = 0, now = TRICKS.order[0], heading = 0, girlHeading = 0, time = 0, planted = 0, row = 0, clearing = false, holding = 0, side = 'left', tall = 0, step = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; }
      now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.hero.yaw; trick.start();
      if (now === 'toss') { clearing = planted === PADDY.extra.rows; if (clearing) planted = 0; row = planted++; } // a full patch starts again
    },
  };
  const layTray = () => { paddy.tray.object.position.set(PADDY.path - .08, PADDY.bank + .01, -.75); paddy.tray.object.rotation.y = Math.PI / 2; };
  function settled() { layTray(); holding = 0; for (const hill of rice.main) hill.grow = hill.fly = 1; rice.wave = 0; }

  function opening(t, dt) {
    const T = hero.travel, D = S.dips + DIPS * S.dip, dip = Math.max(0, Math.min(DIPS - 1, Math.floor((t - S.dips) / S.dip))), u = (t - S.dips) / S.dip - dip;
    let x, z, want;
    if (t < S.dips) { const way = wade.progress(smooth(span(t, S.wade))); [x, , z] = way.position; want = t < S.wade[0] - .1 ? -Math.PI / 2 : t < S.wade[1] - .75 ? way.yaw : 0; }
    else if (t < S.leave[0]) { x = lerp(standAt(dip), standAt(Math.min(DIPS - 1, dip + 1)), smooth((u - .62) / .38)); z = L.stand; want = 0; }
    else { const out = t < S.home[0] ? leave.progress(smooth(span(t, S.leave))) : homeward.progress(smooth(span(t, S.home))); [x, , z] = out.position; want = t < S.leave[1] - .4 ? out.yaw : t < S.home[0] + .1 ? -2.4 : t < S.home[1] - .5 ? out.yaw : L.hero.yaw; }
    heading = t < .05 ? -Math.PI / 2 : turnToward(heading, want, dt, 4.4);
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: Math.max(hold(t, [S.wade[0], S.wade[1] - .4], .3), .35 * hold(t, [S.dips, D - .3], .3), hold(t, [S.leave[0], S.leave[1] - .3], .3), hold(t, [S.home[0], S.home[1] - .35], .3)),
      wave: hold(t, [.7, 1.9], .7), palm: hold(t, [S.set[0], S.take[0]], .5), plant: hold(t, [S.dips - .7, D - .15], .6) * (t < S.dips || t > D ? 1 : .8 + .2 * Math.cos(u * Math.PI * 2)), cheer: hold(t, S.cheer, .69) });
    // Shania brings the tray and sets it down on the bank.
    const run = bank.progress(smooth(span(t, S.carry))), put = smooth(span(t, S.set)), [sx, , sz] = run.position, tray = paddy.tray.object;
    girlHeading = t < .05 ? run.yaw : turnToward(girlHeading, t < S.carry[1] - .2 ? run.yaw : t < S.take[1] ? 2.4 : t < S.leave[0] ? 2.3 : L.shania.yaw, dt, 3);
    Object.assign(shania.travel, { weight: 1, x: sx, z: sz, yaw: girlHeading, walk: hold(t, [S.carry[0], S.carry[1] - .35], .3), carry: 1 - smooth(span(t, [S.set[0] + .3, S.set[1] + .2])) });
    if (put >= 1) layTray(); else {
      const lift = shania.object.position.y; tray.position.set(lerp(sx + Math.sin(girlHeading) * .5, PADDY.path - .08, put), lerp(lift + .86, PADDY.bank + .01, put), lerp(sz + Math.cos(girlHeading) * .5, -.75, put)); tray.rotation.y = lerp(girlHeading, Math.PI / 2, put);
    }
    side = 'left'; holding = smooth(span(t, S.take)) * (1 - smooth(span(t, [D - .3, D + .1])));
    // The first row by hand, the other rows one after another.
    const from = hand('right');
    rice.main.forEach((hill, n) => {
      const i = n % PADDY.columns, line = Math.floor(n / PADDY.columns);
      if (!line) { const start = S.dips + Math.floor(i / 2) * S.dip + .08 + i % 2 * .2, f = part(t, [start, start + .3]); if (t >= start) { if (hill.grow === 0) hill.from = from; hill.grow = 1; hill.fly = f; } if (passed(start + .3)) { plop(hill.x, hill.z); sound('plop'); } return; }
      const start = lerp(S.rows[0], S.rows[1] - .4, (line - 1 + i / PADDY.columns) / (PADDY.rows - 1)); hill.grow = part(t, [start, start + .4]); if (passed(start)) { ripples.emit(hill.x, hill.z, .35); if (i === 0) sound('sprout'); }
    });
    rice.wave = hold(t, [S.rows[1], S.cheer[1]], .5);
    ask(shania, 'clap', hold(t, [S.rows[0], S.rows[1]], .6)); everybody(hold(t, [S.cheer[0] - .2, S.cheer[1]], .6));
    if (passed(.1)) sound('morning');
    if (passed(.8)) sound('hello');
    if (passed(S.carry[0] + .2)) sound('steps');
    if (passed(S.set[1])) sound('tray');
    if (passed(S.wade[0] + .1) || passed(S.leave[0] + .1) || passed(S.home[0] + .2)) sound('splash');
    if (passed(S.cheer[0])) { sound('cheer'); plop(-.3, .4, 12); plop(.4, .3, 12); sparkle(0, 2.2, .2, 0xc8ff7a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const T = hero.travel, I = TRICKS[now], home = L.hero, hills = rice.extra.slice(row * PADDY.extra.hills, (row + 1) * PADDY.extra.hills);
    let want = home.yaw;
    if (now === 'toss') {
      if (n < I.clap[0]) want = AT_ROWS;
      if (clearing) for (const hill of rice.extra) if (n <= I.first) hill.grow = Math.min(hill.grow, 1 - part(n, I.clear));
      T.palm = hold(n, I.show, .5); T.cheer = hold(n, I.up, .69); T.clap = hold(n, I.clap, .6); everybody(hold(n, I.clap, .6)); rice.wave = hold(n, [3.9, 5.4], .5);
      side = 'right'; holding = smooth(span(n, [.2, .7])) * (1 - smooth(span(n, [I.first, I.first + I.gap * hills.length])));
      hills.forEach((hill, i) => { const start = I.first + i * I.gap; if (n >= start) { if (trick.passed(start)) hill.from = hand('right'); hill.grow = 1; hill.fly = part(n, [start, start + I.air]); } if (trick.passed(start + I.air)) plop(hill.x, hill.z, 8); });
      if (trick.passed(I.first - .3)) sound('whoosh');
      if (trick.passed(I.first + I.air)) sound('patter');
      if (trick.passed(I.clap[0])) { const [x, z] = extraAt(row, 3); sound('sprout'); sparkle(x, 1, z, 0xb8ff7a); }
    } else if (now === 'buffalo') {
      buffalo.lap = n >= I.lap[1] ? 0 : smooth(part(n, I.lap)) * .35 + part(n, I.lap) * .65;
      if (n > I.call[0] && n < I.lap[1] - 1) want = Math.atan2(buffalo.object.position.x - home.x, buffalo.object.position.z - home.z);
      T.wave = hold(n, I.call, .7); T.palm = hold(n, I.point, .6); T.nod = hold(n, [4, 6], .5); T.clap = hold(n, I.clap, .6); ask(shania, 'wave', hold(n, [3, 5], .7)); ask(shania, 'clap', hold(n, I.clap, .6)); ask(neighbour, 'wave', hold(n, [4, 6], .7));
      if (trick.passed(.3) || trick.passed(I.clap[0])) sound('moo');
      for (const t of [1, 3.2, 5.4, 7.6]) if (trick.passed(t)) sound('splash');
      step += dt; if (n > I.lap[0] + .4 && n < I.lap[1] - .5 && step > .3) { step = 0; plop(buffalo.harrow.position.x, buffalo.harrow.position.z, 5); }
    } else {
      shower.cloud = part(n, I.cloud) * (1 - part(n, I.gone)); shower.rain = hold(n, I.rain, .5); shower.bow = hold(n, I.bow, .9); tall = part(n, I.grow);
      T.palm = hold(n, I.look, .5) * .8; T.brim = hold(n, I.brim, .7); T.cheer = hold(n, I.cheer, .7); everybody(Math.max(hold(n, [1.8, 3.6], .7), hold(n, I.cheer, .7))); rice.wave = hold(n, [5, 7], .6);
      if (trick.passed(I.cloud[0])) sound('whoosh');
      if (trick.passed(I.rain[0])) sound('rain');
      if (trick.passed(I.grow[0] + .8)) sound('sprout');
      if (trick.passed(I.bow[0])) { sound('rainbow'); sparkle(0, 2.4, 0, 0xffe07a, 20); }
    }
    heading = turnToward(heading, want, dt, 2.4); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }

  function update(dt) {
    const frame = dt > 0 ? dt : 0, t = storyTime; time += frame;
    if (film.playing) opening(t, frame); else { const n = trick.update(frame); if (trick.active) work(n, frame); }
    passed = () => false;
    join(frame);
    neighbour.travel.plant += Math.max(-1.6 * frame, Math.min(1.6 * frame, (neighbour.busy && neighbour.pose('wave') + neighbour.pose('cheer') > .02 || neighbour.travel.wave + neighbour.travel.cheer > .02 ? 0 : .78 + .22 * Math.sin(time * 1.5)) - neighbour.travel.plant));
    // The rice stays tall for a while after the rain, then settles again.
    if (!(trick.active && now === 'rain')) tall = Math.max(0, tall - frame * .25);
    rice.tall = smooth(tall); sun.intensity = 2.2 * (1 - .35 * smooth(shower.cloud));
    for (const thing of [hero, ...crowd, buffalo, shower, paddy, traffic, village, egrets, dragonflies, sky, splash, sparkles]) thing.update(frame);
    shania.object.position.y = PADDY.bank * smooth((6 - shania.object.position.z) / 1.1) + .01;
    const [hx, hy, hz] = hand(side); bundle.visible = holding > .01; bundle.position.set(hx, hy, hz); bundle.scale.setScalar(Math.max(.001, holding)); // it follows his real hand
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, hero, ...crowd, together, buffalo, shower, paddy, traffic, village, egrets, dragonflies, sky]) thing.reset();
    splash.clear(); sparkles.clear(); next = heading = girlHeading = time = planted = row = holding = tall = step = 0; clearing = false; side = 'left'; now = TRICKS.order[0];
    neighbour.travel.plant = .78; if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childView(shania, L.eyes), ...template.complete({ update, reset, music: MUSIC.planting, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap }, ...[...crowd, buffalo, ...paddy.targets, ...traffic.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
