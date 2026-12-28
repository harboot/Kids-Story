import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { between } from '../../core/story-watch.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { TABLE, createBowlTower, createFeast, createFruitWhirl, createGiantBread } from './feast.js';
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { createBigFeastFilm } from './big-feast-watch.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { arc } from './props.js';
import { createRooftop, rooftopGround } from './rooftop.js';
import { addSky } from './sky.js';

// Scene 5, "The Big Feast": on the roof terrace of their little house there is only an empty
// bowl on the table. The genie comes out of the lamp and dish after dish flies in; when they
// cheer, the lanterns and the stars come out. Every tap on Aladdin is the next surprise: fruit
// whirls round him, bowls pile up on his hands, and a bread grows bigger with every throw.
export const FEAST_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), mother: Object.freeze({ x: -2, z: -.25, yaw: .5 }), lamp: Object.freeze([1.35, 0, -.55]), genie: Object.freeze({ hips: Object.freeze([2.05, 1.75, -1.8]), yaw: -.42 }) });
const L = FEAST_LAYOUT, SPOUT = Object.freeze([L.lamp[0] + .16, .26, L.lamp[2] - .31]), HANDS = Object.freeze([L.genie.hips[0] - .5, 2.7, L.genie.hips[2] + .9]);
export const FEAST_STEPS = Object.freeze({ sad: [.2, 1.6], point: [.8, 2.6], grow: [1.5, 3.3], gasp: [2.3, 4], serve: [3.7, 8.6], fly: [4.2, 8.8], look: [4.4, 7], cheer: [7.6, 9.4], clap: [7.2, 9.8], evening: [8.6, 11.4], laugh: [9.8, 11.6], hello: [11.2, 12.6], settle: 13.4 });
const S = FEAST_STEPS, close = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
export const feastGround = (x, z) => (close(x, z, [L.genie.hips[0], L.genie.hips[2]], 1.4) ? 5 : close(x, z, [L.mother.x, L.mother.z], .8) ? 2.1 : Math.hypot((x - TABLE.x) / TABLE.wide, (z - TABLE.z) / TABLE.deep) < 1.1 ? 1.4 : rooftopGround(x, z));
export const FEAST_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { position: Object.freeze([.5, 2.7, 6]), target: Object.freeze([0, 1.8, 0]), orbitGround: feastGround });
export const TRICKS = Object.freeze({ order: Object.freeze(['fruit', 'bowls', 'bread']),
  fruit: Object.freeze({ end: 8.2, whirl: [.2, 7.8], swirl: [.4, 4], cheer: [4.4, 6.2] }),
  bowls: Object.freeze({ end: 8.8, hands: [.1, 7.4], pile: [.5, 4], away: [5.9, 8], clap: [2.6, 5.8] }),
  bread: Object.freeze({ end: 8.6, hands: [.2, 5.7], show: [.4, 1], throws: Object.freeze([Object.freeze([1.3, 2.4]), Object.freeze([2.7, 3.9]), Object.freeze([4.2, 5.6])]), sizes: Object.freeze([.45, .85, 1.35, 1.7]), burst: [5.6, 7.6], cheer: [5.9, 7.5] }) });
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
  setupSceneLighting(THREE, scene, { sky: 0xd08a90, fog: [42, 125], fogColor: 0xd89088, hemisphere: [0xfff0ec, 0xb07868, 2.1], sun: { color: 0xffd0a0, intensity: 2, position: [-5, 8, 9] } });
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

  let storyTime = 0, passed = () => false;
  const film = createBigFeastFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd() { resetTravel(hero.travel); rest(); } });
  const ready = () => !film.playing && !trick.active && !hero.busy;
  const hide = () => { fruit.show(0); bowls.show(0); bread.burst(0); bake = 0; pile = feast.party = 0; for (const name of Object.keys(genie.pose)) genie.pose[name] = 0; };
  let served = 0;
  /** In Play: a full table, the genie, and the evening lights. */
  function rest() { hide(); heroDate.visible = motherDate.visible = false; served = 1; genie.grow = 1; roof.evening = 1; }

  function act(t, dt) {
    const T = hero.travel, M = mother.travel, home = L.aladdin;
    const approach = 1 - smooth(span(t, [0, 1.45]));
    const table = smooth(span(t, [8.65, 9.65])) * (1 - smooth(span(t, [11.72, 13.3])));
    const steps = .6 * between(t, 0, 1.45, .35)
      + .55 * (between(t, 8.65, 9.65, .28) + between(t, 11.72, 13.3, .34));
    const bite = between(t, 9.65, 10.45, .25), motherBite = between(t, 10.1, 10.98, .27);
    const want = t < 1.35 ? -1.86 : t < S.fly[0] ? 1.05 : t < 11.72 ? .04 : Math.PI;
    heading = t < .05 ? want : turnToward(heading, t > 12.65 ? home.yaw : want, dt, 3.2);
    Object.assign(T, { weight: 1, x: home.x + 1.24 * approach, z: home.z + .37 * approach + .72 * table, yaw: heading, walk: steps,
      point: hold(t, S.point, .6), lookUp: .6 * hold(t, S.look, .7), cheer: hold(t, [S.cheer[0], 8.59], .55),
      call: .88 * bite, laugh: .67 * between(t, 10.56, 11.58, .36), wave: hold(t, S.hello, .69) });
    Object.assign(M, { nod: .5 * hold(t, S.sad, .5), call: .9 * Math.max(hold(t, S.gasp, .6), motherBite), lookUp: .6 * hold(t, S.look, .7),
      clap: hold(t, [S.clap[0], 8.68], .65), laugh: .62 * between(t, 11, 12.1, .36) });
    heroDate.visible = bite > .1 && t < 10.04;
    motherDate.visible = motherBite > .1 && t < 10.58;
    genie.grow = part(t, S.grow); genie.pose.offer = hold(t, S.serve, .6); genie.pose.laugh = hold(t, S.laugh, .6); served = part(t, S.fly); feast.party = .6 * hold(t, [S.fly[1] + .2, S.laugh[1]], .8); roof.evening = part(t, S.evening);
    if (passed(.3)) sound('hungry');
    if (passed(S.point[0])) sound('hello');
    if (passed(S.grow[0])) sound('genie');
    if (passed(S.grow[0] + .6)) sparkle(1.9, 1.6, -1.4, 0xd8a0ff, 24);
    if (passed(S.gasp[0] + .2)) sound('gasp');
    if (passed(S.fly[0])) { sound('dishes'); sparkle(...HANDS, 0xffe07a, 24); }
    if (passed(6.6)) sound('dishes');
    if (passed(S.fly[1])) { sound('plates'); sparkle(0, 1.1, 1.9, 0xffe07a, 26); }
    if (passed(S.cheer[0])) sound('cheer');
    if (passed(S.evening[0] + .4)) sound('evening');
    if (passed(S.laugh[0])) sound('hoho');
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
    if (film.playing) { act(storyTime, step); passed = () => false; } else { const n = trick.update(step); if (trick.active) perform(n, step); together.join(step); }
    for (const thing of [hero, mother, genie, roof, sky, feast, sparkles]) thing.update(step);
    feast.show(served, HANDS, film.playing ? .95 : .11);
    hero.object.updateWorldMatrix(true, true); hero.joint('rightWrist').getWorldPosition(right); hero.joint('leftWrist').getWorldPosition(left); right.add(left).multiplyScalar(.5); bowls.show(pile, moment, [right.x, right.y + .12, right.z]); bread.show(bake, high, moment);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [trick, hero, mother, genie, roof, sky, feast]) thing.reset();
    together.reset(); sparkles.clear(); heading = next = served = moment = 0; genie.grow = 0; now = TRICKS.order[0]; rest(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC['big-feast'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); } },
    ...[mother, genie, feast.target, ...roof.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
