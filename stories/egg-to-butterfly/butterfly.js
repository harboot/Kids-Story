import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, lambert, shapeOf } from './props.js';

// The monarch butterfly: Mila's mother in scene 1, and later Mila herself. An original
// chibi design: big shining eyes, a round black body with white dots, and orange wings
// with black veins and a dotted black edge.
const lerp = (a, b, k) => a + (b - a) * k;
const FORE = [-.08, 1.02], HIND = [-1.36, -.12]; // each wing's angles, from straight out (0) toward the head (+)
const foreReach = a => { const u = (a - FORE[0]) / (FORE[1] - FORE[0]); return 1.2 + .95 * Math.sin(Math.PI * .62 * u); };
const hindReach = a => { const v = (HIND[1] - a) / (HIND[1] - HIND[0]); return 1.22 + .26 * Math.sin(Math.PI * v) - .32 * v * v; };

/** A flat fan between two angles, from radius `from` to `to(angle)`, at height y; `s` mirrors it. */
function fan(corners, s, [a, b], from, to, y, steps) {
  const at = (angle, r) => [s * Math.cos(angle) * r, y, Math.sin(angle) * r];
  for (let i = 0; i < steps; i++) {
    const p = a + (b - a) * i / steps, q = a + (b - a) * (i + 1) / steps;
    corners.push(at(p, from), at(q, from), at(q, to(q)), at(p, from), at(q, to(q)), at(p, to(p)));
  }
}
/** The three layers of one side's wings: black, orange cells, white dots (above and below). */
function wingShapes(THREE, s) {
  const black = [], cells = [], dots = [], LAYERS = [[.014, 1], [-.014, -1]];
  for (const [angles, reach, count, inner] of [[FORE, foreReach, 5, .74], [HIND, hindReach, 5, .78]]) {
    fan(black, s, angles, .04, reach, 0, 14);
    const step = (angles[1] - angles[0]) / count;
    for (const [y] of LAYERS) for (let i = 0; i < count; i++) {
      const a = angles[0] + step * (i + .14), b = angles[0] + step * (i + .86);
      fan(cells, s, [a, b], .34, angle => reach(angle) * (inner - (angles === FORE && i === count - 1 ? .16 : 0)), y, 3);
    }
    for (const [y, up] of LAYERS) for (let i = 0; i < count * 2; i++) {
      const a = angles[0] + step / 2 * (i + .5), r = reach(a) * (i % 2 ? .93 : .87), x = Math.cos(a) * r, z = Math.sin(a) * r;
      for (let k = 0; k < 6; k++) { const p = k / 6 * TAU, q = (k + 1) / 6 * TAU, size = .036; dots.push([s * x, y + up * .002, z], [s * (x + Math.cos(p) * size), y + up * .002, z + Math.sin(p) * size], [s * (x + Math.cos(q) * size), y + up * .002, z + Math.sin(q) * size]); }
    }
  }
  return [black, cells, dots].map(corners => shapeOf(THREE, corners));
}

export const ABDOMEN = Object.freeze({ parts: 5, length: .25 });

/**
 * A butterfly facing +z. Set `flap` (0 resting .. 1 flying), `spread` (how far the wings
 * swing while flying, 1 = full), `curl` (0..1, the abdomen bends up under a leaf), `pitch`
 * (head down) and `roll`; `wrinkle` 0..1 makes the wings small, wet and crumpled, `sweep`
 * lets them hang back along her body, `folding` 0..1 moves them to the angle `fold` (negative
 * = in front of her), `gaze` is how much her head makes up for `pitch`, `face` its size; with the option `straw` she has a tongue (`straw` 0 rolled up .. 1 a long straw); `update(dt)` draws it. `tail(target)` gives its abdomen's tip.
 */
export function createButterfly(THREE, parent, kit, { name = 'Butterfly', size = 1, face = 1, straw = false } = {}) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, parent, name), tilt = addGroup(THREE, object, 'Butterfly tilt');
  object.scale.setScalar(size); tilt.rotation.order = 'YXZ';
  const dark = matte(0x2a2430), white = matte(0xffffff), blush = matte(0xffa08a);
  mesh(round, dark, 0, 0, 0, .2, .2, .3, tilt);
  for (const s of [-1, 1]) for (const [y, z] of [[.09, .12], [-.04, .02], [.1, -.1]]) mesh(round, white, s * .165, y, z, .03, .03, .03, tilt);
  // Head: big eyes that blink, a small smile, two antennae.
  const head = addGroup(THREE, tilt, 'Butterfly head', 0, .08, .4), eyes = addGroup(THREE, head, 'Butterfly eyes', 0, .05, .13), feelers = addGroup(THREE, head, 'Butterfly feelers', 0, .2, .04);
  head.scale.setScalar(face); mesh(round, dark, 0, 0, 0, .25, .24, .23, head);
  for (const s of [-1, 1]) {
    mesh(round, white, s * .12, 0, .04, .1, .125, .075, eyes); mesh(round, matte(0x3a2418), s * .115, -.005, .095, .062, .085, .04, eyes); mesh(round, white, s * .1, .035, .13, .022, .026, .014, eyes);
    mesh(round, blush, s * .17, -.1, .13, .042, .03, .03, head);
    const stem = addGroup(THREE, feelers, 'Butterfly feeler', s * .06, 0, 0); stem.rotation.set(.5, 0, -s * .42);
    mesh(new THREE.CylinderGeometry(.012, .016, .56, 5).translate(0, .28, 0), dark, 0, 0, 0, 1, 1, 1, stem); mesh(round, matte(0xff9a3a), 0, .57, 0, .04, .06, .04, stem);
  }
  mesh(new THREE.TorusGeometry(.05, .011, 4, 10, Math.PI).rotateZ(Math.PI), matte(0xffd8c8), 0, -.09, .215, 1, 1, 1, head);
  const tongue = []; if (straw) { let link = addGroup(THREE, head, 'Butterfly tongue', 0, -.13, .2); for (let i = 0; i < 9; i++) { mesh(new THREE.CylinderGeometry(.02, .02, .1, 5).translate(0, -.045, 0), matte(0x8a4a5a), 0, 0, 0, 1, 1, 1, link); tongue.push(link); link = addGroup(THREE, link, 'Butterfly tongue', 0, -.085, 0); } }
  for (const s of [-1, 1]) for (const z of [.14, .02, -.1]) { const leg = mesh(new THREE.CylinderGeometry(.012, .012, .3, 4).translate(0, -.15, 0), dark, s * .1, -.13, z, 1, 1, 1, tilt); leg.rotation.set(z * -1.4, 0, s * .5); }
  // The abdomen: a chain of rounded parts, each turning a little more.
  const chain = []; let joint = addGroup(THREE, tilt, 'Butterfly abdomen', 0, -.02, -.24);
  for (let i = 0; i < ABDOMEN.parts; i++) {
    const r = .15 - i * .018;
    mesh(round, dark, 0, 0, -ABDOMEN.length / 2, r, r, ABDOMEN.length * .72, joint);
    for (const s of [-1, 1]) mesh(round, white, s * r * .82, .03, -ABDOMEN.length / 2, .022, .022, .022, joint);
    chain.push(joint); joint = addGroup(THREE, joint, 'Butterfly abdomen', 0, 0, -ABDOMEN.length);
  }
  const tip = joint, orange = lambert(THREE, 0xff8a1e, { side: THREE.DoubleSide, emissive: 0x5a2600 }), edge = lambert(THREE, 0x2a2430, { side: THREE.DoubleSide }), dot = lambert(THREE, 0xffffff, { side: THREE.DoubleSide, emissive: 0x3a3a3a });
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, tilt, 'Butterfly wing', s * .1, .1, .02), [black, cells, dots] = wingShapes(THREE, s);
    mesh(black, edge, 0, 0, 0, 1, 1, 1, wing); mesh(cells, orange, 0, 0, 0, 1, 1, 1, wing); mesh(dots, dot, 0, 0, 0, 1, 1, 1, wing);
    for (const layer of wing.children) layer.name = 'Wing layer'; // named, because `crumple` redraws them
    return { wing, s };
  });
  // Crumpled wings: every corner is pulled in and pushed up or down. Only redrawn on a change.
  const flat = new WeakMap(); let crumpled = 0;
  function crumple(k) {
    if (k === crumpled) return; crumpled = k;
    for (const { wing, s } of wings) for (const { geometry } of wing.children) {
      const at = geometry.attributes.position; if (!flat.has(geometry)) flat.set(geometry, at.array.slice()); const base = flat.get(geometry);
      for (let i = 0; i < at.count; i++) { const x = base[i * 3], z = base[i * 3 + 2], out = Math.min(1, Math.hypot(x, z) / .8); at.setXYZ(i, x * (1 - .66 * k) + s * .03 * k * Math.sin(z * 11), base[i * 3 + 1] + k * out * (.09 * Math.sin(s * x * 8.5 + z * 3) + .07 * Math.sin(z * 12 - s * x * 4)), z * (1 - .64 * k) + .05 * k * Math.sin(s * x * 9)); }
      at.needsUpdate = true; geometry.computeVertexNormals();
    }
  }
  let time = 0, beat = 0;
  const fly = {
    object, head, orange, flap: 0, spread: 1, curl: 0, pitch: 0, roll: 0, wrinkle: 0, sweep: 0, fold: 0, folding: 0, gaze: .6, look: 0, straw: 0,
    tail: target => tip.getWorldPosition(target),
    update(dt) {
      time += dt; beat += dt * 7;
      const resting = .72 + .5 * Math.sin(time * 1.1), low = 1 - fly.spread, flying = (.42 + .78 * Math.sin(beat)) * (1 - low) + .3 * Math.sin(beat) * low, free = resting + (flying - resting) * fly.flap, angle = free + (fly.fold - free) * smooth(fly.folding);
      crumple(fly.wrinkle); for (const { wing, s } of wings) wing.rotation.set(0, s * fly.sweep, s * angle);
      chain.forEach((part, i) => { part.rotation.x = (.05 * Math.sin(time * 1.6 - i * .5) - .08) * (1 - fly.curl) + .33 * fly.curl; });
      tilt.rotation.set(fly.pitch, 0, fly.roll); tilt.position.y = .07 * fly.flap * fly.spread * Math.sin(beat - 1.2);
      head.rotation.set(-fly.gaze * fly.pitch, fly.look + .1 * Math.sin(time * .7), 0); feelers.rotation.x = .1 * Math.sin(time * 1.9);
      tongue.forEach((link, i) => { link.rotation.x = i ? lerp(-.78, .05, fly.straw) : lerp(-.2, -.62, fly.straw); });
      eyes.scale.y = 1 - .9 * smooth(1 - Math.abs((time % 3.7) - 3.5) / .12);
    },
    reset() { time = beat = 0; Object.assign(fly, { flap: 0, spread: 1, curl: 0, pitch: 0, roll: 0, wrinkle: 0, sweep: 0, fold: 0, folding: 0, look: 0, straw: 0 }); fly.update(0); },
  };
  fly.reset();
  return fly;
}
