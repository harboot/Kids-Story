import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { createFarPalace } from './palace.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The parlour of the house at noon: a room with eight walls, so that the camera can turn all
// the way round. The front door in the back wall stands open to the garden. Everything along
// the walls stands more than 7.1 from the middle; only the velvet chair is close.
const A = 8.8, WIDE = 2 * A * Math.tan(Math.PI / 8);
export const PARLOUR = Object.freeze({ wall: A, height: 5.6, door: Object.freeze({ half: 1.25, top: 3.5 }), chair: Object.freeze({ x: 1.15, z: -2, yaw: -.15, seat: .66 }) });
const P = PARLOUR, C = P.chair;
/** The spot `r` from the middle on the way to wall `i` (0 front, 2 right, 4 back, 6 left), `side` along it. */
const at = (i, r, side = 0) => { const a = i * Math.PI / 4; return [Math.sin(a) * r - Math.cos(a) * side, Math.cos(a) * r + Math.sin(a) * side]; };
const SPOTS = Object.freeze({ fireplace: at(3, 8.1), harpsichord: at(2, 7.6), case: at(5, 8.1, -1.9), canary: at(6, 7.5, 1.6), tea: at(7, 7.5), portrait: at(6, 8.6, -1), vase: at(1, 7.6) });

/** What the camera must clear at (x, z). */
export function parlourGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; if (x * Math.sin(a) + z * Math.cos(a) > A - .5) return 9; }
  if (near([C.x, C.z], .7)) return 1.2; if (near(SPOTS.harpsichord, 1.3)) return 1.8; if (near(SPOTS.canary, .7) || near(SPOTS.vase, .7)) return 2.4;
  return near(SPOTS.tea, 1) || near(SPOTS.fireplace, 1.2) ? 1.6 : 0;
}

export function createParlour(THREE, scene, kit, { sound = () => {} } = {}) {
  const { box, round, matte } = kit, mesh = (geometry, material, x, y, z, sx = 1, sy = 1, sz = 1, parent = scene) => kit.mesh(geometry, material, x, y, z, sx, sy, sz, parent), props = createPropSet(THREE, scene, sound), { prop } = props;
  const paper = matte(0xf0d8b0), stripe = matte(0xe6c898), panel = matte(0x8fae9c), trim = matte(0xfaf0dc), wood = matte(0x9a6440), dark = matte(0x6b432f), gold = lambert(THREE, 0xeebe4c, { emissive: 0x3a2604 }), velvet = matte(0xb8485e), deep = matte(0x8e3248), leaf = [matte(0x74b06a), matte(0x5e9c5c), matte(0x92c47c)], cream = matte(0xfdf6e8), black = matte(0x2e2630), white = matte(0xffffff), sky = lambert(THREE, 0xbfe4f6, { emissive: 0x3e6a80 }), pink = matte(0xf0a0b4);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  scene.add(createPatternGround(THREE, { size: 70, segments: 120, jitter: .12, name: 'Parlour floor', tint(x, z, h) {
    let inside = true; for (let i = 0; i < 8; i++) if (x * Math.sin(i * Math.PI / 4) + z * Math.cos(i * Math.PI / 4) > A + .1) inside = false;
    if (!inside) return Math.abs(x) < 1.5 && z < 0 ? pickTone([0xb09a84, 0xa48e7a, 0xbca690], h) : waves(x * 2.5, z * 2.5) > .8 ? pickTone([0x7c6248, 0x886c50], h) : pickTone([0x4f8a4a, 0x5a9652, 0x66a25a], waves(x, z) * .6 + h * .4);
    const r = Math.hypot(x, (z + .4) * 1.05); if (r < 4.7) return r > 4.35 ? pickTone([0xe8c06a, 0xdcb25c], h) : r > 3.9 ? pickTone([0x9c3c54, 0x8e344c], h) : Math.abs(Math.sin(Math.atan2(x, z + .4) * 6)) * 1.5 + 1.2 > r ? pickTone([0xd8909c, 0xcc8490], h) : pickTone([0xb4586c, 0xa84e62, 0xbe6276], h);
    return pickTone([0xb07c50, 0xa47046, 0xbc885a, 0x986640], hash2(Math.floor(x / .55), Math.floor(z / 2.2 + Math.floor(x / .55) % 2 * .5)) * .85 + h * .15);
  } }));
  // The eight walls. A wall's own space: x along it, +z into the room. Nothing here moves, so
  // the parts go to the scene and merge.
  const H = P.height, D = P.door;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, wall = addGroup(THREE, scene, 'Parlour wall', Math.sin(a) * A, 0, Math.cos(a) * A, a + Math.PI), part = (material, x, y, z, w, h, d) => mesh(box, material, x, y, z, w, h, d, wall), half = WIDE / 2;
    const strips = i === 4 ? [[-half, -D.half], [D.half, half]] : [[-half, half]];
    for (const [x0, x1] of strips) { const w = x1 - x0, x = (x0 + x1) / 2; part(paper, x, H / 2, -.15, w, H, .3); part(panel, x, .6, .03, w, 1.2, .08); part(trim, x, 1.24, .07, w, .1, .14); part(trim, x, .1, .08, w, .2, .14); for (let s = x0 + .3; s < x1; s += .6) part(stripe, s, 3.3, .012, .2, 4, .02); for (let s = x0 + .55; s < x1 - .4; s += 1.05) part(trim, s, .68, .08, .7, .62, .02); }
    part(trim, 0, H - .15, .12, WIDE, .3, .26); for (const s of [-1, 1]) { mesh(drum(.16, .18, H, 8), trim, s * half, H / 2, .02, 1, 1, 1, wall); }
    if (i === 4) { part(paper, 0, (H + D.top) / 2, -.15, D.half * 2, H - D.top, .3); part(trim, 0, D.top + .08, .1, D.half * 2 + .5, .26, .3); for (const s of [-1, 1]) { part(trim, s * (D.half + .1), D.top / 2, .1, .24, D.top, .3); const leafDoor = addGroup(THREE, scene, 'Front door', Math.sin(a) * A - s * D.half * Math.cos(a), 0, Math.cos(a) * A - .2, 0); for (const y of [.95, 2.45]) mesh(box, matte(0x4f7c70), s * -.12, y, -.62, .1, 1.3, 1, leafDoor); mesh(box, matte(0x3f6a5e), s * -.06, D.top / 2, -.62, .1, D.top - .05, 1.22, leafDoor); mesh(round, gold, s * -.2, 1.7, -1.1, .08, .08, .08, leafDoor); } }
    if (i === 0 || i === 5 || i === 7 || i === 1) { // tall windows with curtains
      const x = i === 5 ? 1.2 : 0; part(sky, x, 3.1, .03, 2.3, 3, .06); mesh(round, leaf[0], x - .6, 1.75, .05, .7, .35, .03, wall); mesh(round, leaf[1], x + .6, 1.7, .05, .8, .45, .03, wall); mesh(round, white, x + .5, 3.9, .05, .42, .16, .03, wall); mesh(round, white, x + .2, 3.8, .05, .3, .13, .03, wall); for (const s of [-1, 0, 1]) part(trim, x + s * 1.15, 3.1, .09, s ? .14 : .07, 3.1, .1); for (const y of [1.6, 2.6, 3.6, 4.6]) part(trim, x, y, .09, 2.4, y === 1.6 || y === 4.6 ? .14 : .06, .1); part(trim, x, 1.52, .2, 2.7, .1, .4);
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) mesh(drum(.12, .17, 3.6, 7), j % 2 ? deep : velvet, x + s * (1.35 + j * .19), 2.95, .22, 1, 1, .7, wall); part(gold, x, 4.85, .24, 3.9, .08, .08); part(velvet, x, 4.68, .27, 3.7, .36, .1); for (let j = 0; j < 7; j++) mesh(round, gold, x - 1.6 + j * .53, 4.47, .29, .07, .08, .05, wall);
    }
    wall.updateMatrix(); for (const child of [...wall.children]) { child.applyMatrix4(wall.matrix); scene.add(child); } wall.removeFromParent();
  }
  const roof = A / Math.cos(Math.PI / 8); mesh(new THREE.CylinderGeometry(roof + .2, roof + .2, .2, 8).rotateY(Math.PI / 8), trim, 0, H + .1, 0); for (let i = 0; i < 4; i++) mesh(box, wood, 0, H - .06, 0, .22, .22, A * 2).rotation.y = i * Math.PI / 4; mesh(drum(.9, .9, .16, 20), gold, 0, H - .16, 0);
  // The garden behind the door.
  createFarPalace(THREE, scene, kit, { x: -6, z: -66, yaw: .1 }); const bushes = createInstances(THREE, scene, 'Garden bushes', new THREE.IcosahedronGeometry(1, 1), leaf[1], 26); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, row = i >> 1; bushes.put(i, [s * (2.9 + .5 * hash2(i, 2) + row * .35), .6, -10.6 - row * 1.5], [1.1, .8 + .4 * hash2(i, 5), 1]); }

  // The velvet chair for the great trial.
  prop('chair', 'Velvet chair', [C.x, C.z], C.yaw, { y: 1.2, radius: .75 }, 'cushion', object => {
    for (const s of [-1, 1]) for (const q of [-1, 1]) mesh(drum(.05, .035, .5, 7), gold, s * .4, .25, q * .32, 1, 1, 1, object); mesh(box, gold, 0, .5, 0, .98, .1, .84, object); const seat = addGroup(THREE, object, 'Chair cushion', 0, .55, 0); mesh(round, velvet, 0, .03, 0, .48, .12, .42, seat); mesh(box, gold, 0, 1.15, -.4, 1.02, 1.25, .1, object); mesh(box, velvet, 0, 1.15, -.34, .82, 1.02, .08, object); mesh(round, gold, 0, 1.85, -.4, .2, .14, .08, object); for (const s of [-1, 1]) { mesh(round, gold, s * .48, 1.8, -.4, .08, .1, .08, object); mesh(box, gold, s * .5, .92, -.08, .08, .07, .6, object); mesh(drum(.035, .035, .4, 6), gold, s * .5, .72, .18, 1, 1, 1, object); }
    return (amount, time, phase) => { seat.scale.set(1 + .06 * amount, 1 + .5 * amount * Math.sin(phase) ** 2, 1 + .06 * amount); };
  });
  prop('fireplace', 'Parlour fireplace', SPOTS.fireplace, -Math.PI / 4, { y: 1.1, radius: 1.4 }, 'fire', object => {
    for (const s of [-1, 1]) mesh(box, trim, s * 1.1, .95, 0, .5, 1.9, .8, object); mesh(box, trim, 0, 1.72, 0, 2.7, .4, .84, object); mesh(box, gold, 0, 1.97, .02, 3, .1, 1, object); mesh(box, black, 0, .8, -.2, 1.7, 1.5, .3, object); mesh(box, panel, 0, 3.7, -.3, 2.1, 3, .3, object); mesh(new THREE.TorusGeometry(.7, .09, 6, 24), gold, 0, 3.6, -.12, 1, 1.25, 1, object); mesh(drum(.68, .68, .04, 24).rotateX(Math.PI / 2), sky, 0, 3.6, -.13, 1, 1.25, 1, object); for (const s of [-1, 1]) { mesh(drum(.07, .1, .4, 8), gold, s * 1.1, 2.2, .05, 1, 1, 1, object); mesh(drum(.045, .045, .35, 7), cream, s * 1.1, 2.55, .05, 1, 1, 1, object); } for (const [x, r] of [[-.2, .3], [.2, -.3]]) mesh(drum(.09, .09, .9, 7).rotateZ(Math.PI / 2), dark, x, .2, .1, 1, 1, 1, object).rotation.y = r;
    const flames = [[-.3, .5, 0xf08a3a], [.02, .75, 0xf6b040], [.3, .55, 0xf08a3a]].map(([x, h, tint]) => { const flame = addGroup(THREE, object, 'Parlour flame', x, .25, .12); mesh(new THREE.ConeGeometry(.17, h, 6), lambert(THREE, tint, { emissive: 0xb04a10 }), 0, h / 2, 0, 1, 1, .7, flame); return flame; }); return (amount, time) => flames.forEach((flame, i) => { flame.scale.set(1, 1 + .16 * Math.sin(time * 6 + i * 2) + .7 * amount, 1); flame.rotation.z = .1 * Math.sin(time * 4 + i); });
  });
  prop('harpsichord', 'Harpsichord', SPOTS.harpsichord, -Math.PI / 2, { y: 1.2, radius: 1.35 }, 'harpsichord', object => {
    const green = matte(0x5f9486); mesh(box, green, 0, .98, -.25, 2.2, .36, 1.2, object); mesh(box, gold, 0, 1.17, -.25, 2.26, .05, 1.26, object); mesh(box, green, 0, .92, .5, 2.2, .16, .4, object); for (const s of [-1, 1]) for (const z of [-.65, .55]) mesh(drum(.07, .05, .82, 7), gold, s * .95, .41, z, 1, 1, 1, object); const lid = addGroup(THREE, object, 'Harpsichord lid', 0, 1.2, -.85); mesh(box, green, 0, .55, 0, 2.2, 1.1, .07, lid); mesh(box, trim, 0, .55, .045, 1.9, .85, .02, lid); mesh(round, pink, -.4, .55, .06, .2, .16, .02, lid); mesh(round, leaf[0], .1, .5, .06, .3, .1, .02, lid); mesh(round, pink, .5, .62, .06, .16, .14, .02, lid); lid.rotation.x = -.2; mesh(drum(.36, .36, .1, 16), velvet, 0, .62, 1.05, 1, 1, 1, object); mesh(drum(.05, .2, .56, 8), gold, 0, .3, 1.05, 1, 1, 1, object);
    const keys = Array.from({ length: 14 }, (_, i) => { const key = addGroup(THREE, object, 'Harpsichord key', -.91 + i * .14, 1.03, .5); mesh(box, i % 7 === 2 || i % 7 === 5 ? black : cream, 0, 0, 0, .12, .05, .34, key); return key; }); return (amount, time, phase) => keys.forEach((key, i) => { key.position.y = 1.03 - .05 * amount * Math.max(0, Math.sin(phase * 1.4 - i * .9)); });
  });
  // The long clock says noon; a cuckoo comes out.
  prop('case', 'Long clock', SPOTS.case, Math.PI / 4, { y: 2, radius: 1 }, 'cuckoo', object => {
    mesh(box, wood, 0, .3, 0, 1, .6, .6, object); mesh(box, wood, 0, 1.4, 0, .75, 1.7, .45, object); mesh(box, wood, 0, 2.8, 0, 1, 1.1, .6, object); mesh(box, gold, 0, 3.4, 0, 1.15, .12, .7, object); mesh(drum(.36, .36, .06, 24).rotateX(Math.PI / 2), cream, 0, 2.65, .31, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.36, .04, 6, 24), gold, 0, 2.65, .33, 1, 1, 1, object); mesh(box, black, 0, 2.77, .36, .035, .28, .02, object); mesh(box, black, .012, 2.74, .355, .05, .2, .02, object); mesh(box, dark, 0, 1.4, .23, .45, 1.3, .03, object); mesh(box, dark, 0, 3.17, .31, .36, .26, .03, object);
    const weight = addGroup(THREE, object, 'Parlour pendulum', 0, 2, .27); mesh(box, gold, 0, -.4, 0, .03, .8, .02, weight); mesh(round, gold, 0, -.85, 0, .13, .13, .04, weight); const bird = addGroup(THREE, object, 'Cuckoo', 0, 3.17, .1); mesh(round, matte(0x6a9ad0), 0, 0, 0, .1, .1, .15, bird); mesh(new THREE.ConeGeometry(.03, .1, 5).rotateX(Math.PI / 2), gold, 0, .01, .18, 1, 1, 1, bird); for (const s of [-1, 1]) mesh(round, black, s * .06, .04, .1, .02, .025, .02, bird);
    return (amount, time, phase) => { weight.rotation.z = .16 * Math.sin(time * 3); bird.position.z = .1 + .42 * amount; bird.rotation.x = .35 * amount * Math.sin(phase); };
  });
  prop('canary', 'Canary cage', SPOTS.canary, Math.PI / 2, { y: 2, radius: .85 }, 'canary', object => {
    mesh(drum(.3, .4, .12, 14), gold, 0, .06, 0, 1, 1, 1, object); mesh(drum(.04, .05, 1.5, 7), gold, 0, .8, 0, 1, 1, 1, object); const cage = addGroup(THREE, object, 'Cage', 0, 1.6, 0); mesh(drum(.5, .5, .1, 18), gold, 0, 0, 0, 1, 1, 1, cage); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(drum(.014, .014, .75, 4), gold, Math.sin(a) * .47, .4, Math.cos(a) * .47, 1, 1, 1, cage); } for (let i = 0; i < 6; i++) mesh(new THREE.TorusGeometry(.47, .014, 4, 14, Math.PI), gold, 0, .77, 0, 1, .8, 1, cage).rotation.y = i / 6 * Math.PI; mesh(round, gold, 0, 1.18, 0, .07, .09, .07, cage); mesh(drum(.02, .02, .8, 5).rotateZ(Math.PI / 2), wood, 0, .3, 0, 1, 1, 1, cage);
    const bird = addGroup(THREE, cage, 'Canary', 0, .43, 0), yellow = matte(0xf8d850); mesh(round, yellow, 0, 0, 0, .1, .11, .13, bird); mesh(round, yellow, 0, .13, .05, .08, .075, .08, bird); mesh(new THREE.ConeGeometry(.025, .07, 5).rotateX(Math.PI / 2), matte(0xf08a3a), 0, .13, .15, 1, 1, 1, bird); mesh(box, matte(0xe8b838), 0, -.02, -.18, .07, .03, .16, bird); for (const s of [-1, 1]) mesh(round, black, s * .05, .15, .1, .014, .018, .012, bird); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Canary wing', s * .08, .04, 0); mesh(round, matte(0xe8b838), s * .02, -.05, -.03, .03, .08, .1, wing); return { wing, s }; });
    return (amount, time, phase) => { cage.rotation.z = .03 * amount * Math.sin(phase * .6); bird.position.y = .43 + .22 * amount * Math.sin(phase * .7) ** 2; bird.rotation.y = .5 * Math.sin(time * .8); for (const { wing, s } of wings) wing.rotation.z = s * amount * (.6 + .5 * Math.sin(phase * 1.4)); };
  });
  prop('tea', 'Tea table', SPOTS.tea, Math.PI * .75, { y: 1.1, radius: 1.05 }, 'tea', object => {
    mesh(drum(.95, .95, .08, 24), wood, 0, .95, 0, 1, 1, 1, object); mesh(drum(.98, 1.05, .3, 24, 1, true), cream, 0, .86, 0, 1, 1, 1, object); mesh(drum(.98, .98, .02, 24), cream, 0, 1, 0, 1, 1, 1, object); mesh(drum(.09, .14, .85, 9), dark, 0, .45, 0, 1, 1, 1, object); mesh(drum(.2, .45, .1, 12), dark, 0, .05, 0, 1, 1, 1, object); const pot = addGroup(THREE, object, 'Teapot', 0, 1.02, 0); mesh(round, pink, 0, .2, 0, .26, .21, .26, pot); mesh(drum(.14, .16, .05, 12), white, 0, .4, 0, 1, 1, 1, pot); mesh(round, gold, 0, .46, 0, .05, .05, .05, pot); mesh(drum(.03, .06, .3, 7), pink, .3, .24, 0, 1, 1, 1, pot).rotation.z = -.9; mesh(new THREE.TorusGeometry(.12, .025, 5, 12), pink, -.29, .22, 0, 1, 1, 1, pot);
    const cups = [.6, 2.4, 4.4].map(a => { const cup = addGroup(THREE, object, 'Teacup', Math.sin(a) * .62, 1.02, Math.cos(a) * .62); mesh(drum(.17, .15, .025, 14), white, 0, .015, 0, 1, 1, 1, cup); mesh(drum(.1, .06, .12, 12), white, 0, .09, 0, 1, 1, 1, cup); mesh(drum(.085, .085, .01, 12), wood, 0, .145, 0, 1, 1, 1, cup); return cup; }); return (amount, time, phase) => { pot.position.y = 1.02 + .22 * amount; pot.rotation.z = -.5 * amount * (.6 + .4 * Math.sin(phase * .7)); cups.forEach((cup, i) => { cup.position.y = 1.02 + .14 * amount * Math.sin(phase * .9 - i) ** 2; }); };
  });
  prop('portrait', 'Family portrait', SPOTS.portrait, Math.PI / 2, { y: 3.1, radius: 1.1 }, 'portrait', object => {
    mesh(box, gold, 0, 3.1, -.02, 2, 2.4, .12, object); mesh(box, matte(0x5f6e78), 0, 3.1, .05, 1.7, 2.1, .04, object); mesh(round, matte(0x2f6a52), 0, 2.3, .07, .62, .42, .05, object); const head = addGroup(THREE, object, 'Family head', 0, 3.2, .1); mesh(round, matte(0xecc4a8), 0, 0, 0, .32, .4, .05, head); mesh(round, matte(0x8a4a34), 0, .36, -.01, .38, .28, .05, head); mesh(round, matte(0x8a4a34), 0, .7, -.01, .2, .17, .05, head); mesh(round, matte(0xd89a80), 0, -.05, .05, .045, .12, .03, head); mesh(box, matte(0xb04a4a), 0, -.24, .05, .16, .03, .02, head); const eyes = [-1, 1].map(s => { mesh(box, matte(0x6a3424), s * .13, .16, .05, .16, .03, .02, head).rotation.z = s * .3; const eye = addGroup(THREE, head, 'Family eye', s * .13, .06, .05); mesh(round, black, 0, 0, 0, .035, .045, .02, eye); return eye; });
    return (amount, time, phase) => { eyes.forEach((eye, i) => { eye.position.x = (i ? .13 : -.13) + .05 * Math.sin(time * .5); eye.scale.y = 1 + .8 * amount; }); head.rotation.z = .14 * amount * Math.sin(phase * .5); };
  });
  prop('vase', 'Flower stand', SPOTS.vase, 0, { y: 1.7, radius: .95 }, 'bloom', object => {
    mesh(drum(.32, .4, 1.1, 12), trim, 0, .55, 0, 1, 1, 1, object); mesh(drum(.42, .42, .08, 14), gold, 0, 1.12, 0, 1, 1, 1, object); mesh(round, matte(0x6a9ad0), 0, 1.42, 0, .26, .3, .26, object); mesh(drum(.17, .13, .2, 12), matte(0x6a9ad0), 0, 1.72, 0, 1, 1, 1, object); const tints = [pink, cream, matte(0xf6c850), matte(0xc49ae0)], stems = Array.from({ length: 9 }, (_, i) => { const stem = addGroup(THREE, object, 'Vase flower', 0, 1.75, 0), h = .5 + .2 * hash2(i, 2); mesh(drum(.015, .02, h, 5), leaf[1], 0, h / 2, 0, 1, 1, 1, stem); mesh(round, tints[i % 4], 0, h, 0, .13, .1, .13, stem); mesh(round, gold, 0, h + .07, 0, .05, .04, .05, stem); mesh(round, leaf[i % 3], .05, h * .5, 0, .1, .04, .06, stem); return { stem, a: i / 9 * TAU, lean: i ? .5 + .2 * (i % 2) : 0 }; });
    return (amount, time, phase) => stems.forEach(({ stem, a, lean }, i) => { const tilt = lean * (1 + .3 * amount * Math.sin(phase * .7 + i)); stem.rotation.set(Math.cos(a) * tilt, 0, -Math.sin(a) * tilt); stem.scale.setScalar(1 + .3 * amount); });
  });
  return { targets: props.targets, update(dt) { props.update(dt); }, reset() { props.reset(); } };
}
