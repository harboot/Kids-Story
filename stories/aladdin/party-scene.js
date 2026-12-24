import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { createSnore } from './clues.js';
import { createCrowd } from './crowd.js';
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { WATER, addHull, bayGround, createLanternBay } from './lantern-bay.js';
import { createFirePictures, createLightRibbons, createLightWhale, createOwnLantern, createSkyLanterns } from './lantern-magic.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createNewPalace } from './new-palace.js';
import { createBlanket } from './night-tricks.js';
import { createPartyBoats } from './party-boats.js';
import { createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 10, "The Lantern Party": on the quay below the palace the genie blows a light into
// Aladdin's lantern. Aladdin lets it go, and from the whole city hundreds more follow: everybody is
// there, in boats all round the quay, on the bridge and along the shore. The
// magician sleeps through it all in a little boat. Every tap on Aladdin is the next surprise:
// a whale of light over their heads, fireworks that draw pictures, and ribbons of light.
export const PARTY_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), badra: Object.freeze({ x: -1.6, z: -.2, yaw: .3 }), mother: Object.freeze({ x: -2.95, z: -.95, yaw: .5 }), magician: Object.freeze({ x: 8.8, z: 5.4, yaw: -2.12 }), lamp: Object.freeze([1.35, 0, -.55]), genie: Object.freeze({ hips: Object.freeze([2.3, 1.75, -1.8]), yaw: -.42 }), pictures: Object.freeze([0, 9.4, -13]) });
const L = PARTY_LAYOUT, SPOUT = Object.freeze([L.lamp[0] + .16, .26, L.lamp[2] - .31]), AT_HOME = Object.freeze([-6, 15, -20]);
export const PARTY_STEPS = Object.freeze({ greet: [.3, 1.7], carry: [-1, 3.9], blow: [2, 3.5], light: [2.7, 3.7], lift: [3.8, 5.6], fly: [4.8, 10.8], rise: [5.8, 11], look: [5.2, 8.6], cheer: [8.8, 10.8], wave: [11.4, 12.8], settle: 13.6 });
const S = PARTY_STEPS, close = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
export const partyGround = (x, z) => (close(x, z, [L.genie.hips[0], L.genie.hips[2]], 1.4) ? 5 : close(x, z, [L.badra.x, L.badra.z], .8) || close(x, z, [L.mother.x, L.mother.z], .8) ? 2.2 : close(x, z, [L.magician.x, L.magician.z], 1.6) ? 2.3 : bayGround(x, z));
export const PARTY_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { position: Object.freeze([.5, 2.6, 6]), target: Object.freeze([0, 1.9, 0]), orbitGround: partyGround });
export const PARTY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4.4, -12], angle: .16, distance: 19, height: 1.6 }, // the palace, the bridge and the dark bay
    { t: 2.5, look: [.4, 1.9, -.3], angle: -.05, distance: 6, height: .5 }, // a light for the lantern
    { t: 4.8, look: [0, 2.4, 0], angle: .1, distance: 6.4, height: 0 }, // up it goes
    { t: 7.4, look: [0, 6.6, -10], angle: .06, distance: 16.6, height: -3 }, // and hundreds follow
    { t: 9.4, look: [0, 6.6, -10], angle: -.05, distance: 16.6, height: -3 },
    { t: 11.6, look: [-.3, 2.2, -.4], angle: .04, distance: 7.6, height: .1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['whale', 'pictures', 'ribbons']),
  whale: Object.freeze({ end: 9, swim: [.2, 7.4], look: [.8, 6.4], wave: [3, 5.6] }),
  pictures: Object.freeze({ end: 9.4, shots: Object.freeze([Object.freeze([.6, 4]), Object.freeze([2.6, 6]), Object.freeze([4.6, 8.2])]), cheer: [6, 8] }),
  ribbons: Object.freeze({ end: 8.6, wind: [.3, 6.6], swirl: [.2, 3.6], cheer: [4.2, 6.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  whale: view(9.2, { t: 1.8, look: [0, 2.9, 0], angle: .12, distance: 8.4, height: -.6 }, { t: 6.4, look: [0, 2.9, 0], angle: -.12, distance: 8.4, height: -.6 }),
  pictures: view(9.6, { t: 1.4, look: [0, 5.6, -7], angle: .04, distance: 13.6, height: -2 }, { t: 7.8, look: [0, 5.6, -7], angle: -.04, distance: 13.6, height: -2 }),
  ribbons: view(8.8, { t: 1.6, look: [-.2, 1.7, 0], angle: .22, distance: 6.4, height: .6 }, { t: 5.8, look: [-.2, 1.7, 0], angle: -.2, distance: 6.4, height: .4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createPartyScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'lantern-party'), ...PARTY_POSE, renderScene: scene, intro: PARTY_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x3a2f7a, fog: [50, 130], fogColor: 0x7a5a90, hemisphere: [0xf4dcf4, 0x80607c, 2], sun: { color: 0xffe0b8, intensity: 1.7, position: [4, 8, 9] } });
  const sky = addSky(THREE, scene, { top: 0x1a1f5c, mid: 0x5a3f98, horizon: 0xf08a88, sun: { direction: [.5, .5, -.72], color: 0xfff4d0, size: 5 }, clouds: { color: 0xa888c8, emissive: 0x30204c } });
  const sound = createStorySound(audio), bay = createLanternBay(THREE, scene, kit, { sound }), boats = createPartyBoats(THREE, scene, kit, WATER, { sound }), palace = createNewPalace(THREE, scene, kit), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), badra = person('badra'), mother = person('mother'), magician = person('magician'), genie = createGenie(THREE, scene, kit, { sound });
  palace.object.position.set(0, .4, -41); palace.object.scale.setScalar(1.05);
  const lamp = createLamp(THREE, scene, kit), own = createOwnLantern(THREE, scene, kit), lanterns = createSkyLanterns(THREE, scene), whale = createLightWhale(THREE, scene), pictures = createFirePictures(THREE, scene, L.pictures), ribbons = createLightRibbons(THREE, scene); lamp.scale.setScalar(.62); lamp.position.set(...L.lamp); lamp.rotation.y = 1.09; Object.assign(genie, { hips: [...L.genie.hips], yaw: L.genie.yaw, spout: SPOUT });
  const M0 = L.magician, boat = addGroup(THREE, scene, 'Sleeping boat', M0.x, 0, M0.z, M0.yaw), blanket = createBlanket(THREE, scene, kit, M0), snore = createSnore(THREE, scene, [M0.x - .2, 1.95, M0.z - .1]); addHull(THREE, kit, boat, { long: 3, wide: 1.7, tint: 0x5a3a9a, deck: .5 }); kit.mesh(kit.box, kit.matte(0x9a6a8a), 0, -.4, -.12, 1.2, .24, .6, boat);
  const sparkles = createSparkles(THREE, scene, { count: 90, name: 'Party sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16) => sparkles.emit(spot.set(x, y, z), { amount, spread: 1, speed: .9, size: .12, life: 1.3, tint });
  const right = new THREE.Vector3(), left = new THREE.Vector3(), from = new THREE.Vector3(), together = createCrowd([badra, mother]), { ask } = together, stir = createReaction(() => sound('snort'), { duration: 2 }), NONE = [0, 0, 0];
  let heading = 0, next = 0, now = TRICKS.order[0], rise = 0, flown = 0, lit = 0, swim = 0, wind = 0, shots = NONE, moment = 0, joy = 0;

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy && !badra.busy && !mother.busy, onSettle: rest });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd: rest });
  const ready = () => clock.settled && !trick.active && !hero.busy;
  function hide() { swim = wind = joy = 0; shots = NONE; for (const name of Object.keys(genie.pose)) genie.pose[name] = 0; }
  /** After the opening: the sky is full of lanterns. */
  function rest() { for (const one of [hero, badra, mother]) resetTravel(one.travel); hide(); rise = flown = lit = 1; }

  function opening(t, dt) {
    const T = hero.travel, B = badra.travel, M = mother.travel, P = genie.pose, home = L.aladdin;
    heading = t < .05 ? home.yaw : turnToward(heading, t > S.blow[0] - .6 && t < S.lift[0] - .2 ? .75 : home.yaw, dt, 2.6);
    Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading, carry: hold(t, S.carry, .6), toss: hold(t, S.lift, .7), lookUp: .55 * hold(t, S.look, .7), cheer: hold(t, S.cheer, .7), wave: hold(t, S.wave, .69) });
    Object.assign(B, { wave: hold(t, S.greet, .6), lookUp: .5 * hold(t, [S.look[0] + .2, S.look[1]], .7), clap: hold(t, [S.cheer[0], S.cheer[1] + .1], .69) }); Object.assign(M, { nod: .5 * hold(t, S.greet, .5), lookUp: .5 * hold(t, [S.look[0] + .4, S.look[1]], .7), cheer: hold(t, [S.cheer[0] + .3, S.cheer[1] + .2], .69) });
    P.blow = hold(t, S.blow, .5); P.cheer = hold(t, [S.fly[0] + .6, S.look[1]], .6); P.laugh = hold(t, [S.cheer[0] + .6, S.cheer[1] + .4], .6); lit = part(t, S.light); flown = part(t, S.fly); rise = part(t, S.rise); joy = Math.max(hold(t, [S.fly[0], S.look[1]], .8), hold(t, [S.cheer[0], S.wave[1]], .7));
    if (clock.passed(.3)) sound('hello');
    if (clock.passed(S.blow[0] + .2)) sound('whoosh');
    if (clock.passed(S.light[0] + .4)) { sound('glow'); sparkle(...own.object.position.toArray(), 0xffe07a); }
    if (clock.passed(S.fly[0])) sound('rise');
    if (clock.passed(S.rise[0] + .3)) sound('lanterns');
    if (clock.passed(S.cheer[0])) sound('crowd');
    if (clock.passed(S.wave[0])) sound('cheer');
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
    const step = dt > 0 ? dt : 0, t = clock.update(step); moment += step; const wake = stir.step(step);
    if (!clock.settled) opening(t, step); else { const n = trick.update(step); if (trick.active) perform(n, step); together.join(step); }
    Object.assign(magician.travel, { sit: 1, sleep: 1, nod: .9 * wake, lookUp: .7 * wake }); palace.built = 1; boats.cheer = joy;
    for (const thing of [hero, badra, mother, magician, genie, bay, boats, palace, sky, sparkles]) thing.update(step);
    const bob = .05 * Math.sin(moment * 1.1); boat.position.y = bob; magician.object.position.y = -.7 + bob; blanket.show(1); blanket.place(bob - .25); snore.show(1 - .8 * wake, moment);
    carry(); lanterns.show(rise, moment); whale.show(swim, moment); pictures.show(shots, moment); ribbons.show(wind, moment);
  }
  function reset() {
    for (const thing of [clock, trick, hero, badra, mother, magician, genie, bay, boats, palace, sky, stir]) thing.reset();
    together.reset(); sparkles.clear(); heading = L.aladdin.yaw; next = rise = flown = lit = moment = 0; now = TRICKS.order[0]; hide(); genie.grow = 1; update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC['lantern-party'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); } },
    { ...targetOf(magician), onTap: () => stir.onTap() }, ...[badra, mother, genie, ...bay.targets, ...boats.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
