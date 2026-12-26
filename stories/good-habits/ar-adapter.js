// "Good Daily Habits" in AR, opened from the last scene (The Complete Story): Momo alone stands
// on the real floor and shows the ten habits one after another, a flower opening for each. At
// the end he holds out a cake to the camera (user, 2026-12-26). Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createMomo } from './momo.js';
import { TAU, arc, createKit, lerp, shapesOf } from './props.js';

export const AR_MOMO_HEIGHT = .45; // metres, from the floor to the flowers on his head
/** From-to in seconds, one habit after another; the last one is the cake for whoever is watching. */
export const AR_HABITS = Object.freeze({ wake: [.4, 3.2], eat: [3.8, 6.4], brush: [7, 9.8], words: [10.4, 12.8], turn: [13.4, 15.8], bin: [16.4, 18.8], wash: [19.4, 22.2], tidy: [22.8, 25.2], sleep: [25.8, 28.4], share: [29.2, 35.4] });
export const AR_MOMO_CYCLE = 37;
const H = AR_HABITS, TALL = 2.4, WHITE = 0xfffaf0, RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, GREEN = 0x8ccf6a, PINK = 0xff8fb4;
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createMomoAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR Momo';
  const kit = createKit(THREE, object), momo = createMomo(THREE, object, kit);
  momo.hit.removeFromParent();
  const thing = (name, build) => { const group = addGroup(THREE, object, name); build(shapesOf(THREE, kit)(group)); return group; };
  const carrot = thing('AR carrot', ({ cone, ball }) => { cone(0xff8a2e, 0, -.1, 0, .17, .62, 10).rotation.x = Math.PI; for (const x of [-.1, 0, .1]) ball(GREEN, x, .28, 0, .06, .17, .05); });
  const brush = thing('AR toothbrush', ({ box }) => { box(BLUE, .25, 0, 0, .7, .1, .1); box(WHITE, -.14, .09, 0, .24, .14, .12); });
  const heart = thing('AR heart', ({ ball, cone }) => { for (const s of [-1, 1]) ball(PINK, s * .14, .11, 0, .2, .2, .11); cone(PINK, 0, -.14, 0, .32, .38, 14).rotation.x = Math.PI; });
  const pads = [0, 1, 2].map(i => thing(`AR pad ${i + 1}`, ({ pipe }) => { pipe(WHITE, 0, 0, 0, .34, .34, .03, 22); pipe([GREEN, GOLD, PINK][i], 0, .02, 0, .28, .28, .03, 22); }));
  const bin = thing('AR bin', ({ box }) => { box(GREEN, 0, .34, 0, .6, .68, .6); box(0x4a8a48, 0, .72, 0, .72, .1, .72); box(WHITE, 0, .38, .31, .24, .24, .02).rotation.z = .78; });
  const wrapper = thing('AR wrapper', ({ box, cone }) => { box(RED, 0, 0, 0, .24, .16, .14); for (const s of [-1, 1]) cone(GOLD, s * .18, 0, 0, .09, .14, 6).rotation.z = s * Math.PI / 2; });
  const toybox = thing('AR toy box', ({ box, ball }) => { box(RED, 0, .05, 0, .8, .1, .6); for (const s of [-1, 1]) { box(RED, s * .38, .28, 0, .06, .46, .6); box(RED, 0, .28, s * .28, .8, .46, .05); } ball(GOLD, 0, .28, .32, .12, .12, .02); });
  const blocks = [GOLD, BLUE, GREEN].map((tint, i) => thing(`AR block ${i + 1}`, ({ box }) => box(tint, 0, 0, 0, .25, .25, .25)));
  const book = thing('AR book', ({ box }) => { for (const s of [-1, 1]) { const x = s * .28; box(0x4a5aa8, x, 0, 0, .55, .05, .6).rotation.z = s * .18; box(WHITE, x, .045, 0, .5, .04, .54).rotation.z = s * .18; } });
  const cake = thing('AR cake', ({ pipe, ball }) => { pipe(0xf4c878, 0, .1, 0, .5, .5, .2, 24); pipe(0xff9ab0, 0, .23, 0, .51, .51, .07, 24); pipe(0xf4c878, 0, .34, 0, .5, .5, .16, 24); pipe(WHITE, 0, .45, 0, .53, .53, .08, 24); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ball(0xf0343e, Math.sin(a) * .34, .56, Math.cos(a) * .34, .09, .11, .09); ball(GREEN, Math.sin(a) * .34, .66, Math.cos(a) * .34, .05, .02, .05); } ball(0xf0343e, 0, .6, 0, .13, .15, .13); });
  const love = [0, 1, 2, 3, 4].map(i => thing(`AR star ${i + 1}`, ({ cone }) => { cone(GOLD, 0, .08, 0, .1, .2, 4); cone(GOLD, 0, -.08, 0, .1, .2, 4).rotation.x = Math.PI; }));
  mergeRigidParts(THREE, object);

  const show = (group, amount, x, y, z) => { group.visible = amount > .02; group.scale.setScalar(Math.max(.02, amount)); group.position.set(x, y, z); };
  let clock = 0;
  function update(dt) {
    clock = (clock + dt) % AR_MOMO_CYCLE; const still = reducedMotion(), t = still ? H.share[1] - 1 : clock; // at rest he offers the cake
    const on = (id, edge = .4) => hold(t, H[id], edge), u = id => part(t, H[id]);
    const wake = on('wake'), eat = on('eat'), teeth = on('brush'), words = on('words'), wait = on('turn'), tip = on('bin'), wash = on('wash'), tidy = on('tidy'), sleep = on('sleep', .5), share = on('share', .7);
    const stretch = hold(t, [1.6, 2.8], .5), offer = smooth(part(t, [H.share[0] + 1.6, H.share[0] + 3])) * share, joy = hold(t, [H.share[0] + 3, H.share[1]], .5);
    const flowers = Object.values(H).reduce((sum, [from, end]) => sum + smooth((t - (end - from > 5 ? from + 3 : end - .5)) / .6), 0) * (1 - smooth((t - AR_MOMO_CYCLE + 1) / .9));
    const hop = wait > .5 ? (u('turn') * 3) % 1 : 0;
    momo.set({
      flowers: still ? 10 : flowers, z: .7 * offer, y: arc(hop, .3) * wait,
      wrap: (1 - smooth(part(t, [1, 1.8]))) * wake, squash: -.14 * stretch + .08 * eat * Math.sin(t * 9) ** 2 + .12 * joy * Math.sin(t * 5) ** 2,
      lean: .42 * words * hold(t, [H.words[0] + .4, H.words[0] + 1.1], .4) + .18 * offer - .12 * sleep, roll: .12 * sleep + .06 * tidy * Math.sin(t * 5),
      yaw: -.45 * tip + .4 * tidy * Math.sin(u('tidy') * TAU),
      left: Math.max(.9 * stretch, joy * .3), right: Math.max(.9 * stretch, .85 * teeth + .3 * teeth * Math.sin(t * 11), .8 * tip * hold(u('bin'), [.1, .45], .2), joy * .3),
      front: Math.max(wash, .7 * eat, share * (1 - .1 * joy)), rub: wash, suds: 1.2 * wash * hold(t, [H.wash[0] + .3, H.wash[1] - .6], .4),
      grin: teeth, foam: .45 * teeth * smooth(u('brush') * 2), open: Math.max(stretch, eat * (.5 + .5 * Math.sin(t * 9)), .5 * words, .6 * joy), joy: Math.max(sleep, joy, hold(t, [H.words[0] + .5, H.words[1]], .3), stretch),
    });
    momo.update(dt);
    show(carrot, eat * (1 - .5 * smooth(u('eat'))), .1, 1.02, 1.5); carrot.rotation.z = 1.2;
    show(brush, teeth, .3 + .12 * Math.sin(t * 11), .82, 1.38);
    show(heart, words * smooth(part(t, [H.words[0] + .8, H.words[0] + 1.4])), 0, 3.1 + .4 * u('words'), .3);
    pads.forEach((pad, i) => show(pad, wait * smooth(u('turn') * 4 - i), -1 + i, .03, 1.35));
    show(bin, tip, 1.75, 0, .55);
    const throwing = part(t, [H.bin[0] + .6, H.bin[0] + 1.5]); show(wrapper, tip * (1 - smooth((throwing - .85) / .15)), lerp(1.05, 1.75, throwing), lerp(1.1, .75, throwing) + arc(throwing, 1.1), lerp(.8, .55, throwing)); wrapper.rotation.z = throwing * 6;
    show(toybox, tidy, -1.75, 0, .6);
    blocks.forEach((block, i) => { const k = part(t, [H.tidy[0] + .4 + i * .5, H.tidy[0] + 1.3 + i * .5]); show(block, tidy, lerp(-.5 + i * .5, -1.9 + i * .18, smooth(k)), lerp(.14, .45, smooth(k)) + arc(k, 1), lerp(1.6, .6, smooth(k))); block.rotation.y = k * 3 + i; });
    show(book, sleep, 0, .12, 1.5); book.rotation.x = .3;
    // The cake: held in his hands, then held out to whoever is watching.
    show(cake, share * (1 + .25 * offer), 0, .55 + .25 * offer + .05 * Math.sin(t * 4) * offer, 1.5 + 1.25 * offer);
    cake.rotation.set(.22 * offer, .5 * Math.sin(t * .8), 0);
    love.forEach((star, i) => { const k = (t * .5 + i / 5) % 1, a = i * TAU / 5 + t; show(star, joy * Math.sin(Math.PI * k), Math.sin(a) * 1.3, 1 + 2 * k, 1.6 + Math.cos(a) * .5); });
    shade.setHeight(momo.pose.y); shade.mesh.position.z = momo.pose.z * .5;
  }
  const scale = AR_MOMO_HEIGHT / TALL;
  object.scale.setScalar(scale);
  const shade = createSoftShadow(THREE, object, { radius: [2, 1.7], opacity: .45, y: .004 / scale });
  update(0);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
