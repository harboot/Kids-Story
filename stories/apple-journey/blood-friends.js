import { addGroup } from '../../core/geometry.js';
import { cellGeometry } from './blood.js';
import { TAU, chance, createInstances, createPropSet, shapesOf } from './props.js';

// Who and what can be tapped on the river of scene 6. Inside the camera's ring (7.9 in
// portrait) nothing tall stands.
export const BLOOD_PLACES = Object.freeze({
  guard: Object.freeze([-9.2, -4]), oxygen: Object.freeze([9.3, -3.4]), platelets: Object.freeze([-9.3, 4.6]), germ: Object.freeze([-7, -8.4]),
  liver: Object.freeze([9.4, 3.6]), parcels: Object.freeze([7, 8.2]), heart: Object.freeze([0, -16]), window: Object.freeze([-9.8, .4]),
});
/** What the camera must clear: the river with the boat on it, and the friends by the wall. */
export const bloodGround = (x, z) => (Math.hypot(x, z) > 8.8 ? 6 : .45);

export function createBloodFriends(THREE, scene, kit, river, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = BLOOD_PLACES, set = createPropSet(THREE, scene, sound);
  const WHITE = 0xffffff, INK = 0x3a2430;
  const face = (ball, y, z, r, wide = .4) => { for (const s of [-1, 1]) { ball(INK, s * wide, y, z, r, r * 1.3, r * .5); ball(WHITE, s * wide - r * .3, y + r * .45, z + r * .4, r * .35, r * .35, r * .2); ball(0xffa8a0, s * wide * 1.75, y - r * 1.8, z - .04, r * 1.1, r * .7, r * .3); } };
  const smile = (parent, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .17, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, y, z, 1, 1, 1, parent);
  const inward = ([x, z]) => Math.atan2(-x, -z * .4);
  const prop = (id, name, cue, y, radius, build, yaw = inward(P[id])) => set.prop(id, name, P[id], yaw, { y, radius }, cue, object => build(object, own(object)));
  const afloat = (id, object) => { object.position.y = river.at(...P[id]); };

  // A white blood cell keeps watch for germs.
  prop('guard', 'White cell guard', 'guard', 1.7, 2.2, object => {
    const body = addGroup(THREE, object, 'Guard body'), { ball, cone, pipe } = own(body);
    for (const [x, y, z, r] of [[0, 1.45, 0, 1.35], [-.8, 1, -.1, .75], [.8, 1.05, -.1, .75], [0, 2.4, -.2, .7]]) ball(0xf4f4ff, x, y, z, r);
    face(ball, 1.65, 1.3, .16, .4); smile(body, 1.15, 1.32, .22); ball(0x4a7ad8, 0, 2.9, 0, .75, .38, .75); cone(0xffd23a, 0, 3.35, 0, .2, .4, 8);
    const arm = addGroup(THREE, body, 'Guard arm', 1.35, 1.3, .3), hand = own(arm); hand.pipe(0xf4f4ff, .2, .35, 0, .16, .16, .8, 8).rotation.z = -.5; hand.pipe(0xc89a5a, .42, .95, 0, .08, .08, 1.2, 8); hand.cone(0xffd23a, .42, 1.75, 0, .26, .5, 8);
    return (k, t, phase) => { afloat('guard', object); body.rotation.z = .05 * Math.sin(t * 1.3); arm.rotation.z = -.15 * Math.sin(t * 1.8) - .5 * k * Math.sin(phase * .8) ** 2; body.position.y = .6 * k * Math.sin(phase * .45) ** 2; };
  });

  // Red cells bring the oxygen to where it is needed.
  prop('oxygen', 'Oxygen carriers', 'bubble', 1.4, 2.1, object => {
    const skin = new THREE.MeshPhongMaterial({ color: 0xd8323c, specular: 0x6a4040, shininess: 40 }), air = new THREE.MeshPhongMaterial({ color: 0xbfeaff, specular: 0xffffff, shininess: 100, transparent: true, opacity: .8 });
    const pals = [[-.9, .1], [.95, -.1]].map(([x, z], i) => { const one = addGroup(THREE, object, 'Carrier', x, .9, z), { ball } = own(one); mesh(cellGeometry(THREE), skin, 0, 0, 0, 1, 1.1, 1, one).rotation.x = Math.PI / 2; face(ball, .15, .34, .11, .28); smile(one, -.18, .36, .15);
      const bubble = addGroup(THREE, one, 'Oxygen', 0, 1.45, 0), air1 = own(bubble); mesh(new THREE.SphereGeometry(.42, 14, 10), air, 0, 0, 0, 1, 1, 1, bubble).name = 'Gas'; air1.ball(WHITE, -.14, .14, .34, .08); return { one, bubble, i }; });
    return (k, t, phase) => { afloat('oxygen', object); for (const { one, bubble, i } of pals) { one.position.y = .9 + .12 * Math.sin(t * 1.6 + i * 2) + .5 * k * Math.sin(phase * .5 + i) ** 2; bubble.position.y = 1.45 + .12 * Math.sin(t * 2.3 + i) + .9 * k * Math.sin(phase * .4 + i * 1.4) ** 2; } };
  });

  // Platelets: tiny ones that close a scratch.
  prop('platelets', 'Platelet pals', 'juggle', 1.2, 2, object => {
    const pals = [[0, .2, 1], [-1.2, -.2, .8], [1.15, -.1, .85]].map(([x, z, s], i) => { const one = addGroup(THREE, object, 'Platelet', x, 0, z), { ball } = own(one); one.scale.setScalar(s); ball(0xffd86a, 0, .9, 0, .75, .65, .45); face(ball, 1, .45, .09, .22); smile(one, .72, .48, .13); return { one, i }; });
    return (k, t, phase) => { afloat('platelets', object); for (const { one, i } of pals) { one.position.y = .1 * Math.sin(t * 2 + i * 2) + 1.1 * k * Math.sin(phase * .5 + i * 1.1) ** 2; one.rotation.z = .1 * Math.sin(t * 1.4 + i); } };
  });

  // A grumpy little germ, which the guard does not let through.
  prop('germ', 'Little germ', 'bug', 1.5, 1.8, object => {
    const germ = addGroup(THREE, object, 'Germ body', 0, 1.3, 0), { ball, cone } = own(germ); ball(0x8ac04a, 0, 0, 0, .85); face(ball, .15, .8, .12, .28);
    mesh(new THREE.TorusGeometry(.18, .035, 6, 14, Math.PI), matte(INK), 0, -.45, .78, 1, 1, 1, germ);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, spike = cone(0x6a9a38, Math.sin(a) * 1.05, Math.cos(a) * 1.05, -.1, .17, .45, 6); spike.rotation.z = -a; }
    return (k, t, phase) => { afloat('germ', object); germ.scale.setScalar(1 - .35 * k + .04 * Math.sin(t * 3)); germ.rotation.z = .15 * Math.sin(t) + .5 * k * Math.sin(phase); };
  });

  // The liver: the blood from the intestine passes it first, and it stores sugar.
  prop('liver', 'Liver', 'warm', 3, 2.4, object => {
    const body = addGroup(THREE, object, 'Liver body', 0, 3, 0), { ball } = own(body); ball(0x9c4a3c, -.45, .1, 0, 1.75, 1.3, .65); ball(0x9c4a3c, 1.1, .35, 0, 1.05, .8, .55); face(ball, .3, .68, .16, .5); smile(body, -.25, .7, .26);
    return (k, t, phase) => { const s = .02 * Math.sin(t * 1.5) + .15 * k * Math.sin(phase * .55) ** 2; body.scale.set(1 + s, 1 + s, 1); body.rotation.z = .1 * k * Math.sin(phase * .7); };
  });

  // Parcels of food, travelling the same way.
  prop('parcels', 'Food parcels', 'sparkle', 1.3, 1.8, object => {
    const boxes = [[-.8, 0, 0xffd83a], [.5, .2, 0xff9a2a], [.1, -.6, 0x9ee04a]].map(([x, z, tint], i) => { const one = addGroup(THREE, object, 'Parcel', x, .7, z), { box, ball } = own(one); box(tint, 0, 0, 0, .9, .9, .9); box(WHITE, 0, .02, 0, .18, .94, .94); box(WHITE, 0, .02, 0, .94, .94, .18); ball(0xe8404e, 0, .56, 0, .22, .16, .22); return { one, i }; });
    return (k, t, phase) => { afloat('parcels', object); for (const { one, i } of boxes) { one.position.y = .7 + .14 * Math.sin(t * 1.7 + i * 2) + 1.2 * k * Math.sin(phase * .45 + i) ** 2; one.rotation.y = .4 * Math.sin(t * .7 + i) + k * Math.sin(phase * .4); } };
  });

  // Far ahead the heart is beating: the river goes there.
  prop('heart', 'The heart ahead', 'thump', 7.6, 3, object => {
    const heart = addGroup(THREE, object, 'Far heart', 0, 7.6, 0), { ball, cone } = own(heart); for (const s of [-1, 1]) ball(0xff5a68, s * 1.05, .75, 0, 1.45, 1.45, .9); cone(0xff5a68, 0, -.95, 0, 2.25, 2.9, 16).rotation.z = Math.PI; face(ball, .55, 1.1, .24, .55); smile(heart, -.2, 1.15, .36);
    return (k, t, phase) => { heart.scale.setScalar(1 + .08 * Math.max(0, Math.sin(t * 5)) ** 6 + .2 * k * Math.max(0, Math.sin(phase)) ** 2); };
  }, 0);

  // The place where Pipo came through from the intestine.
  prop('window', 'Way from the intestine', 'gate', 3.4, 2.4, object => {
    mesh(new THREE.CircleGeometry(1.9, 28), new THREE.MeshBasicMaterial({ color: 0xffc0b0 }), 0, 3.6, .2, 1, 1, 1, object);
    mesh(new THREE.TorusGeometry(2, .5, 10, 32), matte(0xf08a90), 0, 3.6, .2, 1, 1, 1, object);
    const fingers = [-1.1, 0, 1.1].map(x => { const one = addGroup(THREE, object, 'Window finger', x, 2, .4); mesh(new THREE.CapsuleGeometry(.32, 1.1, 4, 10), matte(0xff9aa4), 0, .75, 0, 1, 1, 1, one); return one; });
    const bits = createInstances(THREE, object, 'Window beads', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffd83a }), 12);
    return (k, t, phase) => { fingers.forEach((one, i) => { one.rotation.z = .12 * Math.sin(t * 1.4 + i * 2) + .35 * k * Math.sin(phase * .8 + i); }); for (let i = 0; i < 12; i++) { const u = (t * .45 + chance(i)) % 1; bits.put(i, [(chance(i + 6) - .5) * 2.6, 2.4 + 2.6 * chance(i + 12) - u, .4 + 1.4 * u], .0001 + (.1 + .14 * k) * Math.sin(Math.PI * u)); } };
  }, Math.PI / 2);
  return set;
}
