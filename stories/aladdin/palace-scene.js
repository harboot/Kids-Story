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
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createNewPalace, createPaintBalls, createThrone, createTinyPalace } from './new-palace.js';
import { HILL, createNightHill, hillGround } from './night-hill.js';
import { addSky } from './sky.js';
import { closeUpOf, createActor, createCuts, createWalk, facing } from './stage.js';
import { PALACE_FILM as F, createPalaceFilm } from './palace-watch.js';

// Scene 7, "A Palace in One Night". The film (palace-watch.js): on a hill above the city Aladdin
// wishes for a new home. The palace flies together piece by piece, the sun comes up, and he
// walks his mother to the gate. In play every tap on Aladdin is the next surprise: a tiny palace full of fireworks opens over his
// hands, balls of paint give the domes new colours, and a throne builds itself under him.
export const PALACE_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), mother: Object.freeze({ x: -2, z: -.25, yaw: .4 }), lamp: Object.freeze([1.35, 0, -.55]), genie: Object.freeze({ hips: Object.freeze([2.4, 1.75, -1.7]), yaw: -.4 }) });
const L = PALACE_LAYOUT, SPOUT = Object.freeze([L.lamp[0] + .16, .26, L.lamp[2] - .31]);
/** What happens when, in the film's own seconds. */
export const PALACE_STEPS = Object.freeze({
  climb: [F.climb, F.wish - .6], wish: [F.wish + 1, F.wish + 4.4], spot: [F.wish + 4, F.wish + 6.4], bow: [F.spell + .5, F.spell + 2.6], spell: [F.spell + 3.2, F.walls + .6], conduct: [F.walls - .2, F.amazed], build: [F.walls + .6, F.amazed - .8], gasp: [F.amazed - .2, F.amazed + 3.4],
  dawn: [F.dawn + .4, F.dawn + 6.2], hug: [F.hug + 2.6, F.hug + 6.8], walk: [F.home + .2, F.home + 5.6], wave: [F.home + 6.2, F.end + 1],
});
const S = PALACE_STEPS, close = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
export const palaceGround = (x, z) => (close(x, z, [L.genie.hips[0], L.genie.hips[2]], 1.4) ? 5 : close(x, z, [L.mother.x, L.mother.z], .8) ? 2.1 : hillGround(x, z));
export const PALACE_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { position: Object.freeze([.5, 2.6, 6]), target: Object.freeze([0, 1.9, 0]), orbitGround: palaceGround });
export const TRICKS = Object.freeze({ order: Object.freeze(['tiny', 'paint', 'throne']),
  tiny: Object.freeze({ end: 8.6, hands: [.1, 7.4], grow: [.4, 2], open: [2.3, 3], burst: [2.8, 6], shut: [6, 6.7], away: [6.8, 7.8] }),
  paint: Object.freeze({ end: 9, throws: Object.freeze([Object.freeze([1.1, 2.7]), Object.freeze([3.2, 4.8]), Object.freeze([5.3, 6.9])]), cheer: [7, 8.2] }),
  throne: Object.freeze({ end: 9, sit: [.9, 7.1], build: [.3, 3.1], wave: [3.4, 5.2], cheer: [5.5, 6.7], away: [6.8, 8.4] }) });
// Where the two stand in the film.
const HUG = Object.freeze({ x: -1.24, z: -.2 }), AWAY_AT = Object.freeze([Object.freeze({ x: -.35, z: .2 }), Object.freeze({ x: -1.5, z: .05 })]), SPOT = Object.freeze([0, -14]);
/** Camera moments of the things that stand far off or are small. */
const H = HILL;
export const PALACE_CLOSE_UPS = Object.freeze({
  'donkey-cart': closeUpOf(H.donkey, { y: 1.3, distance: 5, height: 0.8, side: 0.38 }), 'firefly-tree': closeUpOf(H.fireflies, { y: 2.3, distance: 5.6, height: 0.3, side: 0.18, from: PALACE_POSE, lift: 1.2 }), crickets: closeUpOf(H.crickets, { y: 1, distance: 3.6, height: 1.0, side: 0.18 }), 'star-globe': closeUpOf(H.globe, { y: 1.6, distance: 4, height: .5 }),
  'moon-flowers': closeUpOf(H.flowers, { y: .9, distance: 3.9, height: 0.9, side: 0.18, from: PALACE_POSE, lift: 0 }), 'moon-well': closeUpOf(H.well, { y: 1.5, distance: 4.4, height: .7 }), hedgehogs: closeUpOf(H.hedgehogs, { y: .5, distance: 3.6, height: 1.5, side: 0.18 }), sheep: closeUpOf(H.sheep, { y: .8, distance: 4.2, height: 1 }),
  palace: closeUpOf(SPOT, { y: 6, distance: 17, height: .2, look: [0, 6, -14], angle: .08 }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  tiny: view(8.8, { t: 2, look: [0, 2.7, 0], angle: .12, distance: 7.2, height: -.3 }, { t: 5.6, look: [0, 3, 0], angle: -.12, distance: 7.6, height: -.4 }),
  paint: view(9.2, { t: 1.2, look: [0, 4.6, -10], angle: .06, distance: 16.5, height: 0 }, { t: 7, look: [0, 4.6, -10], angle: -.06, distance: 16.5, height: 0 }),
  throne: view(9.2, { t: 1.8, look: [0, 1.9, 0], angle: .3, distance: 6.4, height: .7 }, { t: 6.4, look: [0, 1.9, 0], angle: -.2, distance: 6.4, height: .5 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createPalaceScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'new-palace'), ...PALACE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0x2a2c70, fog: [52, 135], fogColor: 0x4a4488, hemisphere: [0xb8b8f8, 0x504880, 1.75], sun: { color: 0xc8d4ff, intensity: 1.35, position: [-4, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x5a9ce8, mid: 0xf4b8c8, horizon: 0xffd090, clouds: { color: 0xf4d8e4, emissive: 0x302840 } });
  const sound = createStorySound(audio), hill = createNightHill(THREE, scene, kit, lights, { sound }), palace = createNewPalace(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), mother = person('mother'), genie = createGenie(THREE, scene, kit, { sound });
  const lamp = createLamp(THREE, scene, kit), tiny = createTinyPalace(THREE, scene, kit), paint = createPaintBalls(THREE, scene), throne = createThrone(THREE, scene); lamp.scale.setScalar(.62); lamp.position.set(...L.lamp); lamp.rotation.y = 1.09;
  Object.assign(genie, { hips: [...L.genie.hips], yaw: L.genie.yaw, spout: SPOUT });
  const sparkles = createSparkles(THREE, scene, { count: 100, name: 'Palace sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16, size = .12) => sparkles.emit(spot.set(x, y, z), { amount, spread: 1, speed: .9, size, life: 1.3, tint });
  const together = createCrowd([mother]), { ask } = together; let heading = 0, next = 0, now = TRICKS.order[0];

  let time = 0, before = 0, shadows = null;
  const film = createPalaceFilm({ at: seconds => { time = seconds; }, start() { resetPose(); } });
  const cuts = createCuts(() => film), actors = { hero: createActor(hero, { speed: 3.4 }), mother: createActor(mother) }, closeUps = createCloseUps();
  const climbs = [createWalk([[.75, 12.6], [.7, 9.4], [.55, 6.6]], S.climb), createWalk([[-.6, 12.4], [-.55, 9.2], [-.6, 6.5]], S.climb)], walks = [createWalk([[.55, -2.6], [.5, -5], [.5, -7.4]], S.walk), createWalk([[-.55, -2.6], [-.5, -5], [-.5, -7.4]], S.walk)];
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd: rest });
  const ready = () => !film.playing && !trick.active && !hero.busy && !closeUps.active;
  function hide() { tiny.show(0, 0, 0, 0); paint.hide(); throne.show(0, 0); for (const name of Object.keys(genie.pose)) genie.pose[name] = 0; }
  /** In Play: the palace stands in the morning sun. */
  function rest() { resetTravel(hero.travel); resetTravel(mother.travel); hide(); genie.yaw = L.genie.yaw; palace.built = hill.day = 1; }

  /** The film at `t` seconds: where the two are, what the genie does, and how far the palace and the morning are. */
  function act(t, dt) {
    const cut = cuts.cut(t), passed = at => before < at && t >= at, on = (a, b, edge = .7) => between(t, a, b, edge), P = genie.pose, toGenie = facing(L.aladdin, [L.genie.hips[0], L.genie.hips[2]]);
    let his, her, turn = L.genie.yaw;
    if (t < F.wish) { const [a, b] = climbs; his = { ...a.at(t), look: -.45 * on(1, 3) + .4 * on(3.6, 5.8), lookUp: .4 * on(3.4, 6), point: on(3.8, 5.6), joy: 1 }; her = { ...b.at(t), look: .45 * on(1.4, 3.4), lookUp: .5 * on(3.8, 6.6), joy: 1, talk: on(1, 3, .3) }; }
    else if (t < F.spell) { his = { ...L.aladdin, yaw: t < S.spot[0] ? toGenie - .5 : 2.7, talk: on(...S.wish, .3), palm: on(...S.wish), point: on(...S.spot), joy: 1, look: .3 * on(...S.spot) }; her = { ...L.mother, yaw: facing(L.mother, L.aladdin), gasp: .7 * on(F.wish + 2.4, F.wish + 4.6), hug: 0, joy: 1, clap: on(F.wish + 5, F.spell + .4) }; }
    else if (t < F.walls) { his = { ...L.aladdin, yaw: toGenie - .2, bow: .4 * on(F.spell + 1, F.spell + 2.6), lookUp: .7 * on(S.spell[0], F.walls + .5), joy: 1, cheer: on(F.spell + 4.4, F.walls) }; her = { ...L.mother, yaw: 1.1, lookUp: .6 * on(S.spell[0], F.walls + .5), joy: 1, call: .8 * on(F.spell + 4, F.spell + 6.4) }; }
    else if (t < F.dawn) { const [a, b] = AWAY_AT, sway = Math.sin((t - F.walls) * .8); his = { ...a, yaw: Math.PI + .12 * sway, lookUp: .7, look: .35 * sway, gasp: on(...S.gasp), call: .8 * on(F.amazed + .4, F.amazed + 2.8), cheer: on(F.walls + 3, F.walls + 5) + on(F.domes + 2, F.domes + 4.4) + on(F.amazed + 3.6, F.dawn + .2), joy: 1 }; her = { ...b, yaw: Math.PI - .2 + .12 * sway, lookUp: .7, look: .35 * Math.sin((t - F.walls) * .8 - .6), gasp: on(F.amazed - .2, F.amazed + 4), clap: on(F.towers + 2, F.towers + 5) + on(F.amazed + 4.2, F.dawn + .2), akimbo: 0, joy: 1 }; }
    else if (t < F.hug) { const [a, b] = AWAY_AT; his = { ...a, yaw: Math.PI, lookUp: .4, cheer: on(F.dawn + 2.6, F.dawn + 5.4), joy: 1 }; her = { ...b, yaw: Math.PI - .2, lookUp: .4, clap: on(F.dawn + 3, F.dawn + 6), joy: 1 }; }
    else if (t < F.home) { his = { ...HUG, yaw: facing(HUG, L.mother) + .25 * (1 - on(S.hug[0] - .6, F.home + 1)), talk: on(F.hug + .3, F.hug + 2.2, .3), palm: on(F.hug + .2, F.hug + 2.2), hug: on(...S.hug), joy: 1 }; her = { ...L.mother, yaw: facing(L.mother, HUG), call: .7 * on(F.hug + .2, F.hug + 2), hug: on(S.hug[0] - .3, S.hug[1]), joy: 1 }; }
    else { const [a, b] = walks, there = t > S.walk[1]; his = { ...a.at(t), look: .5 * on(F.home + 1, F.home + 3.4), lookUp: .3 * on(F.home, F.home + 5), wave: on(...S.wave), joy: 1 }; her = { ...b.at(t), look: -.5 * on(F.home + 1.6, F.home + 4), wave: on(S.wave[0] + .3, S.wave[1]), joy: 1 }; if (there) his.yaw = her.yaw = 0; }
    actors.hero.pose(his, dt, cut); actors.mother.pose(her, dt, cut);
    if (t >= S.conduct[0] && t < F.hug) turn = -2.8; if (t >= F.home) turn = -2.6;
    genie.yaw = cut ? turn : turnToward(genie.yaw, turn, dt, 2.6);
    P.think = on(F.wish + 1.6, F.wish + 4.4); P.talk = on(F.spell + .4, F.spell + 2.8, .3); P.bow = on(...S.bow); P.cheer = on(...S.spell, .6) + on(F.dawn + 2, F.hug, .6); P.offer = on(...S.conduct, .8); P.laugh = on(F.hug + .4, F.hug + 4, .6); P.wave = on(F.home + 1, F.end + 1);
    genie.look = t < F.spell ? [-.6, -.4] : t < F.walls ? [-.3, 0] : t < F.hug ? [.4 * Math.sin(t * .9), .5] : [-.3, -.3];
    palace.built = part(t, S.build); hill.day = smooth(part(t, S.dawn));
    if (passed(.2) || passed(S.walk[0])) sound('steps');
    if (passed(S.wish[0])) sound('hello');
    if (passed(S.bow[0]) || passed(F.hug + .5)) sound('hoho');
    if (passed(S.spell[0])) { sound('genie'); sparkle(2.2, 3.6, -1.6, 0xd8a0ff, 26); }
    if (passed(S.spell[0] + 2)) sparkle(2.2, 3.8, -1.6, 0xffe07a, 26);
    for (let i = 0; i < palace.count; i++) if (passed(S.build[0] + (S.build[1] - S.build[0]) * palace.landed(i))) sound(i % 2 ? 'place' : 'build');
    if (passed(S.gasp[0] + .3)) sound('gasp');
    if (passed(S.dawn[0] + .5)) sound('sunrise');
    if (passed(S.dawn[1] - 1.4)) { sparkle(0, 13, -16, 0xffe07a, 30, .4); sound('cheer'); }
    if (passed(S.wave[0])) { sound('hello'); sparkle(0, 9, -13, 0xffe07a, 30, .4); }
    before = t;
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, P = genie.pose, home = L.aladdin; if (n >= I.end) { trick.stop(); return; }
    heading = turnToward(heading, home.yaw, dt, 3); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
    if (now === 'tiny') {
      const size = (.25 + .85 * smooth(span(n, I.grow))) * smooth(span(n, [I.grow[0], I.grow[0] + .4])) * (1 - smooth(span(n, I.away)));
      T.toss = hold(n, I.hands, .7); T.lookUp = .4 * hold(n, [1, 6.4], .7); tiny.show(size, smooth(span(n, I.open)) * (1 - smooth(span(n, I.shut))), 2.75 + .05 * Math.sin(n * 2), n, part(n, I.burst)); P.cheer = hold(n, [3, 5.6], .6); ask(mother, 'clap', hold(n, [3, 6], .7));
      if (trick.passed(I.grow[0])) sound('rise');
      if (trick.passed(I.open[0])) sound('chest');
      if (trick.passed(I.burst[0] + .2)) sound('fireworks');
      if (trick.passed(I.away[0])) sound('shrink');
    } else if (now === 'paint') {
      I.throws.forEach((window, i) => { const u = part(n, window), side = i % 2 ? 1 : -1; if (u > 0 && u < 1) paint.show(i, u, [side * .5, 2.6, -.2], palace.marks[i]); if (trick.passed(window[0])) sound('throw'); if (trick.passed(window[0] + (window[1] - window[0]) * .8)) { palace.scheme = i + 1; sound('paint'); sparkle(...palace.marks[i], [0xff9ab8, 0xc8f07a, 0xffe07a][i], 30, .4); } });
      if (n > I.throws[2][1]) paint.hide();
      T.cheer = Math.max(...I.throws.map(([from]) => hold(n, [from - .75, from + .15], .7)), hold(n, I.cheer, .69)); P.laugh = hold(n, [2.6, 4], .6); P.cheer = hold(n, [6.8, 8], .6); ask(mother, 'clap', hold(n, [2.6, 7.8], .7));
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else {
      const built = part(n, I.build) * (1 - part(n, I.away)); throne.show(built, n); T.sit = hold(n, I.sit, .7); T.wave = hold(n, I.wave, .69); T.cheer = hold(n, I.cheer, .6); P.bow = hold(n, [3.2, 5], .6); ask(mother, 'clap', hold(n, [3.3, 6.6], .7));
      if (trick.passed(I.build[0])) sound('throne');
      if (trick.passed(I.build[1])) { sound('fanfare'); sparkle(0, 3.4, -.5, 0xffe07a, 26); }
      if (trick.passed(I.cheer[0])) sound('cheer');
      if (trick.passed(I.away[0])) sound('throne');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    if (film.playing) act(time, step); else { const n = trick.update(step); if (trick.active) perform(n, step); together.join(step); }
    for (const thing of [hero, mother, genie, hill, palace, sky, sparkles, closeUps]) thing.update(step);
    shadows?.update(step);
  }
  function resetPose() {
    time = before = 0;
    for (const thing of [trick, closeUps, cuts, hero, mother, genie, hill, palace, sky]) thing.reset();
    for (const actor of Object.values(actors)) actor.release();
    shadows?.reset();
    together.reset(); sparkles.clear(); heading = L.aladdin.yaw; next = 0; now = TRICKS.order[0]; rest(); genie.grow = 1; update(0);
  }
  function reset() { film.reset(); resetPose(); }
  const near = target => { // a tap on a thing far off brings the camera to it first
    const plan = PALACE_CLOSE_UPS[target.id]; if (!plan) return target;
    const close = closeUps.target(plan, target.onTap); return { ...target, onTap: close.onTap, cinematic: () => (film.playing || trick.active ? null : close.cinematic()) };
  };
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [0, -1], half: 9, intensity: .5, keep: node => !/new palace|valley/i.test(node.name) });
  return Object.assign(template.complete({ update, reset, music: MUSIC['new-palace'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); closeUps.block(TRICK_CINEMATICS[now].duration); } },
    ...[mother, genie, palace, ...hill.targets].map(one => near(targetOf(one))),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
