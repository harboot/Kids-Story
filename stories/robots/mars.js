// Mars (red sand, rocks, round hills, a pale sky with a bluish sunset) and, in the front-left
// corner, the control room on Earth where Raka and Tobo watch.
export const MARS = Object.freeze({ half: 9, back: -6.6, front: 6.4 });
export const EARTH = Object.freeze({ x: -5.9, z: 3.1, halfX: 2.2, halfZ: 1.8, floor: .14 });
export const DRILL_ROCK = Object.freeze([.1, 0]);
export const SUN = Object.freeze([-3.2, 2.7]);

export function createMars(THREE, scene, kit) {
  const hall = kit.group(scene, 'Mars'), own = kit.shapes(kit.group(hall, 'Mars parts', .0037, .0023, .0029)), { half: H, back: B, front: F } = MARS;
  own.box(0xc4673f, 0, -.15, (B + F) / 2, H * 2, .3, F - B);
  for (let i = 0; i < 60; i++) { const x = -8.6 + (i * 5.37) % 17.2, z = B + .5 + (i * 2.71) % 12; if (Math.abs(z) > 1.3) own.ball(i % 3 ? 0xa9512f : 0xd97f52, x, 0, z, .12 + (i % 4) * .06, .08 + (i % 3) * .04, .12 + (i % 5) * .03); }
  own.ball(0xb85c38, DRILL_ROCK[0], .04, DRILL_ROCK[1], .48, .22, .42);
  own.box(0xf0b48a, 0, 2.6, B - .2, H * 2, 5.2, .4); own.box(0xd98a70, 0, 5.6, B - .2, H * 2, .8, .4);
  for (let i = 0; i < 7; i++) own.ball(i % 2 ? 0x9a4228 : 0xad4e2e, -7.8 + i * 2.6, 0, B + .2 + (i % 2) * .25, 1.8, 1 + (i % 3) * .5, .5);
  own.ball(0x9fc8f0, SUN[0], SUN[1], B + .02, .85, .85, .04); own.ball(0xeaf6ff, SUN[0], SUN[1], B + .08, .42, .42, .04); own.ball(0xc8b8b0, 4.6, 4.6, B + .05, .22, .18, .04);
  // The control room: a floor on a rim, a big screen, a chair and little lights.
  const { x, z, halfX: w, halfZ: d, floor } = EARTH;
  own.box(0x27406a, x, floor / 2, z, w * 2, floor, d * 2); for (const side of [-1, 1]) { own.box(0x8fd0ff, x + side * w, floor + .02, z, .08, .06, d * 2); own.box(0x8fd0ff, x, floor + .02, z + side * d, w * 2, .06, .08); }
  own.box(0x333b49, x, 1.55, z - d + .18, 3.5, 2.3, .18); own.box(0xc4673f, x, 1.25, z - d + .28, 3.2, 1.2, .02); own.box(0xf0b48a, x, 2.25, z - d + .28, 3.2, .8, .02); own.box(0x333b49, x, .25, z - d + .18, .3, .4, .2);
  for (let i = 0; i < 7; i++) own.ball([0x5ce08a, 0xffd23a, 0xff6a5a][i % 3], x - 1.5 + i * .5, 2.82, z - d + .22, .05);
}

/** A faint make-believe Tobo with a bowl helmet, shown for a moment on Mars. */
export function createDream(THREE, parent, kit) {
  const { group, mesh, round, box } = kit, object = group(parent, 'Dream Tobo');
  const faint = (tint, opacity) => new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity, depthWrite: false });
  const body = faint(0xffd88a, .42), eye = faint(0x333b49, .5), bowl = faint(0xcfefff, .25);
  mesh(box, body, 0, .65, 0, .8, .6, .55, object); mesh(box, body, 0, 1.3, 0, .66, .46, .48, object); for (const x of [-.15, .15]) mesh(round, eye, x, 1.34, .26, .08, .08, .03, object);
  for (const x of [-.32, .32]) mesh(round, body, x, .18, 0, .14, .18, .18, object);
  const arm = group(object, 'Dream arm', .45, .8, 0); mesh(box, body, .2, .18, 0, .12, .5, .12, arm);
  mesh(round, bowl, 0, 1.36, 0, .56, .5, .52, object);
  return { object, arm };
}
