import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createWindFilm } from './wind-watch.js';
import { CLOUD, createCloudFloor, createManyDrops, createRings } from './cloud-friends.js';
import { createDrop } from './drop.js';
import { createFriend } from './friend.js';
import { LAND, createLand, createMountains } from './land.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, createReaction, lerp } from './props.js';
import { createSkyLife } from './sky-life.js';
import { createSky, createSun } from './sky.js';
import { createBreeze } from './vapour.js';
import { createCloudWhale, createLeafSail, createLeaves, createWindFriends } from './wind-friends.js';

// Scene 4, "The Wind Takes Us": the Wind takes a deep breath and blows the cloud of friends
// over the beach, the fields and the town until the mountains stand ahead. The cloud (the
// group `craft`) stays in the middle and the land rolls by. Every tap on Plip is the next
// trick: racing with a leaf for a sail, a ride up a whirl of leaves and down under a leaf,
// and the Wind that blows the cloud into a whale.
export const WIND_LAYOUT = Object.freeze({
  plip: Object.freeze({ x: 0, z: 0, yaw: .1 }), plop: Object.freeze({ x: -2.1, z: .5, yaw: .5 }), sun: Object.freeze([-15.5, -62]), sunHeight: 15,
  balloon: Object.freeze([7.4, -3.4, -15.5]), start: 45, end: 150, // metres the cloud has gone: over the sea, over the last windmills
});
const L = WIND_LAYOUT;
export const WIND_STEPS = Object.freeze({ come: [0, 1.3], breathe: [1, 2], blow: [2, 11.2], travel: [2.2, 11.8], hold: [2.4, 5], look: [5.4, 6.6], balloon: [4.6, 9], mountains: [7, 10.8], point: [9.2, 10.6], cheer: [11.5, 12.8], settle: 13.9 });
const S = WIND_STEPS, BREEZE = 1.3; // metres a second in play
export const windGround = (x, z) => (Math.hypot(x - L.plop.x, z - L.plop.z) < .9 ? 1.9 : Math.hypot(x, z) < CLOUD.radius ? 1.2 : .1);
// Here the camera turns round the whole cloud, not close round Plip (user, 2026-12-24).
const CENTRE = Object.freeze([0, .4, 0]);
export const WIND_POSE = Object.freeze({ position: Object.freeze([.95, 3.6, 7.4]), target: CENTRE, lookUpLimit: 60, orbitGround: windGround });
export const WIND_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: CENTRE, angle: .2, distance: 11, height: 4 }, // a cloud over the sea
    { t: 2.3, look: CENTRE, angle: .5, distance: 10.4, height: 2.6 }, // the Wind takes a breath
    { t: 4.8, look: CENTRE, angle: .1, distance: 10.4, height: 5 }, // over the beach
    { t: 7.4, look: CENTRE, angle: -.4, distance: 10.6, height: 6.4 }, // the town is as small as toys
    { t: 10, look: CENTRE, angle: -.5, distance: 9.6, height: 2.6 }, // mountains ahead
    { t: 12.3, look: CENTRE, angle: 0, distance: 7.8, height: 3 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['race', 'leaf', 'whale']),
  race: Object.freeze({ end: 8, raise: [.2, 6.6], fast: [1.2, 5.8], speed: 15, cheer: [6.6, 7.3] }),
  leaf: Object.freeze({ end: 9.6, whirl: [.2, 3.6], rise: [.9, 3.5], turns: 2, high: 3.4, open: [3.3, 8], fall: [3.8, 8], cheer: [8.2, 8.8] }),
  whale: Object.freeze({ end: 9.2, blow: [.2, 2.6], grow: [1.2, 7], swim: [2.4, 6.6], spout: [3.2, 5.4], cheer: [3.4, 5] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  race: view(8.2, { t: 1.8, look: [0, 1, 0], angle: -.35, distance: 9.6, height: 2.8 }, { t: 5.4, look: [0, 1, 0], angle: .3, distance: 9.8, height: 3.4 }),
  leaf: view(9.8, { t: 1.6, look: [0, 1.2, 0], angle: .15, distance: 9, height: 2 }, { t: 4, look: [0, 2.2, 0], angle: -.1, distance: 10, height: 1.4 }, { t: 7.4, look: [0, 1.2, 0], angle: .15, distance: 9, height: 2 }),
  whale: view(9.4, { t: 2, look: CENTRE, angle: .25, distance: 13.5, height: 4 }, { t: 6.4, look: CENTRE, angle: -.15, distance: 13.5, height: 3.4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createWindScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'wind'), ...WIND_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xdff1f8, fog: [36, 94], hemisphere: [0xf8fdff, 0x9cb890, 2.1], sun: { color: 0xfff2d0, intensity: 2.1, position: [5, 9, 8] } });
  const back = new THREE.DirectionalLight(0xffd890, .9); back.position.set(L.sun[0], 18, L.sun[1]); scene.add(back);
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { top: 0x2f86dc, mid: 0x86ccf4, horizon: 0xdff1f8 }), sun = createSun(THREE, scene, { at: L.sun, height: L.sunHeight, sound });
  const land = createLand(THREE, scene, kit, { sound }), mountains = createMountains(THREE, scene), company = createWindFriends(THREE, scene, kit, { sound }), { wind } = company, leaves = createLeaves(THREE, scene);
  const flyers = createSkyLife(THREE, scene, kit, 0, { sound, places: { balloon: L.balloon }, clouds: false }), balloon = flyers.targets[0].object;
  const craft = addGroup(THREE, scene, 'Travelling cloud'), floor = createCloudFloor(THREE, craft), rings = createRings(THREE, craft, floor), many = createManyDrops(THREE, craft, floor), whale = createCloudWhale(THREE, craft, kit), leaf = createLeafSail(THREE, craft, kit);
  const plip = createDrop(THREE, craft, kit, 'plip', { sound }), plop = createDrop(THREE, craft, kit, 'plop', { sound }), friend = createFriend(plop, sound), breeze = createBreeze(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 48 });
  const crowd = addGroup(THREE, craft, 'Little friends'), crowdHit = createHitBox(THREE, crowd, { radius: 1, name: 'Little friends hit area' }), cheerleader = createReaction(() => sound('friends'), { duration: 3 }); crowdHit.scale.set(CLOUD.outer.radius + .4, .65, CLOUD.outer.radius + .4);
  const shade = new THREE.Mesh(new THREE.CircleGeometry(4.6, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x20405c, transparent: true, opacity: .2, depthWrite: false })); shade.name = 'Cloud shadow'; shade.position.set(0, LAND + .12, 0); scene.add(shade); // the cloud's shadow travels over the land

  let storyTime = 0, passed = () => false;
  const film = createWindFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active; let next = 0, now = TRICKS.order[0], time = 0, drifted = 0, speed = BREEZE;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The wind of play: soft, with the whole cloud of friends aboard. */
  function calm() { speed = BREEZE; wind.blow = wind.away = leaves.whirl = leaf.sail = leaf.chute = whale.grow = whale.spout = 0; breeze.amount = .25; leaves.blow = .7; floor.grow = rings.arrive = rings.join = many.gather = mountains.near = 1; rings.jump = 0; balloon.position.x = L.balloon[0]; }
  /** How the cloud rides the wind: it rocks, and leans when it goes fast. */
  function ride(fast) { craft.position.y = .12 * Math.sin(time * .9) + .06 * fast * Math.sin(time * 3.1); craft.rotation.set(.012 * Math.sin(time * .7), 0, .015 * Math.sin(time * .8) - .035 * fast); }
  function place(drop, { x, z, yaw }, { y = 0, turn = 0, ...channels } = {}) { drop.set({ x, z, yaw: yaw + turn, ...channels, y: y + CLOUD.floor - floor.press(x, z) }); }

  function opening(t) {
    const go = smooth(part(t, S.travel)), fast = 4 * part(t, S.travel) * (1 - part(t, S.travel)), cheer = hold(t, S.cheer, .7), tight = hold(t, S.hold, .7), look = hold(t, S.look, .7), point = hold(t, S.point, .7);
    calm(); land.gone = lerp(L.start, L.end, go); wind.away = 1 - smooth(part(t, S.come)); wind.blow = .35 * hold(t, S.breathe, .4) + hold(t, S.blow, .7); breeze.amount = Math.max(.25 * part(t, [12, S.settle]), hold(t, S.blow, .8)); leaves.blow = .7 * smooth(part(t, [2, 3.6])); mountains.near = part(t, S.mountains); balloon.position.x = lerp(34, L.balloon[0], smooth(part(t, S.balloon)));
    rings.jump = hold(t, S.cheer, .6); rings.beat = Math.max(0, t - S.cheer[0]) * 4; ride(fast);
    place(plip, L.plip, { lean: .1 * tight, roll: -.18 * fast * (1 - cheer), turn: -.75 * hold(t, [.5, 1.9], .6) - .5 * look + .9 * point, left: Math.max(.6 * tight, cheer), right: Math.max(.6 * tight, .62 * point, cheer), wave: look, open: Math.max(hold(t, [2.3, 5.2], .3), hold(t, [9.2, 10.8], .4), cheer), y: arc(part(t, [11.8, 12.6]), .7), squash: .05 * tight });
    place(plop, L.plop, { roll: -.2 * fast * (1 - cheer), turn: -.9 * hold(t, [.6, 1.9], .6) + .5 * hold(t, [9.4, 11], .6), left: Math.max(.7 * hold(t, [2.6, 5.6], .7), cheer), right: Math.max(.7 * hold(t, [2.6, 5.6], .7), cheer), wave: hold(t, [6.8, 8.4], .7), open: Math.max(hold(t, [2.6, 6], .4), cheer) });
    if (passed(.1)) sound('waves');
    if (passed(S.breathe[0])) sound('breathe');
    if (passed(S.blow[0])) sound('blow');
    if (passed(S.hold[0] + .3)) sound('giggle');
    if (passed(4.6) || passed(8.6)) sound('whoosh');
    if (passed(S.look[0])) sound('hello');
    if (passed(7)) sound('clock');
    if (passed(S.point[0])) sound('shine');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return false; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7); let pal = {}, fast = 0;
    if (now === 'race') {
      fast = hold(n, I.fast, 1.2); speed = BREEZE + I.speed * fast; leaf.sail = hold(n, I.raise, .9); breeze.amount = .25 + .75 * fast; wind.blow = fast;
      place(plip, L.plip, { turn: .5 * fast, roll: -.16 * fast, lean: .08 * fast, right: Math.max(.6 * hold(n, [1.4, 5.6], .7), cheer), left: Math.max(.3 * fast, cheer), open: Math.max(hold(n, [1.6, 6], .4), cheer) });
      pal = { roll: -.2 * fast, left: .8 * hold(n, [1.8, 5.4], .7), right: .8 * hold(n, [1.8, 5.4], .7), open: hold(n, [1.8, 5.8], .4) };
      if (trick.passed(I.raise[0])) sound('sail');
      if (trick.passed(I.fast[0])) sound('blow');
      if (trick.passed(3.4)) sound('whoosh');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffffff); }
    } else if (now === 'leaf') { // up in a whirl, down under a leaf
      const up = smooth(part(n, I.rise)), down = part(n, I.fall), y = I.high * up * (1 - down * down * (3 - 2 * down)), swing = hold(n, I.fall, .9) * Math.sin((n - I.fall[0]) * 1.9), chute = hold(n, I.open, .7), hang = Math.max(chute, .5 * hold(n, I.rise, .7)); leaves.whirl = hold(n, I.whirl, 1); leaves.top = 4.8; wind.blow = hold(n, I.whirl, .6);
      const x = .5 * swing; place(plip, { ...L.plip, x }, { y, turn: TAU * I.turns * smooth(part(n, [I.rise[0] - .2, I.rise[1] + .5])), roll: -.14 * swing, left: Math.max(hang, cheer), right: Math.max(hang, cheer), open: Math.max(hold(n, [.9, 8], .4), cheer) }); leaf.chute = chute; leaf.at = [x, y + 2.35, 0];
      pal = { left: .7 * hold(n, [1.4, 3.6], .7), right: .7 * hold(n, [1.4, 3.6], .7), wave: hold(n, [5, 7], .7), open: hold(n, [1.4, 4], .4) };
      if (trick.passed(I.whirl[0])) sound('leafy');
      if (trick.passed(I.rise[0])) sound('twirl');
      if (trick.passed(I.open[0])) sound('sail');
      if (trick.passed(5.2)) sound('giggle');
      if (trick.passed(I.fall[1])) sparkle(0, .4, .3, 0xffffff, 8);
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // the wind gives clouds ever new shapes
      wind.blow = hold(n, I.blow, .6); breeze.amount = .25 + .6 * wind.blow; whale.grow = hold(n, I.grow, 1.1); whale.spout = hold(n, I.spout, .6); const swim = hold(n, I.swim, 1);
      craft.position.y += .35 * swim * Math.sin(n * 2.4); rings.jump = .5 * hold(n, I.cheer, .6); rings.beat = n * 4;
      place(plip, L.plip, { turn: .6 * swim, left: Math.max(.5 * swim, cheer), right: Math.max(.5 * swim, cheer), open: Math.max(hold(n, [1.4, 6.6], .4), cheer) });
      pal = { left: .9 * hold(n, [2.8, 5.4], .7), right: .9 * hold(n, [2.8, 5.4], .7), open: hold(n, [2, 6], .4), y: arc(part(n, [3.4, 4.2]), .5) };
      if (trick.passed(I.blow[0])) sound('blow');
      if (trick.passed(I.grow[0])) sound('cloudy');
      if (trick.passed(I.spout[0])) sound('whale');
      if (trick.passed(I.cheer[0] + .2)) sound('cheer');
    }
    place(plop, L.plop, pal);
    return fast;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime, k = cheerleader.step(step); time += step; friend.step(step);
    if (film.playing) opening(t);
    else { rings.jump = 0; ride(0); if (trick.update(step) >= 0 && trick.active) { const fast = work(trick.t); if (fast > 0) ride(fast); } if (!trick.active) { place(plip, L.plip); place(plop, L.plop); } drifted += step * speed; land.gone = L.end + drifted; }
    passed = () => false;
    if (k > rings.jump) { rings.jump = k; rings.beat = time * 4; }
    friend.apply(); sun.lit[1] = plip.pose.y + 1;
    for (const thing of [plip, plop, floor, rings, many, whale, leaf, breeze, leaves, land, mountains, company, flyers, sun, sky, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, friend, cheerleader, plip, plop, floor, rings, many, whale, leaf, breeze, leaves, land, mountains, company, flyers, sun, sky]) thing.reset();
    sparkles.clear(); next = time = drifted = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.wind, tapTargets: [
    { ...targetOf(plip), cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(plop), onTap: friend.onTap },
    { id: 'friends', object: crowd, hit: crowdHit, onTap: cheerleader.onTap },
    ...[sun, ...company.targets, ...flyers.targets, ...land.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
