import { addGroup } from '../../core/geometry.js';
import { createButterfly } from './butterfly.js';
import { createChrysalis } from './chrysalis.js';
import { createEgg } from './egg.js';
import { groundAt } from './garden.js';
import { addMeadowLife } from './meadow.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The garden on the last evening (scene 10): a cloud of monarchs, a garland of paper
// lanterns, old friends, and the four pictures of Mila's circle.
export const EVENING = Object.freeze({ rabbit: Object.freeze([3.4, -12.2]), friends: Object.freeze([6.2, 8.6, -9.6]) });
export const EVENING_KEEP = Object.freeze([[...EVENING.rabbit, 3.4], [2.6, -8.6, 1.6]]);

/** Many small monarchs, far round the plant. `dance` 0..1 draws them into a ring round [x, y, z]. */
export function createSwarm(THREE, scene, [x, y, z], count = 46) {
  const wing = (s, k, lift) => { const corners = [], half = (ax, az, r, squash) => { for (let i = 0; i < 9; i++) { const p = i / 9 * TAU, q = (i + 1) / 9 * TAU, at = a => [s * (ax + Math.cos(a) * r * k), lift, az + Math.sin(a) * r * k * squash]; corners.push([s * ax, lift, az], at(p), at(q)); } }; half(.34, .16, .33, .8); half(.27, -.2, .25, .85); return shapeOf(THREE, corners); };
  const look = (tint, glow) => lambert(THREE, tint, { side: THREE.DoubleSide, emissive: glow }), black = look(0x2a2430, 0), orange = look(0xff8a1e, 0x6a3000);
  const layers = [-1, 1].flatMap(s => [[1, 0, black], [.72, .012, orange], [.72, -.012, orange]].map(([k, lift, own]) => ({ s, set: createInstances(THREE, scene, 'Monarch wings', wing(s, k, lift), own, count) }))), bodies = createInstances(THREE, scene, 'Monarch bodies', new THREE.IcosahedronGeometry(1, 0).scale(.05, .05, .26), lambert(THREE, 0x2a2430), count);
  let time = 0;
  const swarm = {
    shown: 1, dance: 0,
    update(dt) {
      time += dt;
      for (let i = 0; i < count; i++) {
        const k = swarm.dance, way = i % 3 ? 1 : -1, a = i * 2.39996 + time * way * (.1 + .07 * chance(i)), b = i / count * TAU + time * .9, far = 10 + 7 * chance(i + 30), up = 4.5 + 8 * chance(i + 60) + .7 * Math.sin(time * .9 + i), near = 3.1 + .5 * Math.sin(i * 1.7);
        const from = [Math.sin(a) * far, up, Math.cos(a) * far], to = [x + Math.sin(b) * near, y - .5 + 1.1 * Math.sin(b * 2 + i % 2), z + Math.cos(b) * near], at = from.map((n, c) => n + (to[c] - n) * k), yaw = (a + way * Math.PI / 2) * (1 - k) + (b + Math.PI / 2) * k, size = Math.max(.001, swarm.shown * (.95 + .5 * chance(i + 90)) * (1 - .35 * k)), flap = .35 + .75 * Math.sin(time * 7 + i * 1.3);
        for (const { s, set } of layers) set.put(i, at, size, [-.25, yaw, s * flap]);
        bodies.put(i, at, size, [-.25, yaw, 0]);
      }
    },
    reset() { time = 0; swarm.shown = 1; swarm.dance = 0; swarm.update(0); },
  };
  swarm.reset();
  return swarm;
}

/** Egg, caterpillar, chrysalis and butterfly on a ring of light round the origin: `show` 0..1, `turn` in radians. */
export const STAGES = Object.freeze(['Stage egg', 'Stage caterpillar', 'Stage chrysalis', 'Stage butterfly']);
export function createCircle(THREE, parent, kit, radius = 1.95) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, parent, 'Circle of life'), BEADS = 64, tints = [0xffe08a, 0xffffff, 0xffb46a];
  const beads = createInstances(THREE, object, 'Circle beads', new THREE.IcosahedronGeometry(.045, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), BEADS); for (let i = 0; i < BEADS; i++) beads.color(i, tints[i % 3]);
  const stages = STAGES.map(name => addGroup(THREE, object, name)), [first, second, third, last] = stages;
  const egg = createEgg(THREE, first, kit, [0, .45, 0]); egg.object.name = 'Small egg'; egg.grown = .5;
  const worm = addGroup(THREE, second, 'Small caterpillar'), parts = Array.from({ length: 8 }, (_, i) => { const part = addGroup(THREE, worm, 'Small part'), r = i === 7 ? .19 : .16; mesh(round, matte([0xffd83a, 0x2a2430, 0xffffff][i % 3]), 0, 0, 0, r * .8, r, r, part); if (i === 7) for (const s of [-1, 1]) { mesh(round, matte(0xffffff), .05 + s * .07, .05, .15, .055, .068, .035, part); mesh(round, matte(0x2a1c20), .05 + s * .065, .045, .178, .032, .042, .02, part); } return part; });
  const pupa = createChrysalis(THREE, third, kit, { name: 'Small chrysalis' }); pupa.object.position.y = .55; pupa.object.scale.setScalar(.42); Object.assign(pupa, { form: 1, dots: 1, clear: 0 });
  const fly = createButterfly(THREE, last, kit, { name: 'Small butterfly', size: .42, face: 1.3 }); Object.assign(fly, { flap: 1, pitch: -.8, gaze: 1 });
  let time = 0;
  const circle = {
    object, show: 0, turn: 0,
    update(dt) {
      time += dt; object.visible = circle.show > .01; if (!object.visible) return;
      stages.forEach((stage, i) => { const a = circle.turn + i / 4 * TAU, k = Math.max(.001, Math.min(1, circle.show * 2.2 - i * .4)); stage.position.set(Math.sin(a) * radius, Math.cos(a) * radius, .12); stage.scale.setScalar(k); });
      for (let i = 0; i < BEADS; i++) { const u = i / BEADS, a = u * TAU + circle.turn; beads.put(i, [Math.sin(a) * radius, Math.cos(a) * radius, 0], Math.max(.001, Math.min(1, (circle.show * 1.15 - u) * 9)) * (1 + .5 * Math.sin(time * 4 - u * TAU * 3))); }
      parts.forEach((part, i) => part.position.set((i - 3.5) * .17, .05 * Math.sin(time * 4 - i * .9) + (i === 7 ? .07 : 0), 0));
      for (const one of [egg, pupa, fly]) one.update(dt);
    },
    reset() { time = circle.show = circle.turn = 0; circle.update(0); },
  };
  circle.reset();
  return circle;
}

/** Old friends come to say hello, and a garland of paper lanterns hangs between two flowers. */
export function addEveningLife(THREE, set, kit) {
  const { mesh, matte } = kit, here = { rabbit: [EVENING.rabbit[0], groundAt(...EVENING.rabbit), EVENING.rabbit[1]], friends: EVENING.friends }, yaws = { rabbit: -.25, friends: -.4 };
  addMeadowLife(THREE, { prop: (id, name, at, yaw, ...rest) => (here[id] ? set.prop(id, name, here[id], yaws[id], ...rest) : null) }, kit);

  set.prop('garland', 'Lantern garland', [-1.6, 7.2, -10.4], 0, { y: -.9, radius: 3 }, 'chime', object => {
    const sag = x => .055 * x * x - 1.5; mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const x = (i - 4) * 1.3; return new THREE.Vector3(x, sag(x), 0); })), 24, .035, 5), matte(0x8a6a4a), 0, 0, 0, 1, 1, 1, object);
    for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.09, .13, 7.4, 6), matte(0xb08a5c), s * 5.2, -3.7, 0, 1, 1, 1, object);
    const lamps = [0xff7a6a, 0xffc84a, 0x7ad4c0, 0xff9ad0, 0x9ab4ff].map((tint, i) => { const x = (i - 2) * 1.75, lamp = addGroup(THREE, object, 'Paper lantern', x, sag(x), 0), glow = lambert(THREE, tint, { emissive: tint, emissiveIntensity: .55 }); mesh(new THREE.SphereGeometry(.56, 12, 8), glow, 0, -.75, 0, 1, .9, 1, lamp); for (const y of [-.24, -1.26]) mesh(new THREE.CylinderGeometry(.24, .24, .1, 10), matte(0x7a4a3a), 0, y, 0, 1, 1, 1, lamp); mesh(new THREE.CylinderGeometry(.02, .02, .3, 4), matte(0x7a4a3a), 0, -.1, 0, 1, 1, 1, lamp); return { lamp, glow, i }; });
    return (k, time, phase) => { for (const { lamp, glow, i } of lamps) { lamp.rotation.z = .06 * Math.sin(time * 1.1 + i) + .4 * k * Math.sin(phase * .6 - i * .7); glow.emissiveIntensity = .5 + .08 * Math.sin(time * 1.7 + i * 2) + .4 * k; } };
  });
}
