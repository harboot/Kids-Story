// The greenhouse: open at the front, a tiled path, glass walls on white frames and a
// pitched roof, with more strawberry beds at the back.
import { createBed } from './picker.js';

export const GLASSHOUSE = Object.freeze({ half: 8, back: -7, front: 8.4, height: 5.6 });

export function createFarm(THREE, scene, kit) {
  const hall = kit.group(scene, 'Greenhouse'), own = kit.shapes(kit.group(hall, 'Greenhouse parts', .0037, .0023, .0029)), { half: H, back: B, front: F, height: T } = GLASSHOUSE;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) own.box((i + j) % 2 ? 0xc9b08a : 0xd3bb95, -H + .89 + i * 1.78, -.1, B + .86 + j * 1.71, 1.76, .2, 1.69);
  for (const x of [-1, 1]) own.box(0x6fbf5a, x * (H - .6), .012, (B + F) / 2, 1, .02, F - B - .3);
  // Sky behind the glass, white frames, hills and the sun.
  own.box(0xbfe4f7, 0, T / 2, B - .25, H * 2 + .6, T, .3); for (const side of [-1, 1]) own.box(0xcdeaf8, side * (H + .2), T / 2, (B + F) / 2, .3, T, F - B);
  for (let i = 0; i < 5; i++) own.ball(i % 2 ? 0x7cc46a : 0x8fd07a, -6.4 + i * 3.2, .3, B - .15, 2.4, 1.9 + (i % 2) * .6, .1);
  own.ball(0xffe27a, 4.6, 4.5, B - .08, .6, .6, .04);
  for (let x = -H; x <= H; x += 2) own.box(0xffffff, x, T / 2, B, .1, T, .1);
  for (const y of [1.1, 3.4, T]) { own.box(0xffffff, 0, y, B, H * 2, .1, .1); for (const side of [-1, 1]) own.box(0xffffff, side * H, y, (B + F) / 2, .1, .1, F - B); }
  for (let z = B; z <= F; z += 2.6) for (const side of [-1, 1]) { own.box(0xffffff, side * H, T / 2, z, .1, T, .1); own.box(0xffffff, side * H / 2, T + .85, z, H + .5, .09, .09).rotation.z = -side * .21; }
  own.box(0xffffff, 0, T + 1.7, (B + F) / 2, .12, .12, F - B);
  for (const [x, length] of [[-4.2, 6], [4.2, 6]]) {
    const bed = createBed(THREE, hall, kit, { name: `Back bed ${x < 0 ? 1 : 2}`, length }); bed.position.set(x, 0, -5.4);
    const s = kit.shapes(kit.group(bed, 'Back berries', .0017, .0013, .0019)); for (let i = 0; i < 9; i++) s.ball(i % 4 === 0 ? 0xb5d86a : 0xe8383f, -length / 2 + .4 + i * (length - .8) / 8, .86, .57, .09, .11, .09);
  }
}
