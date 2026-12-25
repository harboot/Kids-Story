import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, createPropSet, shapesOf } from './props.js';

// Who and what can be tapped in the brain of scene 8: the things a brain does. All of them
// stand outside the camera's ring (7.9 in portrait).
const at = (degrees, r = 10.2) => Object.freeze([+(r * Math.sin(degrees * Math.PI / 180)).toFixed(2), +(r * Math.cos(degrees * Math.PI / 180)).toFixed(2)]);
export const BRAIN_PLACES = Object.freeze({
  think: at(180), dream: at(-135), remember: at(135), see: at(90), hear: at(-90), move: at(45), learn: at(-45), sleep: at(0, 11),
});
/** What the camera must clear: the floor, and the friends round the edge. */
export const brainGround = (x, z) => (Math.hypot(x, z) > 8.8 ? 6 : .35);

export function createBrainFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = BRAIN_PLACES, set = createPropSet(THREE, scene, sound);
  const WHITE = 0xffffff, INK = 0x2a1a3a;
  const face = (ball, y, z, r, wide = .4) => { for (const s of [-1, 1]) { ball(INK, s * wide, y, z, r, r * 1.3, r * .5); ball(WHITE, s * wide - r * .3, y + r * .45, z + r * .4, r * .35, r * .35, r * .2); ball(0xff9ac0, s * wide * 1.75, y - r * 1.8, z - .04, r * 1.1, r * .7, r * .3); } };
  const smile = (parent, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .17, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, y, z, 1, 1, 1, parent);
  const glowing = color => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: .3 });
  /** A nerve cell with a face, and above it the thing it is good at. */
  const neuron = (id, name, cue, tint, gift) => set.prop(id, name, P[id], Math.atan2(-P[id][0], -P[id][1]), { y: 2.4, radius: 2.5 }, cue, object => {
    const body = addGroup(THREE, object, `${name} body`, 0, 1.5, 0), { ball } = own(body), skin = glowing(tint);
    mesh(kit.round, skin, 0, 0, 0, 1.15, 1.05, .85, body);
    for (let i = 0; i < 7; i++) { const a = -2.3 + i * .766, arm = mesh(new THREE.ConeGeometry(.2, 1.2, 7), skin, Math.sin(a) * 1.35, Math.cos(a) * 1.25, -.25, 1, 1, 1, body); arm.rotation.z = -a; ball(0xfff2a0, Math.sin(a) * 2, Math.cos(a) * 1.85, -.25, .15); }
    face(ball, .2, .84, .15, .36); smile(body, -.28, .86, .22);
    const thing = addGroup(THREE, object, `${name} gift`, 0, 4.4, 0), move = gift(thing, own(thing));
    return (k, t, phase, dt) => { skin.emissiveIntensity = .28 + .1 * Math.sin(t * 2) + .5 * k * Math.sin(phase * .9) ** 2; body.position.y = 1.5 + .1 * Math.sin(t * 1.4) + .4 * k * Math.sin(phase * .45) ** 2; body.rotation.z = .06 * Math.sin(t * 1.1) + .12 * k * Math.sin(phase * .7); thing.position.y = 4.4 + .15 * Math.sin(t * 1.8) + .5 * k * Math.sin(phase * .4) ** 2; move?.(k, t, phase, dt); };
  });

  neuron('think', 'Thinking cell', 'sparkle', 0xffa04a, (thing, { ball, pipe }) => { ball(0xfff09a, 0, .2, 0, .68); pipe(0xb8c0d0, 0, -.55, 0, .3, .25, .38, 12);
    return k => thing.scale.setScalar(1 + .35 * k); });
  neuron('dream', 'Dreaming cell', 'lamps', 0x7a8ae8, (thing, { ball }) => { for (const [x, y, r] of [[0, 0, .65], [-.62, -.1, .45], [.65, -.12, .48], [.2, .32, .45]]) ball(0xe8f0ff, x, y, 0, r, r, r * .6); ball(0xffe488, 1, .7, .1, .3); ball(0xfff6b0, -.95, .65, .1, .14);
    return (k, t) => { thing.rotation.z = .08 * Math.sin(t * .9) + .2 * k * Math.sin(t * 5); }; });
  neuron('remember', 'Remembering cell', 'spring', 0x4ac8a8, (thing, { box, ball, pipe }) => { box(0xfff6e0, 0, 0, 0, 1.5, 1.2, .14); box(0x9ae0ff, 0, .1, .08, 1.24, .78, .03); ball(0xe5322d, 0, 0, .12, .3, .28, .06); pipe(0x3f8f34, .06, .34, .12, .03, .04, .22, 6); box(0x7ac850, 0, -.22, .1, 1.24, .16, .03);
    return (k, t, phase) => { thing.rotation.y = .3 * Math.sin(t * .7) + TAU * .1 * k * Math.sin(phase * .5); }; });
  neuron('see', 'Seeing cell', 'hello', 0xf06a9a, (thing, { ball }) => { ball(WHITE, 0, 0, 0, .85, .6, .45); const iris = addGroup(THREE, thing, 'Iris', 0, 0, .42), eye = own(iris); eye.ball(0x4a8ae8, 0, 0, 0, .34, .34, .1); eye.ball(INK, 0, 0, .08, .17, .17, .06); eye.ball(WHITE, -.08, .1, .14, .06);
    return (k, t, phase) => { iris.position.x = .22 * Math.sin(t * .8) + .2 * k * Math.sin(phase * .6); thing.scale.y = 1 - .8 * k * Math.max(0, Math.sin(phase * .5)) ** 8; }; });
  neuron('hear', 'Hearing cell', 'tastes', 0xa86ae8, (thing) => { const notes = [-.7, .1, .85].map((x, i) => { const one = addGroup(THREE, thing, 'Note', x, 0, 0), { ball, box } = own(one); ball([0xfff09a, 0x9ae8ff, 0xff9ad8][i], 0, -.3, 0, .28, .22, .15); box([0xfff09a, 0x9ae8ff, 0xff9ad8][i], .22, .15, 0, .08, .9, .08); box([0xfff09a, 0x9ae8ff, 0xff9ad8][i], .38, .55, 0, .34, .14, .08); return { one, i }; });
    return (k, t, phase) => { for (const { one, i } of notes) one.position.y = .2 * Math.sin(t * 2.2 + i * 2) + .7 * k * Math.sin(phase * .6 + i) ** 2; }; });
  neuron('move', 'Moving cell', 'boing', 0x6ac84a, (thing, { ball }) => { ball(0xffffff, 0, 0, 0, .7); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ball(INK, Math.sin(a) * .55, Math.cos(a) * .55, .42, .14, .14, .06); } ball(INK, 0, 0, .68, .2, .2, .06);
    return (k, t, phase) => { thing.rotation.z = t * .4 + k * 3; thing.position.x = .6 * k * Math.sin(phase * .5); }; });
  neuron('learn', 'Learning cell', 'bubble', 0xe8c84a, (thing, { box }) => { const pages = [-1, 1].map(s => { const side = addGroup(THREE, thing, 'Page', 0, 0, 0), page = own(side); page.box(0xe5525d, s * .48, 0, -.06, .98, 1.1, .1); page.box(0xfffaf0, s * .46, 0, .03, .88, .98, .08); for (let i = 0; i < 3; i++) page.box(0x6a7aa8, s * .46, .25 - i * .25, .09, .6, .07, .02); return { side, s }; });
    return (k, t, phase) => { for (const { side, s } of pages) side.rotation.y = -s * (.25 + .08 * Math.sin(t * 1.5) + .5 * k * Math.sin(phase * .8) ** 2); }; });

  // A sleepy pillow: the brain tidies up while one sleeps.
  set.prop('sleep', 'Sleepy pillow', P.sleep, Math.PI, { y: 1.4, radius: 2 }, 'purr', object => {
    const pillow = addGroup(THREE, object, 'Pillow body', 0, 1.1, 0), { ball } = own(pillow); ball(0xf0e8ff, 0, 0, 0, 1.6, .95, .7); for (const s of [-1, 1]) { ball(0xf0e8ff, s * 1.35, .55, 0, .42, .38, .3); ball(0xf0e8ff, s * 1.35, -.55, 0, .42, .38, .3); mesh(new THREE.TorusGeometry(.2, .045, 6, 12, Math.PI).rotateZ(Math.PI), matte(INK), s * .45, .18, .72, 1, 1, 1, pillow); } smile(pillow, -.25, .72, .18);
    const bits = createInstances(THREE, object, 'Sleep bubbles', new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8e8ff }), 6);
    return (k, t) => { const s = 1 + .04 * Math.sin(t * 1.5); pillow.scale.set(s, 2 - s, 1); for (let i = 0; i < 6; i++) { const u = (t * .25 + i / 6 + chance(i) * .1) % 1; bits.put(i, [.8 + 1.2 * u, 2 + 2.4 * u, .4], .0001 + (.1 + .22 * u + .2 * k) * Math.sin(Math.PI * u)); } };
  });
  return set;
}
