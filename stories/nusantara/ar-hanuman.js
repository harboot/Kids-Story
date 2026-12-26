// Scene 6 in AR: only Hanuman, the white monkey of the Kecak, on the floor. He dances as they
// do in Bali, leaps from side to side, greets with his hands together, kicks out a ring of fire
// (the Kecak's "Hanuman Obong"), turns a somersault and spins with his arms wide, golden
// sparks flying. Tap him for the next move (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { smooth } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createHanuman } from './hanuman.js';
import { TAU, approach, createInstances, createKit, lambert } from './props.js';

export const AR_HANUMAN_SCALE = .24; // meters for one unit of the story: he stands about 60 cm with his crown
export const AR_HANUMAN_MOVES = Object.freeze(['dance', 'leap', 'greet', 'fire', 'somersault', 'spin']);
export const AR_HANUMAN_MOVE = 4; // seconds for one move
const SOUNDS = { dance: 'cak', leap: 'hanuman', somersault: 'hanuman', spin: 'cak', fire: 'cak' };
const AIRBORNE = ['leap', 'somersault'];
const LIFT = .19; // units: his soles above the floor
const FLAMES = 14, SPARKS = 36, FIRE = 1.55; // the ring of fire: how many, and how far out
/** How far the soles are below the hips with the thigh bent `a` and the knee `b`. */
const reach = (a, b) => .42 * Math.cos(a) + .42 * Math.cos(b - a);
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
  const legs = [-1, 1].map(s => {
    const top = hero.object.getObjectByName(`Hanuman leg ${s}`);
    return { s, top, low: top.getObjectByName(`Hanuman leg ${s} low`) };
  });
  const body = hero.object.getObjectByName('Hanuman body'), head = hero.object.getObjectByName('Hanuman head');
  const tail = Array.from({ length: 6 }, (_, i) => hero.object.getObjectByName(`Hanuman tail ${i}`));
  const flames = createInstances(THREE, figure, 'AR Hanuman fire', new THREE.ConeGeometry(.13, .5, 5).translate(0, .25, 0), lambert(THREE, 0xff8a2a, { emissive: 0xc04a10 }), FLAMES);
  const cores = createInstances(THREE, figure, 'AR Hanuman fire core', new THREE.ConeGeometry(.07, .3, 5).translate(0, .15, 0), lambert(THREE, 0xffe060, { emissive: 0xc0a020 }), FLAMES);
  const sparks = createInstances(THREE, figure, 'AR Hanuman sparks', new THREE.OctahedronGeometry(.05), lambert(THREE, 0xffd860, { emissive: 0xb08820 }), SPARKS);

  let index = 0, t = 0, greet = 0, clock = 0, burst = 9, down = 0;
  const weight = { dance: 0, spin: 0, fire: 0 };
  function start(next) {
    index = next % AR_HANUMAN_MOVES.length;
    t = 0;
    if (SOUNDS[AR_HANUMAN_MOVES[index]]) sound(SOUNDS[AR_HANUMAN_MOVES[index]]);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0, calm = reducedMotion();
    t += step; clock += step; burst += step;
    if (t >= AR_HANUMAN_MOVE) start(index + 1);
    const move = AR_HANUMAN_MOVES[index];
    let x = 0, y = 0, yaw = 0, leap = 0, spin = 0, crouch = 0;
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
        // He gathers himself before each jump and gives at the knees as he lands.
        crouch = Math.max(crouch, Math.sin(Math.PI * part(t, from - .3, from + .1)), .8 * Math.sin(Math.PI * part(t, to - .08, to + .3)));
      }
    } else if (move === 'somersault') {
      const u = part(t, .6, 2.4);
      y = 2.2 * Math.sin(Math.PI * u);
      spin = calm || u >= 1 ? 0 : TAU * smooth(u);
      leap = u > 0 && u < .75 ? 1 : 0;
      crouch = Math.max(Math.sin(Math.PI * part(t, .2, .75)), Math.sin(Math.PI * part(t, 2.3, 3)));
    } else if (move === 'spin') yaw = calm || t >= 3 ? 0 : TAU * smooth(part(t, .4, 3));
    for (const name of Object.keys(weight)) weight[name] = approach(weight[name], name === move && t < AR_HANUMAN_MOVE - .6 ? 1 : 0, step * 1.7);
    if (move === 'somersault' || move === 'leap') { const landed = (move === 'leap' ? [1.1, 2.5, 3.7] : [2.4]).some(at => t >= at && t - step < at); if (landed) { burst = 0; down = x; } }
    greet = approach(greet, move === 'greet' && t < AR_HANUMAN_MOVE - .7 ? 1 : 0, step * 1.8);
    hero.leap = leap;
    hero.spin = spin;
    hero.object.position.set(calm ? 0 : x, LIFT + (calm ? y * .3 : y), 0);
    hero.object.rotation.y = yaw;
    hero.update(step);
    // Each dance has its own arms and legs, laid over his own movement.
    const toward = (node, axis, value, w) => { node.rotation[axis] += (value - node.rotation[axis]) * w; };
    const dance = smooth(weight.dance), wide = smooth(weight.spin), fire = smooth(weight.fire), flick = Math.sin(clock * 14);
    head.position.x = .06 * Math.sin(clock * 7) * (calm ? 0 : dance);
    for (const { s, top, low } of arms) {
      // The Balinese pose: elbows high, hands up beside the face, the fingers trembling.
      const beat = Math.sin(clock * Math.PI + (s > 0 ? 0 : Math.PI));
      toward(top, 'z', s * (1.45 + .28 * beat), dance); toward(top, 'x', -.3, dance); toward(low, 'z', s * (1.55 - .35 * beat + .1 * flick), dance); toward(low, 'x', -.15 * flick, dance);
      toward(top, 'z', s * 1.6, wide); toward(low, 'z', s * .2, wide); toward(top, 'x', 0, wide);
      toward(top, 'z', s * (1.9 + .3 * Math.sin(clock * 8 + s)), fire); toward(low, 'z', s * .9, fire);
    }
    // Knees: a deep crouch before a jump, one foot lifted high in the dance and to stamp out the fire.
    const bend = calm ? 0 : smooth(crouch);
    for (const { s, top, low } of legs) {
      toward(top, 'x', -1, bend); toward(low, 'x', 1.7, bend);
      const lifted = Math.max(0, s * Math.sin(clock * Math.PI)) * dance, stamp = Math.max(0, s * Math.sin(clock * 6.3)) * fire;
      toward(top, 'x', -1.15, lifted); toward(low, 'x', 1.5, lifted); toward(top, 'x', -1.35, stamp); toward(low, 'x', .7, stamp);
    }
    body.position.y -= (reach(.45, .75) - reach(1, 1.7)) * bend;
    body.rotation.z = .1 * Math.sin(clock * Math.PI) * dance;
    tail.forEach((seg, i) => { seg.rotation.z = .16 * Math.sin(clock * 4.5 - i * .8) * (dance + wide + fire); });
    const w = smooth(greet);
    for (const { s, top, low } of arms) { // the palms meet before his chest, and he bows
      top.rotation.x += (-.75 - top.rotation.x) * w;
      top.rotation.z += (s * .3 - top.rotation.z) * w;
      low.rotation.x += (-1.7 - low.rotation.x) * w;
      low.rotation.z += (-s * 1.15 - low.rotation.z) * w;
    }
    hero.object.rotation.x = .18 * w;
    // The ring of fire rises round him; he turns and kicks the flames out one by one.
    if (move === 'fire') hero.object.rotation.y = calm ? 0 : TAU * smooth(part(t, .7, 3.2));
    for (let i = 0; i < FLAMES; i++) {
      const a = i / FLAMES * TAU, lit = move === 'fire' ? smooth(part(t, .1 + i * .03, .5 + i * .03)) * (1 - smooth(part(t, 1.3 + i * .14, 1.6 + i * .14))) : 0;
      const tall = lit * (.85 + .3 * Math.sin(clock * 11 + i * 2.1)), at = [Math.sin(a) * FIRE, .02, Math.cos(a) * FIRE];
      flames.put(i, at, [lit, tall, lit], [0, a + clock, 0]);
      cores.put(i, [at[0] * .96, .02, at[2] * .96], [lit, tall, lit], [0, -clock, 0]);
    }
    // Sparks circle him as he dances and spins, and fly out where he lands.
    const pop = burst < 1 ? Math.sin(Math.PI * burst) : 0, halo = Math.max(dance, wide);
    for (let i = 0; i < SPARKS; i++) {
      const a = i * 2.4 + clock * (.6 + (i % 3) * .2), u = (i % 9) / 9;
      const big = i < SPARKS / 2 ? halo * (.7 + .5 * Math.sin(clock * 6 + i)) : pop;
      const at = i < SPARKS / 2 ? [hero.object.position.x + Math.sin(a) * (.85 + .3 * u), .3 + 2.1 * ((u + clock * .18 + i * .037) % 1), Math.cos(a) * (.85 + .3 * u)]
        : [down + Math.sin(i * 1.7) * (.3 + burst), .15 + u * .7 * pop, Math.cos(i * 1.7) * (.3 + .7 * Math.min(1, burst))];
      sparks.put(i, at, Math.max(0, big), [a, a, 0]);
    }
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
