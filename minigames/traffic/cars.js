// The cars: five shapes in eight colors, each one mesh, with a soft shadow on the road.
import { mergeColoredParts } from '../../core/merge-parts.js';
import { CAR_WIDTH, KINDS, LENGTHS, MAX_CARS } from './game.js';

export const COLORS = Object.freeze([0xf0584f, 0xffc93c, 0x3f8fe0, 0x58bf6b, 0xff8f3d, 0x9a6fd6, 0xfff6e8, 0x2fb8b0]);
const GLASS = 0x35566b, DARK = 0x2c343c;

// A side view pushed out to the car's width; the nose points to +z.
function slab(THREE, points, width) {
  const shape = new THREE.Shape(points.map(p => new THREE.Vector2(...p))), bevel = .07;
  return new THREE.ExtrudeGeometry(shape, { depth: width - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2 })
    .translate(0, 0, -(width - 2 * bevel) / 2).rotateY(-Math.PI / 2);
}
const block = (a, b, low, high, cut = .1) => [[a, low], [b, low], [b, high - cut], [b - cut, high], [a + cut, high], [a, high - cut]];

function createCar(THREE, make, id, small) {
  const kind = KINDS[id % KINDS.length], long = LENGTHS[kind] / 2, paint = COLORS[id % COLORS.length], W = CAR_WIDTH;
  const g = new THREE.Group(), body = new THREE.Group(); g.name = 'Car ' + id; g.add(body);
  const { add, tube, box } = make;
  const ball = (rx, ry, rz, x, y, z, color, parent) => { const m = add(small, color, x, y, z, parent, false); m.scale.set(rx, ry, rz); return m; };
  const part = (points, width, color) => add(slab(THREE, points, width), color, 0, 0, 0, body, false);
  // cabin: glass with a roof of the car's color, seen from above with its slanted windows.
  const cabin = (back, front, foot, top, slantBack, slantFront) => {
    part([[back, foot - .05], [front, foot - .05], [front - slantFront, top], [back + slantBack, top]], W * .86, GLASS);
    part(block(back + slantBack - .03, front - slantFront + .03, top - .06, top + .09, .05), W * .84, paint);
  };
  let hood = .62, nose = long;
  if (kind === 'mini') { part(block(-long, long, .2, .66, .16), W, paint); cabin(-.72, .5, .66, 1.12, .2, .34); hood = .66; }
  if (kind === 'sedan') { part(block(-long, long, .2, .62, .13), W, paint); cabin(-.75, .48, .62, 1.05, .3, .36); }
  if (kind === 'van') { part(block(-long, long, .2, .8, .14), W, paint); cabin(-long + .06, .78, .8, 1.3, .08, .36); hood = .8; for (const x of [-.25, .25]) box(.07, .06, 1.1, x, 1.43, -.3, 0xffffff, body, false); }
  if (kind === 'pickup') {
    part(block(-long, long, .2, .62, .12), W, paint); cabin(-.3, .6, .62, 1.12, .1, .32);
    box(W - .2, .06, .74, 0, .64, -.76, 0x8b5e3c, body, false);
    for (const [x, z, color] of [[-.2, -.95, 0xffd35c], [.2, -.9, 0xf0584f], [0, -.6, 0x7ccf5f]]) ball(.19, .17, .19, x, .78, z, color, body);
  }
  if (kind === 'bus') {
    part(block(-long, long, .2, .85, .12), W, paint); cabin(-long + .05, long - .05, .85, 1.35, .06, .16); hood = .85;
    for (let i = 0; i < 5; i++) box(W * .88, .5, .07, 0, 1.08, -1.2 + i * .55, paint, body, false);
    box(.55, .09, .7, 0, 1.49, -.5, 0xffffff, body, false);
  }
  box(W + .03, .1, 2 * long - .3, 0, .42, 0, 0xffffff, body, false).scale.y = .07;
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) { const w = tube(.24, .18, x * (W / 2 - .05), .24, z * (long - .46), DARK, body); w.rotation.z = Math.PI / 2; const c = tube(.11, .2, x * (W / 2 - .05), .24, z * (long - .46), 0xe8eef0, body); c.rotation.z = Math.PI / 2; }
    // Big headlights that look like eyes, also from above.
    ball(.17, .17, .13, x * .29, hood - .04, nose - .1, 0xffffff, body); ball(.085, .09, .06, x * .27, hood + .03, nose + .01, DARK, body);
    ball(.11, .09, .05, x * .36, hood - .16, -long + .01, 0xd93a34, body);
  }
  body.traverse(m => { if (m.isMesh) m.castShadow = false; });
  mergeColoredParts(THREE, body);
  return { group: g, body, long };
}

export function createCars(THREE, make, scene) {
  const shadow = new THREE.MeshBasicMaterial({ color: 0x1b2733, transparent: true, opacity: .26, depthWrite: false });
  const round = new THREE.Shape(), r = .22;
  round.moveTo(-.5 + r, -.5); round.lineTo(.5 - r, -.5); round.quadraticCurveTo(.5, -.5, .5, -.5 + r); round.lineTo(.5, .5 - r); round.quadraticCurveTo(.5, .5, .5 - r, .5);
  round.lineTo(-.5 + r, .5); round.quadraticCurveTo(-.5, .5, -.5, .5 - r); round.lineTo(-.5, -.5 + r); round.quadraticCurveTo(-.5, -.5, -.5 + r, -.5);
  const plate = new THREE.ShapeGeometry(round).rotateX(-Math.PI / 2);
  const small = new THREE.SphereGeometry(1, 11, 7);
  return Array.from({ length: MAX_CARS }, (_, id) => {
    const car = createCar(THREE, make, id, small), under = new THREE.Mesh(plate, shadow);
    under.name = 'Shadow'; under.scale.set(CAR_WIDTH + .25, 1, 2 * car.long + .25); under.renderOrder = 1;
    scene.add(car.group, under); car.group.visible = under.visible = false;
    return { ...car, under, lean: 0 };
  });
}
