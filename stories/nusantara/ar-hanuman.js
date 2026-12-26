// Scene 6 in AR: only Hanuman, the white monkey of the Kecak, on the floor. He dances, leaps
// from side to side, turns a somersault, spins round and greets with his hands together, one
// move after another. Tap him for the next one (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { smooth } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createHanuman } from './hanuman.js';
import { TAU, approach, createKit } from './props.js';

export const AR_HANUMAN_SCALE = .24; // meters for one unit of the story: he stands about 60 cm with his crown
export const AR_HANUMAN_MOVES = Object.freeze(['dance', 'leap', 'greet', 'somersault', 'spin']);
export const AR_HANUMAN_MOVE = 4; // seconds for one move
const SOUNDS = { dance: 'cak', leap: 'hanuman', somersault: 'hanuman', spin: 'cak' };
const AIRBORNE = ['leap', 'somersault'];
const LIFT = .19; // units: his soles above the floor
const part = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));

export function createHanumanAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR Hanuman';
  const figure = addGroup(THREE, object, 'AR Hanuman dance');
  figure.scale.setScalar(AR_HANUMAN_SCALE);
  const kit = createKit(THREE, figure), sound = createStorySound(audio);
  const hero = createHanuman(THREE, figure, kit, { x: 0, z: 0 });
  // The invisible story tap target must not affect the AR size.
  hero.hit.removeFromParent();
  hero.hit.geometry.dispose();
  hero.hit.material.dispose();
  const shadow = createSoftShadow(THREE, figure, { radius: 1.05, opacity: .6, y: .003 / AR_HANUMAN_SCALE, name: 'AR Hanuman shadow' });
  const arms = [-1, 1].map(s => {
    const top = hero.object.getObjectByName(`Hanuman arm ${s}`);
    return { s, top, low: top.getObjectByName(`Hanuman arm ${s} low`) };
  });

  let index = 0, t = 0, greet = 0;
  function start(next) {
    index = next % AR_HANUMAN_MOVES.length;
    t = 0;
    if (SOUNDS[AR_HANUMAN_MOVES[index]]) sound(SOUNDS[AR_HANUMAN_MOVES[index]]);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0, calm = reducedMotion();
    t += step;
    if (t >= AR_HANUMAN_MOVE) start(index + 1);
    const move = AR_HANUMAN_MOVES[index];
    let x = 0, y = 0, yaw = 0, leap = 0, spin = 0;
    if (move === 'dance') { // little side steps, turning his shoulders
      const amount = Math.sin(Math.PI * part(t, 0, AR_HANUMAN_MOVE)) ** .5;
      x = .35 * amount * Math.sin(t * Math.PI);
      yaw = .35 * amount * Math.sin(t * Math.PI * 1.5);
    } else if (move === 'leap') { // out to one side, across to the other, and home
      const jumps = [[.3, 1.1, 0, -1.2], [1.5, 2.5, -1.2, 1.2], [2.9, 3.7, 1.2, 0]];
      for (const [from, to, a, b] of jumps) {
        const u = part(t, from, to);
        if (t >= from) x = a + (b - a) * smooth(u);
        if (u > 0 && u < 1) { y = 1.5 * Math.sin(Math.PI * u); leap = u < .7 ? 1 : 0; }
      }
    } else if (move === 'somersault') {
      const u = part(t, .6, 2.4);
      y = 2.2 * Math.sin(Math.PI * u);
      spin = calm || u >= 1 ? 0 : TAU * smooth(u);
      leap = u > 0 && u < .75 ? 1 : 0;
    } else if (move === 'spin') yaw = calm || t >= 3 ? 0 : TAU * smooth(part(t, .4, 3));
    greet = approach(greet, move === 'greet' && t < AR_HANUMAN_MOVE - .7 ? 1 : 0, step * 1.8);
    hero.leap = leap;
    hero.spin = spin;
    hero.object.position.set(calm ? 0 : x, LIFT + (calm ? y * .3 : y), 0);
    hero.object.rotation.y = yaw;
    hero.update(step);
    const w = smooth(greet);
    for (const { s, top, low } of arms) { // the palms meet before his chest, and he bows
      top.rotation.x += (-.75 - top.rotation.x) * w;
      top.rotation.z += (s * .3 - top.rotation.z) * w;
      low.rotation.x = -1.7 * w;
      low.rotation.z += (-s * 1.15 - low.rotation.z) * w;
    }
    hero.object.rotation.x = .18 * w;
    shadow.mesh.position.x = hero.object.position.x;
    shadow.setHeight((hero.object.position.y - LIFT) / 2.2);
  }
  const target = new THREE.Sphere();
  /** A finger on him: the next move (a jump is finished first). */
  function tap(raycaster) {
    object.updateWorldMatrix(true, true);
    target.center.set(0, 1.3, 0).applyMatrix4(figure.matrixWorld);
    target.radius = 1.3 * figure.getWorldScale(new THREE.Vector3()).x;
    if (!raycaster.ray.intersectsSphere(target)) return false;
    if (!AIRBORNE.includes(AR_HANUMAN_MOVES[index]) || t > 3.7) start(index + 1);
    return true;
  }
  start(0);
  update(0);
  mergeColoredParts(THREE, hero.object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap }; // he faces the viewer
}
