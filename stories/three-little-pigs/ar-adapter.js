// Pip, Pod and Penny in AR, opened from the last scene (The Complete Story): the
// story's own pigs close together, each with a building material: Pip a sheaf of
// straw, Pod a bundle of sticks, Penny a stack of bricks. Each has a program of
// gestures, and now and then all three cheer together. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createPig } from './characters.js';
import { createStrawBits } from './meadow.js';

export const AR_PIGS_WIDTH = 1; // meters, across the three pigs with what they hold
export const AR_PIGS_CYCLE = 16; // seconds until the program starts again

const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const HOP = .16; // how high a cheering pig jumps (story units)
const EDGE = .5; // seconds to ease into and out of a gesture

export const AR_PIG_SPOTS = Object.freeze({
  pip: Object.freeze({ x: -.98, z: .12, yaw: .16 }),
  pod: Object.freeze({ x: 0, z: -.12, yaw: 0 }),
  penny: Object.freeze({ x: .98, z: .12, yaw: -.16 }),
});

// When each gesture plays: [start, seconds, gesture].
const CHEER = [13, 2.6, 'cheer'];
export const AR_PIG_PROGRAM = Object.freeze({
  pip: [[.8, 3.4, 'dance'], [5.6, 2.8, 'wave'], [9.6, 2.6, 'giggle'], CHEER],
  pod: [[3, 3, 'lift'], [7, 3.2, 'march'], [11, 1.7, 'hat'], CHEER],
  penny: [[1.6, 2.4, 'juggle'], [5, 3, 'lift'], [8.8, 3.4, 'sway'], CHEER],
});

const both = (turn, x, z, elbow) => {
  for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, x, 0, sign * z); turn(`${side}Elbow`, elbow); }
};
const LIFT = { x: -.7, elbow: .8 }; // added to the carrying pose
/** Steps on the spot; returns how high the step bounces. */
const step = (turn, swing) => {
  turn('leftHip', -.6 * Math.max(0, swing)); turn('leftKnee', .8 * Math.max(0, swing));
  turn('rightHip', -.6 * Math.max(0, -swing)); turn('rightKnee', .8 * Math.max(0, -swing));
  return Math.abs(swing) * .03;
};

// Each gesture adds to the pose of a pig: `k` eases it in and out (0..1), `t` is its
// time in seconds and `u` its progress. `pose` collects { hop, swing, toss, hat }.
const GESTURES = {
  dance(turn, k, t, u, pose) { // Pip swings his straw high and sways
    const beat = Math.sin(t * 5) * k;
    turn('rightShoulder', -1.2 * k, 0, -.25 * k); turn('rightElbow', .7 * k);
    turn('leftShoulder', -.3 * k, 0, .4 * k); turn('spine', 0, 0, beat * .09); turn('head', 0, 0, -beat * .1);
    pose.hop += step(turn, beat);
    pose.swing += beat * .4;
    pose.shed = k > .8;
  },
  wave(turn, k, t) { // Pip waves with his free hand
    turn('leftShoulder', -2.2 * k, 0, .6 * k); turn('leftElbow', (-.4 - .35 * Math.sin(t * 6)) * k);
    turn('head', -.1 * k, 0, -.12 * k);
  },
  giggle(turn, k, t, u, pose) { // Pip leans back and giggles, a hand on his tummy
    turn('spine', -.15 * k); turn('head', -.25 * k);
    turn('leftShoulder', -.6 * k, 0, -.3 * k); turn('leftElbow', -1.3 * k);
    pose.hop += Math.sin(t * 9) ** 2 * .04 * k;
  },
  lift(turn, k, t) { // Pod and Penny proudly hold out what they carry, up to their chins (their arms are short, their heads big)
    both(turn, (LIFT.x - .1 * Math.sin(t * 3)) * k, 0, LIFT.elbow * k);
    turn('head', -.12 * k); turn('spine', -.05 * k, 0, Math.sin(t * 3) * .05 * k);
  },
  march(turn, k, t, u, pose) { // Pod marches on the spot with his sticks
    const beat = Math.sin(t * 6) * k;
    pose.hop += step(turn, beat);
    turn('spine', 0, beat * .06, 0); turn('head', -.08 * k, 0, beat * .07);
  },
  hat(turn, k, t, u, pose) { // Pod nods, and his straw hat hops up, turns once and lands again
    const up = Math.max(0, Math.min(1, (u - .25) / .55));
    turn('head', .25 * Math.sin(Math.PI * Math.min(1, u / .25)) - .15 * Math.sin(Math.PI * up));
    pose.hat = Math.sin(Math.PI * up); pose.hatTurn = smooth(up) * TAU;
  },
  juggle(turn, k, t, u, pose) { // Penny tosses the top brick up and catches it on the stack, twice
    const at = u * 2 % 1;
    both(turn, -.12 * Math.sin(TAU * at) * k, 0, 0);
    turn('head', (.1 - .3 * Math.sin(Math.PI * at)) * k);
    pose.toss = Math.sin(Math.PI * at) * Math.min(1, k * 1.5);
  },
  sway(turn, k, t, u, pose) { // Penny sways, looking from one brother to the other
    const beat = Math.sin(t * 3.4) * k;
    turn('hips', 0, beat * .12, 0); turn('spine', 0, 0, beat * .07); turn('head', 0, -.3 * k, beat * .08);
    pose.hop += Math.abs(beat) * .02;
  },
  cheer(turn, k, t, u, pose, kind) { // all together: two happy hops, everything held up
    if (kind === 'pip') {
      turn('rightShoulder', -1.2 * k, 0, -.25 * k); turn('rightElbow', .7 * k);
      turn('leftShoulder', -2.2 * k, 0, .6 * k);
    } else both(turn, LIFT.x * k, 0, LIFT.elbow * k);
    turn('head', -.15 * k);
    pose.hop += Math.sin(t * TAU / 1.3) ** 2 * HOP * k;
    pose.shed = k > .8;
  },
};

const lambert = (THREE, color) => new THREE.MeshLambertMaterial({ color, flatShading: true });

function buildStraw(THREE, parent) {
  const group = addGroup(THREE, parent, 'AR straw', 0, 0, 0);
  const golds = [0xf0d070, 0xe0b84a, 0xf7e08a].map(c => lambert(THREE, c)), stalk = new THREE.CylinderGeometry(.013, .017, .72, 4);
  for (let i = 0; i < 26; i++) { // stalks crossing at the rope, spread at both ends
    const a = i * 2.4, r = Math.sqrt(i / 26), lean = .3 * r;
    const m = new THREE.Mesh(stalk, golds[i % 3]);
    m.position.set(Math.cos(a) * r * .05, .06 + (i % 4) * .03, Math.sin(a) * r * .05);
    m.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean);
    group.add(m);
  }
  group.add(new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .05, 9), lambert(THREE, 0xb5763a)));
  return { group };
}

function buildSticks(THREE, parent) {
  const group = addGroup(THREE, parent, 'AR sticks', 0, 0, 0);
  const barks = [0x7a5230, 0x8f6540, 0x65432a].map(c => lambert(THREE, c)), branch = new THREE.CylinderGeometry(.02, .028, 1, 5).rotateZ(Math.PI / 2);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = Math.sqrt(i / 9) * .08;
    const m = new THREE.Mesh(branch, barks[i % 3]);
    m.position.set((i % 3 - 1) * .035, Math.cos(a) * r, Math.sin(a) * r);
    m.scale.x = .74 + (i % 4) * .04;
    m.rotation.set(0, Math.sin(i * 3) * .06, Math.cos(i * 5) * .06);
    group.add(m);
    if (i % 3 === 1) { // a little side twig with a leaf
      const twig = new THREE.Mesh(branch, barks[i % 3]);
      twig.scale.set(.14, .5, .5);
      twig.position.set((i - 4) * .08, .1, 0);
      twig.rotation.z = .9;
      const leaf = new THREE.Mesh(new THREE.OctahedronGeometry(.04, 0), lambert(THREE, 0x6fae4a));
      leaf.scale.set(1, .5, .6);
      leaf.position.set(twig.position.x + .05, .16, 0);
      group.add(twig, leaf);
    }
  }
  const rope = lambert(THREE, 0xd8b878), ring = new THREE.TorusGeometry(.1, .014, 4, 10).rotateY(Math.PI / 2);
  for (const x of [-.06, .06]) { const m = new THREE.Mesh(ring, rope); m.position.x = x; group.add(m); }
  return { group };
}

const BRICK_H = .1;
function buildBricks(THREE, parent) {
  const group = addGroup(THREE, parent, 'AR bricks', 0, 0, 0);
  const reds = [0xb84a32, 0xc85a3a, 0xa8402c].map(c => lambert(THREE, c)), brick = new THREE.BoxGeometry(.32, BRICK_H - .008, .17);
  const layer = (target, i, x = 0) => {
    const m = new THREE.Mesh(brick, reds[i % 3]);
    m.position.set(x, BRICK_H * (target === group ? i + .5 : 0), 0);
    m.rotation.y = [.05, -.08, .1][i % 3];
    target.add(m);
  };
  layer(group, 0); layer(group, 1, .02);
  const top = addGroup(THREE, group, 'AR top brick', 0, BRICK_H * 2.5, 0);
  layer(top, 2);
  return { group, top };
}

// Where a material sits relative to the hands that hold it (pig space).
const HOLD = {
  pip: { build: buildStraw, hands: ['right'], offset: [0, 0, .03], tilt: .3 },
  pod: { build: buildSticks, hands: ['left', 'right'], offset: [0, .05, .05], tilt: 0 },
  penny: { build: buildBricks, hands: ['left', 'right'], offset: [0, .05, .06], tilt: 0 },
};

function createHolder({ THREE, figure, reducedMotion, straw }, kind) {
  const pig = createPig({ THREE, scene: figure, reducedMotion }, kind, { ...AR_PIG_SPOTS[kind], freeHands: true });
  // The invisible story tap target must not affect the AR size.
  pig.hit.removeFromParent();
  pig.hit.geometry.dispose();
  pig.hit.material.dispose();
  const turn = createRigRotator(pig.character), spec = HOLD[kind], held = spec.build(THREE, pig.root);
  const hat = kind === 'pod' ? pig.root.getObjectByName('Straw hat') : null;
  const gloves = spec.hands.map(side => pig.character.joints.get(`${side}Wrist`).getObjectByName('Glove'));
  // Under the feet, on the surface: it shrinks and fades as the pig jumps.
  const { x: homeX, z: homeZ } = AR_PIG_SPOTS[kind];
  const shadow = createSoftShadow(THREE, figure, { radius: .5, opacity: .6, x: homeX, y: .01, z: homeZ, name: `AR ${kind} shadow` });
  const point = new THREE.Vector3(), sum = new THREE.Vector3();
  let shedWait = 0;
  mergeRigidParts(THREE, pig.root);
  return {
    pig,
    update(dt, clock) {
      const calm = reducedMotion() ? .4 : 1, pose = { hop: 0, swing: 0, toss: 0, hat: 0, hatTurn: 0, shed: false };
      pig.update(dt);
      // The carrying pose: Pip's right hand out to his side, the others' both hands in front of the tummy.
      if (kind === 'pip') { turn('rightShoulder', -.45, 0, -.35); turn('rightElbow', -.95); } else both(turn, -.45, -.3, -.75);
      for (const [start, seconds, gesture] of AR_PIG_PROGRAM[kind]) {
        const t = clock - start;
        if (t <= 0 || t >= seconds) continue;
        GESTURES[gesture](turn, smooth(t / EDGE) * smooth((seconds - t) / EDGE), t, t / seconds, pose, kind);
      }
      pig.character.root.position.y += pose.hop * calm;
      shadow.setHeight(pig.character.root.position.y / HOP);
      if (hat) { hat.position.y += pose.hat * .45 * calm; hat.rotation.y = pose.hatTurn; }
      // What the pig carries follows the hands, and stays upright.
      sum.set(0, 0, 0);
      for (const glove of gloves) sum.add(glove.getWorldPosition(point));
      pig.root.worldToLocal(sum.divideScalar(gloves.length));
      const [x, y, z] = spec.offset;
      held.group.position.set(sum.x + x, sum.y + y, sum.z + z);
      held.group.rotation.z = spec.tilt + pose.swing * calm;
      if (held.top) held.top.position.y = BRICK_H * 2.5 + pose.toss * .3 * calm;
      if (kind === 'pip') { // a few straws come loose when he swings it
        shedWait -= dt;
        if (pose.shed && shedWait <= 0) {
          shedWait = .3;
          straw.emit(figure.worldToLocal(held.group.getWorldPosition(point)), 2, .12, .5);
        }
      }
    },
  };
}

export function createThreePigsAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Three Little Pigs';
  const figure = addGroup(THREE, object, 'AR pigs', 0, 0, 0); // story units, the feet at 0
  const straw = createStrawBits(THREE, figure, { count: 24, size: .16 });
  const pigs = Object.keys(AR_PIG_SPOTS).map(kind => createHolder({ THREE, figure, reducedMotion, straw }, kind));
  for (const pig of pigs) pig.update(0, 0);

  const bounds = new THREE.Box3();
  object.updateMatrixWorld(true);
  for (const { pig } of pigs) pig.root.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  const center = bounds.getCenter(new THREE.Vector3()), scale = AR_PIGS_WIDTH / (bounds.max.x - bounds.min.x);
  figure.scale.setScalar(scale);
  figure.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });

  let clock = 0;
  return {
    object,
    yaw: 0, // the row faces the viewer
    update(dt) {
      clock = (clock + dt) % AR_PIGS_CYCLE;
      for (const pig of pigs) pig.update(dt, clock);
      straw.update(dt);
    },
  };
}
