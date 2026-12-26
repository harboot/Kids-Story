import { createHitBox } from '../../core/story-scene.js';

// The car being built (original design), facing +x, its wheels on y = 0. Its front door on
// the camera side (+z) is a part of its own: the arm brings it. `DOOR` is the door's top.
export const CAR = Object.freeze({ length: 3.6, half: .9, top: 1.75 });
export const DOOR = Object.freeze({ x: .1, y: 1.45, z: .94 });
export const PAINTS = Object.freeze([0xe8493f, 0x2f8fe0, 0xffc22e, 0x35b56a]);
const DARK = 0x333b49, BLACK = 0x1d222b, STEEL = 0xc4cedc, GLASS = 0x9fdcf5, SEAT = 0x6a4a3a, WHITE = 0xfffaf0;

function paintMaterial(THREE) { const paint = new THREE.MeshLambertMaterial({ color: PAINTS[0], flatShading: true }); paint.userData.recolors = true; return paint; }

/** The door on its own; its origin is the middle of its top edge. */
export function createDoor(THREE, parent, kit, paint = paintMaterial(THREE), { name = 'Car door' } = {}) {
  const { shapes, group, mesh, matte, box } = kit, door = group(parent, name), d = shapes(door);
  const part = (x, y, z, w, h, t) => mesh(box, paint, x, y, z, w, h, t, door);
  part(0, -.79, 0, 1.12, .7, .08); part(0, -.04, 0, 1.0, .08, .08); for (const x of [-.53, .53]) part(x, -.25, 0, .06, .42, .08);
  d.box(GLASS, 0, -.26, -.01, 1.0, .36, .03); d.box(WHITE, -.22, -.24, .012, .09, .26, .008).rotation.z = -.5;
  d.box(STEEL, -.3, -.6, .06, .26, .07, .04); d.box(STEEL, 0, -.9, .046, 1.12, .045, .012);
  return { object: door, paint };
}

export function createCar(THREE, parent, kit, { name = 'Car', hitArea = true } = {}) {
  const { shapes, group, mesh, matte, box, round } = kit, object = group(parent, name), body = group(object, `${name} body`), s = shapes(body), paint = paintMaterial(THREE);
  const part = (x, y, z, w, h, d) => mesh(box, paint, x, y, z, w, h, d, body);
  // The shell: floor, bonnet, boot, the far side, and the side toward us with its doorway.
  s.box(DARK, 0, .34, 0, 3.5, .14, 1.5);
  part(1.25, .72, 0, 1.0, .62, 1.76); part(-1.2, .76, 0, 1.1, .7, 1.76); part(0, .72, -.82, 1.5, .62, .12);
  part(1.85, .6, 0, .2, .34, 1.62); part(-1.82, .6, 0, .16, .34, 1.62); part(.1, .45, .82, 1.36, .12, .12);
  mesh(round, paint, 1.35, 1.0, 0, .55, .16, .8, body);
  // Inside the doorway: a seat and the steering wheel.
  s.box(SEAT, -.36, .72, .2, .5, .16, .6); s.box(SEAT, -.58, 1.02, .2, .14, .5, .6); s.ring(BLACK, .48, 1.0, .2, .19, .035, 18).rotation.set(0, Math.PI / 2 - .3, 0);
  // Pillars, roof and glass.
  for (const z of [-.8, .8]) { part(.78, 1.24, z, .09, .52, .09).rotation.z = .42; part(-.62, 1.26, z, .12, .5, .09); part(-1.25, 1.24, z, .09, .52, .09).rotation.z = -.5; s.box(GLASS, -.93, 1.22, z, .46, .34, .03); }
  part(-.3, 1.58, 0, 1.9, .14, 1.7); mesh(round, paint, -.3, 1.64, 0, .9, .11, .78, body);
  s.box(GLASS, .8, 1.25, 0, .04, .56, 1.5).rotation.z = .42; s.box(GLASS, -1.27, 1.24, 0, .04, .54, 1.5).rotation.z = -.5; s.box(GLASS, -.3, 1.25, -.82, 1.6, .46, .03);
  // Lamps, grille, bumpers and number plate.
  const head = new THREE.MeshBasicMaterial({ color: 0x8a8458 }); head.userData.recolors = true;
  for (const z of [-.55, .55]) { mesh(round, head, 1.96, .7, z, .09, .14, .17, body).name = 'Head lamp'; s.ring(STEEL, 1.96, .7, z, .16, .03, 16).rotation.y = Math.PI / 2; s.box(0xff4a3a, -1.92, .76, z, .05, .16, .28); }
  for (let i = 0; i < 4; i++) s.box(BLACK, 1.96, .5 + i * .07, 0, .03, .03, .6);
  for (const x of [-1.92, 1.97]) s.box(STEEL, x, .42, 0, .14, .14, 1.82); s.box(WHITE, 2.06, .42, 0, .02, .1, .4);
  // Four wheels with arches and spoked hubs.
  const wheels = [];
  for (const x of [-1.2, 1.22]) for (const side of [-1, 1]) {
    const arch = s.ring(DARK, x, .36, side * .89, .42, .055, 20, Math.PI); arch.rotation.z = 0;
    const wheel = group(object, `${name} wheel`, x, .34, side * .84), w = shapes(wheel);
    w.pipe(BLACK, 0, 0, 0, .34, .34, .24, 22).rotation.x = Math.PI / 2; w.pipe(STEEL, 0, 0, side * .13, .2, .2, .03, 18).rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) w.box(DARK, 0, 0, side * .148, .045, .34, .012).rotation.z = i / 5 * Math.PI;
    w.ball(STEEL, 0, 0, side * .16, .06);
    wheels.push(wheel);
  }
  const hit = hitArea ? createHitBox(THREE, object, { radius: 1.5, y: 1, name: `${name} hit area` }) : null;
  return {
    object, hit, paint, wheels,
    /** 0..1: the headlamps shine. */
    lights(k) { head.color.set(0x8a8458).lerp(new THREE.Color(0xfff6a0), k); },
  };
}
