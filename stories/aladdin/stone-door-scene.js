import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { DESERT, createDesert, desertGround as sandGround } from './desert.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { arc } from './props.js';
import { addSky } from './sky.js';
import { createBeetles, createEcho, createSandPalace, createSpell, createThought } from './wonders.js';

// Scene 2, "The Stone Door": the magician leads Aladdin to the red rocks, says his magic words
// until the great door rumbles open, and thinks of the old lamp he wants. Every tap on Aladdin
// is the next surprise: his shout comes back from the cave as big rings, a little palace grows
// out of the sand, and golden beetles dance round him and over his head.
export const DOOR_LAYOUT = Object.freeze({
  aladdin: Object.freeze({ x: 0, z: 0, yaw: .12 }), magician: Object.freeze({ x: 2, z: -.9, yaw: -.55 }),
  way: Object.freeze([[4.5, 5], [2, 2.4], [0, 0]]), ahead: Object.freeze([[4, 2.8], [2.9, 1], [2, -.9]]), palace: Object.freeze([0, 1.35]),
});
const L = DOOR_LAYOUT;
export const DOOR_STEPS = Object.freeze({
  walk: [0, 3], lead: [0, 2.7], look: [2.9, 3.6], spell: [3.6, 7.6], shake: [5, 7.9], open: [5.7, 8.1], gasp: [6, 8.2], turn: 8.6, point: [8.9, 9.9], thought: [9, 11.7], nod: [10.3, 11.4], cheer: [11.9, 12.6], settle: 13.8,
});
const S = DOOR_STEPS, BACK = Math.PI;
export const doorGround = (x, z) => (Math.hypot(x - L.magician.x, z - L.magician.z) < .8 ? 2.7 : sandGround(x, z));
export const DOOR_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { orbitGround: doorGround });
export const DOOR_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3.2, -8], angle: .2, distance: 16.5, height: 4.6 }, // red rocks, and two small figures
    { t: 2.3, look: [1.4, 1.4, .4], angle: .3, distance: 6, height: 1.4 },
    { t: 4.6, look: [1.5, 1.7, -1], angle: -.3, distance: 5.2, height: 1.2 }, // the magic words
    { t: 6.9, look: [.6, 2.3, -7], angle: .05, distance: 10, height: 1.1 }, // the door opens
    { t: 8.4, look: [.6, 2.3, -7], angle: .05, distance: 9.8, height: 1 },
    { t: 10.4, look: [1.5, 2.1, -.7], angle: -.15, distance: 5.6, height: .8 }, // “bring me the old lamp”
    { t: 12.4, look: [.3, 1.4, 0], angle: .05, distance: 5, height: 1.2 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['echo', 'palace', 'beetles']),
  echo: Object.freeze({ end: 8.2, away: [0, 5.9], call: [.9, 2.3], out: [1.4, 3], back: [3.3, 5], hop: [4.6, 5.5], cheer: [6.9, 7.4] }),
  palace: Object.freeze({ end: 8.2, spell: [.2, 2.9], whirl: [.3, 3], rise: [.7, 3], clap: [3.4, 5.2], sink: [5.8, 7.4], again: [5.6, 7.5] }),
  beetles: Object.freeze({ end: 8.4, out: [.2, 1.3], up: [2.6, 4.2], down: [5.8, 7], gone: [7, 8.1], gaze: [3, 5.8], palm: [.8, 2.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  echo: view(8.4, { t: 1.6, look: [0, 1.8, -2.4], angle: .5, distance: 6.6, height: .8 }, { t: 5, look: [0, 1.8, -1.6], angle: .4, distance: 6.2, height: .7 }, { t: 6.8, look: [0, 1.5, 0], angle: .2, distance: 4.8, height: 1 }),
  palace: view(8.4, { t: 1.6, look: [0, 1.1, .6], angle: .3, distance: 5, height: 1.2 }, { t: 5.4, look: [0, 1.1, .6], angle: -.3, distance: 5, height: 1.1 }),
  beetles: view(8.6, { t: 1.6, look: [0, 1.2, 0], angle: .3, distance: 5.3, height: 1.3 }, { t: 4.6, look: [0, 1.8, 0], angle: -.25, distance: 5.3, height: .4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createStoneDoorScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'stone-door'), ...DOOR_POSE, renderScene: scene, intro: DOOR_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xf4c498, fog: [50, 135], fogColor: 0xf8cc98, hemisphere: [0xfff0dc, 0xc88058, 2.1], sun: { color: 0xffd8a0, intensity: 2.2, position: [-6, 8, 9] } });
  const sky = addSky(THREE, scene, { top: 0x5a7ad0, mid: 0xf2b8a0, horizon: 0xffd890, sun: { direction: [-.75, .2, -.6], color: 0xfff0b0, size: 7 }, clouds: { color: 0xffe8d8, emissive: 0x906860 } });
  const sound = createStorySound(audio), desert = createDesert(THREE, scene, kit, { sound }), { door } = desert, person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), magician = person('magician');
  const spell = createSpell(THREE, scene), thought = createThought(THREE, scene, kit, [L.magician.x + .1, 2.95, L.magician.z]), echo = createEcho(THREE, scene), palace = createSandPalace(THREE, scene, kit, L.palace), beetles = createBeetles(THREE, scene);
  const sparkles = createSparkles(THREE, scene, { count: 70, name: 'Desert sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(spot.set(x, y, z), { amount, spread: 1, speed: .7, size: .11, life: 1.2, tint });
  const cap = hero.object.getObjectByName('Stitched cap'), capHome = cap.position.y, follow = createPathMover(L.way.map(([x, z]) => [x, 0, z])), lead = createPathMover(L.ahead.map(([x, z]) => [x, 0, z]));
  const DOORWAY = [0, 2.2, DESERT.door.z + .3], MOUTH = [0, 1.75, -.5];
  let heading = 0, his = 0, next = 0, now = TRICKS.order[0];

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy && !magician.busy, onSettle() { resetTravel(hero.travel); resetTravel(magician.travel); hide(); door.open = 1; door.glow = .55; door.shake = 0; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd() { resetTravel(hero.travel); hide(); } });
  const together = createCrowd([magician]), ready = () => clock.settled && !trick.active && !hero.busy;
  function hide() { spell.show(0); thought.show(0); echo.show(0, 0); palace.show(0, 0, 0); beetles.show(0); cap.position.y = capHome; }

  function opening(t, dt) {
    const T = hero.travel, M = magician.travel, way = follow.progress(smooth(span(t, S.walk))), first = lead.progress(smooth(span(t, S.lead)));
    heading = t < .05 ? way.yaw : turnToward(heading, t < S.walk[1] - .4 ? way.yaw : t < S.turn ? BACK - .1 : t < S.cheer[0] - .5 ? .85 : L.aladdin.yaw, dt, 3.2);
    his = t < .05 ? first.yaw : turnToward(his, t < S.lead[1] - .4 ? first.yaw : t < S.look[1] - .1 ? -.9 : t < S.turn - .5 ? Math.atan2(-L.magician.x, DESERT.door.z - L.magician.z) : t < S.point[0] - .1 ? L.magician.yaw : t < S.point[1] + .3 ? Math.atan2(-L.magician.x, DESERT.door.z - L.magician.z) + .5 : L.magician.yaw, dt, 3.2);
    Object.assign(T, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .4], .35), call: .8 * hold(t, S.gasp, .6), nod: hold(t, S.nod, .4), cheer: hold(t, S.cheer, .7) });
    Object.assign(M, { weight: 1, x: first.position[0], z: first.position[2], yaw: his, walk: hold(t, [S.lead[0], S.lead[1] - .4], .35), spell: hold(t, S.spell, .7), point: hold(t, S.point, .6), laugh: hold(t, [11.5, 12.8], .6) });
    door.open = smooth(span(t, S.open)); door.shake = hold(t, S.shake, .3); door.glow = Math.max(.55 * smooth(span(t, S.open)), hold(t, [S.spell[0] + .6, S.open[1]], .8));
    const to = [L.magician.x + Math.sin(his) * .9, 1.75, L.magician.z + Math.cos(his) * .9]; spell.show(hold(t, [S.spell[0] + .4, S.spell[1] - .4], .6), t, to, DOORWAY); thought.show(hold(t, S.thought, .9), t);
    if (clock.passed(.1)) sound('desert');
    if (clock.passed(.2)) sound('steps');
    if (clock.passed(S.look[0] + .2)) sound('chuckle');
    if (clock.passed(S.spell[0] + .3)) sound('magic');
    if (clock.passed(S.shake[0])) sound('rumble');
    if (clock.passed(S.gasp[0] + .2)) sound('gasp');
    if (clock.passed(S.open[1] - .1)) { sound('boom'); sparkle(0, 2.2, DESERT.door.z + 1, 0xffe07a, 24); }
    if (clock.passed(S.thought[0] + .5)) sound('lampbell');
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, home = L.aladdin; if (n >= I.end) { trick.stop(); return; }
    heading = turnToward(heading, now === 'echo' && n >= I.away[0] && n < I.away[1] ? BACK : home.yaw, dt, 3.4); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
    if (now === 'echo') {
      T.call = hold(n, I.call, .6); T.cheer = hold(n, I.cheer, .69); T.nod = .6 * hold(n, I.hop, .3); echo.show(part(n, I.out), part(n, I.back), MOUTH, DOORWAY); door.shake = .5 * hold(n, [I.out[1] - .3, I.back[0] + .3], .3); door.glow = .55 + .45 * hold(n, [I.out[1] - .4, I.back[1] - .8], .4);
      cap.position.y = capHome + arc(part(n, I.hop), .55);
      if (trick.passed(I.out[0] - .2)) sound('shout');
      if (trick.passed(I.back[0])) sound('echo');
      if (trick.passed(I.hop[0])) { sound('whoosh'); sparkle(0, 2.2, 0, 0xffe07a); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'palace') {
      T.spell = Math.max(hold(n, I.spell, .7), hold(n, [I.again[0], I.again[1] - .5], .69)); T.clap = hold(n, I.clap, .69); together.ask(magician, 'clap', hold(n, I.clap, .7));
      palace.show(part(n, I.rise) * (1 - part(n, I.sink)), Math.max(hold(n, I.whirl, .4), hold(n, I.again, .3)), n);
      if (trick.passed(I.whirl[0]) || trick.passed(I.sink[0])) sound('sand');
      if (trick.passed(I.rise[1])) { sound('lampbell'); sparkle(L.palace[0], 1.2, L.palace[1], 0xffe07a, 18); }
    } else {
      T.palm = hold(n, I.palm, .6); T.lookUp = hold(n, I.gaze, .7); together.ask(magician, 'clap', hold(n, [3.4, 5.6], .7));
      beetles.show(part(n, I.out) * (1 - part(n, I.gone)), part(n, I.up) * (1 - part(n, I.down)), n);
      if (trick.passed(I.out[0]) || trick.passed(I.down[0] + .4)) sound('beetles');
      if (trick.passed(I.up[0])) sound('whoosh');
      if (trick.passed(I.up[1])) { sound('glow'); sparkle(0, 2.7, 0, 0xffd23a, 18); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step); else { door.shake = 0; door.glow = .55; const n = trick.update(step); if (trick.active) perform(n, step); }
    together.join(step);
    for (const thing of [hero, magician, desert, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, hero, magician, desert, sky]) thing.reset();
    together.reset(); sparkles.clear(); heading = his = next = 0; now = TRICKS.order[0]; hide(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC['stone-door'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); } },
    ...[magician, ...desert.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
