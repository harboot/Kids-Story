import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { FLEET, HOME_PLACES, createBedroomFriends, homeGround } from './bedroom-friends.js';
import { ROOM, createBedroom } from './bedroom.js';
import { neilPose } from './camera.js';
import { createCrowd, crowdGround } from './crowd.js';
import { metadata } from './metadata.js';
import { createModelPlane } from './model-planes.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, lerp } from './props.js';
import { HOME_FOLK } from './visitors.js';

// Scene 2, "A Room Full of Planes" (about 1939): Neil glues a plane together in his hands, part by
// part, while nothing hangs in the room yet. He holds it up, and only then his models appear one by one under the ceiling, until the room is full. Every
// tap on Neil is the next game: a flight round the room, a test before the fan, a greeting to the Moon.
export const MODEL_LAYOUT = Object.freeze({ neil: Object.freeze({ x: 0, z: 0, yaw: .1 }), start: Object.freeze([-4.5, -3.2]) });
const L = MODEL_LAYOUT;
export const MODEL_STEPS = Object.freeze({ glue: [.2, 4.9], show: [5, 6.4], run: [6.5, 8.3], fill: [6.5, 11.9], look: [8.5, 11.9], cheer: [12.2, 13.1], settle: 13.9 });
const S = MODEL_STEPS;
const folkGround = crowdGround(HOME_FOLK);
export const roomGround = (x, z) => Math.max(homeGround(x, z), folkGround(x, z));
export const MODEL_POSE = neilPose([0, 0, 0], { orbitGround: roomGround, turnLimit: .7 });
export const MODEL_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.2, 3.1, -6], angle: .1, distance: 6.6, height: -.2 }, // the Moon looks in
    { t: 2, look: [-4.2, 1.4, -3.4], angle: .95, distance: 3.5, height: .8 }, // body, wings, tail, propeller
    { t: 4.6, look: [-4.2, 1.45, -3.4], angle: .85, distance: 3.4, height: .7 },
    { t: 6, look: [-4.1, 1.9, -3.1], angle: .75, distance: 4.1, height: .6 }, // it is ready!
    { t: 8, look: [-.6, 2.4, -1.4], angle: .25, distance: 6.6, height: .3 }, // one plane, two planes …
    { t: 10, look: [0, 3.3, -1.6], angle: -.2, distance: 8.2, height: -.7 }, // … a room full of them
    { t: 11.5, look: [0, 2.7, -.8], angle: 0, distance: 8, height: -.2 },
    { t: 12.9, look: [0, 1.5, 0], angle: .1, distance: 5.2, height: .9 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['glider', 'fan', 'moon']),
  glider: Object.freeze({ end: 9.1, lift: [.1, 1.5], fly: [1.1, 6.7], wave: [2, 5], catch: [6, 7.4], cheer: [7.4, 8.3] }),
  fan: Object.freeze({ end: 8.4, turn: [0, 6], lift: [.4, 6.2], blow: [1.2, 5.8], cheer: [6.7, 7.6] }),
  moon: Object.freeze({ end: 8.6, turn: [0, 6.2], lift: [.5, 5.8], wink: [2.4, 5.4], cheer: [6.9, 7.8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  glider: view(9.2, { t: 1.6, look: [0, 2.2, -.4], angle: .15, distance: 7.4, height: .5 }, { t: 6, look: [0, 2.2, -.4], angle: -.25, distance: 7.4, height: .4 }),
  fan: view(8.5, { t: 1.6, look: [1.2, 1.8, -.3], angle: .05, distance: 5.8, height: .5 }, { t: 5.6, look: [1.1, 2.3, -.4], angle: -.2, distance: 6.6, height: 0 }),
  moon: view(8.7, { t: 1.8, look: [.3, 2.5, -2.4], angle: .35, distance: 6.6, height: .2 }, { t: 5.6, look: [.4, 2.7, -3], angle: .3, distance: 6.6, height: 0 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const BUILD = 2.05; // he turns a little to us while he builds
const toFan = Math.atan2(...HOME_PLACES.fan), toMoon = Math.PI - .06;
/** The model's flight round the room at u (0..1): from his hand, twice about, and back. */
function glide(u, out) {
  const a = TAU * 2 * u, away = smooth(part(u, [0, .16])) * (1 - smooth(part(u, [.84, 1])));
  return out.set(lerp(.1, 3 * Math.sin(a), away), lerp(2.15, 3 + .35 * Math.sin(a * 1.5), away), lerp(.6, -.5 + 2.1 * Math.cos(a), away));
}

export function createModelPlanesScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'model-planes'), ...MODEL_POSE, renderScene: scene, intro: MODEL_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x16224a, hemisphere: [0xffeed0, 0x7a6058, 2.05], sun: { color: 0xffdca8, intensity: 1.7, position: [-3, 8, 7] } });
  const sound = createStorySound(audio);
  createBedroom(THREE, scene, kit);
  const friends = createBedroomFriends(THREE, scene, kit, { sound }), crowd = createCrowd(THREE, scene, kit, HOME_FOLK, { sound });
  const neil = createPerson(THREE, scene, kit, 'maker', { ...L.neil, sound });
  const toy = addGroup(THREE, scene, 'Newest plane'), sparkles = createSparkles(THREE, scene, { count: 60 });
  const pieces = createModelPlane(THREE, kit, toy, 0, { parts: true }); toy.rotation.order = 'YXZ';
  const run = createPathMover([[L.start[0], 0, L.start[1]], [-2.6, 0, -2.2], [-.7, 0, -1], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = BUILD, popped = 0, glued = 0, nose = L.neil.yaw;
  const here = new THREE.Vector3(), ahead = new THREE.Vector3();
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** How many parts of the newest plane are in place (0..4); each one floats down to its spot. */
  function glue(count) { pieces.forEach((piece, i) => { const k = smooth(Math.max(0, Math.min(1, count - i))); piece.visible = k > .01; piece.scale.setScalar(.001 + k); piece.position.y = .5 * (1 - k); }); }
  /** The newest plane in his hands (`work` 0..1: before his chest, while he builds it); `up` 0..1 raises it. */
  function holdUp(up, t, work = 0) {
    const { x, z, yaw } = neil.travel;
    const shown = Math.max(up, work); toy.visible = shown > .02; toy.scale.setScalar(.001 + .8 * shown);
    toy.position.set(x + Math.sin(yaw) * .55, lerp(1.12, 2.3, up) + .05 * Math.sin(t * 3) * up, z + Math.cos(yaw) * .55); toy.rotation.set(-.1 * up, yaw, .16 * Math.sin(t * 2.2) * up);
  }
  function calm() { toy.visible = false; glue(pieces.length); resetTravel(neil.travel); neil.update(0); Object.assign(friends.state, { finished: FLEET.length, wind: 0, moon: 0 }); }

  function opening(t, dt) {
    const way = run.progress(smooth(part(t, S.run)));
    // Beside his bench, over to the rug, then round to us.
    const facing = t < S.run[0] ? BUILD : t < S.run[1] - .3 ? way.yaw : L.neil.yaw;
    heading = t < S.show[0] ? BUILD : t < S.run[0] ? turnToward(heading, .9, dt) : turnToward(heading, facing, dt);
    Object.assign(neil.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, weave: hold(t, [S.glue[0] - 1, S.glue[1]], .4), walk: hold(t, [S.run[0], S.run[1] - .3], .3), cheer: hold(t, S.cheer, .6), lift: Math.max(hold(t, S.show, .6), hold(t, S.look, .7)) });
    const parts = part(t, [S.glue[0] + .5, S.glue[1] - .3]) * pieces.length;
    glue(parts); holdUp(neil.travel.lift, t, hold(t, [S.glue[0], S.show[0] + .4], .4));
    if (Math.floor(parts) > glued) { glued = Math.floor(parts); sound('pop'); sparkle(toy.position.x, toy.position.y, toy.position.z, glued === pieces.length ? 0xffd23a : 0xffffff, glued === pieces.length ? 22 : 6); }
    friends.state.finished = part(t, S.fill) * FLEET.length; friends.state.moon = hold(t, [.3, 1.8], .5);
    const count = Math.ceil(friends.state.finished - .3);
    if (count > popped) { popped = count; const [x, z, thread] = FLEET[count - 1]; sound('pop'); sparkle(x, ROOM.height - thread, z, 0xffe890, 5); }
    if (clock.passed(.1)) sound('night');
    if (clock.passed(.9) || clock.passed(2.9)) sound('tinker');
    if (clock.passed(S.show[0])) sound('yes');
    if (clock.passed(S.run[0])) sound('steps');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.5, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .65), travel = neil.travel;
    const turned = to => L.neil.yaw + (to - L.neil.yaw) * smooth(part(n, [I.turn[0], I.turn[0] + 1])) * (1 - smooth(part(n, [I.turn[1], I.turn[1] + 1])));
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.neil.yaw, cheer });
    if (now === 'glider') { // off it goes, twice round the room and home to his hand
      Object.assign(travel, { lift: Math.max(hold(n, I.lift, .65), hold(n, I.catch, .6)), wave: hold(n, I.wave, .7) });
      const u = part(n, I.fly);
      if (u > 0 && u < 1) {
        glide(u, here); glide(Math.min(1, u + .004), ahead).sub(here); toy.visible = true; toy.scale.setScalar(.8); toy.position.copy(here);
        const air = smooth(part(u, [0, .1])) * (1 - smooth(part(u, [.92, 1]))); nose = turnToward(nose, u < .84 ? Math.atan2(ahead.x, ahead.z) : L.neil.yaw, dt, 5); toy.rotation.set(0, nose, -.35 * air);
      } else { holdUp(travel.lift, n); nose = L.neil.yaw; toy.rotation.set(0, nose, 0); } // level, as it leaves and comes back
      if (trick.passed(I.fly[0])) sound('glide');
      if (trick.passed(4)) sound('glide');
      if (trick.passed(I.fly[1])) sparkle(.1, 2.2, .6, 0xbfe8ff);
    } else if (now === 'fan') { // the wind of the fan lifts it, and all the others dance
      Object.assign(travel, { yaw: turned(toFan), lift: hold(n, I.lift, .7) }); holdUp(travel.lift, n);
      const blow = friends.state.wind = hold(n, I.blow, .8); toy.position.y += blow * (.3 + .16 * Math.sin(n * 2.6)); toy.rotation.x = -.3 * blow; toy.rotation.z += .2 * blow * Math.sin(n * 3.3);
      if (trick.passed(I.blow[0]) || trick.passed(3.4)) sound('fan');
      if (trick.passed(2)) sparkle(1.2, 2.2, -.3, 0xd8f4ff, 18);
    } else { // look, Moon, one day I will fly to you
      Object.assign(travel, { yaw: turned(toMoon), lift: hold(n, I.lift, .7) }); holdUp(travel.lift, n);
      friends.state.moon = hold(n, I.wink, .7);
      if (trick.passed(I.lift[0])) sound('hello');
      if (trick.passed(I.wink[0])) { sound('moon'); sparkle(.5, 3.6, -5.4, 0xfff0c0, 20); }
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.5, 0, 0xffd23a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    for (const thing of [neil, crowd, friends, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, neil, crowd, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = BUILD; popped = glued = 0; calm(); update(0);
  }
  calm(); friends.update(0); mergeColoredParts(THREE, scene); // while every model is shown
  reset();
  return template.complete({ update, reset, music: MUSIC['model-planes'], tapTargets: [
    { id: 'neil', object: neil.object, hit: neil.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[...crowd.targets, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) });
}
