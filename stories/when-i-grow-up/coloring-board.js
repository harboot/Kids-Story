// Scene 9's coloring page (user, 2026-12-27: idea A): the bird, the butterfly and the fish of
// the teacher's blackboard, drawn without the board (user, 2026-12-29). In Play they are back on
// it (user, 2027-01-02) in the classroom of scene 9 in the child's colors, fly round and come back; a tap on one sends
// that one flying.
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createChild, createWorker } from './cast.js';
import { CLASSROOM, createClassroom } from './classroom.js';
import { addSky } from './sky.js';

export const COLORING_PARTS = Object.freeze(['bird-body', 'bird-wing', 'beak', 'butterfly-body', 'upper-wings', 'lower-wings', 'fish-body', 'fish-stripes', 'fish-fins']); // at most ten
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 7; // seconds
export const COLORING_FLIGHT = 5; // seconds out, round and back
export const CREATURES = Object.freeze(['bird', 'butterfly', 'fish']);
const ORDER = Object.freeze([...CREATURES, 'all']);
const SIZE = .78; // the board in the room, against the drawing's own units
const [BOARD_X, , BOARD_Z] = CLASSROOM.board;
export const COLORING_SPOT = Object.freeze({ x: BOARD_X, z: BOARD_Z });

export function partOf(name, _color, mesh) {
  const { part } = mesh.userData;
  if (part === null) return null; // the eyes and wing spots keep their own colors
  if (COLORING_PARTS.includes(part)) return part;
  throw new RangeError(`Unknown blackboard coloring mesh: ${name}`);
}

/** The wooden board on its legs behind the creatures: seen in Play only, never painted. */
function buildStand(THREE, parent) {
  const stand = addGroup(THREE, parent, 'Coloring blackboard'), { mesh, box, matte } = createSceneKit(THREE, stand, { flatShading: true });
  const piece = (color, x, y, z, a, b, c) => mesh(box, matte(color), x, y, z, a, b, c);
  const wood = 0xc8935a;
  piece(0x2f5a4c, 0, 2.62, -.05, 2.2, 3.9, .06); // the slate
  for (const s of [-1, 1]) {
    piece(wood, 0, 2.62 + s * 2.03, 0, 2.5, .17, .16);
    piece(wood, s * 1.17, 2.62, 0, .16, 4, .16);
    piece(wood, s * 1.17, .35, -.05, .13, .7, .12);
    piece(wood, s * 1.17, .06, 0, .2, .12, .8);
  }
  piece(wood, 0, .56, .14, 2.3, .09, .24); // the chalk tray
  [[-.7, 0xf6f8f4], [-.3, 0xffd23a], [.1, 0xff8ab8], [.5, 0x8ac8f8]].forEach(([x, color]) => piece(color, x, .65, .18, .24, .085, .08));
}

/** The three creatures, one above the other, flat and facing +z. */
function buildBoard(THREE, parent) {
  const kit = createSceneKit(THREE, parent, { flatShading: true }), { mesh, box, round, matte } = kit;
  const piece = (part, geometry, color, x, y, z, a, b, c, into = parent) => {
    const one = mesh(geometry, matte(color), x, y, z, a, b, c, into);
    one.userData.part = part;
    return one;
  };
  const white = 0xf6f8f4, dark = 0x22222a, sun = 0xffd23a, sky = 0x8ac8f8, pink = 0xff8ab8;

  const eye = (into, x, y, z) => {
    piece(null, round, dark, x, y, z, .05, .06, .03, into);
    piece(null, round, white, x + .015, y + .02, z + .03, .015, .018, .01, into);
  };
  // The bird, seen from its side and flying to the right.
  const bird = addGroup(THREE, parent, 'Coloring bird', -.02, 3.94, .12);
  piece('bird-body', round, white, -.05, 0, 0, .5, .32, .13, bird);
  piece('bird-body', round, white, .42, .2, 0, .26, .25, .12, bird);
  piece('bird-body', round, white, .02, -.14, .07, .34, .17, .09, bird);
  const beak = piece('beak', new THREE.ConeGeometry(.1, .28, 10).rotateZ(-Math.PI / 2), sun, .78, .17, 0, 1, 1, 1, bird);
  beak.name = 'Beak';
  for (const [y, tilt] of [[.13, -.45], [-.05, .15]]) piece('bird-wing', round, sky, -.66, y, -.02, .27, .085, .06, bird).rotation.z = tilt;
  eye(bird, .48, .27, .11);
  const birdWings = [1, -1].map(s => {
    const wing = addGroup(THREE, bird, 'Coloring bird wing', -.08, .12, s * .14);
    piece('bird-wing', round, sky, -.08, .16, 0, .21, .34, .045, wing).rotation.z = .5;
    return { wing, s };
  });
  // The butterfly, seen from above.
  const butterfly = addGroup(THREE, parent, 'Coloring butterfly', 0, 2.62, .12);
  piece('butterfly-body', round, sun, 0, -.04, .04, .085, .42, .09, butterfly);
  piece('butterfly-body', round, sun, 0, .42, .04, .12, .12, .1, butterfly);
  for (const s of [-1, 1]) {
    const feeler = piece('butterfly-body', box, sun, s * .1, .6, .03, .03, .26, .03, butterfly);
    feeler.rotation.z = -s * .5;
    piece('butterfly-body', round, sun, s * .17, .72, .03, .045, .045, .04, butterfly);
    eye(butterfly, s * .05, .45, .14);
  }
  const butterflyWings = [-1, 1].map(s => {
    const wing = addGroup(THREE, butterfly, 'Coloring butterfly wing', s * .05, 0, 0);
    piece('upper-wings', round, pink, s * .46, .2, 0, .46, .34, .045, wing).rotation.z = s * .35;
    piece('lower-wings', round, sky, s * .36, -.27, -.01, .34, .27, .04, wing).rotation.z = -s * .4;
    piece(null, round, white, s * .55, .25, .04, .15, .15, .025, wing);
    piece(null, round, white, s * .38, -.3, .035, .11, .11, .025, wing);
    return { wing, s };
  });
  // The fish, seen from its side and swimming to the right.
  const fish = addGroup(THREE, parent, 'Coloring fish', .08, 1.28, .12);
  piece('fish-body', round, sky, 0, 0, 0, .6, .38, .14, fish);
  for (const [x, tall] of [[-.22, .3], [.03, .34]]) piece('fish-stripes', round, pink, x, 0, .1, .065, tall, .07, fish);
  piece('fish-fins', round, pink, -.08, .4, -.02, .27, .15, .045, fish).rotation.z = .3;
  piece('fish-fins', round, pink, -.02, -.4, -.02, .2, .12, .045, fish).rotation.z = -.35;
  eye(fish, .36, .09, .13);
  const tail = addGroup(THREE, fish, 'Coloring fish tail', -.54, 0, 0);
  for (const s of [-1, 1]) piece('fish-fins', round, pink, -.23, s * .17, 0, .3, .14, .045, tail).rotation.z = -s * .6;
  return { creatures: { bird, butterfly, fish }, birdWings, butterflyWings, tail };
}

export function createBoardColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring board figure');
  object.name = 'Coloring Board';
  const { creatures, birdWings, butterflyWings, tail } = buildBoard(THREE, figure);
  buildStand(THREE, object); // outside the figure, so the drawing is without it
  const homes = Object.fromEntries(CREATURES.map(key => [key, creatures[key].position.clone()]));
  const hits = Object.fromEntries(CREATURES.map(key => [key, createHitBox(THREE, creatures[key], { radius: .6, name: `${key} coloring hit area` })]));

  let step = 0, time = 0, untilAction = COLORING_FIRST_ACTION;
  const flying = { bird: null, butterfly: null, fish: null }; // seconds since each took off
  let teacher = null, children = [], targets = [], life = [];
  const launch = key => { if (flying[key] === null) flying[key] = 0; };
  /** The next flight: each creature in turn, then all together. */
  function act() {
    if (CREATURES.some(key => flying[key] !== null)) return;
    const next = ORDER[step++ % ORDER.length];
    for (const key of next === 'all' ? CREATURES : [next]) launch(key);
    untilAction = COLORING_ACTION_EVERY;
  }
  function poseBoard(dt) {
    time += dt;
    const calm = reducedMotion();
    let glad = 0;
    CREATURES.forEach((key, i) => {
      const one = creatures[key], home = homes[key];
      if (flying[key] !== null) { flying[key] += dt; if (flying[key] >= COLORING_FLIGHT) flying[key] = null; }
      const at = flying[key], u = at === null ? 0 : at / COLORING_FLIGHT, out = at === null ? 0 : hold(at, [0, COLORING_FLIGHT - .9], .9);
      glad = Math.max(glad, out);
      one.position.copy(home);
      one.rotation.set(0, 0, 0);
      one.scale.setScalar(1);
      if (at === null) return;
      if (calm) { one.scale.setScalar(1 + .15 * out); return; } // no flight: it only swells a little
      const side = i === 1 ? -1 : 1, turn = smooth(u) * Math.PI * 2;
      // Forward, a round in the room and back.
      one.position.set(home.x + side * 1.5 * Math.sin(turn), home.y + .45 * Math.sin(Math.PI * u) + .1 * out * Math.sin(at * 5), home.z + 2 * (1 - Math.cos(turn)));
      // The bird and the fish turn their noses (+x) the way they go; the butterfly only sways.
      const heading = Math.atan2(side * 1.5 * Math.cos(turn), 2 * Math.sin(turn)) - Math.PI / 2;
      one.rotation.y = key === 'butterfly' ? .5 * Math.sin(turn) : Math.atan2(Math.sin(heading), Math.cos(heading)) * out;
    });
    // At rest they keep still; flying they flap and swim.
    const beat = key => (flying[key] === null || calm ? 0 : hold(flying[key], [0, COLORING_FLIGHT - .6], .5));
    for (const { wing, s } of birdWings) wing.rotation.x = s * beat('bird') * (.5 + .7 * Math.sin(time * 9));
    for (const { wing, s } of butterflyWings) wing.rotation.y = s * beat('butterfly') * (.4 + .6 * Math.sin(time * 8));
    tail.rotation.y = beat('fish') * .6 * Math.sin(time * 8);
    if (teacher) {
      const people = [teacher, ...children];
      if (glad > 0) for (const one of people) Object.assign(one.travel, { weight: 1, x: one.home.x, z: one.home.z, yaw: one.home.yaw, wave: one === teacher ? glad : 0, cheer: one === teacher ? 0 : glad });
      else for (const one of people) resetTravel(one.travel);
    }
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1536 },
    /** The classroom of scene 9, with this board in place of its own. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring classroom'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xd8f0fa, fog: [36, 98], fogColor: 0xe6f4f2, hemisphere: [0xffffff, 0xb8ac98, 2.2], sun: { color: 0xfff2d4, intensity: 2, position: [-5, 9, 9] } });
      const sky = addSky(THREE, place, { top: 0x429ae8, mid: 0xa2d8f6, horizon: 0xf2f6e4, sun: { direction: [-.6, .5, -.6], color: 0xfff4c0, size: 4 } });
      const room = createClassroom(THREE, place, set);
      place.getObjectByName('Blackboard').removeFromParent();
      const stand = (maker, id, home, options = {}) => Object.assign(maker(THREE, place, set, id, { ...home, ...options }), { home });
      teacher = stand(createWorker, 'teacher', { x: 1.2, z: -2, yaw: -.3 });
      children = [stand(createChild, 'girl', { x: -2.9, z: -1.3, yaw: 2.2 }, { hat: 'teacher', copies: 'cheer' }),
        stand(createChild, 'boy', { x: 1.3, z: .2, yaw: -2.4 }, { hat: 'teacher', copies: 'clap' })];
      mergeRigidParts(THREE, place);
      object.position.set(COLORING_SPOT.x, 0, COLORING_SPOT.z);
      object.scale.setScalar(SIZE);
      const people = [teacher, ...children];
      targets = [...people, ...room.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [sky, room, ...people];
      poseBoard(0);
      return { target: [COLORING_SPOT.x, 2, COLORING_SPOT.z], rise: .5, fov: 42, width: 3, height: 3.8, turnLimit: .5 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [...CREATURES.map(key => ({ id: key, hitArea: hits[key], onTap: () => launch(key) })), ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      poseBoard(dt);
      for (const one of life) one.update(dt);
    },
  };
}
