import { addGroup } from '../../core/geometry.js';
import { TAU, shapesOf } from './props.js';

// Scene 10: the picture book on its stool, a picture for each of the nine habits of the day, and
// the soft light round the flowers on Momo's head.
export const BOOK = Object.freeze([1.2, .62, 1.55]);
export const EVENTS = 9;
const RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, GREEN = 0x8ccf6a, PINK = 0xff8fb4, WHITE = 0xfffaf0, WOOD = 0xc08a58, INK = 0x33211c;
// What each picture shows: the quilt, a carrot, a toothbrush, a heart, the slide, a bin, soap, cake, a train.
const ICONS = [
  ({ box }) => { for (let i = 0; i < 4; i++) box([RED, GOLD, BLUE, WHITE][i], -.21 + i * .14, -.05, 0, .14, .32, .08); box(WHITE, -.14, .18, 0, .3, .12, .08); },
  ({ cone, ball }) => { cone(0xff8a2e, 0, -.07, 0, .12, .42, 8).rotation.x = Math.PI; for (const x of [-.07, 0, .07]) ball(GREEN, x, .2, 0, .04, .11, .03); },
  ({ box }) => { box(BLUE, -.03, -.04, 0, .5, .08, .06).rotation.z = .5; box(WHITE, .16, .17, 0, .18, .1, .08).rotation.z = .5; },
  ({ ball, cone }) => { for (const s of [-1, 1]) ball(PINK, s * .09, .07, 0, .13, .13, .07); cone(PINK, 0, -.1, 0, .21, .24, 12).rotation.x = Math.PI; },
  ({ box }) => { box(GOLD, .04, -.02, 0, .52, .09, .08).rotation.z = -.62; for (let i = 0; i < 3; i++) box(WOOD, -.2, -.16 + i * .14, 0, .14, .05, .06); box(RED, -.17, .22, 0, .18, .06, .08); },
  ({ box }) => { box(GREEN, 0, -.05, 0, .32, .36, .1); box(0x4a8a48, 0, .17, 0, .4, .07, .12); box(WHITE, 0, -.05, .056, .12, .12, .01).rotation.z = .78; },
  ({ ball }) => { ball(PINK, 0, -.1, 0, .22, .12, .08); for (const [x, y, r] of [[-.12, .1, .08], [.08, .17, .11], [.17, .02, .06]]) ball(0xd8f4ff, x, y, .03, r); },
  ({ box, ball }) => { box(0xf4c878, 0, -.1, 0, .4, .18, .1); box(0xff9ab0, 0, .04, 0, .4, .1, .1); box(WHITE, 0, .12, 0, .42, .06, .11); ball(0xf0343e, 0, .21, 0, .08); },
  ({ box, pipe }) => { box(RED, -.08, -.02, 0, .34, .16, .1); box(BLUE, .14, .06, 0, .16, .32, .1); for (const x of [-.18, 0, .16]) pipe(INK, x, -.14, .04, .08, .08, .06, 10).rotation.x = Math.PI / 2; pipe(GOLD, -.16, .13, 0, .05, .03, .14, 8); },
];
/** The place of picture i in the arc behind Momo. */
export const arcSlot = i => { const a = (i / (EVENTS - 1) - .5) * 2.7; return [3.3 * Math.sin(a), 2.15 + 2.1 * Math.cos(a), -1.3]; };

export function createNightBook(THREE, scene, kit) {
  const stool = addGroup(THREE, scene, 'Reading stool', BOOK[0], 0, BOOK[2], -.25), s = shapesOf(THREE, kit)(stool); s.box(WOOD, 0, .44, 0, 1.15, .12, .75); for (const x of [-.45, .45]) for (const z of [-.26, .26]) s.pipe(0x8a5a38, x, .2, z, .05, .06, .4, 6);
  const book = addGroup(THREE, scene, 'Night book', BOOK[0], .54, BOOK[2], -.25);
  const half = (side, name) => { const page = addGroup(THREE, book, name), p = shapesOf(THREE, kit)(page); p.box(0x4a5aa8, side * .29, 0, 0, .58, .05, .66); p.box(WHITE, side * .28, .045, 0, .52, .04, .6); p.ball([GOLD, PINK][side > 0 ? 1 : 0], side * .28, .07, -.08, .14, .012, .12); for (let i = 0; i < 3; i++) p.box(0x8a96a8, side * .28, .068, .08 + i * .07, .36, .008, .022); return page; };
  const left = half(-1, 'Left cover'), right = half(1, 'Right cover'), leaf = addGroup(THREE, book, 'Turning page', 0, .08, 0); shapesOf(THREE, kit)(leaf).box(WHITE, .26, 0, 0, .5, .012, .58);
  const cards = ICONS.map((draw, i) => {
    const card = addGroup(THREE, scene, `Picture ${i + 1}`), { pipe } = shapesOf(THREE, kit)(card); pipe([RED, 0xffa04a, GOLD, GREEN, 0x4ac0b0, BLUE, 0xa98af0, PINK, 0xffc0a0][i], 0, 0, -.06, .5, .5, .06, 26).rotation.x = Math.PI / 2; pipe(0xfff6e4, 0, 0, -.025, .41, .41, .03, 26).rotation.x = Math.PI / 2;
    draw(shapesOf(THREE, kit)(addGroup(THREE, card, 'Picture art', 0, 0, .04))); return card;
  });
  return {
    cards,
    /** `open` 0..1 opens the covers; `turn` 0..1 flips a page from right to left. */
    pose(open, turn = 0) { left.rotation.z = -1.45 * (1 - open) - .1; right.rotation.z = 1.45 * (1 - open) + .1; leaf.visible = turn > .01 && turn < .99; leaf.rotation.z = .1 + (Math.PI - .2) * turn; },
    put(i, [x, y, z], size = 1) { const card = cards[i]; card.visible = size > .02; card.position.set(x, y, z); card.scale.setScalar(Math.max(.02, size)); },
  };
}

/** A soft halo at each of the flowers of `momo`; `show(amount, time)` lets them shine. */
export function createFlowerLights(THREE, scene, momo) {
  const flowers = Array.from({ length: 10 }, (_, i) => momo.object.getObjectByName(`Momo flower ${i + 1}`)), geometry = new THREE.SphereGeometry(1, 10, 8), material = new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending });
  const halos = flowers.map((_, i) => { const halo = addGroup(THREE, scene, `Flower light ${i + 1}`); halo.add(new THREE.Mesh(geometry, material)); return halo; });
  return { show(amount, time) {
    material.opacity = .1 + .2 * Math.min(1.6, amount);
    halos.forEach((halo, i) => { const flower = flowers[i]; halo.visible = amount > .03 && flower.visible; if (!halo.visible) return; flower.updateWorldMatrix(true, false); flower.getWorldPosition(halo.position); halo.scale.setScalar((.13 + .06 * amount) * (1 + .12 * Math.sin(time * 2 + i * TAU / 10))); });
  } };
}

/** Little Zs and stars for Momo's snoring. */
export function createDreams(THREE, scene, kit) {
  const bits = Array.from({ length: 6 }, (_, i) => { const bit = addGroup(THREE, scene, `Dream ${i + 1}`), { box, cone } = shapesOf(THREE, kit)(bit); if (i % 2) { cone(GOLD, 0, .06, 0, .09, .2, 4); cone(GOLD, 0, -.06, 0, .09, .2, 4).rotation.x = Math.PI; } else { box(0xd8e4ff, 0, .12, 0, .26, .06, .05); box(0xd8e4ff, 0, -.12, 0, .26, .06, .05); box(0xd8e4ff, 0, 0, 0, .3, .06, .05).rotation.z = .75; } return bit; });
  return { show(amount, time) { bits.forEach((bit, i) => { const u = (time * .28 + i / 6) % 1, k = amount * Math.sin(Math.PI * u); bit.visible = k > .03; bit.scale.setScalar(Math.max(.03, k * (.8 + u * .6))); bit.position.set(-.7 - 1.3 * u + .15 * Math.sin(time * 2 + i), 2.4 + 2 * u + .15 * Math.sin(time * 3 + i), .7); }); } };
}
