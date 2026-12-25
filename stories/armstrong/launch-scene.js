import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createSky } from './airfield.js';
import { createStorySound } from './audio.js';
import { neilPose } from './camera.js';
import { CAPE_PLACES, capeFriendsGround, createCapeFriends } from './cape-friends.js';
import { CAPE, capeGround, createCape, createRocket } from './cape.js';
import { createCrowd, crowdGround } from './crowd.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson, townLook } from './people.js';
import { TAU, createInstances, lambert, shapesOf } from './props.js';
import { CAPE_FOLK } from './visitors.js';

// Scene 7, "Three, Two, One!" (16 July 1969): Neil, Buzz and Michael walk out and wave, step into a
// round picture window of their spaceship, and across the water the giant rocket counts down and
// lifts off while the watchers cheer. The window then shows the three inside among the stars.
// Every tap on Neil is the next game: they float, the watchers cheer, the Moon winks.
export const LAUNCH_LAYOUT = Object.freeze({ crew: Object.freeze([Object.freeze([0, 0]), Object.freeze([-1.5, -.25]), Object.freeze([1.5, -.25])]), from: Object.freeze([-8.5, -2.5]) });
const L = LAUNCH_LAYOUT;
export const LAUNCH_STEPS = Object.freeze({ walk: [0, 2.8], wave: [2.6, 3.8], window: [3.6, 4.6], count: [4.6, 6.4], lift: [6.4, 11.4], back: [10.8, 12.4], cheer: [12, 13.4], settle: 13.9 });
const S = LAUNCH_STEPS;
/** The rocket rises slowly at first, then faster, and hangs high above the shore (our clock is faster than the real one). */
export const rocketHeight = t => 9 * smooth((t - S.lift[0]) / 3) * .35 + 9 * .65 * smooth((t - S.lift[0] - 1) / (S.lift[1] - S.lift[0] - 1));
const folkGround = crowdGround(CAPE_FOLK);
export const openCapeGround = (x, z) => Math.max(capeGround(x, z), capeFriendsGround(x, z), folkGround(x, z));
export const LAUNCH_POSE = neilPose([0, 0, 0], { orbitGround: openCapeGround });
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** Somebody standing at `eye` who looks at `point`: a camera key. */
const watch = (t, point, eye = [1, 3.2, 8]) => { const d = point.map((v, i) => v - eye[i]), k = 7 / Math.hypot(...d); return Object.freeze({ t, look: Object.freeze(eye.map((v, i) => v + d[i] * k)), angle: Math.atan2(-d[0], -d[2]), distance: Math.hypot(d[0], d[2]) * k, height: -d[1] * k }); };
const [PX, PZ] = CAPE.pad;
export const LAUNCH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5.5, 1.4, -1.6], angle: .35, distance: 8, height: 1.6 }, // walking out
    { t: 2.6, look: [0, 1.6, 0], angle: .1, distance: 7, height: .9 }, // hello!
    { t: 4.2, look: [0, 1.8, -.4], angle: .1, distance: 7.6, height: .7 }, // into the window
    watch(6, [PX - 2, 9, PZ]), watch(7.6, [PX - 1, 9, PZ]), // three, two, one
    watch(10, [PX, 16, PZ]), watch(11.2, [PX, 17, PZ]), // up and up
    { t: 12.8, look: [0, 1.9, -.4], angle: .1, distance: 7.4, height: .6 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['float', 'cheer', 'moon']),
  float: Object.freeze({ end: 8.6, rise: [.4, 6.2], wave: [2, 5], cheer: [6.6, 7.6] }),
  cheer: Object.freeze({ end: 8.6, turn: [0, 6.4], point: [.6, 3], crowd: [1.6, 6], cheer: [6.6, 7.6] }),
  moon: Object.freeze({ end: 8.2, turn: [0, 6], wave: [.8, 3.4], wink: [2.2, 5.8], cheer: [4.6, 6.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  float: view(8.8, { t: 1.8, look: [0, 2, 0], angle: .28, distance: 7.4, height: .5 }, { t: 6.2, look: [0, 2, 0], angle: -.22, distance: 7.4, height: .4 }),
  cheer: view(8.8, watch(2, [PX - 1, 13, PZ]), watch(5.8, [PX, 14, PZ])),
  moon: view(8.4, { t: 1.8, look: [-1.2, 3.2, -4], angle: .28, distance: 9.6, height: -.8 }, { t: 5.6, look: [-1.5, 3.4, -4.6], angle: .28, distance: 9.8, height: -.9 }),
});
const toMoon = Math.atan2(CAPE_PLACES.moon[0], CAPE_PLACES.moon[1]);

/** The round picture window of the spaceship: a silver ring with rivets and the dark sky behind. */
function createPorthole(THREE, scene, kit) {
  const { mesh } = kit, object = addGroup(THREE, scene, 'Spaceship window'), body = addGroup(THREE, object, 'Window body', 0, 2.1, -.9), { ball, box } = shapesOf(THREE, kit)(body);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.45, 40), new THREE.MeshBasicMaterial({ color: 0x14204a, fog: false })); disc.name = 'Window sky'; disc.position.z = -.25; body.add(disc);
  for (let i = 0; i < 34; i++) { const a = i * 2.4, r = .3 + 2 * Math.sqrt((i + .5) / 34); const star = mesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff4d8, fog: false }), Math.sin(a) * r, Math.cos(a) * r, -.2, .035 + (i % 3) * .015, .035 + (i % 3) * .015, .02, body); star.name = 'Window star'; }
  mesh(new THREE.TorusGeometry(2.55, .22, 10, 48), lambert(THREE, 0xd4dce4), 0, 0, 0, 1, 1, 1, body); mesh(new THREE.TorusGeometry(2.3, .07, 8, 48), lambert(THREE, 0x5a6470), 0, 0, -.05, 1, 1, 1, body);
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; ball(0xfff4dc, Math.sin(a) * 2.55, Math.cos(a) * 2.55, .22, .07); }
  box(0x8a96a2, 0, -2.08, .35, 4, .14, 1.4); for (const [x, tint] of [[-1.9, 0xd8452e], [-1.6, 0xffd23a], [1.6, 0x5fd06a], [1.9, 0x6ac4ff]]) ball(tint, x, -1.9, 1, .11);
  return object;
}

export function createLaunchScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'launch'), ...LAUNCH_POSE, renderScene: scene, intro: LAUNCH_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe6ff, fog: [80, 200], fogColor: 0xfff0d8, hemisphere: [0xf8fcff, 0xb89a6a, 2.1], sun: { color: 0xfff0c4, intensity: 2.2, position: [-6, 11, 9] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene);
  const cape = createCape(THREE, scene, kit, { keep: [...Object.values(CAPE_PLACES).map(([x, z]) => [x, z, 1.8]), [0, 0, 3.4], ...CAPE_FOLK.flatMap(entry => (entry.path ?? [entry.at]).map(([x, z]) => [x, z, 1]))] });
  const friends = createCapeFriends(THREE, scene, kit, { sound }), rocket = createRocket(THREE, scene, kit), porthole = createPorthole(THREE, scene, kit);
  const looks = [null, townLook('man', 0, '#eef2f8', { name: 'Buzz', dress: 'pressure', hair: '#c8a870', height: 1.96, headSize: 1.22 }), townLook('man', 2, '#e4eaf4', { name: 'Michael', dress: 'pressure', hair: '#3a2418', height: 1.96, headSize: 1.22 })];
  const crew = L.crew.map(([x, z], i) => createPerson(THREE, scene, kit, ['astronaut', 'buzz', 'michael'][i], { x, z, yaw: [.08, .2, -.18][i], sound, ...(looks[i] ? { look: looks[i] } : {}) }));
  const [neil, buzz, michael] = crew;
  const crowd = createCrowd(THREE, scene, kit, CAPE_FOLK, { sound }), sparkles = createSparkles(THREE, scene, { count: 60, fog: false });
  // The great cloud at the pad and the trail behind the rocket.
  const smoke = createInstances(THREE, scene, 'Launch smoke', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x666666, fog: false }), 40);
  const walks = L.crew.map(([x, z], i) => createPathMover([[L.from[0] - i * 1.2, 0, L.from[1] - i * .5], [-4 + x * .3, 0, -.9 + z], [x, 0, z]]));

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], headings = [0, 0, 0], boost = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const ship = { id: 'rocket', object: rocket.object, hit: undefined, onTap() { sound('blast'); boost = 3; } };
  ship.hit = new THREE.Mesh(new THREE.BoxGeometry(4, 16, 4), new THREE.MeshBasicMaterial({ visible: false })); ship.hit.name = 'Moon rocket hit area'; ship.hit.position.y = 8; rocket.object.add(ship.hit);
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The rocket at height `up` over the pad, and its smoke; `go` 0..1 is how much cloud there is. */
  function place(up, go) {
    rocket.object.position.set(PX, 1.7 + up, PZ);
    for (let i = 0; i < 40; i++) {
      if (i < 22) { const a = i / 22 * TAU, r = 3 + 4 * go * (.6 + (i % 3) * .2); const s = go * (1.3 + (i % 4) * .5) || .001; smoke.put(i, [PX - 1.5 + Math.sin(a) * r, 1 + (i % 3) * .8 * go, PZ + Math.cos(a) * r * .7], s); }
      else { const u = (i - 22 + .5) / 18, s = up > 1 ? go * (.5 + .9 * (1 - u)) : .001; smoke.put(i, [PX + .5 * Math.sin(i * 2.3) * (1 - u), 1 + up * u * .92, PZ + .5 * Math.cos(i * 1.7)], s); }
    }
  }
  function count(n) { cape.lamps.forEach((lamp, i) => lamp.scale.setScalar(i < n ? 1 + .18 * Math.sin(clock.t * 14) : .35)); }
  function calm() {
    place(rocketHeight(S.settle), 1); rocket.fire = .8; count(3); porthole.visible = true; porthole.scale.setScalar(1);
    crew.forEach((person, i) => { resetTravel(person.travel); person.object.position.y = 0; person.update(0); });
    Object.assign(friends.state, { moon: 0, cheer: 0 });
  }

  function opening(t, dt) {
    const up = rocketHeight(t), go = smooth(part(t, [S.lift[0] - .5, S.lift[0] + 1.5]));
    place(up, go); rocket.fire = smooth(part(t, [S.lift[0] - .4, S.lift[0] + .4])) * (1 - .2 * smooth(part(t, S.back)));
    count(t < S.count[0] ? 0 : Math.min(3, 1 + Math.floor((t - S.count[0]) / ((S.count[1] - S.count[0]) / 3))));
    const show = smooth(part(t, S.window)); porthole.visible = show > .01; porthole.scale.setScalar(Math.max(.001, show));
    crew.forEach((person, i) => {
      const way = walks[i].progress(smooth(part(t, [S.walk[0] + i * .15, S.walk[1] + i * .15]))), stopped = t >= S.walk[1] + i * .15;
      headings[i] = turnToward(headings[i], stopped ? [.08, .2, -.18][i] : way.yaw, dt, 5);
      Object.assign(person.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: headings[i], walk: hold(t, [.1, S.walk[1] - .3 + i * .15], .3), wave: hold(t, S.wave, .5), cheer: hold(t, S.cheer, .5) });
    });
    friends.state.cheer = hold(t, [S.lift[0] + .8, S.lift[1] + .6], .6); friends.state.moon = hold(t, [12, 13.4], .5);
    if (clock.passed(.1)) sound('steps');
    for (let i = 0; i < 3; i++) if (clock.passed(S.count[0] + i * (S.count[1] - S.count[0]) / 3 + .1)) sound('count');
    if (clock.passed(S.window[0])) sound('pop');
    if (clock.passed(S.lift[0])) sound('blast');
    if (clock.passed(S.lift[0] + 1.6)) sound('cheer');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 4.6, .2, 0xffd23a, 24); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .65);
    crew.forEach((person, i) => Object.assign(person.travel, { weight: 1, x: L.crew[i][0], z: L.crew[i][1], yaw: [.08, .2, -.18][i], cheer }));
    const back = window => smooth(part(n, [window[0], window[0] + 1])) * (1 - smooth(part(n, [window[1], window[1] + 1])));
    if (now === 'float') {
      const rise = hold(n, I.rise, 1); crew.forEach((person, i) => { person.object.position.y = .5 * rise * (1 + .25 * Math.sin(n * 2.2 + i * 2)); Object.assign(person.travel, { fly: .45 * rise * (i ? 1 : .6) }); }); Object.assign(neil.travel, { wave: hold(n, I.wave, .7) });
      if (trick.passed(I.rise[0])) sound('whoosh');
    } else if (now === 'cheer') { // look, there goes the rocket! everybody on the shore cheers
      friends.state.cheer = hold(n, I.crowd, .8);
      const toPad = Math.atan2(PX, PZ);
      crew.forEach((person, i) => { const own = [.08, .2, -.18][i]; Object.assign(person.travel, { yaw: own + (toPad - own) * back(I.turn) * .8, point: hold(n, I.point, .7) }); });
      if (trick.passed(I.point[0])) sound('blast');
      if (trick.passed(I.crowd[0])) { sound('cheer'); crowd.targets.forEach((entry, i) => { if (i % 2) entry.onTap(); }); }
    } else {
      Object.assign(neil.travel, { yaw: .08 + (toMoon - .08) * back(I.turn), wave: hold(n, I.wave, .7) });
      friends.state.moon = hold(n, I.wink, .7);
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.wink[0])) sound('moon');
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 4.6, .2, 0xffd23a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      if (trick.update(step) >= 0 && trick.active) work(trick.t);
      boost = Math.max(0, boost - step); const more = hold(3 - boost, [0, 2.4], .8);
      place(rocketHeight(S.settle) + 2.2 * more + .25 * Math.sin(clock.t * .8), 1); rocket.fire = .8 + .5 * more; count(3);
    }
    rocket.update(step);
    for (const thing of [...crew, crowd, friends, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, ...crew, rocket, crowd, friends, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; headings = [1.6, 1.6, 1.6]; boost = 0; calm(); update(0);
  }
  calm(); mergeColoredParts(THREE, scene);
  reset();
  return template.complete({ update, reset, music: MUSIC.launch, tapTargets: [
    { id: 'neil', object: neil.object, hit: neil.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[buzz, michael, ship, ...crowd.targets, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) });
}
