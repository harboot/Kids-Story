import { addGroup } from '../../core/geometry.js';
import { chance, createInstances, createPropSet, shapesOf } from './props.js';

// Who and what can be tapped in the maze of scene 5. Inside the camera's ring (7.9 in
// portrait) there is only the carpet.
export const INTESTINE_PLACES = Object.freeze({
  peel: Object.freeze([1.8, -9.3]), finger: Object.freeze([-8.6, -4]), vitamin: Object.freeze([-9.2, 2]), sugar: Object.freeze([9.3, 1.2]),
  blood: Object.freeze([8.4, -5.6]), bile: Object.freeze([-6.8, 7]), water: Object.freeze([7.2, 6.6]), door: Object.freeze([0, 13]),
});
/** What the camera must clear: the carpet, and everything outside the clearing. */
export const intestineGround = (x, z) => (Math.hypot(x, z) > 8.8 ? 6 : .2);

export function createIntestineFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = INTESTINE_PLACES, set = createPropSet(THREE, scene, sound);
  const WHITE = 0xffffff, INK = 0x3a2430;
  const face = (ball, y, z, r, wide = .4) => { for (const s of [-1, 1]) { ball(INK, s * wide, y, z, r, r * 1.3, r * .5); ball(WHITE, s * wide - r * .3, y + r * .45, z + r * .4, r * .35, r * .35, r * .2); ball(0xffa8a0, s * wide * 1.75, y - r * 1.8, z - .04, r * 1.1, r * .7, r * .3); } };
  const smile = (parent, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .17, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, y, z, 1, 1, 1, parent);
  const inward = ([x, z]) => Math.atan2(-x, -z);
  const prop = (id, name, cue, y, radius, build) => set.prop(id, name, P[id], inward(P[id]), { y, radius }, cue, object => build(object, own(object)));

  // The peel: the fibre of the apple, which is not taken in and goes on to the large intestine.
  let peel;
  prop('peel', 'Apple peel', 'wiggle', 1, 1.6, object => {
    peel = object; const body = addGroup(THREE, object, 'Peel body'), { ball, pipe } = own(body);
    for (const [x, y, w, h, turn] of [[0, .85, .85, .8, 0], [-.65, .45, .45, .45, .5], [.65, .45, .45, .45, -.5], [0, 1.55, .45, .35, 0]]) ball(0xe5322d, x, y, -.05, w, h, .28).rotation.z = turn;
    face(ball, 1.05, .25, .13, .3); smile(body, .7, .28, .19); pipe(0x7a4e2c, 0, 2, -.05, .05, .07, .35, 6);
    const arm = addGroup(THREE, body, 'Peel arm', .8, .9, .1), hand = own(arm); hand.pipe(0xc9302c, .25, .3, 0, .08, .08, .65, 8).rotation.z = -.7; hand.ball(0xc9302c, .5, .55, 0, .14);
    return (k, t, phase) => { body.rotation.z = .07 * Math.sin(t * 1.4) + .12 * k * Math.sin(phase * .6); arm.rotation.z = .25 * Math.sin(t * 2.2) + .5 * k * Math.sin(phase * .9); body.position.y = .6 * k * Math.sin(phase * .45) ** 2; };
  });

  // One big friendly finger of the wall (a villus).
  prop('finger', 'Wiggly finger', 'tickle', 2.4, 2.2, object => {
    const body = addGroup(THREE, object, 'Finger body'), { ball } = own(body);
    mesh(new THREE.CapsuleGeometry(.9, 2.6, 5, 14), matte(0xff8f9c), 0, 2.2, 0, 1, 1, 1, body).name = 'Villus'; face(ball, 3.2, .9, .17, .38); smile(body, 2.65, .93, .24);
    return (k, t, phase) => { body.rotation.set(.05 * Math.sin(t * 1.1), 0, .07 * Math.sin(t * .9) + .22 * k * Math.sin(phase * .8)); };
  });

  // Vitamin C, round and orange, and the sugar that gives energy.
  prop('vitamin', 'Vitamin C', 'sparkle', 1.8, 2, object => {
    const body = addGroup(THREE, object, 'Vitamin body', 0, 1.8, 0), { ball } = own(body);
    mesh(new THREE.SphereGeometry(1.1, 18, 14), new THREE.MeshPhongMaterial({ color: 0xffa22a, specular: 0xffffff, shininess: 80, emissive: 0x3a1c00 }), 0, 0, 0, 1, 1, 1, body).name = 'Bubble'; face(ball, .15, 1.02, .14, .34); smile(body, -.3, 1.05, .22);
    const ring = addGroup(THREE, body, 'Vitamin ring'); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(kit.facet, matte(0xffe04a), Math.sin(a) * 1.55, Math.cos(a) * 1.55, 0, .22, .22, .12, ring); }
    return (k, t, phase) => { body.position.y = 1.8 + .2 * Math.sin(t * 1.3) + .9 * k * Math.sin(phase * .45) ** 2; ring.rotation.z = t * .4 + 2 * k; };
  });
  prop('sugar', 'Sugar friends', 'juggle', 1.4, 2, object => {
    const cubes = [[0, .1, 1], [-1.15, -.2, .75], [1.1, -.15, .8]].map(([x, z, s], i) => { const one = addGroup(THREE, object, 'Sugar friend', x, 0, z), { ball } = own(one); one.scale.setScalar(s); mesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshPhongMaterial({ color: 0xfff6c0, specular: 0xffffff, shininess: 100, flatShading: true, emissive: 0x403410 }), 0, 1.1, 0, .9, 1, .8, one); face(ball, 1.25, .78, .12, .27); smile(one, .92, .82, .17); return { one, i }; });
    return (k, t, phase) => { for (const { one, i } of cubes) { one.position.y = .15 + .12 * Math.sin(t * 1.6 + i * 2) + 1.1 * k * Math.sin(phase * .5 + i * 1.1) ** 2; one.rotation.y = .3 * Math.sin(t + i); } };
  });

  // The blood vessel behind the fingers: where the good things go.
  prop('blood', 'Blood stream', 'thump', 2.2, 2.4, object => {
    mesh(new THREE.TorusGeometry(2, .62, 12, 36), new THREE.MeshPhongMaterial({ color: 0xd93a4a, specular: 0xffffff, shininess: 60, transparent: true, opacity: .8 }), 0, 2.4, 0, 1, 1, 1, object).name = 'Vessel';
    const cells = createInstances(THREE, object, 'Red cells', new THREE.TorusGeometry(.22, .14, 8, 14), matte(0xff5a66), 9);
    let run = 0;
    return (k, t, phase, dt) => { run += dt * (.6 + 2.6 * k); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + run; cells.put(i, [Math.cos(a) * 2, 2.4 + Math.sin(a) * 2, .7], 1 + .25 * k * Math.sin(phase + i) ** 2, [0, 0, a]); } };
  });

  // Bile from the liver breaks fat into small drops.
  prop('bile', 'Green helper', 'drip', 1.4, 1.8, object => {
    const drop = addGroup(THREE, object, 'Helper drop'), { ball } = own(drop);
    mesh(new THREE.LatheGeometry([[.001, 0], [.6, .08], [.95, .55], [.9, 1.1], [.55, 1.75], [.2, 2.3], [.001, 2.55]].map(p => new THREE.Vector2(...p)), 18), new THREE.MeshPhongMaterial({ color: 0x9ccc4a, specular: 0xffffff, shininess: 90, transparent: true, opacity: .92 }), 0, 0, 0, 1, 1, 1, drop).name = 'Liquid'; face(ball, 1.05, .9, .13, .3); smile(drop, .7, .96, .18);
    return (k, t, phase) => { drop.position.y = .9 * k * Math.sin(phase * .5) ** 2; drop.scale.y = 1 + .04 * Math.sin(t * 2) - .12 * k * Math.cos(phase); };
  });
  prop('water', 'Water drop', 'splash', 1.3, 1.8, object => {
    const drop = addGroup(THREE, object, 'Water body'), { ball } = own(drop);
    mesh(new THREE.LatheGeometry([[.001, 0], [.6, .08], [.95, .55], [.9, 1.1], [.55, 1.75], [.2, 2.3], [.001, 2.55]].map(p => new THREE.Vector2(...p)), 18), new THREE.MeshPhongMaterial({ color: 0x8edcff, specular: 0xffffff, shininess: 90, transparent: true, opacity: .88 }), 0, 0, 0, 1, 1, 1, drop).name = 'Water'; face(ball, 1.05, .9, .13, .3); smile(drop, .7, .96, .18);
    return (k, t, phase) => { drop.position.y = 1.2 * k * Math.sin(phase * .45) ** 2; drop.rotation.z = .06 * Math.sin(t * 1.3) + .2 * k * Math.sin(phase * .9); };
  });

  // Back the way he came: the door of the tummy.
  prop('door', 'Tummy door', 'gate', 3, 3, object => {
    mesh(new THREE.CircleGeometry(2.6, 30), new THREE.MeshBasicMaterial({ color: 0xffc46a }), 0, 2.6, -.2, 1, 1, 1, object);
    mesh(new THREE.TorusGeometry(2.7, .65, 10, 36), matte(0xf08a80), 0, 2.6, 0, 1, 1, 1, object);
    const bits = createInstances(THREE, object, 'Door bubbles', new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhongMaterial({ color: 0xfff0b0, specular: 0xffffff, shininess: 90 }), 14);
    return (k, t) => { for (let i = 0; i < 14; i++) { const u = (t * .4 + chance(i)) % 1, a = i * 2.39996; bits.put(i, [Math.sin(a) * 1.7 * chance(i + 8), 1 + 3.4 * u, .2 + .8 * u], .0001 + (.1 + .2 * k) * Math.sin(Math.PI * u)); } };
  });
  const hero = P.peel;
  return Object.assign(set, {
    /** The peel comes away from Pipo at (0, 0) and hops to its place: `k` 0..1, hidden until it starts. */
    part(k) {
      peel.visible = k > 0; const hop = Math.abs(Math.sin(k * Math.PI * 3)) * .7 * (1 - k);
      peel.position.set(hero[0] * k, hop, -1 * (1 - k) * Math.min(1, k * 4) + hero[1] * k);
      peel.scale.setScalar(.3 + .7 * Math.min(1, k * 3));
    },
  });
}
