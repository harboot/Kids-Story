import { smooth } from '../../core/story-timeline.js';
import { TAU, arc, createInstances, lambert, lerp } from './props.js';

// What Pipo's three tricks in the orchard are made of; everything is drawn from its time alone.
const clamp = k => Math.max(0, Math.min(1, k));

/** A big apple blossom round Pipo: `show(grow, open, away)`, each 0..1: a bud, an open flower, petals that fly off. */
export function createBlossom(THREE, scene, { y, radius = 1, count = 10 }) {
  const petal = new THREE.IcosahedronGeometry(1, 2).scale(.55, .05, .95).translate(0, 0, .9), petals = createInstances(THREE, scene, 'Blossom petals', petal, lambert(THREE, 0xffffff, { emissive: 0x3a2028 }), count);
  for (let i = 0; i < count; i++) petals.color(i, i % 2 ? 0xffd0de : 0xfff6f8);
  return {
    hide() { petals.mesh.visible = false; },
    show(grow, open, away) {
      petals.mesh.visible = grow > .01 && away < .99;
      for (let i = 0; i < count; i++) {
        const outer = i % 2, a = i / count * TAU, mine = smooth(clamp(open * 1.3 - outer * -.1 - .15 * (1 - outer))), fly = smooth(clamp(away * 1.6 - i / count * .6)), turn = a + 2.6 * fly, r = radius * (1 + outer * .06) + 1.7 * fly;
        petals.put(i, [Math.sin(turn) * r, y + .02 + outer * .03 + 3 * fly, Math.cos(turn) * r], Math.max(.0001, grow * (1 - fly)), [lerp(-1.66, outer ? -.12 : -.5, mine) + 1.2 * fly, turn, .8 * fly]);
      }
    },
  };
}

/** Golden drops of energy that wind up round Pipo: `show(amount, time)`. */
export function createEnergy(THREE, scene, { y, count = 18 }) {
  const drops = createInstances(THREE, scene, 'Energy drops', new THREE.OctahedronGeometry(1, 0).scale(.7, 1, .7), new THREE.MeshBasicMaterial({ color: 0xffffff }), count);
  for (let i = 0; i < count; i++) drops.color(i, [0xffd23a, 0xfff0a0, 0xffa83a][i % 3]);
  return {
    hide() { drops.mesh.visible = false; },
    show(amount, time) {
      drops.mesh.visible = amount > .01;
      for (let i = 0; i < count; i++) { const u = (time * .22 + i / count) % 1, a = u * TAU * 2 + i % 3 * TAU / 3, r = 1.35 - .35 * u; drops.put(i, [Math.sin(a) * r, y + .1 + 3 * u, Math.cos(a) * r], Math.max(.0001, .14 * amount * Math.sin(Math.PI * u)), [0, time * 2 + i, 0]); }
    },
  };
}

/** The way of apple `i` of `count` in a juggle at time `t`: up over his head and back, from hand to hand. */
export function juggleAt(i, count, t, { y }) {
  const u = (t * .42 + i / count) % 1, back = u >= .5, half = back ? u * 2 - 1 : u * 2;
  return [lerp(-1.1, 1.1, smooth(back ? 1 - half : half)), y + .9 + arc(half, 2.1), .62 + (back ? .16 : -.16) * Math.sin(Math.PI * half)];
}
