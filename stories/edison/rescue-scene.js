import { createRescueFilm } from './rescue-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { thomasPose } from './camera.js';
import { createGlim } from './glim.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { STATION, TABLE_TOP, createBoxcar, createStation, createTelegraph, stationGround } from './station.js';

// Scene 4, "A Brave Jump": Mount Clemens, August 1862. A freight car is rolling along the track
// where little Jimmie plays. Al runs, lifts him well out of its way, and the thankful station
// master shows him the telegraph. Every other tap on Al sends another message.
export const RESCUE_LAYOUT = Object.freeze({
  start: Object.freeze({ x: 2.3, z: 2.3, yaw: -2.3 }),
  track: Object.freeze({ x: 0, z: STATION.track }),
  safe: Object.freeze({ x: .25, z: 1.75 }),
  al: Object.freeze({ x: 1.9, z: 1.75, yaw: 1.2 }),
  jimmie: Object.freeze({ x: .55, z: 2.15, yaw: .25 }),
  master: Object.freeze({ x: 3.85, z: 1.2, yaw: -.95 }),
  masterStart: Object.freeze({ x: 3.9, z: 3.4 }),
  car: Object.freeze([-12, 5.6]),
  glim: Object.freeze([1, 3.1, .8]),
});
const L = RESCUE_LAYOUT;
export const RESCUE_STEPS = Object.freeze({ roll: [1.2, 10.4], run: [2.4, 4], lift: [4, 4.5], carry: [4.5, 6.1], down: [6.2, 6.8], go: [7.6, 9.6], teach: [9.8, 12.2], settle: 13 });
const S = RESCUE_STEPS;
export const rescueGround = (x, z) => Math.max(stationGround(x, z), ...[[L.al, 2.4], [L.jimmie, 1.7], [L.master, 2.6]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0)));
export const RESCUE_POSE = thomasPose([1.6, 1.3, 1.5], { orbitGround: rescueGround });
export const RESCUE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.6, 1.4, 0], angle: .1, distance: 8, height: 2 }, // the station, Jimmie on the track
    { t: 2.4, look: [-2.6, 1.3, -.4], angle: -.3, distance: 7.2, height: 2 }, // the car is rolling
    { t: 4.2, look: [0, 1.2, -.2], angle: .05, distance: 5.4, height: 2 }, // Al lifts him
    { t: 6.4, look: [.5, 1.1, 1.6], angle: .2, distance: 5, height: 1.8 }, // safe
    { t: 8.4, look: [2.2, 1.3, 1.4], angle: .1, distance: 6, height: 1.7 }, // thank you
    { t: 11, look: [2.6, 1.3, 1.5], angle: -.15, distance: 4.9, height: 1.5 }, // tap, tap
  ],
});
export const MESSAGE = Object.freeze({ end: 4.2 });
export const MESSAGE_CINEMATIC = Object.freeze({ duration: 4.8, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [2.6, 1.3, 1.5], angle: -.2, distance: 4.6, height: 1.5 }, { t: 3.2, look: [3, 2, 1.3], angle: .15, distance: 5.2, height: 1 }] });

export function createRescueScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'rescue'), ...RESCUE_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x9ad0f4, fog: [42, 100], fogColor: 0xf0e4cc, hemisphere: [0xfff6e8, 0x9a7a54, 2.1], sun: { color: 0xffe6b8, intensity: 1.7, position: [4, 8, 9] } });
  const station = createStation(THREE, scene, kit, { sound }), car = createBoxcar(THREE, scene, kit, { sound }), telegraph = createTelegraph(THREE, scene, kit, { sound });
  const person = (who, spot) => createPerson(THREE, scene, kit, who, { ...spot, sound });
  const al = person('rescuer', L.al), jimmie = person('jimmie', L.jimmie), master = person('stationmaster', L.master), family = [al, jimmie, master];
  toy(THREE, scene, kit);
  const glim = createGlim(THREE, scene, kit, { x: L.glim[0], y: L.glim[1], z: L.glim[2], sound });
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });
  const spot = who => [who.x, 0, who.z];
  const rush = createPathMover([spot(L.start), [1.1, 0, .9], spot(L.track)]), carry = createPathMover([spot(L.track), [-.1, 0, .7], spot(L.safe)]), over = createPathMover([spot(L.safe), [1.1, 0, 1.9], spot(L.al)]);
  const come = createPathMover([spot(L.masterStart), [2.4, 0, 2.8], [1.55, 0, 2.3]]), back = createPathMover([[1.55, 0, 2.3], [2.8, 0, 2.5], spot(L.master)]);

  let storyTime = 0, passed = () => false;
  const film = createRescueFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const message = createActionClock(MESSAGE.end, { onEnd: calm });
  const story = createStoryTap({ plan: MESSAGE_CINEMATIC, ready: () => !film.playing && !message.active && !al.busy, playing: () => message.active, start: () => message.start(), react: () => al.onTap() });
  const heading = { al: L.start.yaw, master: -2.2 };
  let lifted = 0;

  /** Where play starts: Al at the telegraph, Jimmie safe beside him, the car far down the line. */
  function calm() {
    for (const who of family) resetTravel(who.travel);
    telegraph.send = 0; glim.bright = 0; lifted = 0; car.to(L.car[1]);
  }
  function opening(t, dt) {
    const leg = t < S.carry[0] ? [rush, S.run] : t < S.go[0] ? [carry, S.carry] : [over, S.go];
    const way = leg[0].progress(smooth(span(t, leg[1])));
    const want = t < S.run[0] ? L.start.yaw : t >= S.go[1] - .3 ? L.al.yaw : t >= S.down[0] && t < S.go[0] ? .6 : way.yaw;
    heading.al = t < .05 ? L.start.yaw : turnToward(heading.al, want, dt, 6);
    lifted = smooth(span(t, S.lift)) * (1 - smooth(span(t, S.down)));
    Object.assign(al.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading.al,
      walk: Math.max(hold(t, [S.run[0], S.run[1] - .2], .25), hold(t, [S.carry[0], S.carry[1] - .2], .25), hold(t, [S.go[0], S.go[1] - .2], .3)),
      lean: .8 * hold(t, [3.6, 4.2], .35), book: lifted, mix: hold(t, S.teach, .7) });
    const home = t < S.lift[0];
    Object.assign(jimmie.travel, { weight: 1, x: home ? L.track.x : L.jimmie.x, z: home ? L.track.z : L.jimmie.z, yaw: home ? .5 : L.jimmie.yaw,
      lean: .7 * hold(t, [.3, 2.6], .7), wave: hold(t, [7.2, 8.8], .7), cheer: hold(t, [10.4, 12], .7) });
    const out = t < S.go[0], walk = out ? [5, 6.8] : S.go, path = (out ? come : back).progress(smooth(span(t, walk)));
    const facing = t < walk[0] ? -2.2 : t < walk[1] - .4 ? path.yaw : out ? -2.2 : L.master.yaw;
    heading.master = t < .05 ? -2.2 : turnToward(heading.master, facing, dt, 4);
    Object.assign(master.travel, { weight: 1, x: path.position[0], z: path.position[2], yaw: heading.master,
      walk: Math.max(hold(t, [5, 6.6], .3), hold(t, [S.go[0], S.go[1] - .2], .3)), heart: hold(t, [6.6, 7.4], .5), point: hold(t, [10, 11.4], .7), clap: hold(t, [11.4, 12.2], .5) });
    car.to(L.car[0] + (L.car[1] - L.car[0]) * smooth(span(t, S.roll)));
    telegraph.send = hold(t, [S.teach[0] + .2, S.teach[1] - .5], .5); glim.bright = hold(t, [10.2, 11.8], .5);
    if (passed(.2)) sound('chirp');
    if (passed(1.3)) sound('bell');
    if (passed(1.8)) sound('chug');
    if (passed(S.run[0])) { sound('gasp'); sound('run'); }
    if (passed(S.lift[0])) { sound('hop'); sparkle(L.track.x, 1.3, L.track.z, 0xfff6d0, 10); }
    if (passed(5.6)) sound('chug');
    if (passed(S.down[1])) { sound('phew'); sparkle(L.jimmie.x, 1.6, L.jimmie.z, 0xffb0c8, 14); }
    if (passed(8)) sound('giggle');
    if (passed(S.teach[0] + .2)) sound('tik');
    if (passed(11)) sound('tik');
  }
  /** Al taps the key again: the message runs up the wire. */
  function sending(n) {
    Object.assign(al.travel, { mix: hold(n, [.1, 2.2], .6), cheer: hold(n, [2.6, 3.4], .6) });
    master.travel.clap = hold(n, [2.2, 3.4], .6); jimmie.travel.cheer = hold(n, [2.4, 3.4], .6);
    telegraph.send = hold(n, [.5, 2.4], .5); glim.bright = hold(n, [1.4, 3], .6);
    if (message.passed(.5)) sound('tik');
    if (message.passed(1.5)) { sound('tik'); sparkle(STATION.table[0] + .5, TABLE_TOP + 1.5, STATION.table[1] - .3, 0xfff27a, 14); }
    if (message.passed(2.8)) sound('giggle');
  }

  /** Jimmie in Al's arms: held in front of his chest, off the ground. */
  function carried() {
    if (lifted <= 0) { jimmie.object.position.y = 0; return; }
    const { position, rotation } = al.object, mix = (from, to) => from + (to - from) * lifted;
    jimmie.object.position.set(mix(jimmie.object.position.x, position.x + Math.sin(rotation.y) * .5), .72 * lifted, mix(jimmie.object.position.z, position.z + Math.cos(rotation.y) * .5));
    jimmie.object.rotation.y = mix(jimmie.object.rotation.y, rotation.y + 1.3);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else { const n = message.update(step); if (message.active) sending(n); }
    passed = () => false;
    for (const thing of [...family, glim, car, telegraph, station, sparkles]) thing.update(step);
    carried();
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ message, story, ...family, glim, car, telegraph, station]) thing.reset();
    heading.al = L.start.yaw; heading.master = -2.2; sparkles.clear(); calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.rescue, tapTargets: [
    { ...targetOf(al), cinematic: story.cinematic, onTap: story.onTap },
    ...[jimmie, master, car, telegraph, glim, ...station.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** Jimmie's little wooden horse, left beside the track. */
function toy(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, horse = addGroup(THREE, scene, 'Toy horse', -.7, 0, STATION.track + .15, .6), coat = matte(0xd8a058), red = matte(0xc8483a);
  mesh(box, red, 0, .12, 0, .5, .08, .24, horse); mesh(round, coat, 0, .36, 0, .2, .15, .12, horse); mesh(round, coat, .2, .52, 0, .1, .12, .08, horse); for (const x of [-.17, .17]) for (const z of [-.1, .1]) mesh(new THREE.CylinderGeometry(.07, .07, .05, 10).rotateX(Math.PI / 2), matte(0x3c3a44), x, .08, z * 1.4, 1, 1, 1, horse);
}
