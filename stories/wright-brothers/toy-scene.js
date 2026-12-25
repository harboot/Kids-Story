import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { brothersPose } from './camera.js';
import { createDot } from './dot.js';
import { FLIGHT, createFlyingToy, flightAt } from './flying-toy.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { PARLOUR, SILL, TABLE_TOP, createEvening, createParlour, parlourGround } from './parlour.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';

// Scene 1, "The Little Flying Toy": an evening in 1878. Father comes home with something
// hidden in his hands. He opens them, and a toy of cork, bamboo and paper whirrs up to the
// ceiling, knocks on it and sinks down between the brothers. Every other tap on it flies again.
const [TX, TZ] = PARLOUR.table;
export const TOY_LAYOUT = Object.freeze({
  wilbur: Object.freeze({ x: -1.25, z: .85, yaw: .5 }), orville: Object.freeze({ x: 1.25, z: .95, yaw: -.5 }), father: Object.freeze({ x: .1, z: -1.05, yaw: 0 }),
  mother: Object.freeze({ x: -3.15, z: .1, yaw: 1.05 }), katharine: Object.freeze({ x: 2.9, z: 1.05, yaw: -.95 }), dot: Object.freeze({ x: -1.7, z: PARLOUR.back + .2, yaw: .25 }),
  rest: Object.freeze([TX, TABLE_TOP, TZ]), hands: Object.freeze([.1, 1.44, -.58]), ceiling: Object.freeze([0, PARLOUR.height - .92, .35]),
});
const L = TOY_LAYOUT;
export const TOY_STEPS = Object.freeze({ walk: [1.4, 4.2], open: 5, launch: 5.8, land: 5.8 + FLIGHT.end, cheer: [7.6, 10.6], settle: 13.4 });
const S = TOY_STEPS;
export const toyGround = (x, z) => Math.max(parlourGround(x, z), ...[[L.wilbur, 1.9], [L.orville, 1.7], [L.father, 2.3], [L.mother, 1.9], [L.katharine, 1.4]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0)));
// An interior: the camera turns only round its open front.
export const TOY_POSE = brothersPose([0, 1.25, .7], { orbitGround: toyGround, turnLimit: .8 });
export const TOY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-1.7, 2.6, -3.8], angle: .16, distance: 3.1, height: .4 }, // Dot at the open window
    { t: 2.4, look: [1.2, 1.5, -1.8], angle: -.08, distance: 5.4, height: 1.1 }, // Father comes in
    { t: 5, look: [.05, 1.35, -.4], angle: .1, distance: 3.9, height: .8 }, // what is in his hands?
    { t: 7.8, look: [0, 3, .2], angle: .04, distance: 5.4, height: -.5 }, // up to the ceiling
    { t: 10, look: [0, 2.7, .3], angle: -.12, distance: 5.4, height: -.2 },
    { t: 12, look: [0, 1.4, .7], angle: .06, distance: 4.8, height: 1.3 }, // and down between them
  ],
});
export const FLIGHT_STORY = Object.freeze({ launch: .5, end: .5 + FLIGHT.end + .9 });
export const FLIGHT_CINEMATIC = Object.freeze({ duration: 7.6, fromPose: true, absolute: true,
  keys: [{ t: 2.3, look: [0, 3, .4], angle: -.1, distance: 5.4, height: -.4 }, { t: 4.4, look: [0, 2.8, .4], angle: .12, distance: 5.4, height: -.2 }] });

export function createToyScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'toy'), ...TOY_POSE, renderScene: scene, intro: TOY_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x2a2c5a, fog: [40, 110], fogColor: 0x4a4a80, hemisphere: [0xfff2e0, 0x8a6a5a, 2.05], sun: { color: 0xffe0b8, intensity: 1.45, position: [3, 7, 9] } });
  const evening = createEvening(THREE, scene, kit), room = createParlour(THREE, scene, kit, { sound });
  const person = (who, options) => createPerson(THREE, scene, kit, who, { ...L[who], sound, ...options });
  const wilbur = person('wilbur'), orville = person('orville'), father = person('father'), mother = person('mother', { sitting: true }), katharine = person('katharine', { sitting: true });
  const family = [wilbur, orville, father, mother, katharine], watchers = [wilbur, orville, mother, katharine];
  const dot = createDot(THREE, scene, kit, { ...L.dot, y: SILL, sound }), toy = createFlyingToy(THREE, scene, kit, { at: L.rest, sound });
  seats(THREE, scene, kit);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = ([x, y, z], tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });
  const path = createPathMover([[PARLOUR.door.x, 0, -5.5], [PARLOUR.door.x - .1, 0, -3.4], [1.2, 0, -1.7], [L.father.x, 0, L.father.z]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => family.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const flight = createActionClock(FLIGHT_STORY.end, { onEnd: calm });
  const story = createStoryTap({ plan: FLIGHT_CINEMATIC, ready: () => clock.settled && !flight.active, playing: () => flight.active, start: () => flight.start(), react: () => toy.onTap() });
  const yaw = { wilbur: 0, orville: 0, father: 0 };

  function calm() {
    for (const who of family) resetTravel(who.travel);
    dot.fly = dot.look = 0; toy.spin = 0; toy.shown = 1; toy.place(L.rest);
  }
  /** The toy `n` seconds into a flight; `clockOf` gives the cues their time. */
  function fly(n, from, clockOf, start) {
    toy.spin = hold(n, [-.4, FLIGHT.end - .2], .4);
    toy.place(n <= 0 ? from : flightAt(n, from, L.ceiling, L.rest));
    if (clockOf.passed(start)) { sound('whirr'); sparkle(from, 0xffe08a, 14); }
    for (const at of [.35, 1.05, 1.75]) if (clockOf.passed(start + FLIGHT.rise + at - .35)) { sound('bump'); sparkle([L.ceiling[0], PARLOUR.height - .25, L.ceiling[2]], 0xfff2c0, 6); }
    if (clockOf.passed(start + FLIGHT.fall)) sound('sink');
    if (clockOf.passed(start + FLIGHT.end)) { sound('land'); sparkle(L.rest, 0xffe08a, 10); }
  }
  /** Everybody follows the toy with their eyes, and the brothers jump for it. */
  function watch(n) {
    const gaze = hold(n, [.4, FLIGHT.fall + .9], .8), jump = hold(n, [1.7, FLIGHT.fall + .6], .7);
    for (const who of watchers) who.travel.gaze = who === mother ? gaze * .7 : gaze;
    wilbur.travel.cheer = hold(n, [2.3, FLIGHT.fall + .4], .7); orville.travel.cheer = orville.travel.hop = jump; wilbur.travel.hop = wilbur.travel.cheer * .5;
    katharine.travel.clap = hold(n, [1.2, FLIGHT.end], .7); mother.travel.heart = hold(n, [1.6, FLIGHT.end - .4], .7);
    dot.look = hold(n, [.4, 1.8], .5); dot.fly = hold(n, [1.8, FLIGHT.fall + .8], .7);
  }

  function opening(t, dt) {
    // The brothers turn to Father as he comes in, and to the toy as it flies.
    const [px, , pz] = path.progress(smooth(span(t, S.walk))).position, facing = t < S.launch + 1.2;
    for (const [name, who] of [['wilbur', wilbur], ['orville', orville]]) {
      const home = L[name], want = t < 1.2 ? home.yaw : facing ? Math.atan2(px - home.x, pz - home.z) : t < S.launch + FLIGHT.fall ? Math.sign(-home.x) * 1.15 : home.yaw;
      yaw[name] = t < .05 ? home.yaw : turnToward(yaw[name], want, dt, 2.4);
      Object.assign(who.travel, { weight: 1, x: home.x, z: home.z, yaw: yaw[name] });
    }
    const way = path.progress(smooth(span(t, S.walk))), want = t < S.walk[1] - .5 ? way.yaw : L.father.yaw;
    yaw.father = t < .05 ? way.yaw : turnToward(yaw.father, want, dt, 3);
    Object.assign(father.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: yaw.father, walk: hold(t, [S.walk[0], S.walk[1] - .1], .3),
      carry: 1 - smooth(span(t, [S.launch + .3, S.launch + 1.2])), gaze: hold(t, [S.launch + 1, 10.2], .8), clap: hold(t, [10.4, 12.2], .7) });
    const n = t - S.launch;
    fly(n, L.hands, clock, S.launch); watch(n);
    toy.shown = smooth(span(t, [S.open, S.open + .5])); // hidden in his hands until he opens them
    for (const who of watchers) if (who === orville || who === katharine) who.travel.reach = hold(t, [4.2, S.launch + .3], .6);
    if (clock.passed(.1)) sound('night');
    if (clock.passed(.7)) sound('chirp');
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.open)) { sound('secret'); sparkle(L.hands, 0xffe07a, 12); }
    if (clock.passed(S.launch + .9)) sound('gasp');
    if (clock.passed(S.cheer[0] + 1)) sound('giggle');
    if (clock.passed(S.land + .3)) sound('cheer');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      const n = flight.update(step);
      if (flight.active) {
        fly(n - FLIGHT_STORY.launch, L.rest, flight, FLIGHT_STORY.launch); watch(n - FLIGHT_STORY.launch);
        father.travel.gaze = wilbur.travel.gaze; father.travel.clap = hold(n, [2.6, 5.4], .7);
        if (flight.passed(2.8)) sound('giggle');
      }
    }
    for (const thing of [...family, dot, toy, room, evening, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, flight, story, ...family, dot, toy, room, evening]) thing.reset();
    sparkles.clear(); calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.toy, tapTargets: [
    { ...targetOf(toy), cinematic: story.cinematic, onTap: story.onTap },
    ...[...family, dot, ...room.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** Mother's rocking chair and Katharine's footstool with her rag doll beside it. */
function seats(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, wood = matte(0x7a4c2c), red = matte(0xb8443c), gold = matte(0xe0a83c), cream = matte(0xfaf0dc);
  const chair = addGroup(THREE, scene, 'Rocking chair', L.mother.x, 0, L.mother.z, L.mother.yaw);
  mesh(box, wood, 0, .47, -.08, .92, .09, .76, chair); mesh(box, red, 0, .525, -.08, .8, .04, .66, chair); mesh(box, wood, 0, 1.75, -.55, .95, .16, .08, chair); for (let i = 0; i < 6; i++) mesh(box, wood, -.36 + i * .144, 1.1, -.5, .045, 1.25, .045, chair);
  for (const s of [-1, 1]) {
    mesh(new THREE.TorusGeometry(1.9, .04, 6, 18, .8).rotateZ(-Math.PI / 2 - .4).rotateY(Math.PI / 2), wood, s * .4, 1.94, -.1, 1, 1, 1, chair);
    for (const z of [-.38, .22]) mesh(box, wood, s * .4, .25, z, .06, .46, .06, chair); mesh(box, wood, s * .46, .92, -.12, .08, .06, .75, chair); mesh(box, wood, s * .46, .7, .2, .05, .42, .05, chair);
  }
  const stool = addGroup(THREE, scene, 'Footstool', L.katharine.x, 0, L.katharine.z, L.katharine.yaw);
  mesh(new THREE.CylinderGeometry(.36, .4, .24, 16), red, 0, .2, -.06, 1, 1, 1, stool); mesh(new THREE.TorusGeometry(.39, .03, 6, 20).rotateX(Math.PI / 2), gold, 0, .13, -.06, 1, 1, 1, stool); for (let i = 0; i < 4; i++) mesh(round, wood, .28 * Math.sin(i * Math.PI / 2 + .8), .05, -.06 + .28 * Math.cos(i * Math.PI / 2 + .8), .06, .06, .06, stool);
  const doll = addGroup(THREE, scene, 'Rag doll', 3.35, 0, 1.95, -.7);
  mesh(new THREE.ConeGeometry(.2, .36, 10), matte(0x4a76a8), 0, .2, 0, 1, 1, 1, doll); mesh(round, cream, 0, .46, 0, .13, .13, .12, doll); mesh(round, matte(0x8a4a2a), 0, .5, -.03, .145, .13, .12, doll);
  for (const s of [-1, 1]) { mesh(round, matte(0x2a2228), s * .045, .47, .11, .016, .02, .012, doll); mesh(round, cream, s * .17, .26, .04, .07, .05, .05, doll); mesh(round, matte(0x8a4a2a), s * .15, .42, 0, .05, .09, .05, doll); mesh(round, red, s * .09, .05, .14, .06, .06, .1, doll); }
}
