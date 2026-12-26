// Scene 8 in AR: the snake robot slithers round a little post on the real floor, lamp on,
// and now and then lifts its head to look. Silent.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hold } from '../../core/story-timeline.js';
import { TAU, createKit } from './props.js';
import { createSnake } from './snake.js';

export const AR_SNAKE_SIZE = .45; // meters across its ring
export const AR_SNAKE_CYCLE = 16; // seconds for two rounds
const RADIUS = 1, ACROSS = 2.4, ROUND = TAU * RADIUS;
const CIRCLE = { at(s, out = [0, 0, 0]) { const a = s / RADIUS; out[0] = Math.sin(a) * RADIUS; out[1] = .2; out[2] = Math.cos(a) * RADIUS; return out; } };

export function createSnakeAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Snake robot';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR snake floor');
  const post = kit.shapes(figure); post.pipe(0x6c7488, 0, .42, 0, .09, .11, .84, 12); post.ball(0xffd23a, 0, .9, 0, .12);
  const snake = createSnake(THREE, figure, kit, { name: 'AR slider', hitArea: false });
  createSoftShadow(THREE, figure, { radius: 1.35, opacity: .4, y: .02, name: 'AR snake shadow' });
  let clock = 0;
  function update(dt) {
    clock = (clock + (dt > 0 ? dt : 0)) % AR_SNAKE_CYCLE;
    const t = clock;
    snake.place(CIRCLE, t / AR_SNAKE_CYCLE * ROUND * 2, { wiggle: .8, lamp: 1, peek: hold(t, [6, 9], .8) });
    snake.update(dt);
  }
  update(0);
  mergeColoredParts(THREE, figure);
  figure.scale.setScalar(AR_SNAKE_SIZE / ACROSS);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
