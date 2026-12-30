import { createCityFilm } from './city-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { thomasPose } from './camera.js';
import { STREET, createCart, createDynamo, createStreet, createSwitch, createWires } from './city.js';
import { createGlim } from './glim.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';

// Scene 8, "A Street Full of Light": Pearl Street, New York, 4 September 1882, towards dusk.
// The big dynamo turns, Thomas pulls the switch, the current runs through the wires under the
// street and window after window lights up. Every other tap on Thomas switches it all again.
export const CITY_LAYOUT = Object.freeze({
  switch: Object.freeze({ x: 0, z: .4 }),
  thomas: Object.freeze({ x: -1.15, z: .45, yaw: .6 }),
  batchelor: Object.freeze({ x: -1.9, z: -1.2, yaw: .5 }),
  jumbo: Object.freeze({ x: -4.3, z: .2, yaw: .35 }),
  lady: Object.freeze({ x: 1.6, z: -.6, yaw: -.55 }),
  gentleman: Object.freeze({ x: 2.7, z: .1, yaw: -.7 }),
  paperboy: Object.freeze({ x: 1.9, z: 1.7, yaw: -.5 }),
  cart: Object.freeze({ x: 4.2, z: -2 }),
  cartStart: 10,
  glim: Object.freeze([.9, 2.9, .2]),
});
const L = CITY_LAYOUT;
export const CITY_STEPS = Object.freeze({ spin: [1, 3.6], cart: [.2, 5], pull: [3.8, 4.4], flow: [4.4, 7.4], lit: [5.6, 10.4], settle: 12.8 });
const S = CITY_STEPS;
export const cityGround = (x, z) => (z < STREET.front + .8 || (Math.abs(x) > 9.9 && z > -1.2) ? 9 : Math.max(0, ...[[L.thomas, 2.6], [L.batchelor, 2.5], [L.lady, 2.4], [L.gentleman, 2.6], [L.paperboy, 1.9], [L.switch, 2], [L.cart, 2.2]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0)), Math.hypot(x - L.jumbo.x, z - L.jumbo.z) < 1.9 ? 3.2 : 0));
export const CITY_POSE = thomasPose([0, 1.7, -.2], { position: Object.freeze([1, 5, 9]), orbitGround: cityGround, turnLimit: .8 });
export const CITY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4.5, -4], angle: -.14, distance: 12.5, height: 2.4 }, // the town in the evening
    { t: 2.4, look: [-3.4, 1.3, .2], angle: .12, distance: 4.8, height: 1 }, // the big dynamo
    { t: 4, look: [-.4, 1.5, .4], angle: -.12, distance: 3.8, height: .8 }, // click!
    { t: 5.8, look: [0, .6, -1], angle: .04, distance: 5.4, height: 3 }, // under the street
    { t: 8.2, look: [0, 4, -3.6], angle: -.16, distance: 11.5, height: 1.6 }, // window after window
    { t: 11, look: [0, 2.6, -1.6], angle: 0, distance: 10, height: 2.8 },
  ],
});
export const AGAIN = Object.freeze({ end: 5 });
export const AGAIN_CINEMATIC = Object.freeze({ duration: 5.6, fromPose: true, absolute: true,
  keys: [{ t: 1.2, look: [-.4, 1.5, .4], angle: -.14, distance: 3.8, height: .8 }, { t: 3.4, look: [0, 3.6, -3], angle: .14, distance: 11.5, height: 2 }] });

export function createCityScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'city'), ...CITY_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x6a6090, fog: [42, 100], fogColor: 0xb8849a, hemisphere: [0xffe0d0, 0x6a5a70, 1.9], sun: { color: 0xffc090, intensity: 1.2, position: [-5, 6, 8] } });
  const street = createStreet(THREE, scene, kit, { sound }), wires = createWires(THREE, scene, kit, { from: L.switch, sound });
  const lever = createSwitch(THREE, scene, kit, { ...L.switch, sound }), jumbo = createDynamo(THREE, scene, kit, { ...L.jumbo, sound }), cart = createCart(THREE, scene, kit, { ...L.cart, sound });
  const person = (who, spot) => createPerson(THREE, scene, kit, who, { ...spot, sound });
  const thomas = person('inventor', L.thomas), batchelor = person('batchelor', L.batchelor), lady = person('lady', L.lady), gentleman = person('gentleman', L.gentleman), paperboy = person('paperboy', L.paperboy);
  const family = [thomas, batchelor, lady, gentleman, paperboy];
  // The paper boy's pile of newspapers.
  for (let i = 0; i < 6; i++) kit.mesh(kit.box, kit.matte(i % 2 ? 0xf4ecd8 : 0xe4dcc8), L.paperboy.x + .6, .04 + i * .07, L.paperboy.z + .1, .55, .07, .4);
  const glim = createGlim(THREE, scene, kit, { x: L.glim[0], y: L.glim[1], z: L.glim[2], sound });
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.2, tint: 0xffe07a });

  let storyTime = 0, passed = () => false;
  const film = createCityFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const again = createActionClock(AGAIN.end, { onEnd: calm });
  const story = createStoryTap({ plan: AGAIN_CINEMATIC, ready: () => !film.playing && !again.active && !thomas.busy, playing: () => again.active, start: () => again.start(), react: () => thomas.onTap() });

  /** Where play starts: the switch on and the whole street lit. */
  function calm() {
    for (const who of family) resetTravel(who.travel);
    jumbo.spin = .35; lever.on = 1; wires.flow = .5; street.lit = 1; cart.trot = 0; cart.object.position.x = L.cart.x; glim.bright = 0;
  }
  function opening(t) {
    jumbo.spin = span(t, S.spin); lever.on = smooth(span(t, S.pull)); wires.flow = span(t, S.flow); street.lit = span(t, S.lit);
    cart.object.position.x = L.cartStart + (L.cart.x - L.cartStart) * smooth(span(t, S.cart)); cart.trot = hold(t, S.cart, .4);
    Object.assign(thomas.travel, { point: hold(t, [1.6, 2.6], .5), lean: .35 * hold(t, [3.4, 4.4], .4), think: hold(t, [5, 5.4], .3), cheer: hold(t, [9.6, 11.4], .6), clap: hold(t, [11.8, 12.3], .4) });
    Object.assign(batchelor.travel, { think: hold(t, [2.4, 4], .6), clap: hold(t, [9.8, 11.8], .6) });
    Object.assign(lady.travel, { point: hold(t, [7, 8.4], .6), heart: hold(t, [9.6, 11.6], .7) });
    Object.assign(gentleman.travel, { think: hold(t, [3, 4.6], .6), cheer: hold(t, [10, 11.4], .6) });
    Object.assign(paperboy.travel, { wave: hold(t, [1.4, 3.2], .6), point: hold(t, [6.4, 8], .6), cheer: hold(t, [9, 11.2], .6) });
    glim.bright = hold(t, [8, 11], .6);
    if (passed(.2)) sound('clop');
    if (passed(S.spin[0])) sound('hum');
    if (passed(S.pull[1])) { sound('clunk'); sparkle(L.switch.x, 1.6, L.switch.z + .4); }
    if (passed(S.flow[0] + .2)) sound('glow');
    if (passed(S.lit[0])) sound('tik');
    if (passed(S.lit[0] + 1.8)) sound('chime');
    if (passed(9.6)) sound('gasp');
    if (passed(10.6)) sound('giggle');
  }
  /** Thomas switches the street off and on again. */
  function playing(n) {
    const on = n < .9 ? 1 - smooth(span(n, [.3, .9])) : smooth(span(n, [1.7, 2.2]));
    lever.on = on; street.lit = n < 1.7 ? on : span(n, [2.3, 4.4]); jumbo.spin = .35 + .65 * hold(n, [1.8, 4], .4); wires.flow = .5 * on + .5 * hold(n, [2.1, 3.8], .4);
    Object.assign(thomas.travel, { lean: .3 * hold(n, [.2, 2], .4), cheer: hold(n, [3.4, 4.2], .5) });
    paperboy.travel.cheer = hold(n, [3, 4.4], .5); lady.travel.clap = hold(n, [3.2, 4.4], .6); glim.bright = hold(n, [2.6, 4], .6);
    if (again.passed(.4)) sound('clunk');
    if (again.passed(1.9)) { sound('clunk'); sparkle(L.switch.x, 1.6, L.switch.z + .4); }
    if (again.passed(2.4)) sound('chime');
    if (again.passed(3.6)) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t);
    else { const n = again.update(step); if (again.active) playing(n); }
    passed = () => false;
    for (const thing of [...family, street, wires, lever, jumbo, cart, glim, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ again, story, ...family, street, wires, lever, jumbo, cart, glim]) thing.reset();
    sparkles.clear(); calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.city, tapTargets: [
    { ...targetOf(thomas), cinematic: story.cinematic, onTap: story.onTap },
    ...[batchelor, lady, gentleman, paperboy, street, wires, lever, jumbo, cart, glim].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
