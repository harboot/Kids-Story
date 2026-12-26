import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// The playground (scene 5): a lawn with a soft coloured floor in the middle, a low fence, round
// trees and hills behind it. The slide is in slide.js.
export const PLAYGROUND = Object.freeze({ half: 9.5, back: -8, front: 9 });

export function createPlayground(THREE, scene, kit) {
  const park = addGroup(THREE, scene, 'Playground'), { box, ball, pipe } = shapesOf(THREE, kit)(park), { half: H, back: B } = PLAYGROUND, flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), WHITE = 0xfffaf0;
  box(0x9ad46a, 0, -.55, 0, 80, 1, 80);
  // Soft floor in big round patches.
  for (const [x, z, r, tint, y] of [[-.6, -.4, 6.6, 0xf8c89a, -.045], [-1, -2.6, 3.9, 0xffdca8, -.035], [4.2, .8, 2.9, 0xb8e0f0, -.035], [-5, 1.2, 2.5, 0xffc8d0, -.03]]) pipe(tint, x, y, z, r, r, .06, 40);
  const grass = createInstances(THREE, park, 'Grass', new THREE.ConeGeometry(.07, .3, 4).translate(0, .15, 0), lambert(THREE, 0xffffff), 260);
  for (let i = 0; i < 260; i++) { const a = i * 2.39996, r = 7 + 7 * chance(i); grass.put(i, [Math.sin(a) * r - .6, -.06, Math.cos(a) * r * .9 - .4], .7 + .8 * chance(i + 7), [.2 * (chance(i + 3) - .5), a, 0]); grass.color(i, [0x7cc452, 0x8ad05e, 0x6ab546][i % 3]); }
  const petals = createInstances(THREE, park, 'Daisies', new THREE.SphereGeometry(1, 7, 5), lambert(THREE, 0xffffff), 70); for (let i = 0; i < 70; i++) { const a = i * 1.7, r = 7.4 + 5.5 * chance(i + 90); petals.put(i, [Math.sin(a) * r - .6, .05, Math.cos(a) * r * .9 - .4], [.1, .05, .1]); petals.color(i, [0xffffff, 0xffd24a, 0xff8fb4, 0xc8a0f0][i % 4]); }
  // A fence with round tops.
  for (let i = 0; i <= 38; i++) { const x = -19 + i, tint = [0xf2705a, 0xffd24a, 0x58b4d8, 0x8ccf6a][i % 4]; box(tint, x, .55, B, .34, 1.1, .1); pipe(tint, x, 1.1, B, .17, .17, .1, 12).rotation.x = Math.PI / 2; } for (const y of [.35, .85]) box(WHITE, 0, y, B - .08, 38, .12, .08);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { box([0xf2705a, 0xffd24a, 0x58b4d8, 0x8ccf6a][i % 4], s * 13, .55, B + 1 + i, .1, 1.1, .34); }
  // Hills, trees, clouds and the sun.
  for (const [x, z, r, tint] of [[-17, -24, 11, 0x86c85c], [2, -30, 14, 0x9ad872], [20, -25, 12, 0x7cc05a]]) ball(tint, x, -2, z, r, r * .55, r * .6);
  for (const [x, z, r, tint] of [[-11.5, -9.6, 1.5, 0x74c25a], [-3.8, -11, 1.7, 0x8ad05e], [1.6, -10.4, 1.3, 0x68b650], [6.4, -10.8, 1.6, 0x7ecb62], [11.4, -9.2, 1.5, 0x8ad05e], [-14.6, -1, 1.5, 0x7ecb62], [14.8, -.6, 1.5, 0x74c25a], [-14.4, 6, 1.4, 0x8ad05e], [14.4, 6.4, 1.4, 0x68b650]]) {
    pipe(0x9a6a3c, x, 1.1 * r / 1.5, z, .18, .28, 2.2 * r / 1.5, 7); for (const [dx, dy, dz, k] of [[0, 2.3, 0, 1], [-.72, 1.95, .2, .66], [.72, 2, 0, .7], [.1, 2.95, .1, .62]]) ball(tint, x + dx * r, dy * r, z + dz, r * k, r * k * .92, r * k);
  }
  const sky = addGroup(THREE, park, 'Sky'), puff = new THREE.SphereGeometry(1, 12, 8), white = flat(0xffffff); for (const [x, y, z, r] of [[-13, 13, -30, 2.3], [6, 15.5, -32, 2.6], [19, 12, -28, 2]]) for (const [dx, dy, k] of [[0, 0, 1], [-1.1, -.25, .7], [1.1, -.2, .75], [.4, .35, .7]]) kit.mesh(puff, white, x + dx * r, y + dy * r, z, r * k, r * k * .7, r * k * .5, sky).name = 'Cloud';
  kit.mesh(puff, flat(0xffe27a), 12, 17, -34, 2.2, 2.2, 2.2, sky).name = 'Sun'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, ray = kit.mesh(kit.box, flat(0xfff0b0), 12 + Math.sin(a) * 3.2, 17 + Math.cos(a) * 3.2, -34, .22, .9, .1, sky); ray.rotation.z = -a; ray.name = 'Sun ray'; }
}
