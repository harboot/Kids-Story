import { addGroup } from '../../core/geometry.js';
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
import { createSnore } from './clues.js';
import { createCrowd } from './crowd.js';
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { BAY, WATER, addHull, bayGround, createLanternBay } from './lantern-bay.js';
import { createFirePictures, createLightRibbons, createLightWhale, createOwnLantern, createSkyLanterns } from './lantern-magic.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createNewPalace } from './new-palace.js';
import { createBlanket } from './night-tricks.js';
import { FLEET, createPartyBoats } from './party-boats.js';
import { createReaction } from './props.js';
import { addSky } from './sky.js';
import { closeUpOf, createActor, createCuts, createWalk, facing } from './stage.js';
import { PARTY_FILM as F, createPartyFilm } from './party-watch.js';

// Scene 10, "The Lantern Party". The film (party-watch.js): on the quay below the palace the genie
// blows a light into Aladdin's lantern. Aladdin lets it go, and from the whole city hundreds more
// follow: everybody is there, in boats all round the quay, on the bridge and along the shore. The
// magician sleeps through it all in a little boat. In play every tap on Aladdin is the next
// surprise: a whale of light over their heads, fireworks that draw pictures, and ribbons of light.
export const PARTY_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), badra: Object.freeze({ x: -1.6, z: -.2, yaw: .3 }), mother: Object.freeze({ x: -2.95, z: -.95, yaw: .5 }), magician: Object.freeze({ x: 8.8, z: 5.4, yaw: -2.12 }), lamp: Object.freeze([1.35, 0, -.55]), genie: Object.freeze({ hips: Object.freeze([2.3, 1.75, -1.8]), yaw: -.42 }), pictures: Object.freeze([0, 9.4, -13]) });
const L = PARTY_LAYOUT, SPOUT = Object.freeze([L.lamp[0] + .16, .26, L.lamp[2] - .31]), AT_HOME = Object.freeze([-6, 15, -20]);
/** What happens when, in the film's own seconds. */
export const PARTY_STEPS = Object.freeze({
  come: [F.friends + .2, F.friends + 4.6], greet: [F.friends + .8, F.friends + 5.4], cake: F.cake + 1, blow: [F.light + 1.4, F.light + 4.4], light: [F.light + 2.8, F.light + 4.8], lift: [F.lift + .8, F.lift + 5.2], fly: [F.lift + 3.8, F.hundreds + 5], rise: [F.hundreds - .6, F.sleeper + 2],
  snort: F.sleeper + 3, shots: Object.freeze([Object.freeze([F.fireworks + .3, F.fireworks + 4]), Object.freeze([F.fireworks + 2, F.fireworks + 5.8]), Object.freeze([F.fireworks + 3.8, F.happy - .2])]), together: [F.happy + .4, F.happy + 4], wave: [F.happy + 4.6, F.end + 1],
});
const S = PARTY_STEPS, close = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
export const partyGround = (x, z) => (close(x, z, [L.genie.hips[0], L.genie.hips[2]], 1.4) ? 5 : close(x, z, [L.badra.x, L.badra.z], .8) || close(x, z, [L.mother.x, L.mother.z], .8) ? 2.2 : close(x, z, [L.magician.x, L.magician.z], 1.6) ? 2.3 : bayGround(x, z));
export const PARTY_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { position: Object.freeze([.5, 2.6, 6]), target: Object.freeze([0, 1.9, 0]), orbitGround: partyGround });
export const TRICKS = Object.freeze({ order: Object.freeze(['whale', 'pictures', 'ribbons']),
  whale: Object.freeze({ end: 9, swim: [.2, 7.4], look: [.8, 6.4], wave: [3, 5.6] }),
  pictures: Object.freeze({ end: 9.4, shots: Object.freeze([Object.freeze([.6, 4]), Object.freeze([2.6, 6]), Object.freeze([4.6, 8.2])]), cheer: [6, 8] }),
  ribbons: Object.freeze({ end: 8.6, wind: [.3, 6.6], swirl: [.2, 3.6], cheer: [4.2, 6.6] }) });
/** Camera moments of the things that stand far off or are small: in the bay, and every boat of the fleet. */
const B0 = BAY;
export const PARTY_CLOSE_UPS = Object.freeze({
  guests: closeUpOf(B0.guests, { y: 1.1, distance: 5, height: 1.2, side: -0.02 }), 'party-cake': closeUpOf(B0.cake, { y: 1, distance: 4.6, height: 1.2, side: 0.18, from: PARTY_POSE, lift: 1.2 }), 'lantern-boat': closeUpOf(B0.junk, { y: 1.5, distance: 5, height: 0.5, side: 0.38, from: PARTY_POSE, lift: 0 }), 'swan-boat': closeUpOf(B0.swan, { y: .8, distance: 4.6, height: 1.3, side: 0.18, from: PARTY_POSE, lift: 2.6 }), 'frog-band': closeUpOf(B0.frogs, { y: .4, distance: 4, height: 1.6, side: 0.18 }),
  'lotus-light': closeUpOf(B0.lotus, { y: .5, distance: 4.2, height: 1.6, side: 0.18 }), dolphins: closeUpOf(B0.dolphins, { y: .6, distance: 4.8, height: 1.5, side: 0.18 }), 'party-camel': closeUpOf(B0.camel, { y: 1.1, distance: 4.8, height: 1.1, side: 0.18 }), magician: closeUpOf([L.magician.x, L.magician.z], { y: .9, distance: 4.2, height: 1.1 }),
});
// The side of each boat of FLEET that the camera comes to, clear of the other boats and the palace.
const BOAT_SIDES = Object.freeze({ 1: -.5, 2: -.2, 3: .4, 11: -.8, 13: .4, 21: 0, 26: -.2, 30: -.2 });
export const BOAT_CLOSE_UPS = Object.freeze(Object.fromEntries(FLEET.map((spot, i) => [`party-boat-${i + 1}`, closeUpOf(spot, { y: .9, distance: i === 21 ? 7 : 6.2, height: i === 21 ? 4.2 : 2.9, side: BOAT_SIDES[i] ?? .1, from: PARTY_POSE, lift: i === 21 ? 4 : 2.4, arrive: 1.6, back: 1.7 })])));
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  whale: view(9.2, { t: 1.8, look: [0, 2.9, 0], angle: .12, distance: 8.4, height: -.6 }, { t: 6.4, look: [0, 2.9, 0], angle: -.12, distance: 8.4, height: -.6 }),
  pictures: view(9.6, { t: 1.4, look: [0, 5.6, -7], angle: .04, distance: 13.6, height: -2 }, { t: 7.8, look: [0, 5.6, -7], angle: -.04, distance: 13.6, height: -2 }),
  ribbons: view(8.8, { t: 1.6, look: [-.2, 1.7, 0], angle: .22, distance: 6.4, height: .6 }, { t: 5.8, look: [-.2, 1.7, 0], angle: -.2, distance: 6.4, height: .4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createPartyScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'lantern-party'), ...PARTY_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x3a2f7a, fog: [50, 130], fogColor: 0x7a5a90, hemisphere: [0xf4dcf4, 0x80607c, 2], sun: { color: 0xffe0b8, intensity: 1.7, position: [4, 8, 9] } });
  const sky = addSky(THREE, scene, { top: 0x1a1f5c, mid: 0x5a3f98, horizon: 0xf08a88, sun: { direction: [.5, .5, -.72], color: 0xfff4d0, size: 5 }, clouds: { color: 0xa888c8, emissive: 0x30204c } });
  const sound = createStorySound(audio), bay = createLanternBay(THREE, scene, kit, { sound }), boats = createPartyBoats(THREE, scene, kit, WATER, { sound }), palace = createNewPalace(THREE, scene, kit), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), badra = person('badra'), mother = person('mother'), magician = person('magician'), genie = createGenie(THREE, scene, kit, { sound });
  palace.object.position.set(0, .4, -41); palace.object.scale.setScalar(1.05);
  const lamp = createLamp(THREE, scene, kit), own = createOwnLantern(THREE, scene, kit), lanterns = createSkyLanterns(THREE, scene), whale = createLightWhale(THREE, scene), pictures = createFirePictures(THREE, scene, L.pictures), ribbons = createLightRibbons(THREE, scene); lamp.scale.setScalar(.62); lamp.position.set(...L.lamp); lamp.rotation.y = 1.09; Object.assign(genie, { hips: [...L.genie.hips], yaw: L.genie.yaw, spout: SPOUT });
  const M0 = L.magician, boat = addGroup(THREE, scene, 'Sleeping boat', M0.x, 0, M0.z, M0.yaw), blanket = createBlanket(THREE, scene, kit, M0), snore = createSnore(THREE, scene, [M0.x - .2, 1.95, M0.z - .1]); addHull(THREE, kit, boat, { long: 3, wide: 1.7, tint: 0x5a3a9a, deck: .5 }); kit.mesh(kit.box, kit.matte(0x9a6a8a), 0, -.4, -.12, 1.2, .24, .6, boat);
  const sparkles = createSparkles(THREE, scene, { count: 90, name: 'Party sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16) => sparkles.emit(spot.set(x, y, z), { amount, spread: 1, speed: .9, size: .12, life: 1.3, tint });
  const right = new THREE.Vector3(), left = new THREE.Vector3(), from = new THREE.Vector3(), together = createCrowd([badra, mother]), { ask } = together, stir = createReaction(() => sound('snort'), { duration: 2 }), NONE = [0, 0, 0];
  let heading = 0, next = 0, now = TRICKS.order[0], rise = 0, flown = 0, lit = 0, swim = 0, wind = 0, shots = NONE, moment = 0, joy = 0, stirred = 0;

  let time = 0, before = 0, shadows = null;
  const film = createPartyFilm({ at: seconds => { time = seconds; }, start() { resetPose(); } });
  const cuts = createCuts(() => film), actors = { hero: createActor(hero, { speed: 3 }), badra: createActor(badra), mother: createActor(mother) }, closeUps = createCloseUps(), come = createWalk([[3.1, 4.9], [1.5, 2.2], [0, 0]], S.come, { pace: .8 });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd: rest });
  const ready = () => !film.playing && !trick.active && !hero.busy && !closeUps.active;
  function hide() { swim = wind = joy = stirred = 0; shots = NONE; for (const name of Object.keys(genie.pose)) genie.pose[name] = 0; }
  /** In Play: the sky is full of lanterns. */
  function rest() { for (const one of [hero, badra, mother]) resetTravel(one.travel); hide(); rise = flown = lit = 1; }

  /** The film at `t` seconds: the three friends and the genie, the lantern, the fleet and the sky. */
  function act(t, dt) {
    const cut = cuts.cut(t), passed = at => before < at && t >= at, on = (a, b, edge = .7) => between(t, a, b, edge), P = genie.pose, home = L.aladdin, toGenie = facing(home, [L.genie.hips[0], L.genie.hips[2]]), sway = Math.sin(t * .9);
    let his, hers, mom;
    if (t < F.friends) { his = { x: 3.1, z: 4.9, yaw: -2.6, carry: 1, joy: 1 }; hers = { ...L.badra, yaw: 2.9, wave: on(1, 5), lookUp: .2, joy: 1 }; mom = { ...L.mother, yaw: 2.6, clap: on(1.6, 6), joy: 1 }; }
    else if (t < F.cake) { const w = come.at(t); his = { ...w, yaw: t < S.come[1] ? w.yaw : -1.1, carry: 1, joy: 1, talk: on(S.come[1] - .6, F.cake - .6, .3) }; hers = { ...L.badra, yaw: facing(L.badra, w), wave: on(S.greet[0], S.greet[0] + 3), gasp: .6 * on(S.come[1] - .4, F.cake), clap: on(S.come[1] + .4, F.cake), joy: 1 }; mom = { ...L.mother, yaw: facing(L.mother, w), nod: .5 * on(...S.greet), wave: on(S.greet[0] + 1.4, S.greet[1] - .6), joy: 1 }; }
    else if (t < F.light) { his = { ...home, yaw: -2.5, carry: 1, joy: 1 }; hers = { ...L.badra, yaw: -2.6, clap: 1, joy: 1 }; mom = { ...L.mother, yaw: -2.7, clap: .8, joy: 1 }; }
    else if (t < F.lift) { his = { ...home, yaw: toGenie, carry: 1, joy: 1, gasp: .7 * on(S.light[0], S.light[1] + 1), look: .1 * sway, nod: .4 * on(F.light + .2, F.light + 1.4) }; hers = { ...L.badra, yaw: 1.1, call: .7 * on(S.light[0], S.light[1] + .6), clap: on(S.light[1] + .8, F.lift), joy: 1 }; mom = { ...L.mother, yaw: 1, joy: 1, nod: .4 * on(S.light[1], F.lift) }; }
    else if (t < F.fly) { const up = on(...S.lift, .9); his = { ...home, yaw: toGenie * (1 - on(F.lift + .2, F.fly + 1)) + home.yaw, carry: 1 - on(S.lift[0], F.fly + 1, .9), toss: up, lookUp: .55 * on(S.lift[0] + .6, F.fly + 1), joy: 1, talk: on(F.lift + 1.6, F.lift + 3.8, .3), wave: on(S.lift[1] + .4, F.fly + 1) }; hers = { ...L.badra, lookUp: .5 * on(S.fly[0] - .6, F.fly + 1), cheer: on(S.fly[0] + .4, F.fly + .4), joy: 1 }; mom = { ...L.mother, lookUp: .5 * on(S.fly[0] - .4, F.fly + 1), clap: on(S.fly[0], F.fly + .6), joy: 1 }; }
    else if (t < F.sleeper) { const back = Math.PI - .15; his = { ...home, yaw: back, lookUp: .7, look: .3 * sway, wave: on(F.fly + .8, F.fly + 3.6), point: on(F.fly + 4.2, F.fly + 6.2), cheer: on(F.hundreds + 2.4, F.hundreds + 6), joy: 1 }; hers = { ...L.badra, yaw: back + .1, lookUp: .7, look: .3 * Math.sin(t * .9 - .7), gasp: on(F.hundreds - .2, F.hundreds + 2.4), clap: on(F.hundreds + 3, F.hundreds + 7), joy: 1 }; mom = { ...L.mother, yaw: back + .2, lookUp: .7, look: .25 * Math.sin(t * .8), call: .8 * on(F.hundreds + .2, F.hundreds + 2.6), clap: on(F.hundreds + 3.6, F.hundreds + 7), joy: 1 }; }
    else if (t < F.fireworks) { his = { ...home, yaw: 1, joy: 1 }; hers = { ...L.badra, yaw: 1, joy: 1 }; mom = { ...L.mother, yaw: 1, joy: 1 }; }
    else if (t < F.happy) { his = { ...home, yaw: Math.PI, lookUp: .6, cheer: on(F.fireworks + 1.6, F.fireworks + 4) + on(F.fireworks + 5, F.happy), joy: 1 }; hers = { ...L.badra, yaw: Math.PI - .1, lookUp: .6, clap: on(F.fireworks + 1, F.fireworks + 4.6), cheer: on(F.fireworks + 5, F.happy), joy: 1 }; mom = { ...L.mother, yaw: Math.PI - .2, lookUp: .6, clap: on(F.fireworks + 1.6, F.happy), joy: 1 }; }
    else { const near = on(...S.together, .8); his = { ...home, yaw: home.yaw - 1.2 * near, laugh: .8 * near, wave: on(...S.wave), joy: 1 }; hers = { ...L.badra, yaw: L.badra.yaw + .9 * near, laugh: .7 * on(S.together[0] + .4, S.together[1]), wave: on(S.wave[0] + .3, S.wave[1]), joy: 1 }; mom = { ...L.mother, yaw: L.mother.yaw + .5 * near, clap: near, wave: on(S.wave[0] + .6, S.wave[1]), joy: 1 }; }
    actors.hero.pose(his, dt, cut); actors.badra.pose(hers, dt, cut); actors.mother.pose(mom, dt, cut);
    P.wave = on(1.2, 5) + on(...S.wave); P.talk = on(F.light + .1, F.light + 1.2, .3); P.blow = on(...S.blow); P.cheer = on(S.fly[0] + .4, F.fly + 2) + on(F.hundreds + 2, F.hundreds + 6) + on(F.fireworks + 2, F.fireworks + 6); P.laugh = on(F.happy + .4, F.happy + 4);
    genie.look = t < F.fly ? [-.6, -.5] : t < F.happy ? [0, .6] : [-.5, -.5];
    lit = part(t, S.light); flown = part(t, S.fly); rise = part(t, S.rise); shots = S.shots.map(window => part(t, window)); stirred = on(S.snort, S.snort + 1.8, .5);
    joy = .6 * on(1, F.friends) + on(S.fly[0], F.sleeper, .8) + on(F.fireworks + .6, F.end + 1, .8);
    if (passed(.3)) sound('crowd');
    if (passed(S.come[0])) sound('steps');
    if (passed(S.greet[0] + .2)) sound('hello');
    if (passed(S.cake)) bay.targets.find(one => one.id === 'party-cake').onTap();
    if (passed(S.cake + 1.6)) bay.targets.find(one => one.id === 'guests').onTap();
    if (passed(S.blow[0] + .2)) sound('whoosh');
    if (passed(S.light[0] + .6)) { sound('glow'); sparkle(...own.object.position.toArray(), 0xffe07a, 20); }
    if (passed(S.fly[0])) sound('rise');
    if (passed(S.rise[0] + .4)) sound('lanterns');
    if (passed(F.hundreds + 2.6) || passed(F.fireworks + 5)) sound('crowd');
    if (passed(F.sleeper + .3)) sound('snore');
    if (passed(S.snort)) sound('snort');
    for (const [at] of S.shots) if (passed(at)) sound('rocket');
    if (passed(S.wave[0])) { sound('cheer'); sparkle(-.6, 2.9, -.3, 0xffe07a, 26); }
    before = t;
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, P = genie.pose, home = L.aladdin; if (n >= I.end) { trick.stop(); return; }
    heading = turnToward(heading, home.yaw, dt, 3); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
    if (now === 'whale') {
      swim = hold(n, I.swim, 1.2); T.lookUp = .55 * hold(n, I.look, .7); T.wave = hold(n, I.wave, .7); joy = hold(n, [1.6, 6.6], .8); ask(badra, 'wave', hold(n, [3.4, 6], .7)); ask(mother, 'clap', hold(n, [2, 6], .7)); P.offer = hold(n, [.2, 2], .6);
      if (trick.passed(I.swim[0])) sound('whale');
      if (trick.passed(4.4)) sound('whale');
    } else if (now === 'pictures') {
      shots = I.shots.map(window => part(n, window)); T.lookUp = .5 * hold(n, [1, 5.8], .7); T.cheer = hold(n, I.cheer, .7); joy = hold(n, [1.2, 8], .8); ask(badra, 'clap', hold(n, [1.6, 7.6], .7)); ask(mother, 'cheer', hold(n, [5.8, 7.8], .7)); P.cheer = hold(n, [.4, 2.2], .6); P.laugh = hold(n, [5.4, 7.4], .6);
      I.shots.forEach(([at]) => { if (trick.passed(at)) sound('rocket'); });
      if (trick.passed(I.cheer[0])) sound('crowd');
    } else {
      wind = hold(n, I.wind, 1.2); T.swirl = hold(n, I.swirl, .7); T.cheer = hold(n, I.cheer, .7); joy = hold(n, [2, 6.8], .8); ask(badra, 'cheer', hold(n, [2.4, 6.4], .7)); ask(mother, 'clap', hold(n, [1.6, 6.4], .7)); P.wave = hold(n, [2, 6], .6);
      if (trick.passed(I.wind[0])) sound('ribbons');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffe07a, 26); }
    }
  }

  /** His lantern: between his hands, and then up into the sky, where it stays. */
  function carry() {
    hero.object.updateWorldMatrix(true, true); hero.joint('rightWrist').getWorldPosition(right); hero.joint('leftWrist').getWorldPosition(left); const yaw = hero.object.rotation.y, up = hero.pose('toss'), out = .24 * (1 - up); if (flown === 0) from.copy(right).add(left).multiplyScalar(.5).add(spot.set(Math.sin(yaw) * out, .12 + .38 * up, Math.cos(yaw) * out));
    const k = smooth(flown), sway = k * Math.sin(moment * .7); own.object.position.set(from.x + (AT_HOME[0] - from.x) * k * k + .3 * sway, from.y + (AT_HOME[1] - from.y) * k, from.z + (AT_HOME[2] - from.z) * k * k); own.object.scale.setScalar(1 + .8 * k); own.object.rotation.y = yaw * (1 - k); own.light(lit);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0; moment += step; const mine = stir.step(step);
    if (film.playing) act(time, step); else { const n = trick.update(step); if (trick.active) perform(n, step); together.join(step); }
    const wake = Math.max(mine, stirred); Object.assign(magician.travel, { sit: 1, sleep: 1, nod: .9 * wake, lookUp: .7 * wake }); palace.built = 1; boats.cheer = joy;
    for (const thing of [hero, badra, mother, magician, genie, bay, boats, palace, sky, sparkles, closeUps]) thing.update(step);
    const bob = .05 * Math.sin(moment * 1.1); boat.position.y = bob; magician.object.position.y = -.7 + bob; blanket.show(1); blanket.place(bob - .25); snore.show(1 - .8 * wake, moment);
    carry(); lanterns.show(rise, moment); whale.show(swim, moment); pictures.show(shots, moment); ribbons.show(wind, moment);
    shadows?.update(step);
  }
  function resetPose() {
    time = before = 0;
    for (const thing of [trick, closeUps, cuts, hero, badra, mother, magician, genie, bay, boats, palace, sky, stir]) thing.reset();
    for (const actor of Object.values(actors)) actor.release();
    shadows?.reset();
    together.reset(); sparkles.clear(); heading = L.aladdin.yaw; next = rise = flown = lit = moment = 0; now = TRICKS.order[0]; rest(); genie.grow = 1; update(0);
  }
  function reset() { film.reset(); resetPose(); }
  const near = target => { // a tap on a thing far off brings the camera to it first
    const plan = PARTY_CLOSE_UPS[target.id] ?? BOAT_CLOSE_UPS[target.id]; if (!plan) return target;
    const close = closeUps.target(plan, target.onTap); return { ...target, onTap: close.onTap, cinematic: () => (film.playing || trick.active ? null : close.cinematic()) };
  };
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [-.6, -.4], half: 9, intensity: .5, keep: node => !/bay water|shore|palace|houses|party boats|boat (hulls|rims|decks|people)/i.test(`${node.name} ${node.parent?.name}`) });
  return Object.assign(template.complete({ update, reset, music: MUSIC['lantern-party'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); closeUps.block(TRICK_CINEMATICS[now].duration); } },
    near({ ...targetOf(magician), onTap: () => stir.onTap() }), ...[badra, mother, genie, ...bay.targets, ...boats.targets].map(one => near(targetOf(one))),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
