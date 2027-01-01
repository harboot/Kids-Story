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
import { TABLE, createBowlTower, createFeast, createFruitWhirl, createGiantBread } from './feast.js';
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { arc } from './props.js';
import { ROOFTOP, createRooftop, rooftopGround } from './rooftop.js';
import { addSky } from './sky.js';
import { closeUpOf, createActor, createCuts, createWalk, facing } from './stage.js';
import { FEAST_FILM as F, createBigFeastFilm } from './big-feast-watch.js';

// Scene 5, "The Big Feast". The film (big-feast-watch.js): on the roof terrace of their little
// house there is only an empty bowl on the table. The genie comes out of the lamp, dish after dish
// flies in, and the lanterns and the stars come out. In play every tap on Aladdin is the next
// surprise: fruit whirls round him, bowls pile up on his hands, and a bread grows with every throw.
export const FEAST_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), mother: Object.freeze({ x: -2, z: -.25, yaw: .5 }), lamp: Object.freeze([1.35, 0, -.55]), genie: Object.freeze({ hips: Object.freeze([2.05, 1.75, -1.8]), yaw: -.42 }) });
const L = FEAST_LAYOUT, SPOUT = Object.freeze([L.lamp[0] + .16, .26, L.lamp[2] - .31]), HANDS = Object.freeze([L.genie.hips[0] - .5, 2.7, L.genie.hips[2] + .9]);
/** What happens when, in the film's own seconds. */
export const FEAST_STEPS = Object.freeze({
  hug: [F.home + 2.4, F.home + 5.6], come: [F.home, F.home + 2.2], sad: [F.empty + .6, F.empty + 5.6], rub: [F.wish + 1.6, F.wish + 5], grow: [F.wish + 4.6, F.hello + 1.4], gasp: [F.hello - .6, F.hello + 3.4], bow: [F.hello + 2, F.hello + 4.4], wave: [F.hello + 4.6, F.hello + 6.8],
  serve: [F.serve + .4, F.table - .6], fly: [F.serve + 2, F.table - .3], party: [F.table, F.table + 5.6], bites: Object.freeze([F.eat + 1.9, F.eat + 4.9]), motherBites: Object.freeze([F.eat + .8, F.eat + 3.6]), laugh: [F.eat + 5.8, F.lights + .4], evening: [F.lights + .6, F.lights + 5.6], cheer: [F.thanks + 3.4, F.end + 1],
});
const S = FEAST_STEPS, close = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
// Where the two stand, shot by shot: [Aladdin, his mother].
const HOME = Object.freeze({ x: -1.24, z: -.2 }), AT_TABLE = Object.freeze([Object.freeze({ x: .3, z: .5 }), Object.freeze({ x: -1.05, z: .45 })]), BY_LAMP = Object.freeze({ x: .62, z: -.45 }), BOWL = Object.freeze([-.42, 2.12]);
export const feastGround = (x, z) => (close(x, z, [L.genie.hips[0], L.genie.hips[2]], 1.4) ? 5 : close(x, z, [L.mother.x, L.mother.z], .8) ? 2.1 : Math.hypot((x - TABLE.x) / TABLE.wide, (z - TABLE.z) / TABLE.deep) < 1.1 ? 1.4 : rooftopGround(x, z));
export const FEAST_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { position: Object.freeze([.5, 2.7, 6]), target: Object.freeze([0, 1.8, 0]), orbitGround: feastGround });
export const TRICKS = Object.freeze({ order: Object.freeze(['fruit', 'bowls', 'bread']),
  fruit: Object.freeze({ end: 8.2, whirl: [.2, 7.8], swirl: [.4, 4], cheer: [4.4, 6.2] }),
  bowls: Object.freeze({ end: 8.8, hands: [.1, 7.4], pile: [.5, 4], away: [5.9, 8], clap: [2.6, 5.8] }),
  bread: Object.freeze({ end: 8.6, hands: [.2, 5.7], show: [.4, 1], throws: Object.freeze([Object.freeze([1.3, 2.4]), Object.freeze([2.7, 3.9]), Object.freeze([4.2, 5.6])]), sizes: Object.freeze([.45, .85, 1.35, 1.7]), burst: [5.6, 7.6], cheer: [5.9, 7.5] }) });
/** Camera moments of the things that stand far off or are small. */
const R = ROOFTOP;
export const FEAST_CLOSE_UPS = Object.freeze({
  'feast-table': closeUpOf([TABLE.x, TABLE.z], { y: .7, distance: 3.6, height: 1.6, look: [0, .7, 1.8], angle: .15 }), stork: closeUpOf(R.stork, { y: 2.6, distance: 4.4, height: 0.5, side: 0.38 }), laundry: closeUpOf(R.laundry, { y: 1.7, distance: 4.4, height: 0.5, side: 0.18, from: FEAST_POSE, lift: 1.2 }), 'roof-cats': closeUpOf(R.cats, { y: 1, distance: 3.6, height: 0.7, side: 0.18, from: FEAST_POSE, lift: 1.2, arrive: 1.5, back: 1.6 }),
  'orange-trees': closeUpOf(R.oranges, { y: 1.3, distance: 4.1, height: 0.6, side: 0.38, from: FEAST_POSE, lift: 1.2 }), 'roof-drums': closeUpOf(R.drums, { y: .8, distance: 3.8, height: 0.9, side: 0.18, from: FEAST_POSE, lift: 1.2 }), kite: closeUpOf(R.kite, { y: 2.9, distance: 5, height: -0.3, side: 0.18, from: FEAST_POSE, lift: 0 }), pillows: closeUpOf(R.pillows, { y: .7, distance: 3.6, height: 1.0, side: 0.18, from: FEAST_POSE, lift: 0 }), samovar: closeUpOf(R.samovar, { y: 1.1, distance: 3.6, height: 0.8, side: 0.18, from: FEAST_POSE, lift: 0 }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  fruit: view(8.4, { t: 2, look: [0, 1.8, 0], angle: .2, distance: 6, height: .6 }, { t: 6, look: [0, 1.8, 0], angle: -.2, distance: 6, height: .4 }),
  bowls: view(9, { t: 2.2, look: [0, 2.4, 0], angle: .15, distance: 6.6, height: .2 }, { t: 5.8, look: [0, 2.5, 0], angle: -.15, distance: 6.4, height: 0 }),
  bread: view(8.8, { t: 1.4, look: [0, 2.2, 0], angle: -.12, distance: 6.4, height: .1 }, { t: 5.4, look: [0, 2.7, 0], angle: .12, distance: 7.4, height: -.4 }, { t: 6.8, look: [0, 1.7, 0], angle: .05, distance: 6.2, height: .9 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createBigFeastScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'big-feast'), ...FEAST_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xd08a90, fog: [42, 125], fogColor: 0xd89088, hemisphere: [0xfff0ec, 0xb07868, 2.1], sun: { color: 0xffd0a0, intensity: 2, position: [-5, 8, 9] } });
  const sky = addSky(THREE, scene, { top: 0x2f3f98, mid: 0xa868b8, horizon: 0xffa878, sun: { direction: [.42, .5, -.76], color: 0xfff6d8, size: 5 }, clouds: { color: 0xf0b8d0, emissive: 0x6a3a70 } });
  const sound = createStorySound(audio), roof = createRooftop(THREE, scene, kit, { sound }), feast = createFeast(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), mother = person('mother'), genie = createGenie(THREE, scene, kit, { sound });
  const lamp = createLamp(THREE, scene, kit), fruit = createFruitWhirl(THREE, scene), bowls = createBowlTower(THREE, scene), bread = createGiantBread(THREE, scene, kit); lamp.scale.setScalar(.62); lamp.position.set(...L.lamp); lamp.rotation.y = 1.09;
  Object.assign(genie, { hips: [...L.genie.hips], yaw: L.genie.yaw, spout: SPOUT });
  const sparkles = createSparkles(THREE, scene, { count: 100, name: 'Feast sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16) => sparkles.emit(spot.set(x, y, z), { amount, spread: 1, speed: .9, size: .12, life: 1.3, tint });
  // A date like the ones on the table, held during each bite.
  const date = (who, name) => {
    const piece = kit.mesh(kit.round, kit.matte(0x9a4a28), 0, -.02, .075, .078, .061, .1, who.joint('rightWrist'));
    piece.name = name;
    return piece;
  };
  const heroDate = date(hero, 'Aladdin’s date'), motherDate = date(mother, 'Mother’s date');
  const right = new THREE.Vector3(), left = new THREE.Vector3(), together = createCrowd([mother]), { ask } = together;
  let heading = 0, next = 0, now = TRICKS.order[0], pile = 0, bake = 0, high = 2.5, moment = 0;

  let time = 0, before = 0, shadows = null;
  const film = createBigFeastFilm({ at: seconds => { time = seconds; }, start() { resetPose(); } });
  const cuts = createCuts(() => film), actors = { hero: createActor(hero, { speed: 3.2 }), mother: createActor(mother) }, closeUps = createCloseUps(), come = createWalk([[3, 1], [1.2, -.1], [HOME.x, HOME.z]], S.come);
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd() { resetTravel(hero.travel); rest(); } });
  const ready = () => !film.playing && !trick.active && !hero.busy && !closeUps.active;
  const hide = () => { fruit.show(0); bowls.show(0); bread.burst(0); bake = 0; pile = feast.party = 0; for (const name of Object.keys(genie.pose)) genie.pose[name] = 0; };
  let served = 0;
  /** In Play: a full table, the genie, and the evening lights. */
  function rest() { hide(); heroDate.visible = motherDate.visible = false; served = 1; genie.grow = 1; roof.evening = 1; }

  /** The film at `t` seconds: where both are, and what the genie and the dishes do. */
  function act(t, dt) {
    const cut = cuts.cut(t), passed = at => before < at && t >= at, on = (a, b, edge = .7) => between(t, a, b, edge), bite = at => on(at, at + 1, .35), [hisSeat, herSeat] = AT_TABLE, P = genie.pose;
    let his, her;
    if (t < F.empty) { const w = come.at(t); his = { ...w, yaw: t < S.come[1] ? w.yaw : facing(HOME, L.mother), hug: on(S.hug[0] - .4, S.hug[1]), joy: 1 }; her = { ...L.mother, yaw: facing(L.mother, t < S.come[1] ? [w.x, w.z] : HOME), wave: on(.1, 1.7, .5), hug: on(...S.hug), joy: 1, gasp: .5 * on(-1, 1.2) }; }
    else if (t < F.wish) { his = { ...hisSeat, yaw: facing(hisSeat, BOWL), sad: on(...S.sad), look: .5 * on(F.empty + 2.6, F.empty + 4.6), think: on(F.empty + 4.4, F.empty + 7), joy: on(F.empty + 6.2, F.wish + 1) }; her = { ...herSeat, yaw: facing(herSeat, BOWL), sad: on(F.empty + .4, F.wish + .4), nod: .5 * on(F.empty + 1, F.empty + 3.4), look: -.5 * on(F.empty + 3.2, F.empty + 5.4) }; }
    else if (t < F.hello) { his = { ...BY_LAMP, yaw: facing(BY_LAMP, [L.lamp[0], L.lamp[2]]), crouch: .85 * on(F.wish + .6, S.rub[1] + .2, .9), reach: on(F.wish + 1, S.rub[1], .8), talk: on(F.wish + .3, F.wish + 2.6, .3), joy: .6, look: .12 * Math.sin(t * 5) * on(...S.rub), lookUp: on(S.rub[1], F.hello + 1) }; her = { ...L.mother, yaw: facing(L.mother, BY_LAMP), think: on(F.wish + .6, F.wish + 4.4), gasp: on(S.rub[1] - .4, F.hello + 1) }; }
    else if (t < F.serve) { his = { x: -.25, z: -.1, yaw: t < F.hello + 3 ? 1.2 : -1.2, point: on(F.hello + .6, F.hello + 2.6), lookUp: .5 * on(F.hello, F.hello + 3), talk: on(F.hello + 3.2, F.hello + 5.6, .3), joy: 1 }; her = { ...L.mother, yaw: 1.2, gasp: on(S.gasp[0], S.gasp[1]), call: on(S.gasp[0], S.gasp[1] - .6), lookUp: .7, wave: on(S.wave[0] + .3, S.wave[1]), joy: on(S.gasp[1], F.serve + 1) }; }
    else if (t < F.table) { const follow = Math.sin(t * .9); his = { ...L.aladdin, yaw: t < F.dance ? 1 : .1 + .5 * follow, lookUp: .75, look: .4 * follow, gasp: .5 * on(F.serve + 1.6, F.serve + 4), joy: 1, clap: on(F.dance - 1.6, F.dance + 1.6), cheer: on(F.dance + 3.4, F.dance + 6.4) }; her = { ...L.mother, yaw: t < F.dance ? 1.1 : .5 + .5 * Math.sin(t * .9 - .5), lookUp: .75, look: .4 * Math.sin(t * .9 - .5), gasp: .6 * on(F.serve + 1.2, F.serve + 5), joy: on(F.serve + 4.6, F.table + 1), clap: on(F.dance + 1, F.dance + 5.4) }; }
    else if (t < F.eat) { his = { ...hisSeat, yaw: .05, bow: .4 * on(F.table + .4, F.table + 5.6), look: .5 * Math.sin((t - F.table) * 1.4), joy: 1, point: on(F.table + 2, F.table + 3.8) }; her = { ...herSeat, yaw: .25, bow: .3 * on(F.table + 1.2, F.table + 5.4), look: -.4 * Math.sin((t - F.table) * 1.2), joy: 1, clap: on(F.table + 3.6, F.table + 6.2) }; }
    else if (t < F.lights) { const eats = S.bites.reduce((sum, at) => sum + bite(at), 0), she = S.motherBites.reduce((sum, at) => sum + bite(at), 0); his = { ...hisSeat, yaw: .05 - .5 * on(...S.laugh), call: .88 * eats, reach: S.bites.reduce((sum, at) => sum + .7 * on(at - 1, at - .1, .35), 0), joy: 1 - eats, laugh: .8 * on(...S.laugh) }; her = { ...herSeat, yaw: .2 + .5 * on(...S.laugh), call: .88 * she, reach: S.motherBites.reduce((sum, at) => sum + .7 * on(at - .9, at - .1, .3), 0), joy: 1 - she, laugh: .7 * on(S.laugh[0] + .3, S.laugh[1]) }; }
    else if (t < F.thanks) { his = { x: .15, z: -.5, yaw: Math.PI + .2, lookUp: .9, point: on(F.lights + 1.8, F.lights + 4), look: .3 * Math.sin(t), joy: 1 }; her = { x: -.85, z: -.5, yaw: Math.PI - .1, lookUp: .9, look: .3 * Math.sin(t + 1), clap: on(F.lights + 3.6, F.lights + 6.4), joy: 1 }; }
    else { his = { ...L.aladdin, yaw: t < F.thanks + 3 ? 1.15 : .15, bow: .5 * on(F.thanks + .8, F.thanks + 2.4), lookUp: .4 * on(F.thanks, F.thanks + 3), talk: on(F.thanks + .2, F.thanks + 2.4, .3), cheer: on(...S.cheer), joy: 1 }; her = { ...L.mother, yaw: t < F.thanks + 3 ? 1.15 : .5, bow: .4 * on(F.thanks + 1, F.thanks + 2.6), laugh: on(F.thanks + 3, F.thanks + 5), clap: on(F.thanks + 5, F.end + 1), joy: 1 }; }
    actors.hero.pose(his, dt, cut); actors.mother.pose(her, dt, cut);
    heroDate.visible = S.bites.some(at => t > at - .6 && t < at + .5); motherDate.visible = S.motherBites.some(at => t > at - .6 && t < at + .5);
    genie.grow = part(t, S.grow); P.bow = on(...S.bow, .7); P.wave = on(...S.wave, .5); P.talk = on(S.bow[0] - .4, S.bow[1], .3) + on(F.serve + .3, F.serve + 2.6, .3); P.offer = on(...S.serve, .7); P.laugh = .8 * on(F.table + .6, F.eat - .6, .6) + on(F.thanks + 2.6, F.thanks + 5, .6); P.cheer = on(F.dance + 4.8, F.table + .2, .6) + on(F.thanks + 5.2, F.end + 1, .6);
    genie.look = t < F.serve ? [-.6, -.5] : t < F.table ? [.5 * Math.sin(t * .9), .1] : t < F.lights ? [-.5, -.6] : t < F.thanks ? [0, .6] : [-.5, -.5];
    served = part(t, S.fly); feast.party = .5 * on(...S.party, .8); roof.evening = part(t, S.evening);
    if (passed(.2)) sound('steps');
    if (passed(S.hug[0])) sound('hello');
    if (passed(S.sad[0] + .6) || passed(S.sad[0] + 3.4)) sound('hungry');
    if (passed(S.rub[0] + .2)) sound('rub');
    if (passed(S.grow[0])) sound('genie');
    if (passed(S.grow[0] + .6)) sparkle(1.9, 1.6, -1.4, 0xd8a0ff, 24);
    if (passed(S.gasp[0] + .6)) sound('gasp');
    if (passed(S.bow[0]) || passed(S.cheer[0] + 1.4)) sound('fanfare');
    if (passed(S.fly[0])) { sound('dishes'); sparkle(...HANDS, 0xffe07a, 24); }
    for (const at of [F.serve + 5, F.dance + 1, F.dance + 4.4]) if (passed(at)) { sound('dishes'); sparkle(...HANDS, 0xffb0e0, 16); }
    if (passed(S.fly[1])) { sound('plates'); sparkle(0, 1.1, 1.9, 0xffe07a, 26); }
    if (passed(S.laugh[0]) || passed(F.thanks + 2.8)) sound('hoho');
    if (passed(S.evening[0] + .4)) sound('evening');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, -.2, 0xffe07a, 26); }
    before = t;
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, home = L.aladdin, P = genie.pose; if (n >= I.end) { trick.stop(); return; }
    heading = turnToward(heading, home.yaw, dt, 3); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
    if (now === 'fruit') {
      T.swirl = hold(n, I.swirl, .7); T.cheer = hold(n, I.cheer, .69); fruit.show(hold(n, I.whirl, 1.7), n); P.cheer = hold(n, [1.2, 5.6], .7); ask(mother, 'clap', hold(n, [1.4, 6], .7));
      if (trick.passed(I.whirl[0])) sound('fruits');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffb04a, 22); }
    } else if (now === 'bowls') {
      T.toss = hold(n, I.hands, .7); T.lookUp = .35 * hold(n, [1.2, 6], .7); pile = part(n, I.pile) * (1 - part(n, I.away)); P.laugh = hold(n, [3.2, 5.6], .6); ask(mother, 'call', hold(n, [2, 5], .7)); ask(mother, 'clap', hold(n, [7, 8.4], .5));
      if (trick.passed(I.pile[0])) sound('bowls');
      if (trick.passed(I.pile[1])) { sound('fanfare'); sparkle(0, 4, 0, 0xffe07a, 20); }
      if (trick.passed(I.away[0])) sound('bowls');
    } else {
      T.toss = hold(n, I.hands, .7); T.cheer = hold(n, I.cheer, .69); let size = I.sizes[0] * smooth(span(n, I.show)), y = 2.5; I.throws.forEach((window, i) => { const u = part(n, window); size += (I.sizes[i + 1] - I.sizes[i]) * smooth(u); y += arc(u, .7 + .25 * i); if (trick.passed(window[0])) sound('throw'); });
      const fallen = n >= I.burst[0]; bake = fallen ? 0 : size; high = y; bread.burst(fallen ? part(n, I.burst) : 0, 2.6); T.lookUp = .4 * hold(n, [1.2, 5.6], .6); P.cheer = hold(n, [5.4, 7.6], .6); ask(mother, 'clap', hold(n, [5.7, 8], .6));
      if (trick.passed(I.burst[0])) { sound('cookies'); sparkle(0, 2.7, 0, 0xffe07a, 30); }
      if (trick.passed(I.cheer[0] + .2)) sound('cheer');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0; moment += step;
    if (film.playing) act(time, step); else { const n = trick.update(step); if (trick.active) perform(n, step); together.join(step); }
    for (const thing of [hero, mother, genie, roof, sky, feast, sparkles, closeUps]) thing.update(step);
    shadows?.update(step);
    feast.show(served, HANDS, film.playing ? .95 : .11);
    hero.object.updateWorldMatrix(true, true); hero.joint('rightWrist').getWorldPosition(right); hero.joint('leftWrist').getWorldPosition(left); right.add(left).multiplyScalar(.5); bowls.show(pile, moment, [right.x, right.y + .12, right.z]); bread.show(bake, high, moment);
  }
  function resetPose() {
    time = before = 0;
    for (const thing of [trick, closeUps, cuts, hero, mother, genie, roof, sky, feast]) thing.reset();
    for (const actor of Object.values(actors)) actor.release();
    shadows?.reset();
    together.reset(); sparkles.clear(); heading = next = served = moment = 0; genie.grow = 0; now = TRICKS.order[0]; rest(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  const near = target => { // a tap on a thing far off brings the camera to it first
    const plan = FEAST_CLOSE_UPS[target.id]; if (!plan) return target;
    const close = closeUps.target(plan, target.onTap); return { ...target, onTap: close.onTap, cinematic: () => (film.playing || trick.active ? null : close.cinematic()) };
  };
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [0, .4], half: 8, intensity: .5, keep: node => !/roof houses|scenery/i.test(node.name) });
  return Object.assign(template.complete({ update, reset, music: MUSIC['big-feast'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); closeUps.block(TRICK_CINEMATICS[now].duration); } },
    ...[mother, genie, feast.target, ...roof.targets].map(one => near(targetOf(one))),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
