import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01, lerp } from './props.js';

// The rescue snake robot (original design): a chain of jointed rings with little wheels, and
// a head with a lamp and a camera. Every ring follows where the head has been.
export const SNAKE = Object.freeze({ parts: 13, gap: .22, radius: .19 });
const ORANGE = 0xff8a1f, DARK = 0x333b49, STEEL = 0xb4c0d0, BLACK = 0x1d222b;

/** A way along points [x, y, z]; `at(s)` is the place `s` units along it (straight on before the start). */
export function makePath(points) {
  const marks = [0];
  for (let i = 1; i < points.length; i++) marks.push(marks[i - 1] + Math.hypot(...points[i].map((v, a) => v - points[i - 1][a])));
  const length = marks.at(-1);
  return { length, at(s, out = [0, 0, 0]) {
    let i = 1; while (i < marks.length - 1 && marks[i] < s) i++;
    const k = Math.min(1, (s - marks[i - 1]) / (marks[i] - marks[i - 1] || 1));
    for (let a = 0; a < 3; a++) out[a] = lerp(points[i - 1][a], points[i][a], k);
    return out;
  } };
}

export function createSnake(THREE, parent, kit, { name = 'Snake', hitArea = true } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name);
  const parts = Array.from({ length: SNAKE.parts }, (_, i) => {
    const part = group(object, `${name} part ${i + 1}`), s = shapes(group(part, `${name} ring`, .0013, .0017, .0011)), r = SNAKE.radius - Math.max(0, i - 8) * .02;
    if (i === 0) {
      s.ball(ORANGE, 0, 0, .02, r * 1.15, r, r * 1.35); s.ball(DARK, 0, .02, .22, r * .8, r * .7, .09); s.box(STEEL, 0, r - .01, -.02, .08, .05, .2);
      s.ball(0x9fd8ff, -.07, .04, .29, .045); s.ball(BLACK, -.07, .04, .325, .022);
    } else {
      s.pipe(i % 2 ? ORANGE : 0xffb02e, 0, 0, 0, r, r, .17, 16).rotation.x = Math.PI / 2; s.ball(DARK, 0, 0, -.11, r * .7); s.box(STEEL, 0, r, 0, .05, .02, .1);
      for (const side of [-1, 1]) s.pipe(BLACK, side * r, -r * .45, 0, .05, .05, .05, 10).rotation.z = Math.PI / 2;
    }
    return part;
  });
  const glass = new THREE.MeshBasicMaterial({ color: 0x55606c }); glass.userData.recolors = true;
  mesh(kit.round, glass, .07, .04, .3, .05, .05, .025, parts[0]).name = `${name} lamp`;
  const beam = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide });
  const light = group(parts[0], `${name} beam`, .07, .04, .32), shine = mesh(new THREE.ConeGeometry(.22, .8, 18, 1, true), beam, 0, 0, .4, 1, 1, 1, light);
  shine.rotation.x = -Math.PI / 2; shine.name = `${name} light`;
  const hit = hitArea ? createHitBox(THREE, parts[3], { radius: .9, y: .1, name: `${name} hit area` }) : null;
  const here = [0, 0, 0], ahead = [0, 0, 0], behind = [0, 0, 0];
  let time = 0;
  return {
    object, hit, parts,
    /** The head is `s` along `path`; `wiggle` 0..1 slithers, `lamp` 0..1 lights up, `peek` lifts the head. */
    place(path, s, { wiggle = 0, lamp = 0, peek = 0 } = {}) {
      parts.forEach((part, i) => {
        const at = s - i * SNAKE.gap;
        path.at(at, here); path.at(at + .36, ahead); path.at(at - .36, behind); // a ring turns gently round a corner
        const dx = ahead[0] - behind[0], dy = ahead[1] - behind[1], dz = ahead[2] - behind[2], flat = Math.hypot(dx, dz) || 1e-6;
        const side = .07 * wiggle * Math.sin(at * 6);
        part.position.set(here[0] + dz / flat * side, here[1] + peek * Math.max(0, .34 - i * .12), here[2] - dx / flat * side);
        part.rotation.set(-Math.atan2(dy, flat) - .25 * peek * (i === 0 ? 1 : 0), Math.atan2(dx, dz) + .15 * wiggle * Math.cos(at * 6), 0, 'YXZ');
      });
      glass.color.set(0x55606c).lerp(bright, clamp01(lamp)); light.visible = lamp > .03; light.scale.setScalar(Math.max(.01, lamp));
    },
    update(dt) { time += dt; },
    reset() { time = 0; },
  };
}
const bright = { r: 1, g: .97, b: .75, isColor: true };

/** The little kitten; its origin is between its paws, its front +z. */
export function createKitten(THREE, parent, kit, { name = 'Kitten' } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name), body = group(object, `${name} body`), s = shapes(body), FUR = 0xf6b25a, CREAM = 0xfff6e4, DEEP = 0xd9883a;
  s.ball(FUR, 0, .22, -.08, .18, .17, .25); s.ball(CREAM, 0, .19, .09, .12, .12, .09); for (const x of [-.09, .09]) { s.ball(CREAM, x, .05, .14, .055, .05, .08); s.ball(FUR, x * 1.3, .07, -.22, .07, .09, .1); }
  for (const z of [-.2, -.08, .04]) s.ball(DEEP, 0, .37, z, .12, .03, .035);
  const head = group(body, `${name} head`, 0, .44, .14), h = shapes(head);
  h.ball(FUR, 0, 0, 0, .18, .16, .15); h.ball(CREAM, 0, -.06, .12, .08, .055, .05); h.ball(0xff8fb4, 0, -.035, .17, .022, .017, .015);
  for (const x of [-.11, .11]) { h.cone(FUR, x, .16, 0, .07, .14, 4).rotation.z = -x * 2; h.cone(0xff8fb4, x, .15, .035, .035, .08, 4).rotation.z = -x * 2; }
  const glow = new THREE.MeshBasicMaterial({ color: 0x9fe06a }); glow.userData.recolors = true;
  for (const x of [-.07, .07]) { mesh(kit.round, glow, x, .015, .135, .038, .046, .02, head).name = `${name} eye`; h.ball(0x1d222b, x, .015, .154, .015, .036, .008); }
  const tail = group(body, `${name} tail`, 0, .24, -.32), t = shapes(tail); for (let i = 0; i < 6; i++) t.ball(i > 4 ? CREAM : FUR, 0, i * .07, -.025 * i + .006 * i * i, .055 - i * .002);
  let time = 0, step = 0, swish = 0;
  return {
    object,
    /** `walk` 0..1 bobs, `joy` 0..1 lifts the head and swings the tail. */
    update(dt, { walk = 0, joy = 0 } = {}) {
      time += dt; step += dt * 11 * walk; swish += dt * (1.6 + 2 * joy);
      body.position.y = .05 * walk * Math.abs(Math.sin(step));
      head.rotation.set(-.2 * joy, .25 * Math.sin(time * .8) * (1 - walk), .12 * joy * Math.sin(time * 3));
      tail.rotation.z = .3 * Math.sin(swish);
    },
    reset() { time = step = swish = 0; },
  };
}
