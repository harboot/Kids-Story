import { createHarvestFilm } from './harvest-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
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
import { CHUTE, FIELD, carried, createHarvest, createSheaves, harvestGround as fieldGround, hopping, leaning, sheafAt, standing } from './harvest.js';
import { metadata } from './metadata.js';
import { arc, chance, createInstances, lambert } from './props.js';
import { createSeeds } from './seeds.js';
import { addSky } from './sky.js';
import { createTraffic } from './vehicles.js';
import { createButterflies, createEgrets, createVillage } from './village.js';

// Scene 3, "Harvest Time": the sun crosses the sky and the green field turns to gold. Pak
// Tani cuts the front row with his sickle, Shania helps to stack the sheaves, and the
// thresher fills a sack with grain. Every tap on him is the next job: he winnows golden
// grain on a round tray, one swing of the sickle cuts a whole row, and a sheaf thrown into
// the thresher fills the sack, which hops to the others. A tap on the thresher itself shows
// it at work from close by: sheaves in, straw out, grain into the sack.
export const HARVEST_LAYOUT = Object.freeze({
  hero: Object.freeze({ x: 0, z: 0, yaw: .12 }), stand: FIELD.first + .55, shania: Object.freeze({ x: -1.6, z: 1.1, yaw: .5 }),
  neighbour: Object.freeze({ x: 4, z: -1.75, yaw: -.35 }), grandpa: Object.freeze({ x: FIELD.bale[0], z: FIELD.bale[1], yaw: .6 }),
  eyes: Object.freeze({ eye: Object.freeze([-1.75, 1.36, 2.1]), look: Object.freeze([.2, 1.4, -.4]) }),
});
const L = HARVEST_LAYOUT;
export const HARVEST_STEPS = Object.freeze({ ripen: [.3, 3], walk: [3, 4.2], cuts: 4.3, cut: .85, fetch: [6, 7.5], lift: [7.6, 8], bring: [8.1, 9.2], stack: [9.2, 9.6], back: [9.8, 11.2], pick: [7.8, 8.2], go: [8.3, 9.5], feed: [9.6, 10.2], run: [9.2, 12.2], pour: [10.3, 12.1], home: [10.6, 11.9], cheer: [12.4, 13.1], settle: 13.9 });
const S = HARVEST_STEPS, CUTS = FIELD.sheaves, standAt = i => sheafAt(0, i)[0] - .29, SEAT = -.36, FILLED = .6;
export const harvestGround = (x, z) => (Math.hypot(x - L.shania.x, z - L.shania.z) < .8 ? 1.6 : fieldGround(x, z));
export const HARVEST_POSE = farmerPose([L.hero.x, L.hero.z], { orbitGround: harvestGround });
export const HARVEST_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.2, -3], angle: -.4, distance: 11.5, height: 3 }, // green, and the sun is on its way
    { t: 2.8, look: [-.2, 1.7, -2], angle: -.6, distance: 7.4, height: 1.9 }, // gold
    { t: 3.9, look: [-.8, 1.3, -2.2], angle: -1.75, distance: 4.2, height: 2 },
    { t: 5, look: [-1, 1, -2.4], angle: -2.3, distance: 3.7, height: 1.7 }, // over the golden ears to his face
    { t: 7.4, look: [1.4, 1, -2.4], angle: -2.7, distance: 3.8, height: 1.7 },
    { t: 9.6, look: [2.5, 1.1, -.8], angle: -.45, distance: 4.8, height: 1.9 }, // to the thresher
    { t: 11.4, look: [3.5, .85, 0], angle: .05, distance: 3.9, height: 1.3 }, // golden grain
    { t: 12.8, look: [0, 1.4, -.1], angle: .1, distance: 5, height: 1.3 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['winnow', 'row', 'thresh']),
  winnow: Object.freeze({ end: 7, tray: [.1, 5.7], first: 1.1, toss: 1.1, times: 4, cheer: [5.9, 6.4] }),
  row: Object.freeze({ end: 6.8, regrow: [0, 1], bend: [.5, 2.3], sweep: [1.3, 1.9], first: 1.4, gap: .09, hop: 2.9, clap: [4.6, 5.6] }),
  thresh: Object.freeze({ end: 8, clear: [0, .7], show: [.1, 1.2], up: [1.1, 1.7], fly: [1.5, 2.5], run: [1.6, 5.4], pour: [2.7, 5.2], tie: 5.4, hop: [5.6, 6.5], next: [6.6, 7.2], clap: [6.4, 7.2] }) });
/** A tap on the thresher: two sheaves hop in, one after the other. */
export const MACHINE = Object.freeze({ end: 6.4, run: [.1, 5.8], sheaves: [.3, 1.9], grow: .4, fly: 1, pour: [1.7, 5.2], clap: [4.6, 5.8] });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  winnow: view(7.2, { t: 1.4, look: [.05, 1.6, .3], angle: -.35, distance: 4.4, height: .7 }, { t: 4.8, look: [.05, 1.7, .3], angle: .35, distance: 4.4, height: .5 }),
  row: view(7, { t: 1.2, look: [.1, 1.1, -1.7], angle: .5, distance: 5.4, height: 1.8 }, { t: 4.4, look: [.1, .9, -2.2], angle: .15, distance: 5.4, height: 1.7 }),
  thresh: view(8.2, { t: 1.4, look: [1.2, 1.4, -.1], angle: -.3, distance: 5.4, height: 1.2 }, { t: 3.8, look: [3.3, .95, .1], angle: -.1, distance: 4.4, height: 1.5 }, { t: 6.4, look: [3.8, .9, .3], angle: -.2, distance: 5.2, height: 1.8 }),
});
export const MACHINE_CINEMATIC = view(6.6, { t: 1.2, look: [3.5, 1.3, -.4], angle: -.45, distance: 3.7, height: 1.2 }, { t: 2.6, look: [3.6, 1.2, -.3], angle: -.25, distance: 3.4, height: 1.1 }, { t: 4, look: [3.95, .85, .4], angle: .05, distance: 3.3, height: 1.1 }, { t: 5.3, look: [4, 1, .1], angle: .25, distance: 4.2, height: 1.4 });
const lerp = (a, b, k) => a + (b - a) * k, part = (t, window) => Math.max(0, Math.min(1, span(t, window))), TO_THRESHER = Math.atan2(FIELD.thresher[0], FIELD.thresher[1]);
const INTAKE = Object.freeze({ at: [FIELD.thresher[0] - .25, 1.32, FIELD.thresher[1]], turn: [0, Math.PI / 2, 1.4], size: .02 }), HIDDEN = Object.freeze({ at: [0, -2, 0], turn: [0, 0, 0], size: 0 }), HELD = CUTS * 4;

/** Golden grain on a winnowing tray: it leaps up and falls back, the husks blow away. */
function createWinnowing(THREE, scene, kit) {
  const tray = addGroup(THREE, scene, 'Winnowing tray'), many = 80, weave = lambert(THREE, 0xd8a85c, { side: THREE.DoubleSide }); kit.mesh(new THREE.LatheGeometry([[0, 0], [.36, .01], [.45, .09]].map(([r, y]) => new THREE.Vector2(r, y)), 20), weave, 0, 0, 0, 1, 1, 1, tray); kit.mesh(new THREE.TorusGeometry(.45, .025, 6, 22).rotateX(Math.PI / 2), kit.matte(0x9a6a34), 0, .09, 0, 1, 1, 1, tray);
  const grain = createInstances(THREE, tray, 'Winnowed grain', new THREE.IcosahedronGeometry(.034, 0).scale(.6, .6, 1), lambert(THREE, 0xffc83a, { emissive: 0x5a3800 }), many), husks = createInstances(THREE, tray, 'Husks', new THREE.BoxGeometry(.05, .008, .025), lambert(THREE, 0xfff0b8, { emissive: 0x4a4020 }), 40);
  return { tray,
    /** `u` is how far the toss is, 0..1; `n` counts the tosses. */
    show(size, u, n) {
      tray.visible = size > .01; tray.scale.setScalar(Math.max(.001, size));
      for (let i = 0; i < many; i++) { const a = i * 2.39996, r = .33 * Math.sqrt((i + .5) / many); grain.put(i, [Math.sin(a) * r, .035 + arc(Math.max(0, Math.min(1, u * 1.15 - .15 * chance(i + n))), .5 + .55 * chance(i * 3 + n)), Math.cos(a) * r], 1, [u * 6 * chance(i) + i, i, 0]); }
      for (let i = 0; i < 40; i++) { const v = Math.max(0, Math.min(1, u * 1.2 - .2)), a = i * 2.4; husks.put(i, [Math.sin(a) * .25 + 1.7 * v * v, .1 + .75 * v + .15 * Math.sin(v * 5 + i), Math.cos(a) * .25 - .5 * v], u > .2 && u < 1 ? 1 - v * v : .0001, [v * 8 + i, i, v * 6]); }
    } };
}

export function createHarvestScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'harvest'), ...HARVEST_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0xf4dcb8, fog: [38, 112], fogColor: 0xfbe4bc, hemisphere: [0xffecc8, 0xa08850, 2.05], sun: { color: 0xffcc80, intensity: 2.3, position: [7, 6.5, 6] } });
  const sky = addSky(THREE, scene, { top: 0x5a9cd8, mid: 0xf4d8b0, horizon: 0xffc070, sun: { direction: [.45, .16, -.85], color: 0xffe08a, size: 7 }, clouds: { color: 0xfff0dc, emissive: 0x9a7a60 } }), disc = scene.getObjectByName('Sun');
  const sound = createStorySound(audio), village = createVillage(THREE, scene, kit, { yard: 10.6 }), field = createHarvest(THREE, scene, kit, { sound }), { rice, sacks } = field, traffic = createTraffic(THREE, scene, kit, sound);
  const person = who => createCharacter(THREE, scene, kit, who, { ...L[who === 'pak-tani' ? 'hero' : who], sound }), hero = person('pak-tani'), shania = person('shania'), neighbour = person('neighbour'), grandpa = person('grandpa'), crowd = [shania, neighbour, grandpa];
  const buffalo = createBuffalo(THREE, scene, kit, { sound, at: FIELD.buffalo }), egrets = createEgrets(THREE, scene), butterflies = createButterflies(THREE, scene, [[-1.2, 2.4], [4.6, 2.8], [-4.4, 3], [.4, -4.4], [-5, -3.6], [5.4, -4.2]]), sparkles = createSparkles(THREE, scene, { count: 56 });
  const sheaves = createSheaves(THREE, scene, HELD + 1), stream = createSeeds(THREE, scene, { count: 80 }), winnowing = createWinnowing(THREE, scene, kit);
  const sickle = addGroup(THREE, hero.joint('rightWrist'), 'Sickle', 0, -.1, .04); kit.mesh(new THREE.CylinderGeometry(.022, .026, .2, 8).rotateX(Math.PI / 2), kit.matte(0x9a5a30), 0, 0, .06, 1, 1, 1, sickle); kit.mesh(new THREE.TorusGeometry(.17, .018, 5, 16, Math.PI * 1.1).rotateY(Math.PI / 2), kit.matte(0xdce4ea), 0, .02, .33, 1, 1, 1, sickle);

  const walk = createPathMover([[L.hero.x, 0, L.hero.z], [-.9, 0, -1.2], [standAt(0), 0, L.stand]]), go = createPathMover([[standAt(CUTS - 1), 0, L.stand], [2.25, 0, -1.7], [FIELD.feed[0], 0, FIELD.feed[1]]]), homeward = createPathMover([[FIELD.feed[0], 0, FIELD.feed[1]], [L.hero.x, 0, L.hero.z]]);
  const fetch = createPathMover([[L.shania.x, 0, L.shania.z], [-1, 0, -.5], [-1.15, 0, -1.8]]), bring = createPathMover([[-1.15, 0, -1.8], [.35, 0, -1.5]]), back = createPathMover([[.35, 0, -1.5], [-.95, 0, -.4], [L.shania.x, 0, L.shania.z]]);
  const thresher = field.targets.find(target => target.id === 'thresher'), spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1, tint });
  const lay = Array.from({ length: HELD + 1 }, () => HIDDEN), place = () => lay.forEach((pose, i) => sheaves.put(i, pose));

  let storyTime = 0, passed = () => false;
  const film = createHarvestFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(MACHINE.end, ...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); rice.wave = power = sharp = pouring = 0; winnowing.show(0, 0, 0); lay[HELD] = HIDDEN; } });
  const ready = () => !film.playing && !trick.active && !hero.busy, together = createCrowd(crowd), { ask, join } = together, everybody = amount => { ask(shania, 'cheer', amount); ask(neighbour, 'cheer', amount); ask(grandpa, 'clap', amount); };
  let next = 0, now = TRICKS.order[0], heading = 0, girlHeading = 0, time = 0, power = 0, sharp = 0, pouring = 0, cutRows = 0, row = 0, regrow = false, clearing = false, active = sacks[0], before = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; }
      now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.hero.yaw; trick.start();
      if (now === 'row') { regrow = cutRows === FIELD.stooks.length; if (regrow) cutRows = 0; row = ++cutRows; }
      if (now === 'thresh') { clearing = sacks.filter(sack => sack.slot >= 0).length === FIELD.slots.length; before = active.fill; }
    },
  };
  const machine = { cinematic: () => (ready() ? MACHINE_CINEMATIC : null), onTap(event) { if (!ready()) { thresher.onTap(event); return; } now = 'machine'; before = active.fill; heading = L.hero.yaw; trick.start(); } };
  /** The day: 0 a fresh morning, 1 golden afternoon. */
  const morning = { sun: new THREE.Color(0xfff4dc), sky: new THREE.Color(0xf4faff) }, evening = { sun: lights.sun.color.clone(), sky: lights.hemisphere.color.clone() };
  function daylight(u) {
    const k = smooth(u), a = lerp(-1.15, .5, k), up = .16 + .5 * Math.sin(Math.PI * Math.min(1, .25 + .75 * k));
    lights.sun.color.copy(morning.sun).lerp(evening.sun, k); lights.hemisphere.color.copy(morning.sky).lerp(evening.sky, k); lights.sun.position.set(lerp(-7, 7, k), lerp(8, 6.5, k) + 3 * Math.sin(Math.PI * k), 6);
    disc.position.set(Math.sin(a), up, -Math.cos(a)).normalize().multiplyScalar(85); disc.lookAt(0, 0, 0);
  }
  function settled() {
    rice.ripe = 1; rice.wave = power = sharp = pouring = 0; daylight(1); active.fill = FILLED; for (let i = 0; i < FIELD.columns; i++) rice.main[i].cut = 1;
    for (let i = 0; i < CUTS - 1; i++) lay[i] = leaning(FIELD.stook, i); lay[CUTS - 1] = HIDDEN;
  }

  function opening(t, dt) {
    const T = hero.travel, G = shania.travel, end = S.cuts + CUTS * S.cut, stroke = Math.max(0, Math.min(CUTS - 1, Math.floor((t - S.cuts) / S.cut))), u = (t - S.cuts) / S.cut - stroke, cutting = t >= S.walk[1] && t < end;
    rice.ripe = part(t, S.ripen); daylight(part(t, [0, S.ripen[1] + .4]));
    let x, z, want;
    if (t < S.walk[1]) { const way = walk.progress(smooth(span(t, S.walk))); [x, , z] = way.position; want = t < S.walk[0] ? L.hero.yaw + .5 : t < S.walk[1] - .35 ? way.yaw : Math.PI; }
    else if (t < S.go[0]) { x = lerp(standAt(stroke), standAt(Math.min(CUTS - 1, stroke + 1)), smooth((u - .5) / .5)); z = L.stand; want = Math.PI; }
    else { const way = t < S.home[0] ? go.progress(smooth(span(t, S.go))) : homeward.progress(smooth(span(t, S.home))); [x, , z] = way.position; want = t < S.go[1] - .5 ? way.yaw : t < S.home[0] - .1 ? Math.PI / 2 : t < S.home[1] - .4 ? way.yaw : L.hero.yaw; }
    heading = t < .05 ? L.hero.yaw + .5 : turnToward(heading, want, dt, 4.4);
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: Math.max(hold(t, [S.walk[0], S.walk[1] - .4], .3), .35 * hold(t, [S.cuts, end - .3], .3), hold(t, [S.go[0], S.go[1] - .4], .3), hold(t, [S.home[0], S.home[1] - .35], .3)),
      cheer: Math.max(hold(t, [1.9, 2.3], .69), hold(t, S.cheer, .69)), plant: hold(t, [S.walk[1] - .5, end - .1], .6), reap: cutting ? Math.sin(Math.PI * smooth(u / .8)) : 0, carry: hold(t, [S.pick[0], S.feed[0] + .1], .5) });
    sharp = hold(t, [S.walk[0] + .3, end], .4);
    // The front row falls stroke by stroke, and three hills make a sheaf.
    for (let i = 0; i < FIELD.columns; i++) { const start = S.cuts + Math.floor(i / 3) * S.cut + .2 + i % 3 * .09; rice.main[i].cut = part(t, [start, start + .3]); }
    for (let i = 0; i < CUTS; i++) { const start = S.cuts + i * S.cut + .45, [sx, sz] = sheafAt(0, i), stand = { ...standing([sx, sz + .1]), size: smooth(part(t, [start, start + .35])) }; lay[i] = stand; if (passed(start)) sparkle(sx, .7, sz, 0xffe07a, 5); if (i === 1 || i === 2) { const hop = 7.9 + (i - 1) * .35; if (t > hop) lay[i] = hopping(stand, leaning(FIELD.stook, i), part(t, [hop, hop + .8])); if (passed(hop + .8)) sound('thump'); } }
    // Shania carries the first sheaf to the stook, Pak Tani the last one to the thresher.
    const way = t < S.bring[0] ? fetch.progress(smooth(span(t, S.fetch))) : t < S.back[0] ? bring.progress(smooth(span(t, S.bring))) : back.progress(smooth(span(t, S.back))), [gx, , gz] = way.position;
    girlHeading = t < .05 ? -2.6 : turnToward(girlHeading, t < 2.6 ? -2.6 : t < S.fetch[0] ? 2.9 : t < S.fetch[1] - .3 ? way.yaw : t < S.bring[0] ? -2.7 : t < S.bring[1] - .1 ? way.yaw : t < S.back[0] ? Math.PI / 2 : t < S.back[1] - .4 ? way.yaw : L.shania.yaw, dt, 4);
    Object.assign(G, { weight: 1, x: gx, z: gz, yaw: girlHeading, walk: Math.max(hold(t, [S.fetch[0], S.fetch[1] - .4], .3), hold(t, [S.bring[0], S.bring[1] - .3], .25), hold(t, [S.back[0], S.back[1] - .4], .3)), carry: hold(t, [S.lift[0], S.stack[0]], .4) });
    if (t > S.lift[0]) { const inArms = hopping(lay[0], carried(G, .97, .4, .85), part(t, S.lift), .2); lay[0] = t < S.stack[0] ? inArms : hopping(carried(G, .97, .4, .85), leaning(FIELD.stook, 0), part(t, S.stack), .25); }
    if (t > S.pick[0]) { const inArms = hopping(lay[CUTS - 1], carried(T, 1.38, .5), part(t, S.pick), .2); lay[CUTS - 1] = t < S.feed[0] ? inArms : t < S.feed[1] ? hopping(carried(T, 1.38, .5), INTAKE, part(t, S.feed), .2) : HIDDEN; }
    power = hold(t, S.run, .5); pouring = hold(t, S.pour, .3); active.fill = FILLED * part(t, [S.pour[0] + .3, S.pour[1]]);
    rice.wave = hold(t, [1.4, 3], .6); ask(shania, 'cheer', hold(t, [1.9, 2.4], .6)); ask(grandpa, 'clap', hold(t, [2, 3.4], .6)); ask(neighbour, 'wave', hold(t, [8.6, 9.6], .7)); ask(grandpa, 'clap', hold(t, S.pour, .6)); everybody(hold(t, [S.cheer[0] - .2, S.cheer[1]], .6));
    if (passed(.1)) sound('morning');
    if (passed(S.ripen[0] + .4)) sound('gold');
    if (passed(S.walk[0] + .1) || passed(S.go[0] + .1)) sound('steps');
    for (let i = 0; i < CUTS; i++) if (passed(S.cuts + i * S.cut + .15)) sound('reap');
    if (passed(S.run[0] + .2)) sound('engine');
    if (passed(S.pour[0])) sound('grain');
    if (passed(S.stack[1])) sound('thump');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.2, .2, 0xffd84a); }
  }

  function work(n, dt) {
    const T = hero.travel, I = now === 'machine' ? MACHINE : TRICKS[now], home = L.hero; let want = home.yaw;
    if (n >= I.end) { trick.stop(); return; }
    if (now === 'machine') {
      if (n < I.end - 1) want = TO_THRESHER;
      power = hold(n, I.run, .5); pouring = hold(n, I.pour, .3); active.fill = lerp(before, Math.min(1, before + .2), part(n, I.pour)); lay[HELD] = HIDDEN;
      for (const start of I.sheaves) {
        const from = { ...leaning(FIELD.stook, CUTS - 1), size: smooth(part(n, [start, start + I.grow])) }, up = start + I.grow; if (n >= start && n < up + I.fly) lay[HELD] = n < up ? from : hopping(from, INTAKE, part(n, [up, up + I.fly]), .9);
        if (trick.passed(up)) sound('whoosh');
        if (trick.passed(up + I.fly)) sparkle(INTAKE.at[0], 1.5, INTAKE.at[2], 0xffe07a, 8);
      }
      T.clap = hold(n, I.clap, .6); ask(neighbour, 'wave', hold(n, [2, 3.6], .7)); ask(shania, 'clap', hold(n, I.clap, .6));
      if (trick.passed(I.run[0]) || trick.passed(2.6)) sound('engine');
      if (trick.passed(I.pour[0]) || trick.passed(I.pour[0] + 1.6)) sound('grain');
    } else if (now === 'winnow') {
      T.carry = hold(n, I.tray, .6); T.cheer = hold(n, I.cheer, .55); T.nod = .5 * hold(n, [I.first, I.first + I.toss * I.times], .4);
      ask(shania, 'clap', hold(n, [2, 5], .6)); ask(grandpa, 'clap', hold(n, [3, 5], .6)); everybody(hold(n, I.cheer, .6));
      for (let i = 0; i < I.times; i++) if (trick.passed(I.first + i * I.toss)) sound('sieve');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(home.x, 2.2, home.z + .4, 0xffd84a); }
    } else if (now === 'row') {
      if (n < I.clap[0] - .4) want = Math.PI;
      if (regrow) { const k = part(n, I.regrow); for (let i = FIELD.columns; i < FIELD.columns * 4; i++) if (n < I.first) rice.main[i].cut = Math.min(rice.main[i].cut, 1 - k); for (let i = CUTS; i < HELD; i++) if (n < I.first) lay[i] = { ...lay[i], size: Math.min(lay[i].size, 1 - k) }; if (trick.passed(.05)) sound('sprout'); }
      T.plant = .6 * hold(n, I.bend, .6); T.reap = hold(n, I.sweep, .5); sharp = hold(n, [.4, 2.6], .4); T.clap = hold(n, I.clap, .6); everybody(hold(n, I.clap, .6)); rice.wave = hold(n, [1.2, 2.8], .4);
      const line = rice.main.slice(row * FIELD.columns, (row + 1) * FIELD.columns); line.forEach((hill, i) => { const start = I.first + i * I.gap; if (n >= start) hill.cut = part(n, [start, start + .4]); });
      for (let j = 0; j < CUTS; j++) { const start = I.first + (j * 3 + 2) * I.gap + .15, hop = I.hop + j * .2, stand = standing(sheafAt(row, j)); if (n >= start) lay[row * CUTS + j] = n < hop ? { ...stand, size: smooth(part(n, [start, start + .35])) } : hopping(stand, leaning([FIELD.stooks[row - 1], FIELD.stookZ], j), part(n, [hop, hop + .8]), 1); if (trick.passed(hop + .8)) sound('thump'); }
      if (trick.passed(I.sweep[0])) { sound('reap'); sound('whoosh'); }
      if (trick.passed(I.clap[0])) { sound('cheer'); sparkle(FIELD.stooks[row - 1], 1.1, FIELD.stookZ, 0xffd84a); }
    } else {
      if (n < I.clap[0] - .3) want = TO_THRESHER;
      if (clearing) for (const sack of sacks) if (sack.slot >= 0 && n < I.fly[0]) { sack.size = 1 - part(n, I.clear); if (trick.passed(I.clear[1])) sack.slot = -1; }
      T.carry = hold(n, [I.show[0], I.show[1] - .2], .5); T.cheer = hold(n, I.up, .6); T.clap = hold(n, I.clap, .6); everybody(hold(n, I.clap, .6)); ask(neighbour, 'wave', hold(n, [2.6, 4], .7)); ask(shania, 'clap', hold(n, [3, 4.8], .6));
      const arms = carried({ x: home.x, z: home.z, yaw: heading }, lerp(1.38, 2.35, smooth(part(n, [I.show[1], I.fly[0]]))), .45, smooth(part(n, [.3, .8]))); lay[HELD] = n < I.fly[0] ? arms : n < I.fly[1] ? hopping(arms, INTAKE, part(n, I.fly), .9) : HIDDEN;
      power = hold(n, I.run, .5); pouring = hold(n, I.pour, .3); if (n < I.tie) active.fill = lerp(before, 1, part(n, [I.pour[0] + .3, I.pour[1]]));
      if (trick.passed(I.tie)) { active.closed = true; sound('pop'); sparkle(CHUTE[0], 1, CHUTE[2] + .2, 0xffd84a, 8); }
      const k = part(n, I.hop), slot = FIELD.slots[sacks.filter(sack => sack.slot >= 0).length];
      if (n >= I.hop[0] && slot && active.closed) { active.object.position.set(lerp(CHUTE[0], slot[0], smooth(k)), arc(k, .9), lerp(FIELD.thresher[1] + 1.2, slot[1], smooth(k))); if (trick.passed(I.hop[1])) { sound('thump'); active.slot = sacks.filter(sack => sack.slot >= 0).length; active = sacks.find(sack => sack.slot < 0); Object.assign(active, { fill: 0, closed: false, size: 0 }); active.object.position.set(FIELD.thresher[0], 0, FIELD.thresher[1] + 1.2); } }
      if (n > I.hop[1]) active.size = smooth(part(n, I.next));
      if (trick.passed(I.fly[0])) sound('whoosh');
      if (trick.passed(I.run[0] + .3)) sound('engine');
      if (trick.passed(I.pour[0]) || trick.passed(I.pour[0] + 1.6)) sound('grain');
      if (trick.passed(I.clap[0])) sound('cheer');
    }
    heading = turnToward(heading, want, dt, 2.6); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }

  function update(dt) {
    const frame = dt > 0 ? dt : 0, t = storyTime; time += frame; let n = -1;
    if (film.playing) opening(t, frame); else { n = trick.update(frame); if (trick.active) work(n, frame); }
    passed = () => false;
    join(frame); grandpa.travel.sit = 1; field.power = power;
    for (const thing of [hero, ...crowd, buffalo, field, traffic, village, egrets, butterflies, sky, sparkles]) thing.update(frame);
    place(); sickle.visible = sharp > .01; sickle.scale.setScalar(Math.max(.001, sharp)); stream.pour(pouring, CHUTE, [CHUTE[0], .6, CHUTE[2] + .2], time);
    if (trick.active && now === 'winnow') { // the grain leaps with every lift of the tray
      const I = TRICKS.winnow, u = (n - I.first) / I.toss, count = Math.max(0, Math.min(I.times - 1, Math.floor(u))), v = u < 0 || u >= I.times ? 0 : u - count;
      winnowing.tray.position.set(L.hero.x + Math.sin(heading) * .66, 1.3 + .07 * Math.sin(Math.PI * 2 * v) * (v < 1 ? 1 : 0), L.hero.z + Math.cos(heading) * .66); winnowing.show(hold(n, [I.tray[0] + .3, I.tray[1] - .1], .4), v, count);
    }
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    active = sacks[0]; for (const thing of [ trick, hero, ...crowd, together, buffalo, field, traffic, village, egrets, butterflies, sky]) thing.reset();
    grandpa.object.position.y = SEAT; sparkles.clear(); next = heading = girlHeading = time = power = sharp = pouring = cutRows = row = before = 0; regrow = clearing = false; now = TRICKS.order[0]; lay.fill(HIDDEN); winnowing.show(0, 0, 0); stream.hide(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childView(shania, L.eyes), ...template.complete({ update, reset, music: MUSIC.harvest, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap }, { ...targetOf(thresher), ...machine }, ...[...crowd, buffalo, ...field.targets.filter(target => target !== thresher), ...traffic.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
