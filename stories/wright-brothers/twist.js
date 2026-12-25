import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, lambert } from './props.js';

/**
 * A thing that twists along its x axis, one end up and the other end down: the box in Wilbur's
 * hands and the wings of his kite follow the very same rule, which is the idea of scene 4.
 * `add(geometry, color)` before `finish()`; `twist(a)` turns the end at +half by `a` radians
 * and the other by -a. Long parts need segments along x. The meshes are named: they change shape.
 */
export function createTwister(THREE, parent, name, half) {
  const waiting = new Map(), parts = [];
  return {
    add(geometry, color) { if (!waiting.has(color)) waiting.set(color, []); waiting.get(color).push(geometry.index ? geometry.toNonIndexed() : geometry); },
    /** A box of size [w, h, d] at [x, y, z], leaning by [rx, ry, rz]. */
    box([w, h, d], [x, y, z], color, [rx, ry, rz] = [0, 0, 0]) { this.add(new THREE.BoxGeometry(w, h, d, w > .3 ? 12 : 1).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z), color); },
    finish() {
      for (const [color, list] of waiting) {
        const join = key => { const all = list.map(one => one.attributes[key].array), out = new Float32Array(all.reduce((n, a) => n + a.length, 0)); let at = 0; for (const a of all) { out.set(a, at); at += a.length; } return out; };
        const rest = join('position'), geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(rest.slice(), 3)); geometry.setAttribute('normal', new THREE.BufferAttribute(join('normal'), 3));
        const mesh = new THREE.Mesh(geometry, lambert(THREE, color, { side: THREE.DoubleSide })); mesh.name = `${name} part`; mesh.frustumCulled = false; parent.add(mesh); parts.push({ geometry, rest });
      }
      waiting.clear();
    },
    twist(a) {
      for (const { geometry, rest } of parts) {
        const { array } = geometry.attributes.position;
        for (let i = 0; i < rest.length; i += 3) { const turn = a * rest[i] / half, c = Math.cos(turn), s = Math.sin(turn), y = rest[i + 1], z = rest[i + 2]; array[i + 1] = y * c - z * s; array[i + 2] = y * s + z * c; }
        geometry.attributes.position.needsUpdate = true;
      }
    },
    /** Where the point [x, y, z] of the straight shape is after a twist of `a`. */
    point(target, [x, y, z], a) { const turn = a * x / half, c = Math.cos(turn), s = Math.sin(turn); return target.set(x, y * c - z * s, y * s + z * c); },
  };
}

/** The long cardboard box of a bicycle inner tube, open at both ends. */
export function createTwistyBox(THREE, scene, kit, { sound = () => {} } = {}) {
  const object = addGroup(THREE, scene, 'Twisty box'), half = .5, body = createTwister(THREE, object, 'Twisty box', half), h = .1;
  for (const s of [-1, 1]) { body.box([half * 2, .012, h * 2], [0, s * h, 0], 0xd0a066); body.box([half * 2, h * 2, .012], [0, 0, s * h], 0xc08e54); }
  for (const s of [-1, 1]) { body.box([half * 1.98, .03, .006], [0, s * .055, h + .009], 0xb8443a); body.box([.05, h * 2.04, .006], [s * .36, 0, h + .009], 0xf8f0dc); }
  body.box([.34, .09, .008], [0, 0, h + .01], 0xf8f0dc); for (const x of [-.09, .03]) body.box([.09, .02, .006], [x, .012, h + .016], 0x3f6a9a); body.box([.24, .012, .006], [0, -.022, h + .016], 0x3f6a9a);
  body.finish();
  const hit = createHitBox(THREE, object, { y: 0, radius: .6, name: 'Twisty box hit area' }), react = createReaction(() => sound('twist'));
  let time = 0;
  return { id: 'box', object, hit, onTap: react.onTap, twist: 0,
    update(dt) { const tapped = react.step(dt); time += dt; body.twist(this.twist + .75 * tapped * Math.sin(time * 5)); },
    reset() { react.reset(); time = 0; this.twist = 0; body.twist(0); } };
}

export const TWIST_KITE = Object.freeze({ half: 1.12, chord: .52, gap: .54, struts: 6, ribs: 9, tail: true });
/** The glider of 1900: seventeen feet from tip to tip, with its little steering wing in front. */
export const GLIDER = Object.freeze({ half: 2.55, chord: 1.36, gap: 1.24, struts: 6, ribs: 15, tail: false });
/**
 * Wilbur's kite of 1899: two wings one above the other (72 inches long and 18 wide), a small
 * tail, and four cords from the front corners to a stick in each hand. Its front is +z, toward
 * the flyer. The wing whose front edge twists down loses lift and drops, as in the air. `update(dt, { at, yaw, twist, flying, ends })`; `ends` are the four stick ends (left top,
 * left low, right top, right low, as the flyer holds them), or null. `size: GLIDER` builds the glider.
 */
export function createTwistKite(THREE, scene, kit, { id = 'kite', name = 'Two-wing kite', size = TWIST_KITE, sound = () => {} } = {}) {
  const { mesh, box, matte } = kit, { half, chord, gap, struts, ribs, tail: hasTail } = size, object = addGroup(THREE, scene, name), wings = createTwister(THREE, object, name, half), wood = 0x9a6a3c, cloth = 0xfbf2dc;
  object.rotation.order = 'YXZ';
  for (const s of [-1, 1]) {
    const y = s * gap / 2;
    wings.box([half * 2, .02, chord], [0, y, 0], cloth); for (const z of [-1, 1]) wings.box([half * 2 + .06, .034, .034], [0, y, z * chord / 2], wood);
    for (let i = 0; i < ribs; i++) wings.box([.022, .034, chord], [(i / (ribs - 1) * 2 - 1) * half, y + .012, 0], 0xe0c89a);
    if (hasTail) for (const e of [-1, 1]) wings.box([.16, .026, chord * .94], [e * (half - .1), y, 0], 0xd8604a);
  }
  for (const z of [-1, 1]) for (let i = 0; i < struts; i++) wings.box([.026, gap, .026], [(i / (struts - 1) * 2 - 1) * half, 0, z * chord / 2], wood);
  wings.finish();
  const tail = addGroup(THREE, object, 'Kite tailplane', 0, hasTail ? 0 : -gap / 2 - .02, (hasTail ? -1 : 1) * chord / 2);
  if (!hasTail) { for (const s of [-1, 1]) mesh(box, matte(wood), s * .55, 0, .42, .035, .035, .84, tail); mesh(box, matte(cloth), 0, .01, .86, 2, .025, .5, tail); for (const z of [.61, 1.11]) mesh(box, matte(wood), 0, .012, z, 2.04, .035, .035, tail); for (let i = -2; i <= 2; i++) mesh(box, matte(0xe0c89a), i * .49, .024, .86, .02, .02, .5, tail); }
  else { mesh(box, matte(wood), 0, 0, -.36, .03, .03, .72, tail); mesh(box, matte(cloth), 0, 0, -.76, .82, .02, .27, tail); for (const x of [-.4, 0, .4]) mesh(box, matte(0xd8604a), x, .012, -.76, .03, .02, .28, tail); }
  const cords = Array.from({ length: 4 }, () => { const cord = mesh(new THREE.CylinderGeometry(.009, .009, 1, 4), matte(0xfaf4e4), 0, 0, 0); cord.name = 'Kite cord'; return cord; });
  const corners = [[-half, gap / 2, chord / 2], [-half, -gap / 2, chord / 2], [half, gap / 2, chord / 2], [half, -gap / 2, chord / 2]];
  const hit = createHitBox(THREE, object, { y: 0, radius: half + .03, name: `${name} hit area` }), react = createReaction(() => sound('kite')), corner = new THREE.Vector3(), way = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let time = 0;
  const kite = {
    id, object, hit, onTap: react.onTap,
    update(dt, { at, yaw, twist = 0, flying = 1, ends = null }) {
      const tapped = react.step(dt), warp = twist + .55 * tapped * Math.sin(time * 3); time += dt;
      object.position.set(at[0] + flying * .1 * Math.sin(time * .9), at[1] + flying * .1 * Math.sin(time * 1.5), at[2]);
      object.rotation.set(-.12 * flying, yaw, flying * -.85 * warp + flying * .05 * Math.sin(time * 1.2)); wings.twist(warp * .6); tail.rotation.x = flying * ((hasTail ? 0 : .34) + .16 * Math.sin(time * 1.7)); // (tipped down in front, so that the rider's face shows)
      cords.forEach((cord, i) => {
        cord.visible = Boolean(ends); if (!ends) return;
        object.updateMatrixWorld(); object.localToWorld(wings.point(corner, corners[i], warp * .6)); way.copy(corner).sub(ends[i]);
        const length = Math.max(.01, way.length()); cord.position.copy(ends[i]).addScaledVector(way, .5); cord.scale.y = length; cord.quaternion.setFromUnitVectors(up, way.normalize());
      });
    },
    reset() { react.reset(); time = 0; },
  };
  return kite;
}

/** A wide-winged bird that sails without a beat and turns by twisting the tips of its wings. */
export function createSoarer(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Soaring bird'), body = addGroup(THREE, object, 'Soaring body'), brown = matte(0x7a4e30), dark = matte(0x4a2e20), pale = matte(0xe8cda0), beak = matte(0xe8a83a), black = matte(0x241c20);
  mesh(round, brown, 0, 0, 0, .15, .14, .4, body); mesh(round, pale, 0, -.05, .08, .12, .11, .28, body); mesh(round, brown, 0, .06, .42, .12, .12, .14, body); mesh(new THREE.ConeGeometry(.04, .13, 6).rotateX(Math.PI / 2 + .4), beak, 0, .04, .58, 1, 1, 1, body); for (const s of [-1, 1]) mesh(round, black, s * .085, .09, .5, .022, .025, .02, body);
  for (const a of [-.35, 0, .35]) mesh(box, a ? brown : dark, .16 * Math.sin(a) * 1.4, 0, -.5, .13, .02, .36, body).rotation.y = -a;
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, body, 'Soaring wing', s * .12, .05, .05), tip = addGroup(THREE, wing, 'Soaring wing tip', s * .62, 0, 0);
    mesh(round, brown, s * .32, 0, .02, .36, .035, .2, wing); mesh(round, pale, s * .3, -.022, -.03, .3, .03, .15, wing);
    mesh(round, brown, s * .1, 0, .04, .16, .03, .16, tip); for (let i = 0; i < 5; i++) mesh(box, i % 2 ? brown : dark, s * (.28 - i * .03), 0, .14 - i * .085, .36 - i * .03, .016, .065, tip).rotation.y = s * (-.35 + i * .2);
    return { s, wing, tip };
  });
  const hit = createHitBox(THREE, object, { y: 0, radius: 1.1, name: 'Soaring bird hit area' }), react = createReaction(() => sound('cry'));
  let time = 0;
  const bird = { id: 'bird', object, hit, onTap: react.onTap, bank: 0,
    update(dt) { const tapped = react.step(dt), b = bird.bank + .7 * tapped * Math.sin(time * 3.4); time += dt; body.rotation.z = -b * .7; for (const { s, wing, tip } of wings) { wing.rotation.z = s * (.16 + .05 * Math.sin(time * 1.6)); tip.rotation.x = s * b * .9; tip.rotation.z = s * .14; } },
    reset() { react.reset(); time = bird.bank = 0; bird.update(0); } };
  bird.update(0);
  return bird;
}
