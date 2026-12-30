import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { createHigherFilm } from './higher-watch.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { createDot } from './dot.js';
import { createFlyer } from './flyer.js';
import { createFlyingToy } from './flying-toy.js';
import { createKite } from './kite.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { createSky } from './sky.js';
import { GLIDER, createTwistKite } from './twist.js';

// Scene 10, "Higher, Orville!": 25 May 1910, high over a village, a river and a railway. Father, 81, rides beside Orville and calls for
// more height, while Wilbur and Katharine wave from the field. In the evening sky float the
// things it all began with: the toy, a kite and the glider. Every other tap on Father: higher!
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const HIGHER_LAYOUT = Object.freeze({ wilbur: at(-4.4, -.4, .4), katharine: at(4.4, -.4, -.4), girl: at(5.8, -2.2, -.5), ben: at(-5.8, -2.2, .5) });
const L = HIGHER_LAYOUT;
export const HIGHER_STEPS = Object.freeze({ climb: [1.6, 6], call: [5.6, 8.6], more: [6.4, 9.4], cheer: [8.4, 11.4], settle: 13.4 });
const S = HIGHER_STEPS;
/** How high the middle of the wings is: low at first, up, and higher still when Father calls. */
export const HEIGHTS = Object.freeze({ low: 2, up: 7.8, higher: 9.4, boost: 2.2 });
export const higherGround = (x, z) => Math.max(0, ...Object.values(L).map(spot => (Math.hypot(x - spot.x, z - spot.z) < .6 ? 2.4 : 0)));
export const HIGHER_POSE = Object.freeze({ position: Object.freeze([1, 14, 12]), target: Object.freeze([0, 8.4, 0]), lookUpLimit: 55, orbitGround: higherGround });
export const HIGHER = Object.freeze({ up: [.5, 4], cheer: [2, 4.6], end: 6.2 });
export const HIGHER_CINEMATIC = Object.freeze({ duration: 6.4, fromPose: true, absolute: true,
  keys: [{ t: 1.6, look: [.2, 10.6, .6], angle: .05, distance: 7.5, height: .4 }, { t: 4, look: [0, 10, -1], angle: -.12, distance: 11.5, height: 4 }] });

export function createHigherScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'higher'), ...HIGHER_POSE, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio), { mesh, box, matte } = kit;
  setupSceneLighting(THREE, scene, { sky: 0xf0a088, fog: [60, 130], fogColor: 0xf8b890, hemisphere: [0xffe8e0, 0x9a8868, 2.1], sun: { color: 0xffc888, intensity: 2.2, position: [-7, 8, 9] } });
  const sky = createSky(THREE, scene, kit, { sound });
  const flyer = createFlyer(THREE, scene, kit, { sound, front: false });
  // Two seats at the front edge of the lower wing.
  for (const x of [-.55, .55]) { mesh(box, matte(0x8a6a4a), x, -.55, .85, .62, .08, .4, flyer.object); mesh(box, matte(0x8a6a4a), x, -.3, .66, .62, .46, .05, flyer.object); }
  const rider = (who, look, x) => createPerson(THREE, addGroup(THREE, flyer.object, `${who} seat`, x, -1.04, 1.02), kit, look, { id: who, sitting: true, sound });
  const orville = rider('orville', 'pilot', -.55), father = rider('father', 'elder', .55);
  const person = (who, look) => createPerson(THREE, scene, kit, look, { ...L[who], id: who, sound });
  const wilbur = person('wilbur', 'camper'), katharine = person('katharine', 'student'), girl = person('girl', 'girl'), ben = person('ben', 'ben');
  const everyone = [father, orville, wilbur, katharine, girl, ben];
  // The things it all began with, floating in the evening.
  const shelf = addGroup(THREE, scene, 'Toy in the sky'); shelf.scale.setScalar(1.7);
  const toy = createFlyingToy(THREE, shelf, kit, { at: [-2.6, 3.4, -1.6], sound });
  const kite = createKite(THREE, scene, kit, { id: 'kite', name: 'Kite', paper: 'sun', size: 1.2, sound });
  const glider = createTwistKite(THREE, scene, kit, { id: 'glider', name: 'Glider', size: GLIDER, sound });
  const dot = createDot(THREE, scene, kit, { x: 4, y: 8.4, z: .5, yaw: -.4, sound });
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.6, tint });

  let storyTime = 0, passed = () => false;
  const film = createHigherFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const boost = createActionClock(HIGHER.end, { onEnd: calm });
  const story = createStoryTap({ plan: HIGHER_CINEMATIC, ready: () => !film.playing && !boost.active && !father.busy, playing: () => boost.active, start: () => boost.start(), react: () => father.onTap() });
  let time = 0, height = HEIGHTS.low, extra = 0;

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    orville.travel.carry = .6; extra = 0; if (!film.playing) height = HEIGHTS.higher;
  }
  function cheers(t, window) {
    wilbur.travel.wave = hold(t, window, .8); katharine.travel.wave = hold(t, [window[0] + .2, window[1]], .8); girl.travel.hop = hold(t, window, .7); ben.travel.cheer = hold(t, [window[0] + .3, window[1]], .8);
  }
  function opening(t) {
    height = HEIGHTS.low + (HEIGHTS.up - HEIGHTS.low) * smooth(span(t, S.climb)) + (HEIGHTS.higher - HEIGHTS.up) * smooth(span(t, S.more));
    father.travel.wave = hold(t, S.call, .8); father.travel.gaze = hold(t, S.call, .8) * .5; father.travel.cheer = 0;
    for (const who of [wilbur, katharine, girl, ben]) who.travel.gaze = hold(t, [2.4, 11.4], 1) * .6;
    cheers(t, S.cheer);
    if (passed(.3)) sound('engine');
    if (passed(2)) sound('breeze');
    if (passed(3.4)) sound('engine');
    if (passed(S.call[0] + .2)) sound('cheer');
    if (passed(S.more[0] + .4)) sound('whoosh');
    if (passed(S.cheer[0])) sound('hello');
    if (passed(11)) { sound('secret'); sparkle(-4.4, 10.2, -2.6, 0xfff0a0); sparkle(5.4, 11.2, -4, 0xffe0c0); }
  }
  function play(n) {
    if (!boost.active) return;
    extra = hold(n, HIGHER.up, 1.4); father.travel.wave = hold(n, [.6, 3.4], .8); father.travel.gaze = hold(n, [.4, 3.4], .8) * .5;
    cheers(n, HIGHER.cheer);
    if (boost.passed(.3)) sound('cheer');
    if (boost.passed(.9)) sound('whoosh');
    if (boost.passed(1.4)) sound('engine');
    if (boost.passed(3)) { sound('giggle'); sparkle(0, 12, .8, 0xfff0a0, 20); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    time += step;
    if (film.playing) opening(t); else play(boost.update(step));
    passed = () => false;
    const y = height + HEIGHTS.boost * extra + .14 * Math.sin(time * 1.3);
    flyer.object.position.set(.25 * Math.sin(time * .4), y, 0); flyer.object.rotation.set(-.04 * Math.sin(time * 1.1), .18 * Math.sin(time * .3), .06 * Math.sin(time * .7));
    flyer.spin = 1; flyer.update(step);
    for (const thing of [...everyone, sky]) thing.update(step);
    toy.spin = 1; toy.place([-2.6 + .2 * Math.sin(time * .8), 6 + .18 * Math.sin(time * 1.4), -1.6]); toy.update(step);
    kite.update(step, { at: [5.4, 11.2, -4.2], lean: .25, flying: 1 });
    glider.update(step, { at: [-3.4 + 1.2 * Math.sin(time * .2), 12.4, -9], yaw: .5, twist: .2 * Math.sin(time * .9), flying: 1, ends: null });
    const a = time * .9; dot.fly = 1; dot.object.position.set(3.7 + .35 * Math.sin(a), y + .3 + .2 * Math.sin(time * 2), .6 + .35 * Math.cos(a)); dot.object.rotation.y = -.4 + .3 * Math.sin(a); dot.update(step);
    sparkles.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ boost, story, ...everyone, sky, flyer, toy, kite, glider, dot]) thing.reset();
    sparkles.clear(); time = extra = 0; height = HEIGHTS.low; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  for (const who of everyone) mergeColoredParts(THREE, who.object);
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.higher, tapTargets: [
    { ...targetOf(father), cinematic: story.cinematic, onTap: story.onTap },
    ...[...everyone.slice(1), toy, kite, glider, dot, ...sky.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
