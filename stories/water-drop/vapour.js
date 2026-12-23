import { TAU, chance, createInstances, lerp } from './props.js';

// Plip as water vapour: a cloud of soft puffs that winds round Plip and can draw pictures.
const COUNT = 60;
/** Points along a closed outline, evenly spread over the puffs. */
function along(points) {
  const sides = points.map((p, i) => Math.hypot(points[(i + 1) % points.length][0] - p[0], points[(i + 1) % points.length][1] - p[1])), total = sides.reduce((a, b) => a + b, 0);
  return Array.from({ length: COUNT }, (_, n) => { let left = n / COUNT * total, i = 0; while (left > sides[i]) left -= sides[i++]; const [a, b] = [points[i], points[(i + 1) % points.length]], k = left / sides[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; });
}
const round = (n, at) => Array.from({ length: n }, (_, i) => at(i / n * TAU));
/** The pictures the mist draws, about 2.6 wide, round [0, 0]. */
export const PICTURES = Object.freeze({
  heart: along(round(48, a => [1.3 * Math.sin(a) ** 3, 1.05 * Math.cos(a) - .42 * Math.cos(2 * a) - .16 * Math.cos(3 * a) - .08 * Math.cos(4 * a)])),
  fish: along([...Array.from({ length: 27 }, (_, i) => { const a = -2.75 + i / 26 * 5.5; return [-.3 + 1.05 * Math.cos(a), .68 * Math.sin(a)]; }), [-1.75, .7], [-1.5, 0], [-1.75, -.7]]),
  star: along(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .58 : 1.4, a = i / 10 * TAU; return [r * Math.sin(a), r * Math.cos(a)]; })),
});

export function createVapour(THREE, scene) {
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .34, depthWrite: false }), puffs = createInstances(THREE, scene, 'Vapour', new THREE.IcosahedronGeometry(.2, 1), material, COUNT);
  let time = 0;
  const vapour = {
    /** Where Plip is; `amount` of mist 0..1; `whirl` 0..1 opens the spiral wide and tall; `picture` drawn as much as `draw`. */
    x: 0, y: 0, z: 0, amount: 0, whirl: 0, picture: 'heart', draw: 0,
    update(dt) {
      time += dt; const { x, y, z, amount, whirl, draw } = vapour, picture = PICTURES[vapour.picture]; puffs.mesh.visible = amount > .01; material.opacity = lerp(.34, .85, draw);
      for (let i = 0; i < COUNT; i++) { // a spiral that widens downward, like a little whirlwind tail
        const u = (i + .5) / COUNT, a = u * TAU * 3.2 - time * 1.5, r = lerp(.3 + .75 * Math.sin(Math.PI * Math.min(1, u * 1.15)), .9 + .9 * u, whirl), h = lerp(-.9 + 1.5 * u, -1.6 + 4.6 * u, whirl), [px, py] = picture[i];
        const swirl = [Math.sin(a) * r, h + .06 * Math.sin(time * 1.4 + i), Math.cos(a) * r], drawn = [px * 1.15, 3.75 + py * 1.15 + .04 * Math.sin(time * 1.6 + i), -.5];
        puffs.put(i, [x + lerp(swirl[0], drawn[0], draw), y + lerp(swirl[1], drawn[1], draw), z + lerp(swirl[2], drawn[2], draw)], Math.max(.0001, amount * lerp(.55 + .75 * chance(i), .8, draw)));
      }
    },
    reset() { time = 0; Object.assign(vapour, { x: 0, y: 0, z: 0, amount: 0, whirl: 0, draw: 0, picture: 'heart' }); },
  };
  return vapour;
}

/** Streaks of cool wind that blow from left to right past the middle; `amount` 0..1. */
export function createBreeze(THREE, scene) {
  const count = 22, streaks = createInstances(THREE, scene, 'Breeze', new THREE.IcosahedronGeometry(1, 1).scale(.9, .035, .035), new THREE.MeshBasicMaterial({ color: 0xe8f8ff }), count); let time = 0;
  return { amount: 0,
    update(dt) { time += dt; streaks.mesh.visible = this.amount > .01; for (let i = 0; i < count; i++) { const u = (time * (.5 + .25 * chance(i)) + chance(i + 30)) % 1; streaks.put(i, [-6 + 12 * u, .3 + 3 * chance(i + 7) + .25 * Math.sin(u * 6 + i), -2.4 + 3.4 * chance(i + 12)], Math.max(.0001, this.amount * Math.sin(Math.PI * u) * (.6 + .6 * chance(i + 3)))); } },
    reset() { time = 0; this.amount = 0; } };
}
