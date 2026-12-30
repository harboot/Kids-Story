import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createDanceFilm } from './dance-watch.js';
import { BIBI, TITI, createBee, crowdBeeShape, footing } from './bee.js';
import { bibiPose } from './camera.js';
import { STAGE, WINDOW, createDanceHall, danceGround } from './dancehall.js';
import { addDanceFriends } from './dance-friends.js';
import { RAINBOW, domePoint } from './hive.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPath, glide } from './path.js';
import { TAU, chance, createInstances, createPropSet, createReaction, lambert } from './props.js';

// Scene 5, "The Bee Dance": Bibi comes home at sunset and dances the waggle dance on a stage
// of honey tiles: straight on with a wiggle, round to the right, straight on, round to the
// left. A small sun, a path of dots and a flower light up over her head, and her sisters fly
// off to find it. Every tap on her is the next wonder: a ring dance with four sisters, a meadow
// that grows on the stage, and a great honey ball that throws light on the walls.
const UPRIGHT = .8, LOW = .2, FRONT = .12, H = STAGE.height, HOME = 5.1, FIFTH = TAU / 5;
export const DANCE_LAYOUT = Object.freeze({ stand: Object.freeze([0, H + footing(1, UPRIGHT), 0]), titi: Object.freeze([-2.9, H + footing(TITI.size, UPRIGHT), 1.15]), sisters: Object.freeze([1, 2, 3, 4].map(i => -i * FIFTH)) });
const L = DANCE_LAYOUT;
export const DANCE_STEPS = Object.freeze({ fly: [.1, 3], down: [3.1, 3.7], dance: [3.5, 9.7], map: [5.4, 10.6], rise: [9.7, 10.3], cheer: [10.2, 12.9], leave: [9.4, 13.4], settle: 13.9 });
const S = DANCE_STEPS;
const [wx, wy, wz] = WINDOW.center, COMES = createPath([[wx * 1.05, wy + .3, wz * 1.05], [wx * .62, wy + .4, wz * .62], [2.2, 5.4, -4.4], [1.6, 3.8, -.9], L.stand]), LEAVE = createPath([[4, 4.6, -4], [3, 6.6, -8], [wx * .7, wy + .8, wz * .7], [wx, wy, wz], [wx * 1.6, wy + 1.5, wz * 1.6]]);
const LOOP = [[0, .8], [.45, 1.4], [1.15, .95], [1.37, 0], [1.12, -.95], [.42, -1.4], [0, -.8]], EIGHT = createPath([[0, 0], ...LOOP, [0, 0], ...LOOP.map(([x, z]) => [-x, z]), [0, 0]].map(([x, z]) => [x, 0, z]));
/** How much she waggles at the share `u` of the figure eight: only where it goes straight on. */
const straight = u => { const [x, , z] = EIGHT.at(u); return smooth(1 - Math.abs(x) / .3) * smooth((1.35 - Math.abs(z)) / .4); };
export { danceGround };
export const DANCE_POSE = bibiPose(L.stand, { orbitGround: danceGround });
export const DANCE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.8, 4.6, -3], angle: .3, distance: 6.8, height: .8 }, // the hall at sunset, full of guests
    { t: 2.8, look: [.2, 2.9, -.4], angle: .3, distance: 6, height: 1.1 }, // Bibi is home
    { t: 5, look: [0, 2.1, 0], angle: .25, distance: 4.9, height: 1.9 }, // wiggle, waggle
    { t: 7.6, look: [0, 2.5, 0], angle: -.3, distance: 5.2, height: 1.7 }, // the way to the flowers
    { t: 9.6, look: [0, 2.7, 0], angle: -.1, distance: 5.4, height: 1.1 },
    { t: 11.4, look: [-.4, 3.1, -1], angle: .2, distance: 6.4, height: .6 }, // off they fly
    { t: 12.8, look: [0, 2.4, -.2], angle: .13, distance: 5.5, height: .75 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['ring', 'meadow', 'ball']),
  ring: Object.freeze({ end: 7.6, out: [.3, 1.6], round: [1.2, 6], home: [5.9, 7.2], radius: 2.15 }),
  meadow: Object.freeze({ end: 7.2, grow: [.4, 5.8], sun: [.8, 6] }),
  ball: Object.freeze({ end: 7.4, down: [.1, 5.9], hops: Object.freeze([1.4, 2.8, 4.2]), hop: 1.2, height: H + 4.6 }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  ring: view(7.8, { t: 1.6, look: [0, 2, 0], angle: .1, distance: 6, height: 2.6 }, { t: 5.6, look: [0, 2, 0], angle: -.3, distance: 6, height: 2.6 }),
  meadow: view(7.4, { t: 1.6, look: [0, 2.6, 0], angle: .35, distance: 5.6, height: 1 }, { t: 5.4, look: [0, 2.6, 0], angle: -.2, distance: 5.6, height: 1.2 }),
  ball: view(7.6, { t: 1.6, look: [0, 4.1, -.6], angle: -.25, distance: 6.6, height: -.2 }, { t: 5.2, look: [0, 4.1, -.6], angle: .3, distance: 6.6, height: 0 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const DOTS = 9, SCOUTS = 5, FLOWERS = 26, LIGHTS = 70;

export function createDanceScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'dance'), ...DANCE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), { mesh, round } = kit;
  setupSceneLighting(THREE, scene, { sky: 0x8a4a4a, fog: [22, 70], hemisphere: [0xffe0c0, 0x8a5a70, 2.3], sun: { color: 0xffc890, intensity: 2, position: [4, 10, 7] } });
  const sound = createStorySound(audio), hall = createDanceHall(THREE, scene, kit), set = createPropSet(THREE, scene, sound);
  addDanceFriends(THREE, set, kit, hall);
  const bibi = createBee(THREE, scene, kit, { ...BIBI, dusty: true }), titi = createBee(THREE, scene, kit, TITI), troupe = addGroup(THREE, scene, 'Sisters');
  const sisters = L.sisters.map((a, i) => { const bee = createBee(THREE, troupe, kit, { name: 'Sister bee', size: .78, colors: { fur: [0xffcc48, 0xf8b838, 0xffd870, 0xffc258][i], collar: [0xffc0d8, 0xc0e8ff, 0xd0f0b8, 0xe0ccff][i] } }), touch = mesh(new THREE.SphereGeometry(1.2, 7, 5), new THREE.MeshBasicMaterial({ visible: false }), 0, 0, 0, 1, 1, 1, bee.object); touch.name = 'Sister touch area'; return { bee, a, i }; });
  const hits = { bibi: createHitBox(THREE, bibi.object, { radius: 1.05, y: .1, name: 'Bibi hit area' }), titi: createHitBox(THREE, titi.object, { radius: 1, name: 'Titi hit area' }) };
  const taps = { nudge: createReaction(() => sound('giggle'), { duration: 1.8 }), titi: createReaction(() => sound('waggle')), sisters: createReaction(() => sound('buzz')) };

  // What the dance tells: the sun, a path of golden dots, and the flower at its end.
  const story3 = addGroup(THREE, scene, 'Dance message', 0, H + 2.75, 0), sun = addGroup(THREE, story3, 'Little sun', -1.5, .15, 0), flower = addGroup(THREE, story3, 'Far flower', 1.5, .1, 0), light = tint => lambert(THREE, tint, { emissive: tint, emissiveIntensity: .45 });
  mesh(round, light(0xffd23c), 0, 0, 0, .3, .3, .3, sun); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(round, light(0xffa82e), Math.sin(a) * .46, Math.cos(a) * .46, 0, .06, .13, .05, sun).rotation.z = -a; } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, light(0xff7ab0), Math.sin(a) * .27, Math.cos(a) * .27, 0, .18, .18, .09, flower); } mesh(round, light(0xffd23c), 0, 0, .06, .16, .16, .12, flower);
  const dots = createInstances(THREE, story3, 'Way of dots', new THREE.IcosahedronGeometry(1, 1), light(0xffe27a), DOTS), scouts = createInstances(THREE, scene, 'Scouts', crowdBeeShape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), SCOUTS);
  // The meadow that grows on the stage, with its own sun.
  const grown = addGroup(THREE, scene, 'Stage meadow'), beds = Array.from({ length: FLOWERS }, (_, i) => { const a = i * 2.39996 + .4, r = 1.25 + 1.95 * Math.sqrt((i + .5) / FLOWERS); return [Math.sin(a) * r, Math.cos(a) * r, .45 + .75 * chance(i + 3), i]; }).filter(([x, z]) => Math.hypot(x - L.titi[0], z - L.titi[2]) > .95), N = beds.length;
  const stems = createInstances(THREE, grown, 'Stage stems', new THREE.CylinderGeometry(.04, .055, 1, 5).translate(0, .5, 0), lambert(THREE, 0x5aaa44), N), petals = createInstances(THREE, grown, 'Stage petals', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), N * 7), grass = createInstances(THREE, grown, 'Stage grass', new THREE.ConeGeometry(.07, 1, 3).translate(0, .5, 0), lambert(THREE, 0x72bc50), N * 4), rising = mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: 0xffdc5a }), 0, 0, 0, .45, .45, .45, grown); rising.name = 'Meadow sun'; beds.forEach(([, , , n], i) => { for (let k = 0; k < 7; k++) petals.color(i * 7 + k, k === 6 ? 0xffd23c : [0xff7ab0, 0xffffff, 0xb48af4, 0xff9a4a, 0x7ab4ff][n % 5]); });
  // The honey ball on its rope, and its spots of light on the walls.
  const ball = addGroup(THREE, scene, 'Honey ball'), globe = addGroup(THREE, ball, 'Honey globe'); mesh(new THREE.IcosahedronGeometry(.95, 1), lambert(THREE, 0xffc23c, { emissive: 0x7a4200 }), 0, 0, 0, 1, 1, 1, globe); for (let i = 0; i < 30; i++) { const y = 1 - 2 * (i + .5) / 30, a = i * 2.39996, r = Math.sqrt(1 - y * y); mesh(round, light(RAINBOW[i % 6]), Math.sin(a) * r * .9, y * .9, Math.cos(a) * r * .9, .15, .15, .15, globe); } mesh(new THREE.CylinderGeometry(.03, .03, 12, 5).translate(0, 6, 0), kit.matte(0xf8d27c), 0, .9, 0, 1, 1, 1, ball);
  const spots = createInstances(THREE, scene, 'Spots of light', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), LIGHTS); for (let i = 0; i < LIGHTS; i++) spots.color(i, RAINBOW[i % 6]);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spark = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spark, { x, y, z }); sparkles.emit(spark, { amount, spread: 1.4, tint }); };

  let heading = 0, next = 0, now = WONDERS.order[0], joy = 0, turn = 0, wiggle = 0, spin = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createDanceFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const still = Object.freeze({ rear: UPRIGHT, flap: 0, walk: 0, sleep: 0, open: 0, pollen: .6, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 });
  /** Sister `i` at the share `k` of her way from her place by the stage to the ring, turned by `a`. */
  function seat({ bee, a: own, i }, k, a, hop) { const s = smooth(k), b = own + a, r = HOME + (WONDERS.ring.radius - HOME) * s; bee.object.position.set(Math.sin(b) * r, H * smooth(k * 1.5) + footing(.78, bee.rear) + .8 * Math.sin(Math.PI * k) + hop, Math.cos(b) * r); bee.object.rotation.y = b + Math.PI - Math.PI / 2 * s + .1 * Math.sin(i * 2) * (1 - s); }
  function calm() { joy = turn = hall.disco = 0; Object.assign(bibi, still); bibi.object.position.set(...L.stand); for (const node of [story3, grown, ball, spots.mesh, scouts.mesh]) node.visible = false; for (const one of sisters) { Object.assign(one.bee, still, { rear: .7 }); seat(one, 0, 0, 0); } }
  function settled() { calm(); heading = FRONT; Object.assign(titi, still); }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { taps.nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    const u = glide(part(t, S.dance), .08), dancing = t > S.dance[0] && t < S.dance[1], k = straight(u) * hold(t, [S.dance[0], S.dance[1] - .4], .4), low = smooth(part(t, S.down)) * (1 - smooth(part(t, S.rise)));
    Object.assign(bibi, still, { rear: t < S.fly[1] ? .2 + (UPRIGHT - .2) * smooth(part(t, [S.fly[1] - .7, S.fly[1]])) : UPRIGHT + (LOW - UPRIGHT) * low, flap: Math.max(1 - smooth(span(t, [S.fly[1], S.fly[1] + .4])), .35 * k), walk: hold(t, [S.dance[0], S.dance[1] - .4], .4), cheer: hold(t, S.cheer, .5) });
    if (t < S.dance[0]) { const v = glide(span(t, S.fly)); bibi.object.position.set(...COMES.at(v)); const wanted = v > .94 ? 0 : COMES.yaw(v); heading = t < .05 ? wanted : turnToward(heading, wanted, dt, 4.6); }
    else { const [x, , z] = EIGHT.at(u); bibi.object.position.set(x, L.stand[1], z); heading = dancing ? turnToward(heading, EIGHT.yaw(u), dt, 6.5) : turnToward(heading, FRONT, dt, 3); hall.warm(x, z); }
    if (t > S.down[0]) bibi.object.position.y = H + footing(1, bibi.rear) + .3 * hold(t, S.cheer, .5) * Math.sin(t * 5) ** 2;
    wiggle += dt * 13; turn = .2 * k * Math.sin(wiggle); bibi.roll = .22 * k * Math.sin(wiggle + .8);
    // The message over her head: first the sun, then dot by dot the way, then the flower.
    const told = part(t, [S.map[0] + .5, S.map[0] + 2.4]), away = 1 - smooth(part(t, [S.map[1] - .7, S.map[1]])), shown = smooth(part(t, [S.map[0], S.map[0] + .6])) * away; story3.visible = shown > .01; sun.scale.setScalar(Math.max(.001, shown)); sun.rotation.z = t * .6; flower.scale.setScalar(Math.max(.001, smooth((told - .85) / .15) * away * (1 + .12 * Math.sin(t * 5)))); flower.rotation.z = .3 * Math.sin(t * 1.5);
    for (let i = 0; i < DOTS; i++) { const v = (i + 1) / (DOTS + 1); dots.put(i, [-1.2 + 2.4 * v, .13 + .28 * Math.sin(Math.PI * v) + .03 * Math.sin(t * 4 - i), 0], Math.max(.001, .065 * smooth((told * 1.15 - v) / .1) * away)); }
    scouts.mesh.visible = t > S.leave[0] && t < S.leave[1]; for (let i = 0; i < SCOUTS; i++) { const v = part(t, [S.leave[0] + i * .3, S.leave[1] - 1.2 + i * .3]), [x, y, z] = LEAVE.at(v), side = .8 * (i % 2 ? 1 : -1) * Math.sin(Math.PI * v); scouts.put(i, [x + side, y + .3 * Math.sin(t * 4 + i), z], .95 * smooth(v / .12) + .001, [-Math.PI / 2, LEAVE.yaw(v) + Math.PI, 0]); }
    joy = Math.max(hold(t, S.cheer, .6), .25 * hold(t, [S.dance[0], S.dance[1]], .8)); const copy = hold(t, [S.dance[0] + 1, S.dance[1]], .8);
    Object.assign(titi, still, { roll: .2 * copy * Math.sin(t * 8), walk: copy, wave: hold(t, [.8, 2.4], .7), cheer: hold(t, S.cheer, .6) });
    if (passed(.2)) sound('takeoff'); if (passed(S.fly[1])) { sound('land'); sparkle(L.stand, 0xffe07a); } for (const at of [S.dance[0] + .1, S.dance[0] + 2.6, S.dance[0] + 5]) if (passed(at)) sound('waggle'); if (passed(S.map[0] + .4)) sound('chime'); if (passed(S.cheer[0])) sound('cheer'); if (passed(S.leave[0] + .5)) sound('takeoff');
  }

  function work(n, dt) {
    const I = WONDERS[now], [sx, sy, sz] = L.stand;
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'ring') {
      // Bibi goes to the front of the ring and her sisters hop up behind her: once round.
      const k = part(n, I.out) * (1 - part(n, I.home)), out = smooth(k), a = TAU * smooth(part(n, I.round)), r = I.radius * out, hop = q => .22 * out * Math.sin(n * 4.5 + q) ** 2, x = Math.sin(a) * r, z = Math.cos(a) * r;
      bibi.object.position.set(x, sy + hop(0), z); bibi.cheer = .9 * out; bibi.walk = out; bibi.roll = .14 * out * Math.sin(n * 4.5); turn = a + (Math.PI / 2 - FRONT) * hold(n, [I.round[0], I.round[1] - .3], .6); joy = out; hall.warm(x, z, .9);
      for (const one of sisters) { Object.assign(one.bee, { cheer: .8 * out, walk: out, flap: Math.sin(Math.PI * k), roll: .14 * out * Math.sin(n * 4.5 + one.i + 1) }); seat(one, k, a, hop(one.i + 1)); }
      if (wonder.passed(I.out[0])) sound('buzz'); if (wonder.passed(I.round[0] + .3)) sound('ride'); if (wonder.passed(I.round[0] + 2.6)) sound('waggle'); if (wonder.passed(I.home[1])) sound('cheer');
    } else if (now === 'meadow') {
      // The stage turns green: flowers grow out from her feet, and a little sun goes over.
      const far = i => Math.hypot(beds[i][0], beds[i][1]), big = i => smooth((n - I.grow[0] - (far(i) - 1.1) * .7) / .9) * (1 - smooth((n - I.grow[1] + .3 - (3.2 - far(i)) * .12) / .9)); grown.visible = true;
      beds.forEach(([x, z, h, m], i) => { const g = big(i), lean = .1 * Math.sin(n * 2 + m), top = [x + lean * h, H + h * g, z]; stems.put(i, [x, H, z], [1, Math.max(.001, h * g), 1], [0, 0, -lean]); for (let p = 0; p < 7; p++) { const b = p / 6 * TAU + m + n * .3, s = p === 6 ? .1 : .13, r = p === 6 ? 0 : .17; petals.put(i * 7 + p, [top[0] + Math.sin(b) * r * g, top[1] + (p === 6 ? .05 : 0) * g, top[2] + Math.cos(b) * r * g], Math.max(.001, s * g)); } for (let p = 0; p < 4; p++) { const b = p * 1.7 + m; grass.put(i * 4 + p, [x + Math.sin(b) * .24, H, z + Math.cos(b) * .24], [1, Math.max(.001, (.25 + .2 * chance(m * 4 + p)) * g), 1], [.2 * Math.sin(b), 0, .2 * Math.cos(b)]); } });
      const day = part(n, I.sun), arc = Math.PI * smooth(day), k = hold(n, [.3, 5.9], .7); rising.position.set(-2.6 * Math.cos(arc), H + .9 + 2.1 * Math.sin(arc), -.7); rising.scale.setScalar(Math.max(.001, .42 * Math.min(1, 6 * day, 6 * (1 - day))));
      bibi.wave = k; bibi.cheer = hold(n, [2, 5.2], .8); bibi.object.position.y = sy + .3 * k * Math.sin(n * 3) ** 2; turn = .6 * k * Math.sin(n * 1.1); bibi.nod = -.15 * k; joy = .8 * k; hall.warm(0, 0, 3 * k + .1);
      if (wonder.passed(I.grow[0])) sound('sprout'); if (wonder.passed(2.6)) sparkle([0, sy + 1.4, 0], 0xffb8d8, 22); if (wonder.passed(3.4)) sound('chirps');
    } else {
      const k = hold(n, I.down, 1.2); spin += dt * 1.2; ball.visible = k > .005; ball.position.set(0, I.height + 9 * (1 - k), 0); globe.rotation.y = spin; hall.disco = k; joy = k; spots.mesh.visible = k > .02;
      for (let i = 0; i < LIGHTS; i++) spots.put(i, domePoint(i * 2.39996 + spin * .5, .22 + 1.05 * chance(i + 5), 1), Math.max(.001, k * (.16 + .16 * chance(i + 50)) * (.7 + .3 * Math.sin(n * 5 + i))));
      let up = 0, round1 = 0; for (const start of I.hops) { const v = part(n, [start, start + I.hop]); up += Math.sin(Math.PI * v); round1 += smooth(v); } bibi.object.position.y = sy + .75 * up; bibi.cheer = k; bibi.flap = .5 * Math.min(1, up); bibi.roll = .1 * k * Math.sin(n * 4.5); turn = TAU * round1;
      if (wonder.passed(I.down[0] + .3)) sound('mirror'); for (const start of I.hops) if (wonder.passed(start)) sound('boing'); if (wonder.passed(5.4)) { sound('cheer'); sparkle([sx, sy + 1.2, sz], 0xffe07a, 24); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), nudged = taps.nudge.step(step), cheerful = taps.titi.step(step), busy = taps.sisters.step(step), rest = () => !film.playing && !(wonder.active && now === 'ring');
    if (film.playing) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n, step); else if (n >= 0) calm(); }
    passed = () => false;
    bibi.object.rotation.y = heading + turn;
    const told = bibi.look; bibi.look += .3 * nudged * Math.sin(t * 5);
    for (const { bee, i } of sisters) bee.look = .15 * Math.sin(t * .7 + i); // also in the ring dance, so no head snaps when it ends
    if (!(wonder.active && now === 'ring')) for (const one of sisters) { const k = Math.max(busy, .8 * joy); Object.assign(one.bee, { rear: .7, cheer: k, flap: .6 * busy, roll: .1 * k * Math.sin(t * 4 + one.i) }); seat(one, 0, 0, .55 * k * Math.sin(t * 3.4 + one.i) ** 2); }
    // Titi copies the dance; when the ring comes round, she flies up out of the way.
    const away = !film.playing && wonder.active && now === 'ring' ? hold(wonder.t, [.1, WONDERS.ring.home[1] - .7], .9) : 0, [x, y, z] = L.titi;
    if (rest()) { titi.cheer = Math.max(.8 * joy, .5 * cheerful); titi.roll = .24 * cheerful * Math.sin(t * 8); titi.walk = cheerful; titi.flap = 0; } else if (away || !film.playing) { titi.cheer = .8 * joy; titi.flap = away; titi.roll = titi.walk = 0; }
    titi.object.position.set(x - 1.5 * away, y + 2.1 * away + (joy > .3 && !away ? .3 * joy * Math.sin(t * 3.6) ** 2 : 0), z + .5 * away); titi.object.rotation.y = .75 + .5 * cheerful * Math.sin(t * 2);
    hall.cheer = Math.max(hall.cheer - step, Math.min(joy, hall.cheer + step * 1.6));
    for (const thing of [hall, bibi, titi, sparkles]) thing.update(step); for (const { bee } of sisters) bee.update(step);
    bibi.look = told; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ wonder, hall, bibi, titi, set, ...Object.values(taps)]) thing.reset(); for (const { bee } of sisters) bee.reset();
    sparkles.clear(); next = heading = wiggle = spin = 0; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.dance, tapTargets: [
    { id: 'bibi', object: bibi.object, hit: hits.bibi, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'titi', object: titi.object, hit: hits.titi, onTap: taps.titi.onTap }, { id: 'sisters', object: troupe, onTap: taps.sisters.onTap },
    ...set.targets.map(one => (one.id === 'lanterns' ? { id: one.id, object: one.object, onTap: one.onTap } : one)),
  ].map(toTapTarget) }), watch: film };
}
