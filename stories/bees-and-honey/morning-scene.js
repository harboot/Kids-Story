import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createMorningFilm } from './morning-watch.js';
import { BIBI, TITI, createBee, footing } from './bee.js';
import { bibiPose } from './camera.js';
import { addHiveLife } from './hive-life.js';
import { BED, DAIS, createHive, floorAt, hiveGround } from './hive.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, chance, createInstances, createPropSet, createReaction } from './props.js';

// Scene 1, "Good Morning, Hive!": the first sun comes through the door of the hive and finds
// Bibi asleep in her room. She yawns, crawls out, flies a loop and lands on top of her bed
// comb. The queen walks in with her helpers, and they bow to each other. Every tap on Bibi
// is the next of three wonders: she plays the wall like an organ, a cloud of pollen makes
// her sneeze, and she whirls up in a ribbon of golden drops.
const UPRIGHT = .8, FRONT = .12;
export const MORNING_LAYOUT = Object.freeze({
  bed: Object.freeze([0, BED.floor + .1 + footing(), .3]), doorstep: Object.freeze([0, BED.floor + .25 + footing(), 1.75]),
  stage: Object.freeze([0, BED.top + footing(1, UPRIGHT), 0]),
  titi: Object.freeze([-BED.sideX, BED.sideTop + footing(TITI.size, UPRIGHT), .15]),
  queen: Object.freeze({ from: Object.freeze([8.4, -2.8]), to: Object.freeze([DAIS.x, DAIS.z]), size: 1.08, yaw: -.95 }),
  court: Object.freeze([[5.5, .7], [5.7, -1.4], [4.2, -2.6]]),
});
const L = MORNING_LAYOUT;
export const MORNING_STEPS = Object.freeze({ dawn: [.4, 4.8], snore: [0, 4], wake: [4, 4.8], yawn: [4.7, 5.9], crawl: [5.7, 6.8], fly: [6.7, 9.2], stand: [8.4, 9.3], titi: [6, 7], walk: [4.6, 10], bow: [10.3, 11.7], wave: [11.9, 13], settle: 13.9 });
const S = MORNING_STEPS;
export { hiveGround };
export const MORNING_POSE = bibiPose(L.stage, { orbitGround: hiveGround });
export const MORNING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-1.6, 4, -2.4], angle: .4, distance: 7, height: 1.9 }, // the great hall before sunrise
    { t: 2.6, look: [-.3, 2.8, .6], angle: .32, distance: 5, height: .9 }, // somebody is asleep in there
    { t: 4.5, look: [0, 2.45, 1], angle: .15, distance: 2.9, height: .3 },
    { t: 6.2, look: [0, 2.7, 1.5], angle: .32, distance: 3.7, height: .7 }, // out she comes
    { t: 7.8, look: [.2, 4, 1], angle: .42, distance: 5.4, height: .9 }, // a loop through the hall
    { t: 9.6, look: [1.3, 3.8, 0], angle: .2, distance: 5.6, height: .9 },
    { t: 11.2, look: [1.7, 3.7, -.2], angle: -.12, distance: 4.9, height: .7 }, // good morning, Queen Bee
    { t: 12.7, look: [.7, 4, 0], angle: 0, distance: 5, height: .7 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['organ', 'sneeze', 'whirl']),
  organ: Object.freeze({ end: 7, play: [.2, 5.8] }),
  sneeze: Object.freeze({ end: 7, gather: [.1, 2.2], sneeze: 2.4, dusted: [2.5, 5], shake: [4.4, 5.4], laugh: [5.4, 6.1] }),
  whirl: Object.freeze({ end: 6.6, rise: [.2, 5.2], spin: [.5, 5.1] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  organ: view(7.2, { t: 1.6, look: [0, 5.2, -1], angle: .3, distance: 7, height: -.1 }, { t: 5, look: [0, 5.2, -1], angle: -.35, distance: 7, height: .1 }),
  sneeze: view(7.2, { t: 1.7, look: [0, 4.4, 0], angle: .15, distance: 3.8, height: .4 }, { t: 5, look: [0, 4.4, 0], angle: -.2, distance: 4.2, height: .5 }),
  whirl: view(6.8, { t: 1.6, look: [0, 4.9, 0], angle: -.3, distance: 5.8, height: .4 }, { t: 4.6, look: [0, 4.9, 0], angle: .4, distance: 5.8, height: .6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const POLLEN = 54, DOTS = 26, DROPS = 40, POLLEN_TINTS = Object.freeze([0xffe03a, 0xff7ab0, 0xa884f0, 0x7ad8ff, 0xff9a4a]);

export function createMorningScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'morning'), ...MORNING_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const rig = setupSceneLighting(THREE, scene, { sky: 0xc07a3a, fog: [20, 62], hemisphere: [0xfff0d2, 0x9a6a48, 2.6], sun: { color: 0xffe8bc, intensity: 2, position: [5, 9, 8] } });
  const sound = createStorySound(audio), hive = createHive(THREE, scene, kit), set = createPropSet(THREE, scene, sound);
  addHiveLife(THREE, set, kit);

  // The family: Bibi, Titi beside her, the queen and three helpers.
  const bibi = createBee(THREE, scene, kit, BIBI), titi = createBee(THREE, scene, kit, TITI);
  const queen = createBee(THREE, scene, kit, { name: 'Queen Bee', size: L.queen.size, parts: 5, crown: true, colors: { fur: 0xffb83a, stripe: 0x5a2c3c, collar: 0xffffff } });
  const court = addGroup(THREE, scene, 'Queen helpers'), helpers = L.court.map((_, i) => createBee(THREE, court, kit, { name: 'Helper bee', size: .74, colors: { fur: [0xffd060, 0xf8bc40, 0xffd870][i], collar: 0xffd0e0 } }));
  const hits = {
    bibi: createHitBox(THREE, bibi.object, { radius: 1.05, y: .1, name: 'Bibi hit area' }), titi: createHitBox(THREE, titi.object, { radius: 1, name: 'Titi hit area' }),
    queen: createHitBox(THREE, queen.object, { radius: 1.25, name: 'Queen hit area' }), court: createHitBox(THREE, court, { radius: 1.7, y: 1.9, name: 'Helpers hit area' }),
  };
  hits.court.position.x = 5.2; hits.court.position.z = -1.2;
  const taps = { nudge: createReaction(() => sound('giggle'), { duration: 1.8 }), titi: createReaction(() => sound('hello')), queen: createReaction(() => sound('queen'), { duration: 2.6 }), court: createReaction(() => sound('buzz')) };

  // Letters of sleep, the cloud of pollen, the dots that stick to her, the ribbon of drops.
  const dreams = [0, 1, 2].map(i => { const z = addGroup(THREE, scene, 'Sleepy z'), look = kit.matte(0xcfe4ff); for (const y of [-.11, .11]) kit.mesh(kit.box, look, 0, y, 0, .24, .055, .05, z); kit.mesh(kit.box, look, 0, 0, 0, .3, .055, .05, z).rotation.z = .75; return { z, i }; });
  const ball = new THREE.IcosahedronGeometry(1, 1), paint = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x221a18, flatShading: true });
  const pollen = createInstances(THREE, scene, 'Pollen cloud', ball, paint, POLLEN), dots = createInstances(THREE, bibi.tilt, 'Pollen dots', ball, paint, DOTS), drops = createInstances(THREE, scene, 'Honey ribbon', ball, new THREE.MeshLambertMaterial({ color: 0xffb020, emissive: 0x7a4200 }), DROPS);
  for (let i = 0; i < POLLEN; i++) pollen.color(i, POLLEN_TINTS[i % 5]);
  for (let i = 0; i < DOTS; i++) dots.color(i, POLLEN_TINTS[i % 5]);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 };
  const sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.4, tint }); };

  // Out of her room, round the front of the hall in one loop, and down on top of the comb.
  const loop = new THREE.CatmullRomCurve3([L.doorstep, [.7, 2.9, 2.7], [1.9, 4, 2], [1.7, 5.4, .2], [.2, 5.9, -1.1], [-1.1, 5.7, -.1], [-.6, 5, .7], L.stage].map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const at = new THREE.Vector3(), way = new THREE.Vector3();
  let heading = FRONT, next = 0, now = WONDERS.order[0], joy = 0, turn = 0, wings = 0;

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createMorningFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const still = Object.freeze({ rear: UPRIGHT, flap: 0, walk: 0, sleep: 0, open: 0, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 });
  function calm() { joy = turn = hive.glow = 0; Object.assign(bibi, still); bibi.object.position.set(...L.stage); for (const thing of [pollen, dots, drops]) thing.mesh.visible = false; }
  /** The queen and her helpers `u` (0..1) of the way from the wall to the wax hill. */
  function procession(u, walking) {
    const { from, to, yaw } = L.queen, k = smooth(u), x = from[0] + (to[0] - from[0]) * k, z = from[1] + (to[1] - from[1]) * k, ahead = Math.atan2(to[0] - from[0], to[1] - from[1]);
    queen.object.position.set(x, floorAt(x, z) + footing(L.queen.size, queen.rear), z); queen.object.rotation.y = ahead + Math.atan2(Math.sin(yaw - ahead), Math.cos(yaw - ahead)) * smooth((u - .7) / .3); queen.walk = walking;
    helpers.forEach((bee, i) => {
      const [hx, hz] = L.court[i], bx = hx + (from[0] - to[0]) * (1 - k) * .86, bz = hz + (from[1] - to[1]) * (1 - k) * .86;
      bee.object.position.set(bx, floorAt(bx, bz) + footing(.74), bz); bee.walk = walking; bee.object.rotation.y = ahead + .35 * smooth((u - .7) / .3) * (i - .4);
    });
  }
  function settled() { calm(); hive.dawn = 1; heading = FRONT; Object.assign(titi, still); Object.assign(queen, { rear: .35, bow: 0 }); procession(1, 0); for (const { z } of dreams) z.visible = false; }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { taps.nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    hive.dawn = part(t, S.dawn);
    const asleep = 1 - smooth(span(t, S.wake));
    dreams.forEach(({ z, i }) => { const u = (t * .42 + i / 3) % 1, size = Math.sin(Math.PI * u) * hold(t, [.2, S.snore[1] - .5], .5); z.visible = size > .01; z.position.set(.55 + .5 * u + .1 * Math.sin(t * 2 + i), 2.7 + 1.1 * u, 1.45); z.scale.setScalar(Math.max(.01, size * (.7 + .5 * u))); z.rotation.z = .2 * Math.sin(t * 1.5 + i); });
    const crawl = smooth(part(t, S.crawl)), flight = part(t, S.fly), u = smooth(flight);
    if (t < S.fly[0]) at.set(...L.bed).lerp(way.set(...L.doorstep), crawl); else loop.getPointAt(u, at);
    bibi.object.position.copy(at);
    loop.getTangentAt(u, way);
    const wanted = t < S.fly[0] + .1 ? 0 : u > .9 ? .5 : Math.atan2(way.x, way.z);
    heading = t < .05 ? 0 : turnToward(heading, t > S.wave[0] ? FRONT : t > S.bow[0] - .6 ? 1.05 : wanted, dt, 4.2);
    const up = smooth(span(t, S.stand)), air = hold(t, [S.crawl[0] + .7, S.fly[1] - .1], .45);
    Object.assign(bibi, { sleep: asleep, open: hold(t, S.yawn, .4), nod: -.22 * hold(t, S.yawn, .4), walk: hold(t, S.crawl, .2), flap: air, rear: UPRIGHT * up + .2 * air * (1 - up),
      roll: -.25 * hold(t, [S.fly[0] + .5, S.fly[1] - .9], .6), bow: hold(t, S.bow, .5), wave: hold(t, S.wave, .7) });
    Object.assign(titi, { ...still, sleep: 1 - smooth(span(t, [S.titi[0] - .6, S.titi[0]])), wave: hold(t, [S.titi[0] + .4, S.titi[1] + 1], .7), look: .5 * hold(t, [S.bow[0] - .4, S.bow[1]], .7) });
    Object.assign(queen, { rear: .35 * smooth(span(t, [S.walk[1] - .3, S.walk[1] + .6])), bow: hold(t, [S.bow[0] + .5, S.bow[1] + .1], .5), wave: 0 });
    procession(part(t, S.walk), hold(t, [S.walk[0] + .3, S.walk[1] - .5], .5));
    joy = hold(t, S.wave, .6);
    if (passed(.3)) sound('snore');
    if (passed(1.6)) sound('dawn');
    if (passed(S.yawn[0])) sound('yawn');
    if (passed(S.fly[0] - .2)) sound('takeoff');
    if (passed(S.titi[0] + .5)) sound('hello');
    if (passed(S.fly[1])) { sound('land'); sparkle(L.stage, 0xffe07a); }
    if (passed(S.bow[0])) sound('queen');
    if (passed(S.wave[0])) sound('giggle');
  }

  function work(n, dt) {
    const I = WONDERS[now], [sx, sy, sz] = L.stage;
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'organ') {
      // She conducts with both arms, and the rooms in the wall answer.
      const k = hold(n, I.play, .8); hive.glow = joy = k; bibi.cheer = k; bibi.roll = .12 * k * Math.sin(n * 2.6); bibi.object.position.y = sy + .16 * k * Math.sin(n * 2.6) ** 2; bibi.flap = .5 * k;
      if (wonder.passed(I.play[0])) sound('organ');
      if (wonder.passed(5)) sparkle([sx, sy + 1, sz], 0xffe07a, 18);
    } else if (now === 'sneeze') {
      const gathered = smooth(part(n, I.gather)), after = n - I.sneeze, back = hold(n, [.6, I.sneeze - .25], .8), out = smooth(after / .16) * (1 - smooth((after - .3) / .6));
      bibi.pitch = -.22 * back + .34 * out; bibi.open = Math.max(.6 * back, out); bibi.sleep = Math.max(back * .8, out); bibi.flap = .8 * out; bibi.object.position.y = sy + .2 * out;
      turn = .3 * hold(n, I.shake, .35) * Math.sin((n - I.shake[0]) * 13); bibi.cheer = hold(n, I.laugh, .5); joy = hold(n, [2.6, 6], .6);
      const nose = [sx + .1, sy + .55, sz + .85];
      pollen.mesh.visible = n < I.sneeze + 1.9; dots.mesh.visible = n > I.dusted[0] - .1 && n < I.shake[1] + .4;
      for (let i = 0; i < POLLEN; i++) {
        const a = i * 2.39996, far = 1.5 + 1.4 * chance(i), y = (chance(i + 60) - .5) * 1.9;
        if (after < 0) { const r = far * (1 - .8 * gathered), spin = a + n * 1.1; pollen.put(i, [nose[0] + Math.sin(spin) * r, nose[1] + y * (1 - .75 * gathered), nose[2] + Math.cos(spin) * r * .8 + .15], .075 * smooth(n / .7)); }
        else { const u = Math.min(1, after / 1.8), r = far * .2 + 2.6 * (1 - (1 - u) ** 3) * (.5 + .5 * chance(i + 90)), spin = a + I.sneeze * 1.1; pollen.put(i, [nose[0] + Math.sin(spin) * r, nose[1] + y * .25 + 1.2 * u - 2.6 * u * u, nose[2] + Math.cos(spin) * r * .8 + .15], .075 * (1 - smooth((u - .55) / .45)) + .0001); }
      }
      const stuck = hold(n, I.dusted, .3), flung = smooth((n - I.shake[0]) / 1.1);
      for (let i = 0; i < DOTS; i++) { const high = i % 2 ? .18 : 0, forward = i % 2 ? .46 : 0, r = i % 2 ? .44 : .36, side = i * 2.39996, y = .75 - 1.4 * chance(i + 130), round = Math.sqrt(1 - y * y), away = 1 + 1.6 * flung; dots.put(i, [Math.sin(side) * round * r * away, high + y * r * away, forward + Math.cos(side) * round * r * away], .07 * stuck + .0001); }
      if (wonder.passed(.5)) sound('sniff');
      if (wonder.passed(I.sneeze)) { sound('sneeze'); sparkle(nose, 0xffb0d8, 16); }
      if (wonder.passed(I.shake[0])) sound('shake');
      if (wonder.passed(I.laugh[0])) sound('giggle');
    } else {
      const k = hold(n, I.rise, .9); turn = TAU * 2 * smooth(part(n, I.spin)); bibi.object.position.y = sy + 1.1 * k; bibi.flap = k; bibi.cheer = k; joy = hold(n, [1.2, 5], .8); wings += dt;
      drops.mesh.visible = k > .01;
      for (let i = 0; i < DROPS; i++) { const u = i / DROPS, a = u * TAU * 2.5 + wings * 2.4, r = 1.15 + .3 * Math.sin(u * Math.PI); drops.put(i, [sx + Math.sin(a) * r, sy - .6 + 2.9 * u * k, sz + Math.cos(a) * r], Math.max(.001, (.05 + .08 * Math.sin(Math.PI * u)) * k)); }
      if (wonder.passed(I.rise[0])) sound('whirl');
      if (wonder.passed(2.6)) sparkle([sx, sy + 1.6, sz], 0xffe07a, 20);
      if (wonder.passed(I.rise[1] + .6)) sound('land');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    const nudged = taps.nudge.step(step), cheerful = taps.titi.step(step), royal = taps.queen.step(step), busy = taps.court.step(step);
    if (film.playing) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n, step); else if (n >= 0) calm(); procession(1, 0); }
    passed = () => false;
    const settledNow = !film.playing;
    bibi.object.rotation.y = heading + turn;
    // Taps on top of the story: Bibi wiggles, Titi hops, the queen curtsies, the helpers cheer.
    const told = bibi.look; bibi.look += .3 * nudged * Math.sin(t * 5);
    if (settledNow) {
      titi.cheer = Math.max(joy * .9, cheerful); titi.flap = cheerful;
      queen.bow = .9 * smooth(royal * (.5 + .5 * Math.sin(t * 2.4))); queen.cheer = .55 * royal; queen.flap = .7 * royal; queen.wave = .8 * joy;
    }
    titi.object.position.set(...L.titi); titi.object.position.y += .75 * cheerful * Math.sin(t * 3.2) ** 2; titi.object.rotation.y = .3 + .15 * Math.sin(t * .5) + .5 * cheerful * Math.sin(t * 2);
    helpers.forEach((bee, i) => { const k = Math.max(busy, settledNow ? joy * .6 : 0); bee.flap = k; bee.object.position.y += .6 * k * Math.sin(t * 2.8 + i) ** 2; bee.look = .3 * Math.sin(t * .6 + i * 2); });
    hive.light(rig);
    for (const thing of [hive, bibi, titi, queen, ...helpers, sparkles]) thing.update(step);
    bibi.look = told; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ wonder, hive, bibi, titi, queen, ...helpers, set, ...Object.values(taps)]) thing.reset();
    sparkles.clear(); next = wings = heading = 0; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.morning, tapTargets: [
    { id: 'bibi', object: bibi.object, hit: hits.bibi, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'titi', object: titi.object, hit: hits.titi, onTap: taps.titi.onTap },
    { id: 'queen', object: queen.object, hit: hits.queen, onTap: taps.queen.onTap },
    { id: 'court', object: court, hit: hits.court, onTap: taps.court.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
