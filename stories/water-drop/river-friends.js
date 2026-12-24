import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, arc, createPropSet, createReaction, flyRound, lambert, shapesOf } from './props.js';

// Who lives round the pool in scene 7. All stay more than 10.2 m from Plip, off the ring where the camera turns.
export const RIVER_PLACES = Object.freeze({ salmon: Object.freeze([-3.8, -9.6]), otter: Object.freeze([6, -8.6]), beaver: Object.freeze([-8.4, -7.2]), bear: Object.freeze([11.8, -2.6]), kingfisher: Object.freeze([10, 5.6]), heron: Object.freeze([-11, .8]), deer: Object.freeze([-10.4, 8]), raccoon: Object.freeze([6.2, 10.4]) });
export const DRAGONFLIES = Object.freeze({ radius: 14.6, height: 3.4, speed: .24 });
const inward = ([x, z]) => Math.atan2(-x, -z);

export function createRiverFriends(THREE, world, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, world, sound), INK = 0x1c2333, WHITE = 0xffffff;
  const prop = (id, name, hit, cue, build, options) => set.prop(id, name, RIVER_PLACES[id], inward(RIVER_PLACES[id]), hit, cue, build, options);
  /** Two shining eyes at (+-x, y, z). */
  const eyes = (parent, x, y, z, r = .06) => { const e = own(parent); for (const s of [-1, 1]) { e.ball(INK, s * x, y, z, r); e.ball(WHITE, s * x + r * .3, y + r * .35, z + r * .75, r * .35); } };

  // Salmon leap up the waterfall by turns; each turns back while it is out of sight.
  prop('salmon', 'Salmon', { y: 1.6, radius: 1.9 }, 'salmon', object => {
    const fish = [0, 1, 2].map(i => { const one = addGroup(THREE, object, 'Leaping salmon'), f = own(one); f.ball(0xf08878, 0, 0, 0, .2, .3, .72); f.ball(0xffe0d4, 0, -.1, .05, .16, .2, .58); for (const s of [-1, 1]) f.ball(0xe0705c, 0, s * .18, -.8, .05, .24, .2); f.ball(0xe0705c, 0, .32, -.05, .04, .14, .22); eyes(one, .16, .06, .5, .055); return { one, i }; });
    return (k, t) => { for (const { one, i } of fish) { const u = (t * .32 + i / 3) % 1, go = Math.min(1, u * 1.7), high = 2.2 + .9 * k; one.visible = u < 1 / 1.7; one.position.set((i - 1) * .9, -.8 + arc(go, high + .8), 1.3 - 2.4 * go); one.rotation.set(-1.15 + 2.3 * (go - smooth((u * 1.7 - 1) / .7)), Math.PI, 0, 'YXZ'); } };
  });

  // An otter floats on its back and juggles its pebble.
  prop('otter', 'Otter', { y: .8, radius: 1.8 }, 'otter', object => {
    const body = addGroup(THREE, object, 'Otter body', 0, .18, 0, Math.PI / 2 - .5), b = own(body), fur = 0x9a6a48, pale = 0xe8caa4; b.ball(fur, 0, 0, 0, .5, .36, 1.05); b.ball(pale, 0, .16, .1, .38, .26, .8); b.ball(fur, 0, .32, 1.05, .4, .38, .38); b.ball(pale, 0, .46, 1.22, .26, .2, .2); b.ball(INK, 0, .6, 1.3, .08, .06, .06); for (const s of [-1, 1]) { b.ball(fur, s * .34, .42, .85, .11); b.ball(fur, s * .26, .22, -1.05, .14, .24, .12); } const face = addGroup(THREE, body, 'Otter face', 0, .55, 1.0); face.rotation.x = -.9; eyes(face, .17, .02, .3, .055); const tail = addGroup(THREE, body, 'Otter tail', 0, 0, -.95); own(tail).ball(fur, 0, -.02, -.45, .16, .1, .55);
    const arms = [-1, 1].map(s => { const arm = addGroup(THREE, body, 'Otter arm', s * .36, .28, .55); own(arm).ball(fur, -s * .08, .16, .02, .11, .25, .11); return { arm, s }; }), pebble = addGroup(THREE, body, 'Otter pebble', 0, .75, .55); mesh(kit.facet, lambert(THREE, 0x8cb4e0), 0, 0, 0, .19, .15, .19, pebble);
    return (k, t, phase) => { body.position.y = .18 + .05 * Math.sin(t * 1.6); body.rotation.z = .06 * Math.sin(t * 1.1); tail.rotation.y = .3 * Math.sin(t * 1.4); pebble.position.set(.22 * Math.sin(phase * .5) * k, .72 + .06 * Math.sin(t * 2) + 1.5 * k * Math.sin(phase * .5) ** 2, .55); for (const { arm, s } of arms) arm.rotation.set(0, 0, s * (.1 + .25 * k * Math.sin(phase * .5 + s))); };
  });

  // A beaver on its lodge slaps its tail.
  prop('beaver', 'Beaver', { y: 1.4, radius: 2 }, 'beaver', object => {
    const { ball, pipe } = own(object); ball(0x7c5c40, 0, .1, -.6, 2, 1, 1.4); for (let i = 0; i < 18; i++) { const stick = pipe([0xa87c50, 0x8c6440, 0xc09468][i % 3], Math.sin(i * 2.4) * 1.3, .45 + .5 * ((i * 7 % 5) / 5), -.6 + Math.cos(i * 2.4) * .8, .07, .09, 1.9, 5); stick.rotation.set(1.2 + .3 * Math.sin(i), i * 1.3, .4 * Math.cos(i * 2)); }
    const body = addGroup(THREE, object, 'Beaver body', 0, .85, .25), b = own(body), fur = 0x8a5434; b.ball(fur, 0, .5, 0, .52, .6, .5); b.ball(0xc08c60, 0, .45, .2, .36, .44, .34); b.ball(fur, 0, 1.2, .1, .42, .38, .4); b.ball(0xc08c60, 0, 1.08, .4, .24, .17, .16); b.ball(INK, 0, 1.18, .55, .09, .07, .06); b.box(WHITE, 0, .92, .5, .17, .18, .05); eyes(body, .19, 1.3, .43); for (const s of [-1, 1]) { b.ball(fur, s * .32, 1.5, .02, .12); b.ball(0x6c4028, s * .27, .06, .3, .18, .09, .26); b.ball(fur, s * .42, .55, .25, .12, .26, .14); }
    const tail = addGroup(THREE, body, 'Beaver tail', .35, .15, -.2, 1.9); own(tail).ball(0x5c4434, 0, 0, .75, .36, .08, .62); return (k, t, phase) => { tail.rotation.x = -.15 - .08 * Math.sin(t * 1.3) - .8 * k * Math.sin(phase * .7) ** 2; body.position.y = .85 + .15 * k * Math.sin(phase * .7) ** 2; body.rotation.z = .04 * Math.sin(t); };
  });

  // A bear cub waves at a fish that jumps over its head.
  prop('bear', 'Bear', { y: 1.8, radius: 2.2 }, 'bear', object => {
    const body = addGroup(THREE, object, 'Bear body'), b = own(body), fur = 0x9c6438, pale = 0xe0b484; b.ball(fur, 0, 1.15, 0, .85, 1.05, .75); b.ball(pale, 0, 1.05, .32, .58, .75, .5); b.ball(fur, 0, 2.4, .08, .66, .58, .6); b.ball(pale, 0, 2.22, .55, .3, .23, .24); b.ball(INK, 0, 2.34, .77, .11, .08, .07); eyes(body, .25, 2.53, .6, .075); for (const s of [-1, 1]) { b.ball(fur, s * .5, 2.88, 0, .2); b.ball(pale, s * .5, 2.88, .1, .11); b.ball(fur, s * .45, .22, .3, .32, .24, .45); }
    const arms = [-1, 1].map(s => { const arm = addGroup(THREE, body, 'Bear arm', s * .72, 1.75, .15); own(arm).ball(fur, s * .08, -.38, .1, .24, .52, .25); return { arm, s }; }), fish = addGroup(THREE, object, 'Jumping fish'), f = own(fish); f.ball(0x7cc4e8, 0, 0, 0, .5, .24, .15); f.ball(0x5ca4d0, -.55, .1, 0, .18, .16, .05); f.ball(0x5ca4d0, -.55, -.1, 0, .18, .16, .05); for (const s of [-1, 1]) f.ball(INK, .3, .06, s * .13, .045);
    return (k, t, phase) => { const u = (t * .3) % 1, go = Math.min(1, u * 1.8); fish.visible = u < 1 / 1.8; fish.position.set(-2 + 4 * go, -.4 + arc(go, 4.2), .9); fish.rotation.z = 1.1 - 2.2 * (go - smooth((u * 1.8 - 1) / .8)); for (const { arm, s } of arms) arm.rotation.z = s * (.25 + .08 * Math.sin(t * 1.3) + 1.9 * k + .25 * k * Math.sin(phase * .9)); body.rotation.z = .03 * Math.sin(t * .9) + .07 * k * Math.sin(phase * .45); };
  });

  // A kingfisher dives from its branch.
  prop('kingfisher', 'Kingfisher', { y: 1.8, radius: 1.9 }, 'kingfisher', object => {
    const { pipe, ball } = own(object); pipe(0x8a6040, .9, 1.1, -.4, .1, .16, 2.3, 7); const branch = pipe(0x8a6040, .1, 2.1, -.1, .06, .09, 2, 6); branch.rotation.set(0, .3, 1.45); ball(0x6cc050, 1.1, 2.4, -.4, .4, .14, .3); ball(0x5cac44, -.75, 2.3, 0, .26, .1, .2);
    const bird = addGroup(THREE, object, 'Kingfisher body', -.1, 2.5, .05), b = own(bird), blue = 0x2c90dc; b.ball(0xf49040, 0, 0, .06, .27, .34, .26); b.ball(blue, 0, .04, -.08, .28, .33, .24); b.ball(blue, 0, .42, .04, .27, .24, .27); b.ball(0xf49040, 0, .34, .2, .18, .12, .12); b.cone(INK, 0, .4, .55, .07, .6, 6).rotation.x = Math.PI / 2; b.box(blue, 0, -.3, -.2, .13, .3, .06); eyes(bird, .15, .48, .24, .045); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Kingfisher wing', s * .24, .15, -.05); own(wing).ball(0x1c70c0, s * .1, -.15, -.05, .09, .32, .2); return { wing, s }; });
    return (k, t, phase) => { const dive = k * Math.sin(phase * .35) ** 2; bird.position.set(-.1 - .5 * dive, 2.5 - 1.9 * dive + .02 * Math.sin(t * 2), .05 + 1.5 * dive); bird.rotation.x = .9 * dive + .04 * Math.sin(t * 1.4); for (const { wing, s } of wings) wing.rotation.z = s * (.05 + 1.2 * k * Math.sin(phase * .8) ** 2); };
  });

  // A heron on one leg.
  prop('heron', 'Heron', { y: 1.9, radius: 1.9 }, 'heron', object => {
    const body = addGroup(THREE, object, 'Heron body', 0, 1.7, 0), b = own(body), grey = 0xa8b8cc; own(object).pipe(0xe0a040, .1, .85, 0, .04, .04, 1.7, 5); b.ball(grey, 0, 0, 0, .38, .36, .7); b.ball(0x7888a4, 0, -.05, -.65, .2, .14, .36); const leg = addGroup(THREE, body, 'Heron leg', -.14, -.2, 0); own(leg).pipe(0xe0a040, 0, -.35, .1, .04, .04, .7, 5).rotation.x = -.7;
    const neck = addGroup(THREE, body, 'Heron neck', 0, .15, .5), n = own(neck); n.pipe(WHITE, 0, .5, .1, .09, .13, 1.1, 7).rotation.x = .2; n.ball(WHITE, 0, 1.12, .25, .17, .16, .24); n.cone(0xf0a83c, 0, 1.1, .75, .06, .75, 6).rotation.x = Math.PI / 2; n.ball(0x384868, 0, 1.24, .02, .06, .05, .3); eyes(neck, .12, 1.17, .38, .035); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, body, 'Heron wing', s * .32, .15, 0); own(wing).ball(0x8c9cb8, s * .08, -.12, -.1, .1, .3, .62); return { wing, s }; });
    return (k, t, phase) => { body.position.y = 1.7 + .02 * Math.sin(t); neck.rotation.set(.1 * Math.sin(t * .6) + .55 * k * Math.sin(phase * .4) ** 2, .25 * Math.sin(t * .4), 0); for (const { wing, s } of wings) wing.rotation.z = s * (.04 + 1.3 * k * Math.sin(phase * .5) ** 2); leg.rotation.x = .1 * Math.sin(t * .8); };
  });

  // A doe drinks beside her fawn.
  prop('deer', 'Deer', { y: 1.5, radius: 2.2 }, 'deer', object => {
    const herd = [[-.6, 0, 1], [1, .5, .62]].map(([x, z, s], i) => { const deer = addGroup(THREE, object, 'Deer body', x, 0, z), d = own(deer), coat = i ? 0xd89858 : 0xc08048; deer.scale.setScalar(s); d.ball(coat, 0, 1.4, 0, .42, .44, .85); d.ball(0xfff0dc, 0, 1.45, -.85, .15, .2, .12); for (const a of [-1, 1]) { for (const b of [-.55, .55]) d.pipe(coat, a * .23, .58, b, .1, .06, 1.2, 6); for (let n = 0; n < 4; n++) d.ball(0xfff0dc, a * .34, 1.6 + .05 * (n % 2), -.5 + n * .28, .07, .05, .06); } const neck = addGroup(THREE, deer, 'Deer neck', 0, 1.65, .65), h = own(neck); h.pipe(coat, 0, .38, .15, .16, .24, .95, 8).rotation.x = .35; h.ball(coat, 0, .9, .4, .24, .24, .32); h.ball(0xfff0dc, 0, .82, .68, .14, .12, .16); h.ball(INK, 0, .88, .83, .07); eyes(neck, .19, .98, .55, .055); for (const a of [-1, 1]) h.ball(coat, a * .32, 1.12, .25, .2, .09, .07).rotation.z = a * .5; return { neck, i }; });
    return (k, t, phase) => { for (const { neck, i } of herd) neck.rotation.x = (1 - smooth(k)) * (.75 + .5 * Math.sin(t * .5 + i * 1.5)) + .08 * k * Math.sin(phase * .7 + i); };
  });

  // A raccoon washes an apple.
  prop('raccoon', 'Raccoon', { y: 1.1, radius: 1.8 }, 'raccoon', object => {
    const body = addGroup(THREE, object, 'Raccoon body'), b = own(body), fur = 0x9098a8, dark = 0x3c4252; b.ball(fur, 0, .7, 0, .55, .7, .5); b.ball(0xdce0e8, 0, .62, .22, .37, .5, .33); b.ball(fur, 0, 1.55, .08, .5, .42, .44); b.ball(0xf4f4f8, 0, 1.42, .38, .26, .19, .2); for (const s of [-1, 1]) { b.ball(dark, s * .23, 1.6, .38, .18, .12, .11); b.ball(fur, s * .36, 1.95, 0, .16, .2, .1); b.ball(dark, s * .28, .08, .3, .18, .1, .28); } b.ball(INK, 0, 1.5, .58, .07, .055, .05); eyes(body, .2, 1.62, .49, .055);
    const tail = addGroup(THREE, body, 'Raccoon tail', 0, .3, -.4), q = own(tail); for (let i = 0; i < 6; i++) q.ball(i % 2 ? dark : fur, 0, .1 + i * .15, -.2 - i * .16, .2 - .015 * i); const paws = addGroup(THREE, body, 'Raccoon paws', 0, .85, .4), p = own(paws); for (const s of [-1, 1]) p.ball(dark, s * .24, 0, .12, .11, .11, .24); const apple = addGroup(THREE, paws, 'Raccoon apple', 0, .02, .34); own(apple).ball(0xe84c3c, 0, 0, 0, .22, .2, .22); own(apple).pipe(0x6c4a2c, 0, .24, 0, .02, .02, .12, 4);
    return (k, t, phase) => { paws.rotation.x = .2 + .12 * Math.sin(t * 2.2) - .5 * k; paws.position.y = .85 + .25 * k; apple.rotation.y = .4 * Math.sin(t * 2.2); apple.position.y = .02 + .9 * k * Math.sin(phase * .5) ** 2; tail.rotation.y = .4 * Math.sin(t * 1.2); body.rotation.z = .04 * Math.sin(t * 1.1) + .1 * k * Math.sin(phase * .5); };
  });

  // Dragonflies.
  flyRound(set, 'dragonflies', 'Dragonflies', DRAGONFLIES, { y: 0, radius: 2 }, 'dragonflies', 3.4, object => {
    const flies = [[0, 0, .5, 0x3cc8c0], [1.2, .5, -.8, 0xe86ca8], [-1, -.3, -.7, 0x6c8cf0]].map(([x, y, z, tint], i) => { const fly = addGroup(THREE, object, 'Dragonfly', x, y, z), f = own(fly); f.ball(tint, 0, 0, .2, .13, .13, .2); f.ball(tint, 0, 0, -.45, .06, .06, .55); f.ball(tint, 0, .02, .46, .15); for (const s of [-1, 1]) f.ball(INK, s * .1, .06, .53, .08); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, fly, 'Dragonfly wing', s * .08, .1, .15), w = own(wing); for (const z2 of [.1, -.2]) w.ball(0xe4f8ff, s * .5, 0, z2, .5, .015, .12); return { wing, s }; }); return { fly, wings, y, i }; });
    return (k, t, phase) => { for (const { fly, wings, y, i } of flies) { fly.position.y = y + .25 * Math.sin(t * 1.7 + i * 2) + .9 * k * Math.sin(phase * .4 + i) ** 2; for (const { wing, s } of wings) wing.rotation.z = s * .22 * Math.sin(t * 13 + i); } };
  });
  return { targets: set.targets, update: set.update, reset: set.reset };
}

/** A leaf boat (`sail` 0..1 is its size), and a water column, `lift` metres high. */
export function createToys(THREE, scene) {
  const boat = addGroup(THREE, scene, 'Leaf boat'), hull = new THREE.SphereGeometry(1.25, 14, 6, 0, TAU, Math.PI / 2, Math.PI / 2).scale(1, .38, 1.35), skin = lambert(THREE, 0x78c848, { side: THREE.DoubleSide, emissive: 0x142808 }); boat.add(new THREE.Mesh(hull, skin)); const deck = new THREE.Mesh(new THREE.CircleGeometry(1.2, 14).rotateX(-Math.PI / 2).scale(1, 1, 1.35).translate(0, -.12, 0), lambert(THREE, 0xa8e070)); boat.add(deck);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 3, 6).translate(0, 1.4, -1.25), lambert(THREE, 0x94683c)), flag = new THREE.Shape(); flag.moveTo(0, 0); flag.lineTo(0, 1.3); flag.lineTo(1.2, .55); const pennant = addGroup(THREE, boat, 'Pennant', 0, 1.55, -1.25); boat.add(mast); pennant.add(new THREE.Mesh(new THREE.ShapeGeometry(flag), lambert(THREE, 0xff7a90, { side: THREE.DoubleSide })));
  const column = new THREE.Mesh(new THREE.CylinderGeometry(.75, 1.15, 1, 16, 1).translate(0, .5, 0), new THREE.MeshPhongMaterial({ color: 0x7cd0f4, emissive: 0x103850, specular: 0xffffff, shininess: 90, transparent: true, opacity: .85 })); column.name = 'Fountain'; scene.add(column); let time = 0;
  const toys = { x: 0, z: 0, yaw: 0, sail: 0, lift: 0, update(dt) { time += dt; boat.visible = toys.sail > .01; boat.scale.setScalar(Math.max(.001, toys.sail)); boat.position.set(toys.x, .42 * toys.sail, toys.z); boat.rotation.y = toys.yaw; pennant.rotation.y = -1.4 + .3 * Math.sin(time * 4); column.visible = toys.lift > .02; column.scale.set(1 + .05 * Math.sin(time * 9), Math.max(.001, toys.lift), 1 + .05 * Math.cos(time * 9)); }, reset() { time = toys.x = toys.z = toys.yaw = toys.sail = toys.lift = 0; } };
  return toys;
}
/** The waterfall as a thing to tap. */
export const createRoar = sound => createReaction(() => sound('waterfall'), { duration: 3.2 });
