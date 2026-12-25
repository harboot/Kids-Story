import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, createPropSet, shapesOf } from './props.js';

// Who and what can be tapped in the tummy of scene 4. Inside the camera's ring (7.9 in
// portrait) there is only juice.
export const STOMACH_PLACES = Object.freeze({
  inlet: Object.freeze([0, 11.4]), gate: Object.freeze([0, -11.6]), bread: Object.freeze([-9.4, -3]), carrot: Object.freeze([9.5, -2]),
  rice: Object.freeze([9, 4.2]), choppers: Object.freeze([-8.8, 4.8]), blanket: Object.freeze([-6.6, -8.4]), bubbles: Object.freeze([6.8, -7.8]),
});
/** What the camera must clear: the juice, and the friends outside it. */
export const stomachGround = (x, z) => (Math.hypot(x, z) > 8.8 ? 5 : .4);

export function createStomachFriends(THREE, scene, kit, stomach, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = STOMACH_PLACES, set = createPropSet(THREE, scene, sound);
  const WHITE = 0xffffff, INK = 0x3a2430;
  const face = (ball, y, z, r, wide = .4) => { for (const s of [-1, 1]) { ball(INK, s * wide, y, z, r, r * 1.3, r * .5); ball(WHITE, s * wide - r * .3, y + r * .45, z + r * .4, r * .35, r * .35, r * .2); ball(0xffa8a0, s * wide * 1.75, y - r * 1.8, z - .04, r * 1.1, r * .7, r * .3); } };
  const smile = (parent, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .17, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, y, z, 1, 1, 1, parent);
  const inward = ([x, z]) => Math.atan2(-x, -z);
  /** How high a floater at [x, z] rides. */
  const float = (object, [x, z]) => { object.position.y = stomach.at(x, z); };
  const floater = (id, name, cue, radius, y, build) => set.prop(id, name, P[id], inward(P[id]), { y, radius }, cue, object => {
    const body = addGroup(THREE, object, `${name} body`), move = build(body, own(body));
    return (k, t, phase) => { float(object, P[id]); move(k, t, phase); };
  });

  floater('bread', 'Bread raft', 'boing', 2, 1.2, (body, { box, ball }) => { // a crust of bread, riding like a raft
    box(0xd89048, 0, .45, 0, 2.6, 1.1, 1.1); box(0xfae0ac, 0, .5, .12, 2.2, .85, 1); for (const s of [-1, 1]) ball(0xd89048, s * .65, 1, 0, .75, .55, .55); face(ball, .7, .66, .13, .34); smile(body, .42, .68, .18);
    return (k, t, phase) => { body.rotation.z = .08 * Math.sin(t * 1.4) + .25 * k * Math.sin(phase * .7); body.position.y = .5 * k * Math.sin(phase * .4) ** 2; };
  });
  floater('carrot', 'Carrot cube', 'wiggle', 1.8, 1.1, (body, { box, ball }) => {
    box(0xff8a2a, 0, .7, 0, 1.6, 1.5, 1.4); box(0xffa850, 0, 1.46, 0, 1.2, .08, 1); face(ball, 1, .73, .13, .32); smile(body, .68, .75, .18);
    return (k, t, phase) => { body.rotation.set(.06 * Math.sin(t), TAU * .08 * k * Math.sin(phase * .5), .06 * Math.sin(t * 1.3)); body.position.y = .9 * k * Math.sin(phase * .45) ** 2; };
  });
  floater('rice', 'Rice grains', 'juggle', 2, 1, (body) => { // three grains from the rice field
    const grains = [[0, .2, 1], [-1.2, -.2, .8], [1.15, -.1, .85]].map(([x, z, s], i) => { const one = addGroup(THREE, body, 'Rice grain', x, 0, z), { ball } = own(one); one.scale.setScalar(s); ball(0xfffaf0, 0, .8, 0, .55, .95, .5); face(ball, 1.05, .46, .09, .18); smile(one, .8, .5, .12); return { one, i }; });
    return (k, t, phase) => { for (const { one, i } of grains) { one.position.y = 1.1 * k * Math.sin(phase * .5 + i * 1.1) ** 2; one.rotation.z = .1 * Math.sin(t * 1.5 + i); } };
  });
  floater('choppers', 'Snip-snip helpers', 'snip', 2.1, 1.3, (body) => { // enzymes: tiny helpers that cut food into small pieces
    const helpers = [[-.9, .1, 0x8a6ae0], [.9, 0, 0x4ab8a0]].map(([x, z, tint], i) => { const one = addGroup(THREE, body, 'Helper', x, .2, z), { ball } = own(one); ball(tint, 0, .75, 0, .62, .72, .55); face(ball, .95, .5, .11, .22); smile(one, .66, .55, .13);
      const blades = [-1, 1].map(s => { const blade = addGroup(THREE, one, 'Helper claw', s * .2, 1.4, 0); mesh(new THREE.ConeGeometry(.16, .8, 8), matte(tint), 0, .35, 0, 1, 1, 1, blade); return { blade, s }; }); return { one, blades, i }; });
    return (k, t, phase) => { for (const { one, blades, i } of helpers) { one.position.y = .2 + .12 * Math.sin(t * 2 + i * 2) + .5 * k * Math.sin(phase * .5 + i) ** 2; for (const { blade, s } of blades) blade.rotation.z = -s * (.25 + .12 * Math.sin(t * 2.4 + i) + .3 * k * Math.sin(phase * 1.1 + i)); } };
  });

  // The slime blanket keeps the wall of the tummy safe from its own juice.
  set.prop('blanket', 'Slime blanket', P.blanket, inward(P.blanket), { y: 2.6, radius: 2.3 }, 'blanket', object => {
    const slime = addGroup(THREE, object, 'Blanket body', 0, 2.6, 0), { ball } = own(slime), goo = new THREE.MeshPhongMaterial({ color: 0xb8f0d8, specular: 0xffffff, shininess: 100, transparent: true, opacity: .86 });
    for (const [x, y, a, b] of [[0, 0, 1.8, 1.7], [-1.3, -.7, 1, 1], [1.3, -.6, 1.05, 1.1], [-.7, -1.6, .7, 1], [.8, -1.7, .65, .9]]) mesh(kit.round, goo, x, y, 0, a, b, .5, slime);
    face(ball, .25, .52, .17, .52); smile(slime, -.3, .55, .26);
    return (k, t, phase) => { const s = .03 * Math.sin(t * 1.3) + .14 * k * Math.sin(phase * .55); slime.scale.set(1 + s, 1 - s, 1); };
  });

  // Gas bubbles: when they are let out, one burps.
  set.prop('bubbles', 'Burp bubbles', P.bubbles, inward(P.bubbles), { y: 2, radius: 1.9 }, 'burp', object => {
    const skin = new THREE.MeshPhongMaterial({ color: 0xfff4d0, specular: 0xffffff, shininess: 120, transparent: true, opacity: .6, depthWrite: false });
    const balls = [[0, 1.6, 1.05], [-1.2, .9, .65], [1.15, 1, .7]].map(([x, y, r], i) => { const one = addGroup(THREE, object, 'Burp bubble', x, y, 0), { ball } = own(one); mesh(new THREE.SphereGeometry(r, 18, 12), skin, 0, 0, 0, 1, 1, 1, one).name = 'Skin'; face(ball, .05, r * .92, r * .11, r * .28); smile(one, -r * .24, r * .96, r * .16); return { one, y, i }; });
    return (k, t, phase) => { for (const { one, y, i } of balls) one.position.y = y + .15 * Math.sin(t * 1.3 + i * 2) + 2 * k * Math.sin(phase * .4 + i * .7) ** 2; };
  });

  // Where the apple came in: the end of the food pipe, dripping.
  set.prop('inlet', 'Food pipe', P.inlet, Math.PI, { y: 6.2, radius: 2.4 }, 'drip', object => {
    mesh(new THREE.CircleGeometry(1.9, 26), matte(0x7a2a40), 0, 6.4, 0, 1, 1, 1, object);
    const lips = addGroup(THREE, object, 'Food pipe mouth', 0, 6.4, .2); mesh(new THREE.TorusGeometry(2, .65, 10, 30), matte(0xf59a98), 0, 0, 0, 1, 1, 1, lips);
    const drops = createInstances(THREE, object, 'Inlet drops', new THREE.SphereGeometry(1, 8, 6).scale(.8, 1.2, .8), new THREE.MeshPhongMaterial({ color: 0xbfeaff, specular: 0xffffff, shininess: 90 }), 10);
    return (k, t, phase) => { const s = .02 * Math.sin(t * 1.2) + .14 * k * Math.sin(phase * .8); lips.scale.set(1 + s, 1 - s, 1); for (let i = 0; i < 10; i++) { const u = (t * .55 + chance(i)) % 1; drops.put(i, [(chance(i + 3) - .5) * 2.2, 4.9 - 4.8 * u * u, .5 + .6 * u], .0001 + (.08 + .14 * k) * Math.sin(Math.PI * u)); } };
  });

  // The gate to the small intestine opens a little at a time.
  let open = 0;
  set.prop('gate', 'Way out', P.gate, 0, { y: 2.6, radius: 3 }, 'gate', object => {
    mesh(new THREE.CircleGeometry(2.7, 30), new THREE.MeshBasicMaterial({ color: 0xffb0c8 }), 0, 2.4, -.2, 1, 1, 1, object);
    mesh(new THREE.TorusGeometry(2.8, .65, 10, 36), matte(0xd9607a), 0, 2.4, 0, 1, 1, 1, object);
    const petals = Array.from({ length: 6 }, (_, i) => { const turn = addGroup(THREE, object, 'Way out turn', 0, 2.4, .05 + .02 * i), petal = addGroup(THREE, turn, 'Way out petal'); turn.rotation.z = i / 6 * TAU; mesh(new THREE.CircleGeometry(2.7, 8, -.56, 1.12), matte(i % 2 ? 0xf08a80 : 0xe57670), 0, 0, 0, 1, 1, 1, petal); return petal; });
    return (k) => { const wide = Math.max(open, k); for (const petal of petals) petal.position.x = 1.8 * wide; };
  });
  return Object.assign(set, {
    /** The scene's part: the gate, 0 shut to 1 open. */
    hold(gate) { open = gate; },
  });
}
