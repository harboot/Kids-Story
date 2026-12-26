import { addGroup } from '../../core/geometry.js';
import { createDome } from '../../core/outside.js';
import { smooth } from '../../core/story-timeline.js';
import { ROOM } from './bedroom.js';
import { QUILT } from './momo.js';
import { createCat } from './pets.js';
import { TAU, createInstances, createPropSet, lerp, shapesOf } from './props.js';

// What can be tapped in Kirana's room. Momo stands at 0, 0 on the rug; the camera only looks in
// through the open front, so things on the floor stay behind z = 2.6.
export const HOME_PLACES = Object.freeze({
  bed: Object.freeze([4.4, -3.2]), sun: Object.freeze([-5, -17]), rooster: Object.freeze([.2, -8.6]), clock: Object.freeze([-3.9, -5.3]), fish: Object.freeze([-2.35, -5.2]), cat: Object.freeze([-2.7, -3]),
  elephant: Object.freeze([-4.7, -1.9]), slippers: Object.freeze([3.4, -1.3]), plant: Object.freeze([6.4, -.3]), horse: Object.freeze([5.2, 1.4]), xylophone: Object.freeze([-3.6, 1.6]), books: Object.freeze([-6, .6]), cranes: Object.freeze([-3.4, -.4]),
});
/** The top of the mattress; the folded blanket lies at `quilt`. */
export const BED = Object.freeze({ top: .88, quilt: Object.freeze([3.6, .88, -3.2]), pillow: Object.freeze([5.7, 1.05, -3.2]) });
const BULK = [['bed', 2.4, 1.9], ['clock', .8, 2.2], ['fish', .7, 2.1], ['cat', .8, .9], ['elephant', 1, 1.8], ['slippers', .5, .4], ['plant', .9, 2.5], ['horse', 1.1, 1.9], ['xylophone', .9, .7], ['books', .8, .9]];
export const homeGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - HOME_PLACES[id][0], z - HOME_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.abs(x) > ROOM.half - .5 || z < ROOM.back + .8 ? ROOM.height : 0);
const INK = 0x33211c, WHITE = 0xfffaf0, WOOD = 0xc08a58, DARK = 0x8a5a38, RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, PINK = 0xff8fb4;

export function createBedroomFriends(THREE, scene, kit, { sound = () => {}, night = false } = {}) { // night: scene 10, with a moon and an owl
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = HOME_PLACES, set = createPropSet(THREE, scene, sound), flat = color => new THREE.MeshBasicMaterial({ color, fog: false });
  // Set by the scene: how high the sun is (0..1), the crowing rooster, somebody under the blanket
  // (0..1, and where), and whether the pillow is on the bed.
  const state = { sun: night ? 0 : 1, crow: 0, lump: 0, lumpAt: 0, pillow: true };
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(0xffffff, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };

  // The morning sky and the sunbeam on the floor follow the sun.
  const dawn = new THREE.Color(night ? 0x26306a : 0xff9a6a), day = new THREE.Color(0xa8e0ff), sky = createDome(THREE, scene, { below: 0xffffff, horizon: 0xffffff, above: 0xb8ccff, split: 14, name: 'Morning sky' });
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: night ? 0xc8d8ff : 0xfff0b0, transparent: true, opacity: .3, depthWrite: false })); beam.name = 'Sunbeam'; beam.position.set(-1.1, .062, -3.2); beam.scale.set(4, 1, 3.6); scene.add(beam);
  const clouds = [[-6, 6.4, 1.1], [2.4, 7.4, .9], [7, 5.4, 1.2]].map(([x, y, size]) => { const one = addGroup(THREE, scene, 'Sky cloud', x, y, -16.5); for (const [d, up, r] of [[-1, 0, .7], [0, .25, 1], [1, 0, .75]]) mesh(kit.round, flat(night ? 0x56649c : 0xfff4ec), d * size, up * size, 0, r * size, r * .6 * size, .1, one); return { one, x }; });

  if (night) {
    // A sleepy crescent moon with stars round it.
    set.prop('moon', 'Moon', P.sun, 0, { y: 3.6, radius: 1.9 }, 'shine', object => {
      const moon = addGroup(THREE, object, 'Moon face', 0, 3.6, 0), glow = flat(0xfff0b8), dark = flat(0x8a7a4a), stars = addGroup(THREE, object, 'Moon stars', 0, 3.6, -.1);
      mesh(new THREE.CircleGeometry(1.1, 32), glow, 0, 0, 0, 1, 1, 1, moon); mesh(new THREE.CircleGeometry(.9, 32), flat(0x26306a), .55, .3, .01, 1, 1, 1, moon); mesh(new THREE.TorusGeometry(.14, .03, 6, 14, Math.PI).rotateZ(Math.PI), dark, -.55, .05, .02, 1, 1, 1, moon); mesh(new THREE.CircleGeometry(.12, 14), flat(0xffc88a), -.62, -.28, .02, 1, .7, 1, moon);
      const twinkle = [[-2.4, .9], [-1.7, -1.3], [1.9, 1.1], [2.6, -.6], [.9, 2], [-.6, 1.9], [3.4, 1.7]].map(([x, y]) => { const star = addGroup(THREE, stars, 'Night star', x, y, 0); mesh(new THREE.OctahedronGeometry(.17, 0), flat(0xfff6d0), 0, 0, 0, 1, 1.3, .4, star); return star; });
      return (k, t, phase) => { moon.rotation.z = .1 * Math.sin(t * .5) + .25 * k * Math.sin(phase * .4); moon.scale.setScalar(1 + .2 * k); beam.material.opacity = .14 + .2 * k; sky.material.color.copy(dawn); twinkle.forEach((star, i) => { star.scale.setScalar(.8 + .25 * Math.sin(t * 2.2 + i * 1.7) + .7 * k * Math.sin(phase * .6 + i) ** 2); }); };
    });
    // An owl on the fence, who is awake when everyone else is not.
    set.prop('owl', 'Night owl', P.rooster, 0, { y: 2.45, radius: .9 }, 'hoot', object => {
      const bird = addGroup(THREE, object, 'Owl body', 0, 1.85, .05), { ball, cone, pipe } = own(bird); ball(0x8a6a58, 0, .45, 0, .36, .44, .32); ball(0xe8d8c0, 0, .36, .18, .25, .3, .2); for (const s of [-1, 1]) { cone(0x8a6a58, s * .22, .98, 0, .09, .2, 5); ball(WHITE, s * .14, .7, .26, .13, .13, .06); pipe(GOLD, s * .12, .02, .05, .03, .03, .14, 5); }
      const eyelids = [-1, 1].map(s => { const eye = addGroup(THREE, bird, 'Owl eye', s * .14, .7, .33); own(eye).ball(INK, 0, 0, 0, .065, .065, .03); own(eye).ball(WHITE, -.02, .025, .03, .02); return eye; }); cone(GOLD, 0, .58, .34, .05, .12, 5).rotation.x = Math.PI;
      const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Owl wing', s * .32, .62, 0); own(wing).ball(0x6a4c3c, s * .04, -.2, 0, .08, .26, .24); return { wing, s }; });
      return (k, t, phase) => { bird.position.y = 1.85 + .2 * k * Math.sin(phase * .6) ** 2; bird.rotation.z = .12 * k * Math.sin(phase * .5); for (const { wing, s } of wings) wing.rotation.z = s * k * (.8 + .4 * Math.sin(phase)); const blink = (t % 3.7) > 3.5 ? .15 : 1; for (const eye of eyelids) eye.scale.y = blink; };
    });
  } else {
  set.prop('sun', 'Sun', P.sun, 0, { y: 0, radius: 1.9 }, 'sun', object => {
    const face = addGroup(THREE, object, 'Sun face'), rays = addGroup(THREE, object, 'Sun rays', 0, 0, -.1), glow = flat(0xffc83a), dark = flat(0x9a5a20), blush = flat(0xff9a5a);
    mesh(new THREE.CircleGeometry(1.15, 32), glow, 0, 0, 0, 1, 1, 1, face); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(new THREE.CircleGeometry(.3, 3), flat(0xffe07a), Math.sin(a) * 1.5, Math.cos(a) * 1.5, 0, 1, 1, 1, rays).rotation.z = Math.PI / 2 - a; }
    for (const s of [-1, 1]) { mesh(new THREE.CircleGeometry(.11, 14), dark, s * .36, .12, .02, 1, 1.3, 1, face); mesh(new THREE.CircleGeometry(.16, 14), blush, s * .62, -.16, .02, 1, .7, 1, face); } mesh(new THREE.TorusGeometry(.3, .045, 6, 18, Math.PI).rotateZ(Math.PI), dark, 0, -.08, .02, 1, 1, 1, face);
    let turn = 0;
    return (k, t, phase, dt) => {
      const up = smooth(state.sun); object.position.y = lerp(.6, 3.6, up); object.scale.setScalar(1.15 + .2 * k); turn += dt * (.12 + .9 * k); rays.rotation.z = turn; face.rotation.z = .14 * k * Math.sin(phase * .5);
      sky.material.color.copy(dawn).lerp(day, up); beam.material.opacity = .32 * up + .16 * k; for (const { one, x } of clouds) one.position.x = x + .7 * Math.sin(t * .08 + x);
    };
  });

  // The rooster on the fence.
  set.prop('rooster', 'Rooster', P.rooster, 0, { y: 2.5, radius: .9 }, 'crow', object => {
    const bird = addGroup(THREE, object, 'Rooster body', 0, 1.85, .05), { ball, cone, pipe } = own(bird); object.rotation.y = .5; ball(0xfff4e0, 0, .42, 0, .3, .32, .44); ball(0xd8643a, 0, .46, -.06, .32, .22, .36); for (const s of [-1, 1]) pipe(GOLD, s * .1, .08, .02, .03, .03, .22, 5);
    for (let i = 0; i < 4; i++) ball([0x2f7a6a, 0x3f9a7a, 0x2f5a8a, 0xd8643a][i], (i - 1.5) * .07, .72 + .05 * (i % 2), -.48, .07, .3, .13).rotation.x = -.5;
    const head = addGroup(THREE, bird, 'Rooster head', 0, .68, .26), h = own(head); h.ball(0xfff4e0, 0, .12, 0, .17, .24, .17); h.ball(0xfff4e0, 0, .32, .03, .16, .16, .16); for (let i = 0; i < 3; i++) h.ball(0xe8402f, 0, .5 - .03 * i, .1 - .1 * i, .035, .08, .06); h.ball(0xe8402f, 0, .18, .19, .04, .08, .04); h.cone(GOLD, 0, .31, .24, .06, .17, 5).rotation.x = Math.PI / 2; eyes(h.ball, .09, .37, .13, .028);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Rooster wing', s * .28, .56, 0); own(wing).ball(0xb84a2e, s * .04, -.14, -.05, .06, .2, .28); return { wing, s }; });
    return (k, t, phase) => { const crow = Math.max(k, state.crow); bird.position.y = 1.85 + .12 * crow; bird.rotation.x = -.22 * crow; head.rotation.x = -.45 * crow + .08 * Math.sin(t * 1.4) * (1 - crow); head.scale.y = 1 + .3 * crow; for (const { wing, s } of wings) wing.rotation.z = s * (.5 + .4 * Math.sin(phase)) * crow; };
  });

  }

  // The bed: mattress, pillow, and a lump when somebody hides under the blanket.
  const lump = addGroup(THREE, scene, 'Blanket lump', 4, BED.top, P.bed[1]); { const { ball } = own(lump); ball(QUILT[0], 0, 0, 0, .95, .85, .92); for (let i = 0; i < 9; i++) { const a = i * 2.4, up = .15 + .75 * i / 9, r = Math.sqrt(1 - up * up); ball(QUILT[1 + i % 3], Math.sin(a) * r * .86, up * .78, Math.cos(a) * r * .84, .22, .17, .22); } }
  set.prop('bed', 'Bed', P.bed, 0, { y: .9, radius: 1.7 }, 'pillow', object => {
    const { box, ball } = own(object); box(WHITE, 0, .42, 0, 4.3, .32, 2.4); box(0xe8f6f4, 0, .72, 0, 4.15, .32, 2.25); for (const [x, h] of [[2.15, 1.75], [-2.15, 1.05]]) { box(WOOD, x, h / 2, 0, .16, h, 2.5); for (const z of [-1.2, 1.2]) ball(GOLD, x, h + .08, z, .12); } for (const z of [-.7, 0, .7]) ball(PINK, 2.05, 1.4, z, .03, .16, .16);
    const pillow = addGroup(THREE, object, 'Pillow', BED.pillow[0] - P.bed[0], BED.pillow[1], 0), p = own(pillow); p.ball(WHITE, 0, 0, 0, .46, .2, .88); for (const z of [-.5, 0, .5]) p.ball(BLUE, -.1, .17, z, .09, .04, .09);
    return (k, t, phase) => {
      pillow.visible = state.pillow; pillow.position.y = BED.pillow[1] + .8 * k * Math.sin(phase * .4) ** 2; pillow.rotation.z = .4 * k * Math.sin(phase * .5);
      lump.visible = state.lump > .02; const l = Math.max(.02, state.lump); lump.position.x = lerp(4.6, 3.4, state.lumpAt); lump.scale.set(l * (1 + .05 * Math.sin(t * 3)), l * (1 + .09 * Math.sin(t * 2.2)), l);
    };
  });

  // The alarm clock on its little table.
  set.prop('clock', 'Alarm clock', P.clock, 0, { y: 1.5, radius: .75 }, 'alarm', object => {
    const { box } = own(object); box(BLUE, 0, .5, 0, .95, .9, .75); box(WHITE, 0, .98, 0, 1.08, .08, .86); box(WHITE, 0, .55, .39, .7, .4, .03); own(object).ball(GOLD, 0, .55, .43, .05);
    const body = addGroup(THREE, object, 'Clock body', 0, 1.44, 0), c = own(body); c.pipe(RED, 0, 0, 0, .36, .36, .2, 20).rotation.x = Math.PI / 2; c.pipe(WHITE, 0, 0, .1, .3, .3, .03, 20).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { c.ball(GOLD, s * .22, .36, 0, .15, .12, .12); c.pipe(DARK, s * .2, -.36, 0, .03, .03, .14, 5); } for (let i = 0; i < 12; i++) c.ball(INK, Math.sin(i / 12 * TAU) * .25, Math.cos(i / 12 * TAU) * .25, .12, .018);
    const hands = [['Clock hour hand', .15, .035], ['Clock minute hand', .23, .024]].map(([name, long, wide]) => { const hand = addGroup(THREE, body, name, 0, 0, .13); own(hand).box(INK, 0, long / 2, 0, wide, long, .015); return hand; }), hammer = addGroup(THREE, body, 'Clock hammer', 0, .36, 0); own(hammer).ball(DARK, 0, .12, 0, .04, .07, .04);
    return (k, t, phase) => { body.position.y = 1.44 + .16 * k * Math.sin(phase * .6) ** 2; body.rotation.z = .16 * k * Math.sin(phase); hammer.rotation.z = .8 * k * Math.sin(phase * 1.4); hands[1].rotation.z = -.1 * t - .8 * k * Math.sin(phase * .3); hands[0].rotation.z = Math.PI - .01 * t; };
  });

  // A goldfish in a round bowl.
  set.prop('fish', 'Goldfish', P.fish, 0, { y: 1.5, radius: .75 }, 'bubble', object => {
    const { box, pipe } = own(object); box(WOOD, 0, .52, 0, .95, .08, .75); for (const x of [-.38, .38]) for (const z of [-.28, .28]) box(DARK, x, .25, z, .08, .5, .08); box(WOOD, 0, .9, 0, .95, .08, .75); for (const x of [-.42, .42]) box(DARK, x, .7, 0, .07, .36, .6);
    pipe(0x9adcf0, 0, 1.3, 0, .4, .34, .62, 18).name = 'Water'; pipe(0xf0d49a, 0, .98, 0, .36, .33, .08, 18); pipe(WHITE, 0, 1.64, 0, .42, .42, .05, 18); for (const x of [-.2, .22]) own(object).ball(0x5cb344, x, 1.16, .3, .04, .16, .04);
    const fish = addGroup(THREE, object, 'Fish', 0, 1.32, .42), f = own(fish); f.ball(0xff8a2e, 0, 0, 0, .17, .11, .06); const tail = addGroup(THREE, fish, 'Fish tail', -.15, 0, 0); own(tail).cone(0xffb04a, -.08, 0, 0, .1, .16, 4).rotation.z = -Math.PI / 2; f.ball(INK, .09, .03, .055, .022); f.ball(WHITE, .095, .038, .073, .009);
    const bubbles = [0, 1, 2].map(i => { const one = addGroup(THREE, object, 'Bubble', .1 * (i - 1), 1.7, .1); own(one).ball(0xd8f4ff, 0, 0, 0, .06 + .015 * i); return one; });
    return (k, t, phase) => { fish.position.set(.16 * Math.sin(t * .8), 1.32 + .05 * Math.sin(t * 1.3) + .7 * k * Math.sin(phase * .4) ** 2, .42); fish.rotation.z = .5 * k * Math.sin(phase * .4); tail.rotation.y = .5 * Math.sin(t * 5); bubbles.forEach((one, i) => { one.visible = k > .05; one.position.y = 1.7 + (.3 + i * .25) * k; one.scale.setScalar(Math.max(.05, k)); }); };
  });

  // The cat on her cushion.
  set.prop('cat', 'Cat', P.cat, .7, { y: .5, radius: .85 }, 'purr', object => {
    return createCat(THREE, kit, object);
  });

  // A big plush elephant.
  set.prop('elephant', 'Toy elephant', P.elephant, .9, { y: .9, radius: 1 }, 'elephant', object => {
    const toy = addGroup(THREE, object, 'Elephant body'), { ball, pipe } = own(toy), G = 0x9ab4d8; ball(G, 0, .62, 0, .6, .6, .52); ball(0xffe0ea, 0, .58, .3, .4, .42, .26); for (const s of [-1, 1]) { pipe(G, s * .34, .17, .42, .18, .2, .5, 12).rotation.x = Math.PI / 2; pipe(0xffe0ea, s * .34, .17, .68, .13, .13, .02, 12).rotation.x = Math.PI / 2; ball(G, s * .58, .74, .14, .15, .3, .16); }
    const head = addGroup(THREE, toy, 'Elephant head', 0, 1.28, .08), h = own(head); h.ball(G, 0, 0, 0, .46, .42, .4); eyes(h.ball, .17, .08, .36, .055); const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Elephant ear', s * .38, .06, -.04); own(ear).ball(G, s * .26, 0, 0, .3, .34, .08); own(ear).ball(PINK, s * .26, 0, .05, .2, .24, .05); return { ear, s }; });
    const trunk = addGroup(THREE, head, 'Elephant trunk', 0, -.08, .36), tr = own(trunk); for (let i = 0; i < 5; i++) tr.ball(G, 0, -.1 * i, .07 * i, .14 - .012 * i, .11, .13 - .01 * i);
    return (k, t, phase) => { trunk.rotation.x = .06 * Math.sin(t) - 1.3 * k; for (const { ear, s } of ears) ear.rotation.y = s * (.25 + .08 * Math.sin(t * 1.1) + .5 * k * Math.sin(phase * .7)); toy.rotation.z = .1 * k * Math.sin(phase * .5); toy.position.y = .12 * k * Math.sin(phase * .5) ** 2; };
  });

  // Bunny slippers that hop.
  set.prop('slippers', 'Bunny slippers', P.slippers, -.2, { y: .3, radius: .65 }, 'hop', object => {
    const pair = [-1, 1].map(s => { const shoe = addGroup(THREE, object, 'Slipper', s * .26, 0, 0), { ball } = own(shoe); ball(0xffb8cc, 0, .1, 0, .2, .12, .36); ball(0xffd8e4, 0, .2, .14, .19, .16, .2); ball(WHITE, 0, .14, -.16, .13, .05, .16); eyes(ball, .07, .25, .3, .025); for (const e of [-1, 1]) ball(0xffb8cc, e * .08, .42, .08, .05, .18, .04); return { shoe, s }; });
    return (k, t, phase) => { for (const { shoe, s } of pair) { const up = Math.max(0, Math.sin(phase * .8 + (s > 0 ? Math.PI : 0))); shoe.position.y = .5 * k * up; shoe.rotation.x = -.3 * k * up; } };
  });

  // A leafy plant that has just been watered.
  set.prop('plant', 'Plant', P.plant, -.6, { y: 1.3, radius: .95 }, 'rustle', object => {
    const { pipe } = own(object); pipe(RED, 0, .36, 0, .46, .34, .72, 14); pipe(GOLD, 0, .7, 0, .49, .49, .1, 14); pipe(0x6a4428, 0, .74, 0, .42, .42, .04, 14); pipe(0x7a9a48, 0, 1.2, 0, .05, .07, 1, 7);
    const leaves = Array.from({ length: 9 }, (_, i) => { const leaf = addGroup(THREE, object, 'Plant leaf', 0, 1.1 + i * .07, 0, i * 2.4); const l = own(leaf); l.ball(i % 2 ? 0x4aa65a : 0x5cbc6a, 0, .16, .46, .2, .03, .42).rotation.x = -.35; l.ball(0x9ade8a, 0, .185, .46, .018, .02, .36).rotation.x = -.35; return leaf; });
    return (k, t, phase) => leaves.forEach((leaf, i) => { leaf.rotation.x = -.05 * i + .05 * Math.sin(t * .9 + i) - .28 * k * Math.sin(phase * .5 + i * .5); });
  });

  // The rocking horse.
  set.prop('horse', 'Rocking horse', P.horse, -.9, { y: .9, radius: 1 }, 'gallop', object => {
    const horse = addGroup(THREE, object, 'Horse body'), { ball, box, pipe } = own(horse), W = 0xe0a868; ball(W, 0, .95, 0, .3, .3, .55); box(RED, 0, 1.2, -.04, .46, .1, .5); for (const x of [-1, 1]) for (const z of [-.34, .34]) pipe(W, x * .2, .5, z, .07, .06, .75, 7).rotation.x = z * -.5;
    for (const x of [-.26, .26]) mesh(new THREE.TorusGeometry(1.5, .05, 6, 18, 1.1).rotateZ(-Math.PI / 2 - .55).rotateY(Math.PI / 2), matte(BLUE), x, 1.58, 0, 1, 1, 1, horse); for (const z of [-.4, .4]) box(BLUE, 0, .15, z, .56, .06, .1);
    ball(W, 0, 1.36, .46, .16, .36, .18).rotation.x = .35; ball(W, 0, 1.64, .66, .15, .16, .28); ball(0xf4d0a0, 0, 1.6, .86, .12, .12, .12); for (const s of [-1, 1]) ball(W, s * .09, 1.84, .5, .04, .1, .04); eyes(ball, .13, 1.7, .74, .03); for (let i = 0; i < 5; i++) ball(WHITE, 0, 1.78 - i * .13, .38 - i * .04, .07, .1, .1); pipe(DARK, 0, 1.4, .42, .03, .03, .6, 6).rotation.z = Math.PI / 2; for (let i = 0; i < 3; i++) ball(WHITE, 0, .98 - i * .12, -.56 - i * .06, .08, .12, .09);
    return (k, t, phase) => { horse.rotation.x = .03 * Math.sin(t * 1.1) + .26 * k * Math.sin(phase * .5); };
  });

  // A rainbow xylophone; its mallets play a scale.
  set.prop('xylophone', 'Xylophone', P.xylophone, .5, { y: .35, radius: .85 }, 'xylophone', object => {
    const { box } = own(object); for (const z of [-.2, .2]) box(DARK, 0, .14, z, 1.7, .1, .1).rotation.y = z * .5; const bars = [RED, 0xffa04a, GOLD, 0x7fcb54, 0x4ac0b0, BLUE, 0xa98af0].map((tint, i) => { const bar = addGroup(THREE, object, 'Xylophone bar', -.72 + i * .24, .23, 0); own(bar).box(tint, 0, 0, 0, .2, .07, .95 - i * .07); return bar; });
    const mallets = [-1, 1].map(s => { const one = addGroup(THREE, object, 'Mallet', s * .4, .32, .5), m = own(one); m.pipe(WOOD, 0, .04, .2, .022, .022, .6, 6).rotation.x = Math.PI / 2 - .2; m.ball(RED, 0, 0, -.1, .08); return { one, s }; });
    return (k, t, phase) => { bars.forEach((bar, i) => { bar.position.y = .23 + .16 * k * Math.max(0, Math.sin(phase * .8 - i * .8)); }); for (const { one, s } of mallets) { one.position.set(s * .4 + .3 * k * Math.sin(phase * .3), .32 + .3 * k * Math.abs(Math.sin(phase * .7 + s)), .5 - .3 * k); one.rotation.x = -.3 * k; } };
  });

  // A stack of picture books; a butterfly flies out of the open one.
  set.prop('books', 'Picture books', P.books, 1.1, { y: .5, radius: .85 }, 'page', object => {
    const { box } = own(object); [[BLUE, .1, 1.1], [GOLD, -.2, 1], [0x7fcb54, .25, .95]].forEach(([tint, yaw, w], i) => { box(tint, 0, .1 + i * .17, 0, w, .15, .75).rotation.y = yaw; box(WHITE, .03, .1 + i * .17, .02, w, .1, .74).rotation.y = yaw; });
    const pages = [-1, 1].map(s => { const page = addGroup(THREE, object, 'Open page', 0, .55, 0); const p = own(page); p.box(RED, s * .36, 0, 0, .74, .03, .7); p.box(WHITE, s * .35, .03, 0, .68, .04, .64); p.ball(s < 0 ? GOLD : PINK, s * .35, .055, 0, .16, .012, .16); return { page, s }; });
    const butterfly = addGroup(THREE, object, 'Paper butterfly', 0, .6, 0), wings = [-1, 1].map(s => { const wing = addGroup(THREE, butterfly, 'Butterfly wing'); own(wing).ball(0xff9a5a, s * .16, 0, -.05, .16, .02, .14); own(wing).ball(GOLD, s * .12, 0, .1, .1, .02, .09); return { wing, s }; }); own(butterfly).ball(INK, 0, 0, 0, .025, .025, .14);
    return (k, t, phase) => { for (const { page, s } of pages) page.rotation.z = s * (.16 + .03 * Math.sin(t * .8) + .5 * k * Math.sin(phase * .4) ** 2); butterfly.visible = k > .03; butterfly.scale.setScalar(Math.max(.05, 1.5 * k)); butterfly.position.set(.4 * k * Math.sin(phase * .4), .6 + 1.1 * k, .3 * k * Math.cos(phase * .4)); for (const { wing, s } of wings) wing.rotation.z = s * (.5 + .5 * Math.sin(phase * 1.2)); };
  });

  // Paper birds on threads under the ceiling.
  set.prop('cranes', 'Paper birds', P.cranes, 0, { y: 4.1, radius: 1 }, 'cranes', object => {
    const { pipe } = own(object); pipe(WOOD, 0, 5.3, 0, .04, .04, 1.9, 6).rotation.z = Math.PI / 2; pipe(WHITE, 0, 5.8, 0, .012, .012, 1.1, 4);
    const birds = [[-.8, 1.1, RED], [0, 1.6, BLUE], [.8, .9, GOLD]].map(([x, thread, tint], i) => {
      const hang = addGroup(THREE, object, 'Bird thread', x, 5.28, 0); own(hang).pipe(WHITE, 0, -thread / 2, 0, .01, .01, thread, 4); const bird = addGroup(THREE, hang, 'Paper bird', 0, -thread, 0), b = own(bird); b.cone(tint, 0, 0, 0, .13, .5, 4).rotation.x = Math.PI / 2; b.cone(tint, 0, .16, .26, .05, .36, 4).rotation.x = .5; b.cone(tint, 0, .12, -.3, .05, .36, 4).rotation.x = -.8;
      const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Bird wing', 0, .04, 0); const w = own(wing).box(tint, s * .28, 0, 0, .5, .02, .26); w.rotation.y = s * .3; return { wing, s }; }); return { hang, bird, wings, i };
    });
    return (k, t, phase) => { for (const { hang, bird, wings, i } of birds) { hang.rotation.z = .05 * Math.sin(t * .8 + i) + .16 * k * Math.sin(phase * .5 + i); bird.rotation.y = .5 * Math.sin(t * .35 + i * 2) + .5 * k * Math.sin(phase * .3); for (const { wing, s } of wings) wing.rotation.z = s * (.25 + .12 * Math.sin(t * 1.4 + i) + .5 * k * Math.sin(phase * .9 + i)); } };
  });

  // Specks of dust that shine in the sunlight.
  const dust = createInstances(THREE, scene, 'Sunny dust', new THREE.OctahedronGeometry(1, 0), flat(0xfff2c0), 26); let clock = 0;
  const drift = dt => { clock += dt; for (let i = 0; i < 26; i++) { const u = (clock * .03 + i / 26) % 1; dust.put(i, [-3 + 3.8 * ((i * 7) % 26) / 26 + .2 * Math.sin(clock * .4 + i), .4 + 3.4 * u, -4.9 + 3.4 * ((i * 11) % 26) / 26], Math.max(.0001, .028 * Math.sin(Math.PI * u) * state.sun)); } };
  drift(0);
  return { state, targets: set.targets, update(dt) { set.update(dt); drift(dt); },
    reset() { Object.assign(state, { sun: night ? 0 : 1, crow: 0, lump: 0, lumpAt: 0, pillow: true }); clock = 0; set.reset(); } };
}
