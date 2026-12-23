// Pinocchio in AR, opened from the last scene (The Complete Story): the story's own
// wooden puppet with a program of animations. He waves, dances, tells a fib (his nose
// grows and grows, leaves sprout, a sparrow lands; he says sorry and it pops back),
// flops down like a puppet and gets up, kicks and hops for joy. Silent and automatic
// (no taps). In the story the nose still grows only in scene 5.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPinocchio, LOOKS } from './characters.js';

export const AR_PINOCCHIO_HEIGHT = 1; // meters, from the shoes to the top of his hat
export const AR_PINOCCHIO_CYCLE = 29; // seconds until the program starts again

// The program (seconds). A pair is from-to; `nose.grow` are its three steps.
export const AR_PINOCCHIO_STEPS = Object.freeze({
  wave: [.6, 3.4],
  knees: 4.2, // a lively dance, knees up
  fib: [8, 15], grow: [8.8, 10.2, 11.6], sorry: 14.8, pop: 15.3,
  flop: [18, 21.6],
  kicks: 22.4, // a dance with kicks
  joy: [25.4, 28.2],
});
const S = AR_PINOCCHIO_STEPS;
const EDGE = .6; // seconds to ease into and out of a pose
const HOP = .2; // how high he hops for joy (story units)
const SIT = .37; // how far his hips come down when he flops (parts of his height)
const NOSE_TURN = .6; // he turns a little aside, so his long nose is seen from the side

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const during = (t, [a, b], edge = EDGE) => smooth((t - a) / edge) * smooth((b - t) / edge);

export function createPinocchioAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Pinocchio';
  const pinocchio = createPinocchio({ THREE, scene: object, reducedMotion }, { alive: true, lively: true });
  const { root, character, travel } = pinocchio, nose = pinocchio.nose;
  // The invisible story tap targets must not affect the AR size.
  for (const hit of [pinocchio.hit, root.getObjectByName('Pinocchio nose hit area')]) {
    hit.removeFromParent();
    hit.geometry.dispose();
    hit.material.dispose();
  }
  const turn = createRigRotator(character);
  pinocchio.update(0);
  mergeRigidParts(THREE, root);

  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  root.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  const scale = AR_PINOCCHIO_HEIGHT / (bounds.max.y - bounds.min.y);
  object.scale.setScalar(scale);
  root.position.y = -bounds.min.y;
  const floor = bounds.min.y + .004 / scale; // the shadows turn with him, on the real surface
  const shadow = createSoftShadow(THREE, root, { radius: .5, opacity: .6, y: floor });
  const noseShadow = createSoftShadow(THREE, root, { radius: [.08, .1], opacity: .4, y: floor + .002 / scale, name: 'AR nose shadow' });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });

  // Limp in a heap, like a puppet whose strings are let go.
  function flop(k) {
    turn('hips', .1 * k);
    turn('leftHip', -1.62 * k, 0, .25 * k); turn('leftKnee', .12 * k);
    turn('rightHip', -1.62 * k, 0, -.2 * k); turn('rightKnee', .05 * k);
    turn('leftAnkle', .6 * k); turn('rightAnkle', .6 * k); // toes out, heels off the floor
    turn('spine', .45 * k, 0, .15 * k); turn('head', .5 * k, .2 * k, .35 * k);
    for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, .15 * k, 0, -sign * .1 * k); turn(`${side}Elbow`, .25 * k); }
    // Down as his legs fold away, so that he lands sitting and his shoes stay above the surface.
    character.root.position.y -= LOOKS.pinocchio.height * SIT * (1 - Math.cos(1.5 * k)) / (1 - Math.cos(1.5));
    character.root.rotation.z = .18 * k;
  }
  // "Who, me?": leaning back from his own nose, hands spread.
  function fib(k, t) {
    turn('spine', -.14 * k); turn('head', -.04 * k, 0, Math.sin(t * 2) * .05 * k);
    for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.35 * k, 0, sign * .55 * k); turn(`${side}Elbow`, (-.7 - .12 * Math.sin(t * 3)) * k); }
  }
  // Three hops for joy with both arms up.
  function joy(k, t) {
    for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -2.2 * k, 0, sign * .5 * k); turn(`${side}Elbow`, -.1 * k); }
    turn('head', -.12 * k);
    const hop = Math.abs(Math.sin(t * Math.PI / .93)) * k * (reducedMotion() ? .4 : 1);
    character.root.position.y += hop * HOP;
    for (const side of ['left', 'right']) { turn(`${side}Hip`, -.35 * hop); turn(`${side}Knee`, .7 * hop); }
  }

  const base = new THREE.Vector3(), tip = new THREE.Vector3();
  function placeNoseShadow() {
    root.updateWorldMatrix(true, true);
    root.worldToLocal(nose.pivot.getWorldPosition(base));
    root.worldToLocal(nose.tip.getWorldPosition(tip));
    const dx = tip.x - base.x, dz = tip.z - base.z, mesh = noseShadow.mesh;
    mesh.position.x = (base.x + tip.x) / 2; mesh.position.z = (base.z + tip.z) / 2;
    mesh.rotation.y = Math.atan2(dx, dz);
    mesh.scale.z = Math.hypot(dx, dz) * .55 + .03;
  }

  let clock = 0;
  function update(dt) {
    const before = clock;
    clock += dt;
    const passed = at => before < at && clock >= at;
    if (passed(S.knees) || passed(S.kicks)) pinocchio.onTap(); // internal action trigger only, never a user tap
    for (const at of S.grow) if (passed(at)) nose.grow();
    if (passed(S.sorry)) pinocchio.sorry();
    if (passed(S.pop)) nose.pop();
    travel.wave = during(clock, S.wave);
    travel.weight = during(clock, [S.fib[0], S.pop + 2.4], 1); // only turns him: x and z stay
    travel.yaw = NOSE_TURN;
    pinocchio.update(dt);
    const lying = during(clock, S.fib), limp = during(clock, S.flop), happy = during(clock, S.joy);
    if (lying) fib(lying, clock - S.fib[0]);
    if (limp) flop(limp);
    if (happy) joy(happy, clock - S.joy[0]);
    shadow.setHeight(character.root.position.y / HOP);
    placeNoseShadow();
    if (clock >= AR_PINOCCHIO_CYCLE) clock -= AR_PINOCCHIO_CYCLE;
  }
  update(0);
  return { object, yaw: Math.PI / 6, update };
}
