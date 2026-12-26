// The hospital playroom: warm walls, a big window with rain, a round rug and soft things.
export const PLAYROOM = Object.freeze({ half: 7, back: -5.6, front: 7.4, height: 5.4 });
export const WINDOW = Object.freeze({ x: 0, y: 3, w: 4.6, h: 2.6 });

export function createPlayroom(THREE, scene, kit) {
  const hall = kit.group(scene, 'Playroom'), own = kit.shapes(kit.group(hall, 'Playroom parts', .0037, .0023, .0029)), { half: H, back: B, front: F, height: T } = PLAYROOM;
  for (let i = 0; i < 14; i++) own.box(i % 2 ? 0xd9a873 : 0xe0b27e, -H + .5 + i, -.1, (B + F) / 2, .985, .2, F - B);
  own.box(0xfbe8c8, 0, T / 2, B - .2, H * 2 + .4, T, .4); for (const side of [-1, 1]) own.box(0xf6dcc0, side * (H + .2), T / 2, (B + F) / 2, .4, T, F - B);
  own.box(0x9fd0c8, 0, .55, B + .02, H * 2, 1.1, .05); own.box(0xffffff, 0, 1.13, B + .05, H * 2, .08, .08);
  const { x, y, w, h } = WINDOW;
  own.box(0x5d7390, x, y, B + .02, w, h, .03); for (let i = 0; i < 4; i++) own.ball(0x7c90ab, -1.6 + i * 1.1, y + .8 + (i % 2) * .15, B + .05, .7, .28, .02);
  for (const dx of [-w / 2, 0, w / 2]) own.box(0xffffff, x + dx, y, B + .14, .11, h + .11, .08); for (const dy of [-h / 2, h / 2]) own.box(0xffffff, x, y + dy, B + .14, w + .11, .11, .08); own.box(0xe8dcc8, x, y - h / 2 - .12, B + .2, w + .5, .1, .34);
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) own.pipe(i % 2 ? 0xff9a7a : 0xff8a6a, side * (w / 2 + .2 + i * .22), y - .05, B + .22, .12, .15, h + .5, 8);
  // Drawings on the wall, a round rug and a potted plant.
  for (const [px, tint] of [[-5, 0xffd23a], [-3.7, 0x6fb0f0], [4.4, 0xff8fb4]]) { own.box(0xffffff, px, 2.7 + (px % 1) * .2, B + .03, .95, .75, .03); own.ball(tint, px, 2.7 + (px % 1) * .2, B + .07, .24, .2, .012); }
  own.pipe(0xff9a7a, 0, .012, .2, 3.3, 3.3, .02, 48); own.pipe(0xffe0b0, 0, .026, .2, 2.7, 2.7, .012, 48);
  own.pipe(0xd9704a, 6.2, .35, -4.8, .36, .28, .7, 14); for (let i = 0; i < 7; i++) own.ball(i % 2 ? 0x3f9e4a : 0x57b85a, 6.2 + Math.sin(i) * .3, 1 + (i % 3) * .25, -4.8 + Math.cos(i * 2) * .25, .28, .34, .2);
}

/** Rain on the window: drops that run down and start again at the top. */
export function createRain(THREE, scene, kit) {
  const { x, y, w, h } = WINDOW, drops = Array.from({ length: 26 }, (_, i) => {
    const drop = kit.group(scene, 'Rain drop'); kit.shapes(drop).box(0xd5ecff, 0, 0, 0, .022, .2, .01);
    return { drop, x: x - w / 2 + .15 + (i * .73) % (w - .3), phase: (i * .37) % 1 };
  });
  let time = 0;
  return {
    update(dt) { time += dt; for (const { drop, x: at, phase } of drops) { const u = (time * .55 + phase) % 1; drop.position.set(at, y + h / 2 - .14 - u * (h - .28), PLAYROOM.back + .08); } },
    reset() { time = 0; },
  };
}
