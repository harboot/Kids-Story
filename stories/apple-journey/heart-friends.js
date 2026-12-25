import { addGroup } from '../../core/geometry.js';
import { cellGeometry } from './blood.js';
import { TAU, chance, createInstances, createPropSet, shapesOf } from './props.js';

// Who and what can be tapped in the heart of scene 7: the four doorways of its four rooms,
// and friends between them. Inside the camera's ring (7.9 in portrait) there is only the river.
const at = (degrees, r = 10) => Object.freeze([+(r * Math.sin(degrees * Math.PI / 180)).toFixed(2), +(r * Math.cos(degrees * Math.PI / 180)).toFixed(2)]);
export const HEART_PLACES = Object.freeze({
  'door-in': at(45), 'door-lungs': at(135), 'door-back': at(-135), 'door-out': at(180),
  drummer: at(-90, 9.6), muscle: at(90, 9.6), moon: at(-45, 10.4), stethoscope: at(0, 10.8),
});
/** What the camera must clear: the river, and the friends by the wall. */
export const heartGround = (x, z) => (Math.hypot(x, z) > 8.8 ? 6 : .45);

/** A double beat, "lub-dub", once every 1.2 seconds: 0..1. */
export const beatAt = t => { const u = ((t % 1.2) + 1.2) % 1.2, bump = (from, long) => (u > from && u < from + long ? Math.sin(Math.PI * (u - from) / long) ** 2 : 0); return Math.max(bump(.05, .3), .7 * bump(.42, .28)); };

export function createHeartFriends(THREE, scene, kit, river, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = HEART_PLACES, set = createPropSet(THREE, scene, sound);
  const WHITE = 0xffffff, INK = 0x3a2430;
  const face = (ball, y, z, r, wide = .4) => { for (const s of [-1, 1]) { ball(INK, s * wide, y, z, r, r * 1.3, r * .5); ball(WHITE, s * wide - r * .3, y + r * .45, z + r * .4, r * .35, r * .35, r * .2); ball(0xffa8a0, s * wide * 1.75, y - r * 1.8, z - .04, r * 1.1, r * .7, r * .3); } };
  const smile = (parent, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .17, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, y, z, 1, 1, 1, parent);
  const inward = ([x, z]) => Math.atan2(-x, -z);
  const prop = (id, name, cue, y, radius, build) => set.prop(id, name, P[id], inward(P[id]), { y, radius }, cue, object => build(object, own(object)));

  // Four doorways, each with a valve of two soft flaps. Blue ones carry tired blood, red ones fresh blood.
  let opening = 0;
  const door = (id, name, frame, deep, beat) => prop(id, name, 'valve', 3, 2.7, object => {
    // A red passage behind the flaps, darker the deeper it goes, with rings that run into it: the way on to
    // another part of the heart, not a window to the outside.
    const passage = new THREE.CylinderGeometry(2.4, 1.3, 1.1, 30, 5, true).rotateX(Math.PI / 2), along = passage.attributes.position, shades = [], near = new THREE.Color(deep), far = new THREE.Color(0x3a0612), shade = new THREE.Color();
    for (let i = 0; i < along.count; i++) { shade.copy(far).lerp(near, along.getZ(i) / 1.1 + .5); shades.push(shade.r, shade.g, shade.b); }
    passage.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
    mesh(passage, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }), 0, 2.6, -.55, 1, 1, 1, object).name = 'Passage';
    mesh(new THREE.CircleGeometry(1.3, 28), new THREE.MeshBasicMaterial({ color: 0x3a0612 }), 0, 2.6, -1.1, 1, 1, 1, object);
    const rings = createInstances(THREE, object, 'Passage rings', new THREE.TorusGeometry(1, .045, 6, 36), new THREE.MeshBasicMaterial({ color: 0xff8a86 }), 3);
    mesh(new THREE.TorusGeometry(2.5, .55, 10, 34), matte(frame), 0, 2.6, 0, 1, 1, 1, object);
    const flaps = [-1, 1].map(s => { const flap = addGroup(THREE, object, 'Valve flap', s * 2.35, 2.6, .1), skin = mesh(new THREE.CircleGeometry(2.35, 16, -Math.PI / 2, Math.PI), matte(0xf2909a), 0, 0, 0, 1, 1, 1, flap); if (s > 0) skin.rotation.y = Math.PI; skin.material.side = THREE.DoubleSide; return { flap, s }; });
    let time = 0;
    return (k, t, phase, dt) => { time += dt; const wide = Math.max(k, opening * beatAt(time + beat)); for (let i = 0; i < 3; i++) { const u = (time * (.35 + .25 * k) + i / 3) % 1, r = 2.3 - 1.05 * u; rings.put(i, [0, 2.6, -1.05 * u], [r, r, Math.max(.001, Math.min(1, 4 * u, 4 * (1 - u)))]); } for (const { flap, s } of flaps) flap.scale.x = 1 - .82 * wide; if (t === 0) time = 0; };
  });
  door('door-in', 'Door from the body', 0x4a6ac8, 0x9a2440, 0);
  door('door-lungs', 'Door to the lungs', 0x4a6ac8, 0x9a2440, .6);
  door('door-back', 'Door from the lungs', 0xe0404e, 0xd0383c, 0);
  door('door-out', 'Door to the body', 0xe0404e, 0xd0383c, .6);

  // The drummer keeps the beat.
  prop('drummer', 'Heart drummer', 'thump', 2, 2.3, object => {
    const body = addGroup(THREE, object, 'Drummer body'), { ball, cone, pipe } = own(body); for (const s of [-1, 1]) ball(0xf2505e, s * .5, 2.35, 0, .78, .75, .55); cone(0xf2505e, 0, 1.5, 0, 1.2, 1.3, 14).rotation.z = Math.PI; face(ball, 2.3, .58, .13, .32); smile(body, 1.85, .65, .2);
    pipe(0xd89a3c, 0, .55, .7, .85, .75, .8, 20); pipe(0xfff4dc, 0, .98, .7, .87, .87, .1, 20);
    const sticks = [-1, 1].map(s => { const arm = addGroup(THREE, body, 'Drum stick', s * 1.05, 1.75, .4), hand = own(arm); hand.pipe(0x8a5a32, -s * .28, -.3, .15, .06, .06, .9, 6).rotation.z = -s * .75; hand.ball(0xfff0c4, -s * .58, -.62, .18, .16); return { arm, s }; });
    let time = 0;
    return (k, t, phase, dt) => { time += dt; for (const { arm, s } of sticks) arm.rotation.x = -.22 * beatAt(time + (s > 0 ? .37 : 0)) - .6 * k * Math.sin(phase * .9 + (s > 0 ? Math.PI : 0)) ** 2; body.position.y = .08 * beatAt(time) + .5 * k * Math.sin(phase * .7) ** 2; if (t === 0) time = 0; };
  });

  // The heart is a muscle, a very strong one.
  prop('muscle', 'Strong muscle', 'boing', 2, 2.2, object => {
    const body = addGroup(THREE, object, 'Muscle body'), { ball } = own(body); ball(0xd8485a, 0, 1.7, 0, 1.05, 1.5, .75); face(ball, 2.2, .72, .15, .34); smile(body, 1.65, .76, .24);
    const arms = [-1, 1].map(s => { const arm = addGroup(THREE, body, 'Muscle arm', s * .95, 1.7, 0), hand = own(arm); hand.ball(0xd8485a, s * .55, 0, 0, .6, .34, .34); hand.ball(0xd8485a, s * 1.1, .5, 0, .3, .55, .3); const bulge = addGroup(THREE, arm, 'Bulge', s * .55, .12, 0); own(bulge).ball(0xe8606a, 0, 0, .1, .36, .3, .3); return { arm, bulge, s }; });
    return (k, t, phase) => { for (const { arm, bulge, s } of arms) { arm.rotation.z = s * (.06 * Math.sin(t * 1.6) + .3 * k * Math.sin(phase * .7)); bulge.scale.setScalar(1 + .9 * k * Math.sin(phase * .7) ** 2); } };
  });

  // Even at night, when one sleeps, the heart goes on.
  prop('moon', 'Sleepy moon', 'lamps', 4, 2.2, object => {
    const body = addGroup(THREE, object, 'Moon body', 0, 4, 0), { ball, cone } = own(body); ball(0xffe488, 0, 0, 0, 1.3, 1.3, .6);
    for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.2, .045, 6, 12, Math.PI).rotateZ(Math.PI), matte(INK), s * .45, .2, .62, 1, 1, 1, body); smile(body, -.3, .62, .2); cone(0x6a7ae0, .55, 1.35, 0, .6, 1.1, 12).rotation.z = -.45; ball(WHITE, .85, 1.85, 0, .2);
    const stars = createInstances(THREE, object, 'Dream stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6b0 }), 7);
    return (k, t) => { body.rotation.z = .08 * Math.sin(t * .8) + .25 * k * Math.sin(t * 5); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * .4; stars.put(i, [Math.sin(a) * (2 + .4 * k), 4 + Math.cos(a) * (2 + .4 * k), .2], .14 + .1 * Math.sin(t * 2.5 + i) ** 2 + .2 * k, [0, 0, t + i]); } };
  });

  // Somebody outside is listening.
  prop('stethoscope', 'Stethoscope', 'sparkle', 4, 2.2, object => {
    const body = addGroup(THREE, object, 'Listening body', 0, 4, 0), { ball, pipe } = own(body);
    pipe(0xc8d0dc, 0, 0, 0, 1.35, 1.35, .45, 26).rotation.x = Math.PI / 2; pipe(0x7a8aa8, 0, 0, .25, 1, 1, .1, 26).rotation.x = Math.PI / 2; face(ball, .15, .36, .13, .34); smile(body, -.3, .37, .2);
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 1.3, 0], [.8, 2.4, 0], [.2, 3.6, -.2], [1, 5, -.6]].map(p => new THREE.Vector3(...p))), 24, .2, 8), matte(0x3a4a6a), 0, 0, 0, 1, 1, 1, body);
    let time = 0;
    return (k, t, phase, dt) => { time += dt; body.scale.setScalar(1 + .06 * beatAt(time) + .14 * k * Math.sin(phase * .6) ** 2); body.rotation.z = .1 * k * Math.sin(phase * .5); if (t === 0) time = 0; };
  });

  // Red cells passing through, outside the middle, two by two.
  const cells = createInstances(THREE, scene, 'Heart cells', cellGeometry(THREE, 18), new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x6a4040, shininess: 40 }), 18);
  for (let i = 0; i < 18; i++) cells.color(i, [0xd8323c, 0xc4283a, 0xe84a46][i % 3]);
  let round = 0;
  return Object.assign(set, {
    /** The scene's part: the valves, 0 shut to 1 beating wide, and how far the cells have gone round. */
    hold(valves, run) {
      opening = valves; round = run;
      for (let i = 0; i < 18; i++) { const r = 3 + 5 * chance(i + 7), a = i * 2.39996 + round * (1.4 - r / 14), x = Math.sin(a) * r, z = Math.cos(a) * r; cells.put(i, [x, river.at(x, z) + .08, z], .35 + .3 * chance(i + 30), [.2 * Math.sin(round + i), a, .2 * Math.cos(round + i)]); }
    },
  });
}
