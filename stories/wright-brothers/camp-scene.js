import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { BEACH, beachGround, createBeach } from './beach.js';
import { createDot } from './dot.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { GLIDER, createTwistKite } from './twist.js';

// Scene 5, "Camp in the Sand": Kitty Hawk, October 1900. The brothers fly their glider like a
// kite, each on two ropes, and young Tom Tate goes up on it. Then a gust comes: hold on
// tight! Every other tap on Wilbur calls the gust again.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const CAMP_LAYOUT = Object.freeze({
  wilbur: at(-2.35, 1, 1.75), orville: at(2.35, 1, -1.75), bill: at(4.1, .35, -1.1),
  addie: at(BEACH.sewing[0] - .72 * Math.sin(BEACH.sewing[2]), BEACH.sewing[1] - .72 * Math.cos(BEACH.sewing[2]), BEACH.sewing[2]), irene: at(3, 3.95, .9), pauline: at(4.95, 3.55, -1.2), surfman: at(4.5, -7.1, -.2),
});
const L = CAMP_LAYOUT;
export const CAMP_STEPS = Object.freeze({ launch: [3.4, 6], gust: [7.4, 9.8], cheer: [9.4, 11.6], settle: 13 });
const S = CAMP_STEPS;
/** The middle of the glider: on the sand, in the air, and in the gust. */
export const GLIDER_SPOTS = Object.freeze({ sand: Object.freeze([0, .72, -1.5]), air: Object.freeze([0, 3.15, -2]), gust: Object.freeze([0, 4.75, -2.7]) });
const G = GLIDER_SPOTS;
export const campGround = (x, z) => Math.max(beachGround(x, z), ...Object.entries(L).map(([id, spot]) => (Math.hypot(x - spot.x, z - spot.z) < .6 ? ['irene', 'pauline'].includes(id) ? 1.6 : 2.4 : 0)));
export const CAMP_POSE = Object.freeze({ position: Object.freeze([.5, 2.9, 7.4]), target: Object.freeze([0, 2.3, -.3]), lookUpLimit: 55, orbitGround: campGround });
export const CAMP_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3.6, 1.7, -3], angle: .5, distance: 6.2, height: 1 }, // the tent by the sea
    { t: 2.8, look: [0, 1.1, -1.2], angle: -.12, distance: 5.4, height: .9 }, // Tom lies ready
    { t: 5.2, look: [0, 2.1, -1.2], angle: .1, distance: 7.6, height: -.3 }, // up...
    { t: 8.4, look: [0, 3.3, -1.7], angle: -.1, distance: 8.2, height: -1.3 }, // hold on tight!
    { t: 11.4, look: [0, 2.3, -.5], angle: .05, distance: 7.6, height: .4 },
  ],
});
export const GUST = Object.freeze({ blow: [.6, 4], cheer: [2.4, 4.8], end: 6.4 });
export const GUST_CINEMATIC = Object.freeze({ duration: 6.6, fromPose: true, absolute: true,
  keys: [{ t: 1.6, look: [0, 3.2, -1.7], angle: -.1, distance: 8.2, height: -1.2 }, { t: 4.2, look: [0, 3.1, -1.6], angle: .1, distance: 8.1, height: -1 }] });

export function createCampScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'camp'), ...CAMP_POSE, renderScene: scene, intro: CAMP_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x9cd0ec, fog: [55, 130], fogColor: 0xf6dccc, hemisphere: [0xfff6ee, 0xc0a878, 2.1], sun: { color: 0xffe6c4, intensity: 2.1, position: [7, 9, 8] } });
  const beach = createBeach(THREE, scene, kit, { sound });
  const person = (who, look, options) => createPerson(THREE, scene, kit, look, { ...L[who], id: who, sound, ...options });
  const wilbur = person('wilbur', 'camper'), orville = person('orville', 'mate'), bill = person('bill', 'bill'), addie = person('addie', 'addie', { sitting: true }), irene = person('irene', 'irene'), pauline = person('pauline', 'pauline'), surfman = person('surfman', 'surfman');
  const stool = addGroup(THREE, scene, 'Stool', L.addie.x, 0, L.addie.z, L.addie.yaw); kit.mesh(kit.box, kit.matte(0x8a6a4a), 0, .42, -.08, .6, .08, .5, stool); for (const x of [-.24, .24]) for (const z of [-.28, .12]) kit.mesh(kit.box, kit.matte(0x6a4e36), x, .2, z, .07, .4, .07, stool);
  const glider = createTwistKite(THREE, scene, kit, { id: 'glider', name: 'Glider', size: GLIDER, sound });
  const place = addGroup(THREE, glider.object, 'Tom’s place', 0, -GLIDER.gap / 2 + .03, -.88), tom = createPerson(THREE, place, kit, 'tate', { id: 'tom', lying: true, sound });
  const everyone = [wilbur, orville, tom, bill, addie, irene, pauline, surfman], haulers = [wilbur, orville];
  const [tx, tz, tyaw] = BEACH.tent, perch = [tx + 1.75 * Math.sin(tyaw), 2.56, tz + 1.75 * Math.cos(tyaw)], dot = createDot(THREE, scene, kit, { x: perch[0], y: perch[1], z: perch[2], yaw: .4, sound });
  const ends = Array.from({ length: 4 }, () => new THREE.Vector3()), left = new THREE.Vector3(), right = new THREE.Vector3(), spot = [0, 0, 0];
  for (const who of haulers) { const coil = addGroup(THREE, scene, 'Rope coil', L[who.id].x * 1.22, .04, L[who.id].z + .2); for (let i = 0; i < 3; i++) kit.mesh(new THREE.TorusGeometry(.26 - i * .03, .03, 5, 18).rotateX(Math.PI / 2), kit.matte(0xe0c48c), .02 * i, i * .05, 0, 1, 1, 1, coil); }
  const sparkles = createSparkles(THREE, scene, { count: 70, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = ([x, y, z], tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const gust = createActionClock(GUST.end, { onEnd: calm });
  const story = createStoryTap({ plan: GUST_CINEMATIC, ready: () => clock.settled && !gust.active && !wilbur.busy, playing: () => gust.active, start: () => gust.start(), react: () => wilbur.onTap() });
  let time = 0, up = 0, high = 0, soar = 0;

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of haulers) who.travel.haul = .55;
    addie.travel.carry = .5; high = beach.air.gust = 0;
    if (clock.settled) up = soar = 1;
  }
  /** The gust: the glider climbs, the brothers lean back and slide a little over the sand. */
  function blow(n, window, cheer) {
    high = hold(n, window, 1.1); beach.air.gust = hold(n, [window[0] - .3, window[1]], .9);
    for (const who of haulers) { const spot = L[who.id], slide = .5 * high; Object.assign(who.travel, { weight: 1, x: spot.x - Math.sign(spot.x) * slide, z: spot.z - .15 * high, yaw: spot.yaw, haul: .55 + .45 * high }); }
    tom.travel.wave = hold(n, cheer, .8); bill.travel.wave = hold(n, [cheer[0] + .2, cheer[1]], .8); addie.travel.gaze = hold(n, window, .8); addie.travel.wave = hold(n, cheer, .8); addie.travel.carry = .5 * (1 - addie.travel.wave);
    irene.travel.hop = hold(n, cheer, .6); pauline.travel.hop = hold(n, [cheer[0] + .3, cheer[1]], .6); surfman.travel.wave = hold(n, cheer, .8);
  }
  function opening(t) {
    blow(t, S.gust, S.cheer);
    up = smooth(span(t, S.launch)); soar = smooth(span(t, [4, 6]));
    for (const who of haulers) { who.travel.haul = Math.max(who.travel.haul * smooth(span(t, [1.6, 3])), .25); who.travel.gaze = hold(t, [4.6, 11.8], .9) * .6; }
    for (const who of [bill, irene, pauline]) who.travel.gaze = hold(t, [4.2, 9], .8);
    if (clock.passed(.1)) sound('surf');
    if (clock.passed(.7)) sound('gull');
    if (clock.passed(1.6)) sound('canvas');
    if (clock.passed(2.7)) sound('hello');
    if (clock.passed(S.launch[0])) { sound('rope'); sparkle([0, .4, -1.2], 0xfff0c0, 12); }
    if (clock.passed(S.launch[0] + .7)) sound('kite');
    if (clock.passed(S.gust[0] - .2)) sound('whoosh');
    if (clock.passed(S.gust[0] + 1)) sound('rope');
    if (clock.passed(S.cheer[0] + .2)) { sound('giggle'); sparkle(G.gust, 0xfff0a0, 14); }
  }
  function play(n) {
    if (!gust.active) return;
    blow(n, GUST.blow, GUST.cheer);
    if (gust.passed(.3)) sound('whoosh');
    if (gust.passed(1.4)) sound('rope');
    if (gust.passed(2.7)) { sound('giggle'); sparkle(G.gust, 0xfff0a0, 14); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    time += step;
    if (!clock.settled) opening(t); else play(gust.update(step));
    for (const thing of [wilbur, orville, bill, addie, irene, pauline, surfman, beach]) thing.update(step);
    // Two ropes run from each brother's hands to his end of the wings.
    haulers.forEach((who, i) => { who.object.updateWorldMatrix(true, true); who.joint('leftWrist').getWorldPosition(left); who.joint('rightWrist').getWorldPosition(right); ends[i * 2].copy(left).add(right).multiplyScalar(.5); ends[i * 2 + 1].copy(ends[i * 2]); ends[i * 2].y += .05; ends[i * 2 + 1].y -= .05; });
    for (let i = 0; i < 3; i++) { spot[i] = G.sand[i] + (G.air[i] - G.sand[i]) * up; spot[i] += (G.gust[i] - spot[i]) * high; }
    const sway = up * (.1 + .3 * high) * Math.sin(time * 1.5); spot[0] += sway * 1.1;
    glider.update(step, { at: spot, yaw: 0, twist: sway, flying: up, ends }); tom.update(step);
    const k = soar, a = time * .8; dot.fly = k > .02 ? 1 : 0;
    dot.object.position.set(perch[0] + (spot[0] + 1.5 * Math.sin(a) - perch[0]) * k, perch[1] + (spot[1] + 1.25 + .15 * Math.sin(time * 1.9) - perch[1]) * k, perch[2] + (spot[2] + .9 + .3 * Math.cos(a) - perch[2]) * k); dot.object.rotation.y = .4 * (1 - k) + .5 * k * Math.cos(a); dot.update(step); sparkles.update(step);
  }
  function reset() {
    for (const thing of [clock, gust, story, ...everyone, beach, glider, dot]) thing.reset();
    sparkles.clear(); time = up = high = soar = 0; calm(); update(0);
  }
  reset();
  for (const who of everyone) mergeColoredParts(THREE, who.object);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.camp, tapTargets: [
    { ...targetOf(wilbur), cinematic: story.cinematic, onTap: story.onTap },
    ...[...everyone.slice(1), glider, dot, ...beach.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
