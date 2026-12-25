import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, createPropSet, shapesOf } from './props.js';

// Who and what can be tapped on the slide of scene 3. Inside the camera's ring (7.9 in
// portrait) nothing stands on the floor.
export const SLIDE_PLACES = Object.freeze({
  flap: Object.freeze([-6.4, 15.6]), squeezy: Object.freeze([0, -13]), heart: Object.freeze([8.9, -7.5]), lungs: Object.freeze([-8.9, -7.5]),
  lamps: Object.freeze([-9.3, 2.5]), drop: Object.freeze([9.2, -.8]), bubble: Object.freeze([9.1, 6.5]), crumbs: Object.freeze([-8.9, 8.5]), gate: Object.freeze([0, -18.4]),
});
/** What the camera must clear: the flat slide, and the walls outside it. */
export const slideGround = (x, z) => (Math.hypot(x, z) > 8.8 ? 5 : .15);

export function createSlideFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = SLIDE_PLACES, set = createPropSet(THREE, scene, sound);
  const WHITE = 0xffffff, INK = 0x3a2430;
  const face = (ball, y, z, r, wide = .4) => { for (const s of [-1, 1]) { ball(INK, s * wide, y, z, r, r * 1.3, r * .5); ball(WHITE, s * wide - r * .3, y + r * .45, z + r * .4, r * .35, r * .35, r * .2); ball(0xffb0b8, s * wide * 1.75, y - r * 1.8, z - .04, r * 1.1, r * .7, r * .3); } };
  const smile = (parent, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .17, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, y, z, 1, 1, 1, parent);
  /** Yaw that turns a thing at [x, z] to the middle of the slide. */
  const inward = ([x, z]) => Math.atan2(-x, -z * .35);

  // The flap (epiglottis) that shuts the windpipe while food goes by.
  let shut = 1;
  set.prop('flap', 'Windpipe flap', P.flap, Math.PI, { y: 3.4, radius: 2.3 }, 'flap', object => {
    const hinge = addGroup(THREE, object, 'Flap hinge', 0, 5.3, .3), { ball } = own(hinge); ball(0xff9aaa, 0, -2.3, 0, 2.05, 2.4, .35); face(ball, -1.9, .36, .2, .55); smile(hinge, -2.5, .4, .28);
    return (k, t, phase) => { hinge.rotation.x = -(1 - shut) * 1.25 - .5 * k * Math.sin(phase * .7) ** 2 - .03 * Math.sin(t * 1.3); };
  });

  // Squeezy, one ring muscle with a face: it hugs tight and lets go.
  set.prop('squeezy', 'Squeezy ring', P.squeezy, 0, { y: 4.6, radius: 2.4 }, 'squeeze', object => {
    const ring = addGroup(THREE, object, 'Squeezy body'), { ball } = own(ring); mesh(new THREE.TorusGeometry(4.6, .85, 10, 32, Math.PI), matte(0xf2768e), 0, 0, 0, 1, 1.05, 1, ring); ball(0xf2768e, 0, 5, .1, 1.7, 1.25, 1); face(ball, 5.2, 1.08, .24, .6); smile(ring, 4.6, 1.15, .34);
    return (k, t, phase) => { const s = .03 * Math.sin(t * 1.8) + .22 * k * Math.sin(phase * .6) ** 2; ring.scale.set(1 - s, 1 + .5 * s, 1); };
  });

  // The neighbours behind the wall: the heart and the lungs.
  set.prop('heart', 'Heart next door', P.heart, inward(P.heart), { y: 3, radius: 1.9 }, 'thump', object => {
    const heart = addGroup(THREE, object, 'Beating heart', 0, 3, 0), { ball, cone } = own(heart); for (const s of [-1, 1]) ball(0xe8404e, s * .6, .45, 0, .85, .85, .6); cone(0xe8404e, 0, -.55, 0, 1.3, 1.7, 14).rotation.z = Math.PI; face(ball, .3, .68, .14, .32); smile(heart, -.15, .72, .2);
    return (k, t, phase) => { const beat = Math.max(0, Math.sin(t * 5)) ** 6 * .08 + .22 * k * Math.max(0, Math.sin(phase)) ** 2; heart.scale.setScalar(1 + beat); };
  });
  set.prop('lungs', 'Lungs next door', P.lungs, inward(P.lungs), { y: 3, radius: 2.1 }, 'breathe', object => {
    const lungs = addGroup(THREE, object, 'Breathing lungs', 0, 3, 0), { ball, pipe } = own(lungs); pipe(0xb8d8f0, 0, 1.5, 0, .28, .28, 1.5, 10); for (const s of [-1, 1]) ball(0xf8b4c4, s * .95, -.1, 0, .85, 1.45, .6); for (const s of [-1, 1]) { ball(INK, s * .9, .25, .6, .13, .17, .07); ball(WHITE, s * .86, .32, .66, .045); ball(0xff8098, s * 1.3, -.1, .55, .16, .1, .05); } smile(lungs, -.3, .66, .18);
    return (k, t, phase) => { const s = .05 * Math.sin(t * 1.4) + .18 * k * Math.sin(phase * .45) ** 2; lungs.scale.set(1 + s, 1 + .5 * s, 1 + s); };
  });

  // Little lamps on the wall.
  set.prop('lamps', 'Wall lamps', P.lamps, inward(P.lamps), { y: 2.6, radius: 2 }, 'lamps', object => {
    const { ball } = own(object), glass = [0xffe58a, 0x9ce8ff, 0xc8f59a].map(tint => new THREE.MeshPhongMaterial({ color: tint, emissive: tint, emissiveIntensity: .35 }));
    const bulbs = [[-1.3, 2.2], [0, 3.5], [1.3, 2.4]].map(([x, y], i) => { ball(0xd05a72, x, y - .75, 0, .3, .25, .3); const bulb = addGroup(THREE, object, 'Lamp bulb', x, y, 0); mesh(kit.round, glass[i], 0, 0, 0, .65, .7, .65, bulb); const lamp = own(bulb); face(lamp.ball, .05, .62, .09, .2); smile(bulb, -.16, .66, .12); return bulb; });
    return (k, t, phase) => bulbs.forEach((bulb, i) => { glass[i].emissiveIntensity = .32 + .1 * Math.sin(t * 2 + i * 2) + .55 * k * Math.sin(phase * .6 - i * 1.3) ** 2; bulb.scale.setScalar(1 + .18 * k * Math.sin(phase * .6 - i * 1.3) ** 2); });
  });

  // A drop of saliva that keeps the slide slippery.
  set.prop('drop', 'Slippery drop', P.drop, inward(P.drop), { y: 1.3, radius: 1.7 }, 'drip', object => {
    const drop = addGroup(THREE, object, 'Drop body'), { ball } = own(drop), water = new THREE.MeshPhongMaterial({ color: 0x8edcff, specular: 0xffffff, shininess: 90, transparent: true, opacity: .88 });
    mesh(new THREE.LatheGeometry([[.001, 0], [.6, .08], [.95, .55], [.9, 1.1], [.55, 1.75], [.2, 2.3], [.001, 2.55]].map(p => new THREE.Vector2(...p)), 18), water, 0, 0, 0, 1, 1, 1, drop).name = 'Water'; face(ball, 1.05, .9, .13, .3); smile(drop, .7, .96, .18);
    return (k, t, phase) => { drop.position.y = .9 * k * Math.sin(phase * .5) ** 2; drop.scale.y = 1 + .04 * Math.sin(t * 2) - .12 * k * Math.cos(phase); };
  });

  // A bubble of air that was swallowed with the apple.
  set.prop('bubble', 'Air bubble', P.bubble, inward(P.bubble), { y: 2.2, radius: 1.7 }, 'bubble', object => {
    const bubble = addGroup(THREE, object, 'Bubble body', 0, 2.2, 0), { ball } = own(bubble);
    mesh(new THREE.SphereGeometry(1.15, 20, 14), new THREE.MeshPhongMaterial({ color: 0xe8fbff, specular: 0xffffff, shininess: 120, transparent: true, opacity: .45, depthWrite: false }), 0, 0, 0, 1, 1, 1, bubble).name = 'Skin'; face(ball, .05, 1.05, .12, .3); smile(bubble, -.3, 1.1, .17); ball(WHITE, -.5, .6, .85, .16, .24, .06);
    return (k, t, phase) => { bubble.position.y = 2.2 + .25 * Math.sin(t * 1.2) + 1.3 * k * Math.sin(phase * .4) ** 2; bubble.scale.set(1 + .12 * k * Math.sin(phase), 1 - .12 * k * Math.sin(phase), 1); };
  });

  // Crumbs of the same apple, waiting their turn.
  set.prop('crumbs', 'Crumb pals', P.crumbs, inward(P.crumbs), { y: 1, radius: 1.8 }, 'juggle', object => {
    const pals = [[0, .2, 1], [-1.15, -.2, .75], [1.1, -.1, .8]].map(([x, z, s], i) => { const one = addGroup(THREE, object, 'Crumb pal', x, 0, z), { ball } = own(one); one.scale.setScalar(s); mesh(kit.facet, matte(i === 1 ? 0xe5322d : 0xfff0c4), 0, .8, 0, .85, .75, .7, one); face(ball, .95, .68, .11, .25); smile(one, .66, .72, .15); return { one, i }; });
    return (k, t, phase) => { for (const { one, i } of pals) { one.position.y = 1.1 * k * Math.sin(phase * .5 + i * 1.1) ** 2; one.rotation.z = .08 * Math.sin(t * 1.3 + i); } };
  });

  // The gate to the tummy opens its petals.
  let open = 0;
  set.prop('gate', 'Tummy gate', P.gate, 0, { y: 3, radius: 3.4 }, 'gate', object => {
    mesh(new THREE.CircleGeometry(3.3, 30), new THREE.MeshBasicMaterial({ color: 0xffc46a }), 0, 3, -.3, 1, 1, 1, object);
    mesh(new THREE.TorusGeometry(3.45, .6, 8, 40), matte(0xf59a98), 0, 3, 0, 1, 1, 1, object);
    const petals = Array.from({ length: 6 }, (_, i) => { const turn = addGroup(THREE, object, 'Gate turn', 0, 3, .05 + .02 * i), petal = addGroup(THREE, turn, 'Gate petal'); turn.rotation.z = i / 6 * TAU; mesh(new THREE.CircleGeometry(3.3, 8, -.56, 1.12), matte(i % 2 ? 0xe8788a : 0xd9607a), 0, 0, 0, 1, 1, 1, petal); return petal; });
    const bits = createInstances(THREE, object, 'Tummy bubbles', new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhongMaterial({ color: 0xfff0b0, specular: 0xffffff, shininess: 90 }), 14);
    return (k, t) => {
      const wide = Math.max(open, k);
      for (const petal of petals) petal.position.x = 2.3 * wide;
      for (let i = 0; i < 14; i++) { const u = (t * .45 + chance(i)) % 1, a = i * 2.39996; bits.put(i, [Math.sin(a) * 2 * chance(i + 8), 1 + 4 * u, .2 + .8 * u], .0001 + .2 * wide * Math.sin(Math.PI * u)); }
    };
  });
  return Object.assign(set, {
    /** The scene's part: the flap (0 up, 1 shut) and the gate (0 shut, 1 open). */
    hold(flap, gate) { shut = flap; open = gate; },
  });
}
