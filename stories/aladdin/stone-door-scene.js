import { createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { DESERT, createDesert, desertGround as sandGround } from './desert.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { arc } from './props.js';
import { addSky } from './sky.js';
import { closeUpOf, createActor, createCuts, createWalk, facing } from './stage.js';
import { DOOR_FILM as F, createStoneDoorFilm } from './stone-door-watch.js';
import { createBeetles, createEcho, createSandPalace, createSpell, createThought } from './wonders.js';

// Scene 2, "The Stone Door". The film (stone-door-watch.js): the magician leads Aladdin to the
// red rocks, says his magic words until the great door rumbles open, asks for the old lamp, and
// Aladdin goes inside. In play the door stands open and every tap on Aladdin
// is the next surprise: his shout comes back from the cave as big rings, a little palace grows
// out of the sand, and golden beetles dance round him and over his head.
export const DOOR_LAYOUT = Object.freeze({
  aladdin: Object.freeze({ x: 0, z: 0, yaw: .12 }), magician: Object.freeze({ x: 2, z: -.9, yaw: -.55 }), palace: Object.freeze([0, 1.35]),
});
const L = DOOR_LAYOUT;
/** What happens when, in the film's own seconds. */
export const DOOR_STEPS = Object.freeze({
  walk: [F.lead, F.lead + 7.2], near: [F.hot, F.hot + 6.6], arrive: [F.rocks, F.rocks + 3.6], spell: [F.spell + .9, F.shake + 1.2], shake: [F.shake + .5, F.open + 5.4], open: [F.open + 1, F.open + 5.2],
  point: [F.point + .8, F.point + 5], thought: [F.lamp + .8, F.lamp + 7], nod: [F.brave + 3.6, F.brave + 5.6], enter: [F.inside + .4, F.inside + 3.4], wave: [F.inside + 3.5, F.inside + 5.6], gone: [F.inside + 5.7, F.end - .2],
});
const S = DOOR_STEPS, BACK = Math.PI;
// Where the two stand, shot by shot.
const WATCHING = Object.freeze({ x: -1.15, z: -1.5 }), CASTING = Object.freeze({ x: 1.75, z: -1.9 }), LISTENING = Object.freeze({ x: -.25, z: -.7 }), AT_LIGHT = Object.freeze({ x: -.3, z: -3.1 }), BEHIND = Object.freeze({ x: .75, z: -1.2 }), THRESHOLD = Object.freeze([.2, -7.2]);
export const doorGround = (x, z) => (Math.hypot(x - L.magician.x, z - L.magician.z) < .8 ? 2.7 : sandGround(x, z));
export const DOOR_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { orbitGround: doorGround });
export const TRICKS = Object.freeze({ order: Object.freeze(['echo', 'palace', 'beetles']),
  echo: Object.freeze({ end: 8.2, away: [0, 5.9], call: [.9, 2.3], out: [1.4, 3], back: [3.3, 5], hop: [4.6, 5.5], cheer: [6.9, 7.4] }),
  palace: Object.freeze({ end: 8.2, spell: [.2, 2.9], whirl: [.3, 3], rise: [.7, 3], clap: [3.4, 5.2], sink: [5.8, 7.4], again: [5.6, 7.5] }),
  beetles: Object.freeze({ end: 8.4, out: [.2, 1.3], up: [2.6, 4.2], down: [5.8, 7], gone: [7, 8.1], gaze: [3, 5.8], palm: [.8, 2.4] }) });
/** Camera moments of the things that stand far off or are small. */
const D = DESERT;
export const DOOR_CLOSE_UPS = Object.freeze({
  'stone-door': closeUpOf([0, D.door.z], { y: 2.4, distance: 5.6, height: .4, side: 0 }), camel: closeUpOf(D.camel, { y: 1.7, distance: 4.3, height: .5 }), tent: closeUpOf(D.tent, { y: 1.4, distance: 4.6, height: .9 }), campfire: closeUpOf(D.fire, { y: .9, distance: 3.2, height: .8 }),
  pond: closeUpOf(D.pond, { y: .7, distance: 3.9, height: 1.4 }), foxes: closeUpOf(D.foxes, { y: .6, distance: 3.2, height: 1 }), 'balancing-stones': closeUpOf(D.stones, { y: 1.2, distance: 3.6, height: .5 }), 'desert-flowers': closeUpOf(D.flowers, { y: .6, distance: 3.1, height: 1.1 }),
  'dust-whirl': closeUpOf(D.whirl, { y: 1.3, distance: 4.4, height: .5, from: DOOR_POSE, arrive: 1.8, back: 1.9 }), lizard: closeUpOf(D.lizard, { y: .8, distance: 2.9, height: .8, from: DOOR_POSE, lift: 2.6 }), falcon: closeUpOf(D.falcon, { y: 2.6, distance: 4.3, height: .3 }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  echo: view(8.4, { t: 1.6, look: [0, 1.8, -2.4], angle: .5, distance: 6.6, height: .8 }, { t: 5, look: [0, 1.8, -1.6], angle: .4, distance: 6.2, height: .7 }, { t: 6.8, look: [0, 1.5, 0], angle: .2, distance: 4.8, height: 1 }),
  palace: view(8.4, { t: 1.6, look: [0, 1.1, .6], angle: .3, distance: 5, height: 1.2 }, { t: 5.4, look: [0, 1.1, .6], angle: -.3, distance: 5, height: 1.1 }),
  beetles: view(8.6, { t: 1.6, look: [0, 1.2, 0], angle: .3, distance: 5.3, height: 1.3 }, { t: 4.6, look: [0, 1.8, 0], angle: -.25, distance: 5.3, height: .4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createStoneDoorScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'stone-door'), ...DOOR_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xf4c498, fog: [50, 135], fogColor: 0xf8cc98, hemisphere: [0xfff0dc, 0xc88058, 2.1], sun: { color: 0xffd8a0, intensity: 2.2, position: [-6, 8, 9] } });
  const sky = addSky(THREE, scene, { top: 0x5a7ad0, mid: 0xf2b8a0, horizon: 0xffd890, sun: { direction: [-.75, .2, -.6], color: 0xfff0b0, size: 7 }, clouds: { color: 0xffe8d8, emissive: 0x906860 } });
  const sound = createStorySound(audio), desert = createDesert(THREE, scene, kit, { sound }), { door } = desert, person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), magician = person('magician');
  const spell = createSpell(THREE, scene), thought = createThought(THREE, scene, kit, [L.magician.x + .1, 2.95, L.magician.z]), echo = createEcho(THREE, scene), palace = createSandPalace(THREE, scene, kit, L.palace), beetles = createBeetles(THREE, scene);
  const sparkles = createSparkles(THREE, scene, { count: 70, name: 'Desert sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(spot.set(x, y, z), { amount, spread: 1, speed: .7, size: .11, life: 1.2, tint });
  const cap = hero.object.getObjectByName('Stitched cap'), capHome = cap.position.y;
  const DOORWAY = [0, 2.2, DESERT.door.z + .3], MOUTH = [0, 1.75, -.5];
  let heading = 0, next = 0, now = TRICKS.order[0];

  let time = 0, before = 0, shadows = null;
  const film = createStoneDoorFilm({ at: seconds => { time = seconds; }, start() { resetPose(); } });
  const cuts = createCuts(() => film), actors = { hero: createActor(hero, { speed: 3.4 }), magician: createActor(magician) }, closeUps = createCloseUps();
  const walks = { // [Aladdin's, the magician's]
    lead: [createWalk([[8.6, 9.2], [6.6, 7.2], [4.2, 5]], S.walk), createWalk([[6.9, 7.6], [5, 5.7], [2.9, 3.4]], S.walk)],
    near: [createWalk([[4.2, 6.2], [2.9, 4.2], [1.3, 2.2]], S.near), createWalk([[4.9, 4.7], [3.8, 2.9], [2.7, .9]], S.near)],
    rocks: [createWalk([[-.2, 1.2], [-.7, -.2], [WATCHING.x, WATCHING.z]], S.arrive), createWalk([[1.9, .6], [1.9, -.7], [CASTING.x, CASTING.z]], S.arrive)],
    enter: createWalk([[AT_LIGHT.x, AT_LIGHT.z], [0, -5], THRESHOLD], S.enter), gone: createWalk([THRESHOLD, [0, -9], [0, -10.6]], S.gone),
  };
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd() { resetTravel(hero.travel); hide(); } });
  const together = createCrowd([magician]), ready = () => !film.playing && !trick.active && !hero.busy && !closeUps.active;
  function hide() { spell.show(0); thought.show(0); echo.show(0, 0); palace.show(0, 0, 0); beetles.show(0); cap.position.y = capHome; }

  /** The film at `t` seconds: where both are and what they do. */
  function act(t, dt) {
    const cut = cuts.cut(t), passed = at => before < at && t >= at, on = (a, b, edge = .7) => between(t, a, b, edge), shaking = on(S.shake[0], S.shake[1], 1);
    let his, old;
    if (t < F.hot) { his = { ...walks.lead[0].at(t), look: .35 * Math.sin(t * 1.1) }; old = walks.lead[1].at(t); }
    else if (t < F.rocks) { his = { ...walks.near[0].at(t), look: -.45 * on(F.hot + 1.4, F.hot + 3.4) + .5 * on(F.hot + 3.8, F.hot + 6), joy: .5 }; old = { ...walks.near[1].at(t), look: .5 * on(F.hot + 2.4, F.hot + 5), joy: .3 }; }
    else if (t < F.spell) { const w = walks.rocks[0].at(t), m = walks.rocks[1].at(t); his = { ...w, yaw: t > S.arrive[1] - .5 ? BACK - .1 : w.yaw, lookUp: on(S.arrive[1] - .4, F.spell + 1), gasp: .5 * on(S.arrive[1], F.spell + 1) }; old = { ...m, yaw: t > S.arrive[1] - .5 ? BACK + .15 : m.yaw, akimbo: on(S.arrive[1] - .2, F.spell + 1), joy: .5 }; }
    else if (t < F.shake) { his = { x: .05, z: -1.15, yaw: 2.5, look: -.25, gasp: .45 * on(F.spell + 2, F.shake + 1), lookUp: .3 * on(F.spell + 2, F.shake + 1) }; old = { ...CASTING, yaw: BACK, spell: on(S.spell[0], F.shake + 2, .9), talk: on(S.spell[0], F.shake + 1), lookUp: .35 * on(S.spell[0], F.shake + 1) }; }
    else if (t < F.open) { const wobble = Math.sin((t - S.shake[0]) * 3.1) * shaking; his = { x: -.05 + .1 * wobble, z: -1.5, yaw: BACK - .15 + .3 * wobble, walk: .4 * shaking, crouch: .28 * shaking, gasp: .95 * shaking, look: .5 * Math.sin((t - F.shake) * 1.5) * shaking, call: on(F.shake + 3.4, F.open + 1, .9) }; old = { ...CASTING, yaw: BACK, spell: 1 }; }
    else if (t < F.point) { his = { ...WATCHING, yaw: BACK - .15, call: on(F.shake, S.open[1]), gasp: on(F.shake, S.open[1] + 1), cheer: on(S.open[1] + .5, F.point + 1) }; old = { ...CASTING, yaw: BACK + .1, spell: 1 - smooth((t - S.open[1]) / .8), laugh: on(S.open[1] + .8, F.point + 1) }; }
    else if (t < F.lamp) { his = { ...WATCHING, x: -.95, yaw: t < S.point[0] + .6 ? 1.35 : 2.6, look: .2 * on(F.point + 3, F.lamp) }; old = { ...CASTING, x: 1.45, yaw: t < S.point[0] ? facing(CASTING, WATCHING) : t < S.point[1] ? facing(CASTING, [0, D.door.z]) : facing(CASTING, WATCHING), point: on(...S.point, .8), talk: on(F.point + .5, F.point + 5, .3) }; }
    else if (t < F.brave) { his = { ...LISTENING, yaw: 1.05, lookUp: .55 * on(S.thought[0] + .8, F.brave, .8), look: .1, gasp: .4 * on(S.thought[0] + .8, S.thought[0] + 3), joy: on(S.thought[0] + 3, F.brave + 1) }; old = { ...L.magician, yaw: -.35, palm: on(F.lamp + .6, F.brave, .8), talk: on(F.lamp + .5, F.lamp + 5, .3), joy: .8 * on(F.lamp + 1, F.brave + 1) }; }
    else if (t < F.inside) { his = { ...AT_LIGHT, yaw: BACK - .1, gasp: .6 * on(F.brave, F.brave + 3.2), sad: .3 * on(F.brave + 1, F.brave + 3.4), look: .4 * on(F.brave + 1.4, F.brave + 3.2), nod: on(...S.nod, .5), joy: on(F.brave + 3.6, F.inside + 1) }; old = { ...BEHIND, yaw: BACK, rub: on(F.brave + .6, F.inside + 1), joy: .8 }; }
    else { const w = t < S.wave[0] ? walks.enter.at(t) : t < S.gone[0] ? { x: THRESHOLD[0], z: THRESHOLD[1], yaw: .15, walk: 0 } : walks.gone.at(t); his = { ...w, wave: on(...S.wave, .6), joy: .7 }; old = { ...BEHIND, x: 1.15, z: -4.5, yaw: BACK + .2, wave: on(S.wave[0] + .3, S.wave[1] + .2), laugh: on(S.gone[0] + .2, F.end + 1) }; }
    actors.hero.pose(his, dt, cut); actors.magician.pose(old, dt, cut);
    cap.position.y = capHome + .05 * shaking * Math.sin(t * 9) ** 2 * (t < F.open ? 1 : 0);

    door.open = smooth(span(t, S.open)); door.shake = shaking; door.glow = Math.max(.55 * smooth(span(t, S.open)), on(S.spell[0] + 1, S.open[1], .9), .35 * on(F.lead + 1, F.hot));
    const yaw = actors.magician.yaw; spell.show(t < F.open ? on(S.spell[0] + .5, F.shake + 3, .8) : on(F.open - 1, S.open[1] - 1.5, .8), t, [old.x + Math.sin(yaw) * .9, 1.75, old.z + Math.cos(yaw) * .9], DOORWAY); thought.show(on(...S.thought, .9), t);
    if (passed(.1) || passed(F.hot + .2)) sound('desert');
    for (const at of [.3, 2.8, F.hot + .3, F.hot + 3, F.rocks + .2, S.enter[0], S.gone[0]]) if (passed(at)) sound('steps');
    if (passed(S.arrive[1] + .3) || passed(S.point[0]) || passed(S.gone[0] + .3)) sound('chuckle');
    if (passed(S.spell[0] + .3) || passed(S.spell[0] + 3.6)) sound('magic');
    if (passed(S.shake[0]) || passed(S.shake[0] + 3) || passed(S.open[0])) sound('rumble');
    if (passed(S.shake[0] + .6) || passed(F.brave + .5)) sound('gasp');
    if (passed(S.open[1] - .1)) { sound('boom'); sparkle(0, 2.2, DESERT.door.z + 1, 0xffe07a, 24); }
    if (passed(S.open[1] + .6)) sound('cheer');
    if (passed(S.thought[0] + .5)) sound('lampbell');
    if (passed(S.wave[0])) { sound('hello'); sparkle(0, 2.4, DESERT.door.z + .6, 0xffe07a, 18); }
    before = t;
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
    const step = dt > 0 ? dt : 0;
    if (film.playing) act(time, step); else { door.shake = 0; door.glow = .55; const n = trick.update(step); if (trick.active) perform(n, step); }
    if (!film.playing) together.join(step);
    closeUps.update(step);
    for (const thing of [hero, magician, desert, sky, sparkles]) thing.update(step);
    shadows?.update(step);
  }
  function resetPose() {
    time = before = 0;
    for (const thing of [trick, closeUps, cuts, hero, magician, desert, sky]) thing.reset();
    for (const actor of Object.values(actors)) actor.release();
    shadows?.reset();
    together.reset(); sparkles.clear(); heading = next = 0; now = TRICKS.order[0]; hide(); door.open = 1; door.glow = .55; door.shake = 0; update(0);
  }
  function reset() { film.reset(); resetPose(); }
  const near = target => { // a tap on a thing far off brings the camera to it first
    const plan = DOOR_CLOSE_UPS[target.id]; if (!plan) return target;
    const close = closeUps.target(plan, target.onTap); return { ...target, onTap: close.onTap, cinematic: () => (film.playing || trick.active ? null : close.cinematic()) };
  };
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [0, -2], half: 9, intensity: .55 });
  return Object.assign(template.complete({ update, reset, music: MUSIC['stone-door'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); closeUps.block(TRICK_CINEMATICS[now].duration); } },
    ...[magician, ...desert.targets].map(one => near(targetOf(one))),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
