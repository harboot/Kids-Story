// The far sides of the space station in scene 10: the camera turns freely, so the station is
// finished all round. Behind the rooms (z = -6.1) runs a long round module with portholes and
// handrails; a small ship is docked to it, with radiators below, fuel tanks and a dish on top.
export const BACK = Object.freeze({ y: 1.95, z: -7.05, radius: 1.12, from: -5.9, to: 6.1, end: -10.1 }); // `end`: the ship's nose

export function buildStationBack(THREE, kit, station, lamp) {
  const { mesh, box, round, matte } = kit, { y, z, radius: R, from, to } = BACK, middle = (from + to) / 2, length = to - from;
  const white = 0xf2f5fa, pale = 0xd4dce8, grey = 0x9aa6b8, dark = 0x33405c, orange = 0xff8a4a, sun = 0xffd24a, teal = 0x3ac0b4, gold = 0xf0b83a, red = 0xe8584a, pane = 0x8fd8f8;
  const block = (color, bx, by, bz, w, h, d) => mesh(box, matte(color), bx, by, bz, w, h, d, station), ball = (color, bx, by, bz, a, b = a, c = a) => mesh(round, matte(color), bx, by, bz, a, b, c, station);
  const along = { x: 'rotateZ', z: 'rotateX' }, tube = (color, bx, by, bz, a, b, h, axis = null, sides = 20) => { const shape = new THREE.CylinderGeometry(a, b, h, sides); if (axis) shape[along[axis]](Math.PI / 2); return mesh(shape, matte(color), bx, by, bz, 1, 1, 1, station); };
  const hoop = (color, bx, by, bz, r, w, axis) => { const shape = new THREE.TorusGeometry(r, w, 6, 26); if (axis === 'x') shape.rotateY(Math.PI / 2); return mesh(shape, matte(color), bx, by, bz, 1, 1, 1, station); };

  // The long module: seams, coloured belts, round ends with a small engine each.
  tube(white, middle, y, z, R, R, length, 'x', 24);
  for (let i = 0; i <= 6; i++) hoop(i % 3 ? pale : i ? orange : teal, from + i * length / 6, y, z, R + .02, .07, 'x');
  for (const s of [-1, 1]) { const x = s < 0 ? from : to; ball(pale, x, y, z, .7, R - .02, R - .02); tube(dark, x + s * .85, y, z, s < 0 ? .4 : .22, s < 0 ? .22 : .4, .5, 'x', 12); hoop(grey, x + s * 1.1, y, z, .4, .05, 'x'); }
  // Portholes look back and up, with a warm light inside; rails to hold on to.
  for (const x of [-4.9, -2.9, 3.1, 5.1]) for (const a of [0, .95]) {
    const at = r => [x, y + Math.sin(a) * r, z - Math.cos(a) * r], ring = hoop(grey, ...at(R + .02), .32, .07, 'z'); ring.rotation.x = a;
    const glass = mesh(new THREE.CylinderGeometry(.3, .3, .06, 18).rotateX(Math.PI / 2), a ? matte(pane) : lamp, ...at(R + .01), 1, 1, 1, station); glass.rotation.x = a;
  }
  for (const [x, w] of [[-3.9, 3], [4.1, 3]]) { block(sun, x, y - .55, z - R - .06, w, .06, .06); for (const s of [-1, 0, 1]) block(sun, x + s * (w / 2 - .05), y - .55, z - R + .06, .06, .06, .26); }
  for (const x of [-3.9, 4.1]) { block(teal, x, y + .5, z - R + .1, .7, .3, .12); block(white, x, y + .5, z - R + .03, .42, .1, .04); }

  // The docked ship: a neck, a silver body and a blunt orange nose with two windows.
  tube(pale, .2, y, z - R - .1, .85, .85, .5, 'z'); hoop(orange, .2, y, z - R - .3, .86, .1, 'z');
  tube(white, .2, y, z - R - .95, .8, 1, .9, 'z'); tube(orange, .2, y, z - R - 1.62, .34, .8, .45, 'z'); ball(red, .2, y, z - R - 1.8, .34, .34, .13);
  for (const s of [-1, 1]) { ball(pane, .2 + s * .5, y + .55, z - R - 1, .24, .24, .26); block(0x3a68c8, .2 + s * 1.75, y, z - R - .9, 1.5, .8, .06); for (let i = 0; i < 4; i++) block(pale, .2 + s * (1.02 + i * .49), y, z - R - .9, .05, .84, .1); block(grey, .2 + s * .95, y, z - R - .9, .3, .08, .08); }

  // Radiators hang below, gold tanks and a dish sit on top.
  for (const x of [-3.4, 3.8]) { block(grey, x, y - R - .2, z, .16, .6, .16); block(white, x, y - R - 1.5, z, 1.9, 2.2, .08); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) block(pale, x, y - R - .6 - i * .36, z + s * .06, 1.8, .06, .04); for (const s of [-1, 1]) block(orange, x + s * .95, y - R - 1.5, z, .08, 2.3, .14); }
  for (const x of [-1.5, 1.9]) { ball(gold, x, y + R + .35, z, .6); hoop(grey, x, y + R + .35, z, .6, .05, 'x'); }
  tube(grey, .2, y + R + .5, z, .06, .06, 1.1, null, 8); const dish = mesh(new THREE.SphereGeometry(.8, 16, 6, 0, Math.PI * 2, 0, 1.1).rotateX(1.2), new THREE.MeshLambertMaterial({ color: white, side: THREE.DoubleSide, flatShading: true }), .2, y + R + 1.7, z + .5, 1, 1, 1, station); dish.name = 'Back dish'; ball(red, .2, y + R + 1.15, z - .1, .14);

  // Under and over the two rooms: panels, vents and lights, so they are not plain boxes from there.
  for (const [x, w, trim] of [[-4.3, 3.4, teal], [4.5, 3, orange]]) for (const s of [-1, 1]) {
    const top = 1.95 + s * 1.75, face = top + s * .03; block(pale, x, face, -4.8, w - .5, .06, 1.6); for (const k of [-1, 1]) block(trim, x + k * (w / 2 - .12), face, -4.8, .1, .08, 1.9);
    for (let i = 0; i < 4; i++) block(grey, x - .9 + i * .24, top + s * .07, -4.5, .1, .06, .8); mesh(round, lamp, x + .8, top + s * .1, -4.8, .16, .1, .16, station);
  }
}
