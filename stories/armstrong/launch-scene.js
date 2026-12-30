import { createLaunchFilm } from './launch-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createSky } from './airfield.js';
import { createStorySound } from './audio.js';
import { CAPE_PLACES, capeFriendsGround, createCapeFriends } from './cape-friends.js';
import { CAPE, capeGround, createCape, createRocket } from './cape.js';
import { createCrowd, crowdGround } from './crowd.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson, townLook } from './people.js';
import { TAU, createInstances, lambert, shapesOf } from './props.js';
import { CAPE_FOLK } from './visitors.js';

// Scene 7, "Three, Two, One!" (16 July 1969): Neil, Buzz and Michael walk out, wave and go aboard
// (they are not seen again). The camera flies over the water to the foot of the giant rocket and
// looks up as it counts down and lifts off, then comes home to the beach, where the rocket stays
// flying in the sky. Every tap on the rocket is the next game: it climbs, the watchers cheer, the
// Moon winks.
export const LAUNCH_LAYOUT = Object.freeze({ crew: Object.freeze([Object.freeze([0, 0]), Object.freeze([-1.5, -.25]), Object.freeze([1.5, -.25])]), from: Object.freeze([-8.5, -2.5]) });
const L = LAUNCH_LAYOUT;
export const LAUNCH_STEPS = Object.freeze({ walk: [0, 2.4], wave: [2.2, 3.3], board: 3.5, count: [4.8, 6.6], lift: [6.6, 11.6], cheer: [11.8, 13.2], settle: 13.8 });
const S = LAUNCH_STEPS;
/** The rocket rises slowly at first, then faster, and hangs high above the shore (our clock is faster than the real one). */
export const rocketHeight = t => 9 * smooth((t - S.lift[0]) / 3) * .35 + 9 * .65 * smooth((t - S.lift[0] - 1) / (S.lift[1] - S.lift[0] - 1));
const folkGround = crowdGround(CAPE_FOLK);
export const openCapeGround = (x, z) => Math.max(capeGround(x, z), capeFriendsGround(x, z), folkGround(x, z));
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** Somebody standing at `eye` who looks at `point`: a camera key. */
const watch = (t, point, eye) => { const d = point.map((v, i) => v - eye[i]), k = 7 / Math.hypot(...d); return Object.freeze({ t, look: Object.freeze(eye.map((v, i) => v + d[i] * k)), angle: Math.atan2(-d[0], -d[2]), distance: Math.hypot(d[0], d[2]) * k, height: -d[1] * k }); };
const [PX, PZ] = CAPE.pad;
// The first spot, on the beach, and a low one near the foot of the rocket.
const HOME = Object.freeze([1, 3.2, 8]), NEAR = Object.freeze([18, 3.6, -31]), SKY = Object.freeze([6.5, 14, PZ]);
const home = watch(1, SKY, HOME);
/** Play looks from the beach at the rocket and the Moon above the sea. */
export const LAUNCH_POSE = Object.freeze({ position: HOME, target: home.look, lookUpLimit: 60, orbitGround: openCapeGround });
export const LAUNCH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5.5, 1.4, -1.6], angle: .35, distance: 8, height: 1.6 }, // walking out
    { t: 2.4, look: [0, 1.6, 0], angle: .1, distance: 7, height: .9 }, // hello!
    { t: 3.4, look: [0, 1.8, -.4], angle: .1, distance: 7.6, height: .9 }, // all aboard
    watch(4.8, [PX, 9, PZ], [7, 5.6, -8]), // up and over the watchers
    watch(6.4, [PX, 9, PZ], NEAR), // low down, close to the rocket: three, two, one
    watch(8.8, [PX, 17, PZ], NEAR), // looking up
    watch(10.6, [9, 15, PZ], [6, 5.8, -10]), // back over the watchers
    watch(12.6, SKY, HOME), // home again, the rocket flying
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['climb', 'cheer', 'moon']),
  climb: Object.freeze({ end: 8.6, rise: [.4, 5.4], cheer: [5, 7] }),
  cheer: Object.freeze({ end: 8.6, crowd: [1, 6], cheer: [6, 7] }),
  moon: Object.freeze({ end: 8.2, wink: [2.2, 5.8], cheer: [4.8, 6.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  climb: view(8.8, watch(2, [PX - 2, 17, PZ], HOME), watch(5.8, [PX - 2, 20, PZ], HOME)),
  cheer: view(8.8, { t: 2, look: [0, 2, -5], angle: .2, distance: 9, height: 2.4 }, { t: 6, look: [0, 2, -5], angle: -.2, distance: 9, height: 2.2 }),
  moon: view(8.4, watch(2, [0, 20, -74], HOME), watch(5.6, [0, 21, -74], HOME)),
});
export function createLaunchScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'launch'), ...LAUNCH_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe6ff, fog: [80, 200], fogColor: 0xfff0d8, hemisphere: [0xf8fcff, 0xb89a6a, 2.1], sun: { color: 0xfff0c4, intensity: 2.2, position: [-6, 11, 9] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene);
  const cape = createCape(THREE, scene, kit, { keep: [...Object.values(CAPE_PLACES).map(([x, z]) => [x, z, 1.8]), [0, 0, 3.4], ...CAPE_FOLK.flatMap(entry => (entry.path ?? [entry.at]).map(([x, z]) => [x, z, 1]))] });
  const friends = createCapeFriends(THREE, scene, kit, { sound }), rocket = createRocket(THREE, scene, kit);
  const looks = [null, townLook('man', 0, '#eef2f8', { name: 'Buzz', dress: 'pressure', hair: '#c8a870', height: 1.96, headSize: 1.22 }), townLook('man', 2, '#e4eaf4', { name: 'Michael', dress: 'pressure', hair: '#3a2418', height: 1.96, headSize: 1.22 })];
  const crew = L.crew.map(([x, z], i) => createPerson(THREE, scene, kit, ['astronaut', 'buzz', 'michael'][i], { x, z, yaw: [.08, .2, -.18][i], sound, ...(looks[i] ? { look: looks[i] } : {}) }));
  const [neil, buzz, michael] = crew;
  const crowd = createCrowd(THREE, scene, kit, CAPE_FOLK, { sound }), sparkles = createSparkles(THREE, scene, { count: 60, fog: false });
  // The great cloud at the pad and the trail behind the rocket.
  const smoke = createInstances(THREE, scene, 'Launch smoke', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x666666, fog: false }), 40);
  const walks = L.crew.map(([x, z], i) => createPathMover([[L.from[0] - i * 1.2, 0, L.from[1] - i * .5], [-4 + x * .3, 0, -.9 + z], [x, 0, z]]));

  let storyTime = 0, elapsed = 0, passed = () => false;
  const film = createLaunchFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], headings = [0, 0, 0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('blast'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const ship = { id: 'rocket', object: rocket.object, hit: undefined };
  ship.hit = new THREE.Mesh(new THREE.BoxGeometry(4, 16, 4), new THREE.MeshBasicMaterial({ visible: false })); ship.hit.name = 'Moon rocket hit area'; ship.hit.position.y = 8; rocket.object.add(ship.hit);
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The rocket at height `up` over the pad, and its smoke; `go` 0..1 is how much cloud there is. */
  function place(up, go) {
    rocket.object.position.set(PX, 1.7 + up, PZ);
    for (let i = 0; i < 40; i++) {
      if (i < 22) { const a = i / 22 * TAU, r = 3 + 4 * go * (.6 + (i % 3) * .2); const s = go * (1.3 + (i % 4) * .5) || .001; smoke.put(i, [PX - 1.5 + Math.sin(a) * r, 1 + (i % 3) * .8 * go, PZ + Math.cos(a) * r * .7], s); }
      else { const u = ((i - 22 + .5) / 18 + 1 - elapsed * .45 % 1) % 1, s = up > 1 ? go * (.5 + .9 * (1 - u)) : .001; smoke.put(i, [PX + .5 * Math.sin(i * 2.3) * (1 - u), 1 + up * u * .92, PZ + .5 * Math.cos(i * 1.7)], s); }
    }
  }
  function count(n) { cape.lamps.forEach((lamp, i) => lamp.scale.setScalar(i < n ? 1 + .18 * Math.sin(elapsed * 14) : .35)); }
  /** The three go aboard and are not seen again. */
  function board(gone) { for (const person of crew) person.object.visible = !gone; }
  function calm() {
    place(rocketHeight(S.settle), 1); rocket.fire = .8; count(3); board(true);
    crew.forEach((person, i) => { resetTravel(person.travel); person.object.position.y = 0; person.update(0); });
    Object.assign(friends.state, { moon: 0, cheer: 0 });
  }

  function opening(t, dt) {
    const up = rocketHeight(t), go = smooth(part(t, [S.lift[0] - .5, S.lift[0] + 1.5]));
    place(up, go); rocket.fire = smooth(part(t, [S.lift[0] - .4, S.lift[0] + .4])) * (1 - .2 * smooth(part(t, S.cheer)));
    count(t < S.count[0] ? 0 : Math.min(3, 1 + Math.floor((t - S.count[0]) / ((S.count[1] - S.count[0]) / 3))));
    board(t >= S.board);
    crew.forEach((person, i) => {
      const way = walks[i].progress(smooth(part(t, [S.walk[0] + i * .15, S.walk[1] + i * .15]))), stopped = t >= S.walk[1] + i * .15;
      headings[i] = turnToward(headings[i], stopped ? [.08, .2, -.18][i] : way.yaw, dt, 5);
      Object.assign(person.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: headings[i], walk: hold(t, [.1, S.walk[1] - .3 + i * .15], .3), wave: hold(t, S.wave, .4) });
    });
    friends.state.cheer = hold(t, [S.lift[0] + .8, S.lift[1] + .6], .6); friends.state.moon = hold(t, [12, 13.2], .5);
    if (passed(.1)) sound('steps');
    for (let i = 0; i < 3; i++) if (passed(S.count[0] + i * (S.count[1] - S.count[0]) / 3 + .1)) sound('count');
    if (passed(S.board)) { sound('pop'); sparkle(0, 1.6, 0, 0xffd23a, 24); }
    if (passed(S.lift[0])) sound('blast');
    if (passed(S.lift[0] + 1.6)) sound('cheer');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(1.5, 5, -4, 0xffd23a, 24); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now];
    if (now === 'climb') { // up it goes, with a bigger flame
      const more = hold(n, I.rise, 1.4); place(rocketHeight(S.settle) + 4 * more + .25 * Math.sin(elapsed * .8), 1); rocket.fire = .8 + .5 * more;
      if (trick.passed(I.rise[0])) sound('blast');
    } else if (now === 'cheer') { // look, there goes the rocket! everybody on the shore cheers
      friends.state.cheer = hold(n, I.crowd, .8);
      if (trick.passed(I.crowd[0])) { sound('cheer'); crowd.targets.forEach((entry, i) => { if (i % 2) entry.onTap(); }); }
    } else {
      friends.state.moon = hold(n, I.wink, .7);
      if (trick.passed(I.wink[0])) sound('moon');
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(1.5, 5, -4, 0xffd23a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime; elapsed += step;
    if (film.playing) opening(t, step);
    else {
      place(rocketHeight(S.settle) + .25 * Math.sin(elapsed * .8), 1); rocket.fire = .8; count(3);
      if (trick.update(step) >= 0 && trick.active) work(trick.t);
    }
    passed = () => false;
    rocket.update(step);
    for (const thing of [...crew, crowd, friends, sky, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = 0; passed = () => false;
    for (const thing of [ trick, ...crew, rocket, crowd, friends, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; headings = [1.6, 1.6, 1.6]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); mergeColoredParts(THREE, scene);
  reset();
  return Object.assign(template.complete({ update, reset, music: MUSIC.launch, tapTargets: [
    { id: 'rocket', object: rocket.object, hit: ship.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[...crowd.targets, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), { watch: film });
}
