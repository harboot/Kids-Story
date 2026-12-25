import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, createPropSet, shapesOf } from './props.js';

// Who and what can be tapped in the large intestine of scene 9: friendly germs who keep the
// garden, and the way out. All of them stand outside the camera's ring (7.9 in portrait).
const at = (degrees, r = 9.9) => Object.freeze([+(r * Math.sin(degrees * Math.PI / 180)).toFixed(2), +(r * Math.cos(degrees * Math.PI / 180)).toFixed(2)]);
export const COLON_PLACES = Object.freeze({
  exit: at(180, 12), gardener: at(-135), digger: at(135), sponge: at(90), flower: at(-90), pals: at(45), pouch: at(-45, 10.6), entry: at(0, 12),
});
/** What the camera must clear: the floor, and everything round the edge. */
export const colonGround = (x, z) => (Math.hypot(x, z) > 8.8 ? 6 : .2);

export function createColonFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = COLON_PLACES, set = createPropSet(THREE, scene, sound);
  const WHITE = 0xffffff, INK = 0x3a2430;
  const face = (ball, y, z, r, wide = .4) => { for (const s of [-1, 1]) { ball(INK, s * wide, y, z, r, r * 1.3, r * .5); ball(WHITE, s * wide - r * .3, y + r * .45, z + r * .4, r * .35, r * .35, r * .2); ball(0xffa8a0, s * wide * 1.75, y - r * 1.8, z - .04, r * 1.1, r * .7, r * .3); } };
  const smile = (parent, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .17, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, y, z, 1, 1, 1, parent);
  const inward = ([x, z]) => Math.atan2(-x, -z);
  const prop = (id, name, cue, y, radius, build) => set.prop(id, name, P[id], inward(P[id]), { y, radius }, cue, object => build(object, own(object)));
  /** A round, friendly germ with a face, standing in `parent` at (x, z). */
  const germ = (parent, tint, x, z, s) => { const one = addGroup(THREE, parent, 'Germ friend', x, 0, z), kitOf = own(one), { ball, pipe } = kitOf; one.scale.setScalar(s); ball(tint, 0, 1.05, 0, .85, 1.05, .7); face(ball, 1.3, .66, .12, .28); smile(one, .95, .7, .17); for (const side of [-1, 1]) { ball(tint, side * .35, .12, .2, .28, .14, .34); pipe(tint, side * .45, 2.1, 0, .04, .04, .5, 6).rotation.z = -side * .4; ball(0xfff09a, side * .56, 2.38, 0, .12); } return { one, ...kitOf }; };
  const hat = (kitOf, tint) => { kitOf.pipe(tint, 0, 2.02, 0, .82, .82, .08, 18); kitOf.pipe(tint, 0, 2.24, 0, .34, .48, .42, 14); };

  prop('gardener', 'Gardener germ', 'spring', 1.4, 2, object => {
    const g = germ(object, 0x6ac8a0, -.3, 0, 1); hat(g, 0xe8c060);
    const can = addGroup(THREE, object, 'Watering can', .95, 1, .45), c = own(can); c.pipe(0x6a9ae8, 0, 0, 0, .34, .38, .6, 14); c.pipe(0x6a9ae8, .45, .12, 0, .06, .1, .7, 8).rotation.z = -1;
    const drops = createInstances(THREE, object, 'Can drops', new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhongMaterial({ color: 0xaee6ff, specular: 0xffffff, shininess: 90 }), 10);
    return (k, t, phase) => { g.one.rotation.z = .05 * Math.sin(t * 1.4); can.rotation.z = -.5 * k * Math.sin(phase * .4) ** 2; for (let i = 0; i < 10; i++) { const u = (t * .9 + chance(i)) % 1; drops.put(i, [1.7 + .4 * u, 1.3 - 1.3 * u, .45], .0001 + .09 * k * Math.sin(Math.PI * u)); } };
  });
  prop('digger', 'Digging germ', 'snip', 1.4, 2, object => {
    const g = germ(object, 0xb08ae8, -.3, 0, 1); hat(g, 0xe85a5a);
    const spade = addGroup(THREE, object, 'Spade', .9, 1, .4), s = own(spade); s.pipe(0x9a6a3a, 0, .2, 0, .07, .07, 1.6, 8); s.box(0xb8c0d0, 0, -.75, 0, .45, .5, .1); s.box(0x9a6a3a, 0, 1.05, 0, .36, .1, .1);
    return (k, t, phase) => { g.one.rotation.z = .05 * Math.sin(t * 1.2); spade.rotation.z = .1 * Math.sin(t) + .45 * k * Math.sin(phase * .8); spade.position.y = 1 + .4 * k * Math.sin(phase * .8) ** 2; };
  });
  prop('sponge', 'Water sponge', 'drip', 1.4, 2.1, object => {
    const body = addGroup(THREE, object, 'Sponge body'), { box, ball } = own(body); box(0xffd860, 0, 1.2, 0, 2.3, 2, 1.1); for (let i = 0; i < 9; i++) ball(0xe8b830, -.85 + (i % 3) * .85 + .2 * chance(i), .55 + Math.floor(i / 3) * .72, .56, .1 + .06 * chance(i + 4), .09, .03); face(ball, 1.5, .6, .14, .45); smile(body, 1, .62, .22);
    return (k, t, phase) => { const s = .03 * Math.sin(t * 1.5) + .24 * k * Math.sin(phase * .45) ** 2; body.scale.set(1 + s, 1 + s * .7, 1 + s); };
  });
  prop('flower', 'Garden flower', 'petals', 2.2, 2, object => {
    const body = addGroup(THREE, object, 'Flower body'), { pipe, ball } = own(body); pipe(0x5a9a4a, 0, 1.1, -.1, .14, .18, 2.2, 8); for (const s of [-1, 1]) ball(0x6ab854, s * .55, .8, 0, .55, .18, .3).rotation.z = s * .4;
    const head = addGroup(THREE, body, 'Flower head', 0, 2.5, 0), h = own(head); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; h.ball(0xffb0d0, Math.sin(a) * .85, Math.cos(a) * .85, -.05, .42, .42, .16); } h.ball(0xfff09a, 0, 0, .05, .7, .7, .3); face(h.ball, .12, .34, .09, .22); smile(head, -.2, .37, .14);
    return (k, t, phase) => { body.rotation.z = .06 * Math.sin(t * 1.1); head.rotation.z = .2 * k * Math.sin(phase * .5); head.scale.setScalar(1 + .2 * k * Math.sin(phase * .4) ** 2); };
  });
  prop('pals', 'Germ pals', 'juggle', 1.2, 2.1, object => {
    const pals = [[0, .25, 0x8ac8f0, .85], [-1.3, -.2, 0xf0a0c0, .65], [1.25, -.1, 0xf0c060, .7]].map(([x, z, tint, s], i) => ({ ...germ(object, tint, x, z, s), i }));
    return (k, t, phase) => { for (const { one, i } of pals) { one.position.y = .06 * Math.sin(t * 2 + i * 2) ** 2 + 1.1 * k * Math.sin(phase * .5 + i * 1.1) ** 2; one.rotation.z = .08 * Math.sin(t * 1.5 + i); } };
  });
  // The appendix: a small pouch at the start of the large intestine.
  prop('pouch', 'Little pouch', 'dangle', 2, 2, object => {
    const body = addGroup(THREE, object, 'Pouch body', 0, 2.6, 0), { ball } = own(body); mesh(new THREE.CapsuleGeometry(.6, 1.6, 5, 14), matte(0xf2a0a8), 0, -.6, 0, 1, 1, 1, body).name = 'Pouch'; face(ball, -.5, .6, .11, .24); smile(body, -.85, .62, .15);
    return (k, t, phase) => { body.rotation.z = .08 * Math.sin(t * 1.2) + .35 * k * Math.sin(phase * .7); };
  });

  // The way out. Nothing of what goes through it is shown.
  let open = 0;
  prop('exit', 'Way out', 'flush', 3, 3, object => {
    mesh(new THREE.CircleGeometry(2.6, 30), new THREE.MeshBasicMaterial({ color: 0xbfe8ff }), 0, 2.8, -.2, 1, 1, 1, object);
    mesh(new THREE.TorusGeometry(2.7, .65, 10, 36), matte(0xb86a7a), 0, 2.8, 0, 1, 1, 1, object);
    const petals = Array.from({ length: 6 }, (_, i) => { const turn = addGroup(THREE, object, 'Exit turn', 0, 2.8, .05 + .02 * i), petal = addGroup(THREE, turn, 'Exit petal'); turn.rotation.z = i / 6 * TAU; mesh(new THREE.CircleGeometry(2.6, 8, -.56, 1.12), matte(i % 2 ? 0xd68a94 : 0xc87a8a), 0, 0, 0, 1, 1, 1, petal); return petal; });
    return k => { const wide = Math.max(open, k); for (const petal of petals) petal.position.x = 1.7 * wide; };
  });
  // Where the leftovers come in from the small intestine.
  prop('entry', 'Way in', 'gate', 3, 2.6, object => {
    mesh(new THREE.CircleGeometry(2.2, 28), new THREE.MeshBasicMaterial({ color: 0xffb0b0 }), 0, 2.6, -.2, 1, 1, 1, object);
    const lips = addGroup(THREE, object, 'Way in rim', 0, 2.6, 0); mesh(new THREE.TorusGeometry(2.3, .6, 10, 32), matte(0xf29aa0), 0, 0, 0, 1, 1, 1, lips);
    return (k, t, phase) => { const s = .02 * Math.sin(t * 1.3) + .1 * k * Math.sin(phase * .8); lips.scale.set(1 + s, 1 - s, 1); };
  });
  return Object.assign(set, {
    /** The scene's part: the way out, 0 shut to 1 open. */
    hold(exit) { open = exit; },
  });
}
