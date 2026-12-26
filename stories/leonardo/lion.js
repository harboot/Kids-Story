import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, createReaction, shapesOf } from './props.js';

const GOLD = 0xe0a840, DARK_GOLD = 0xb87a2a, MANE = 0xc8662a, INK = 0x2a1f22;

/**
 * The clockwork lion. It faces +z. The scene places `object`; `step` is how far it has
 * walked (it moves the legs, with `walking` 0..1) and `open` 0..1 opens its chest, full
 * of lilies. A tap makes it nod and swing its tail.
 */
export function createLion(THREE, parent, kit, { sound = () => {} } = {}) {
  const object = addGroup(THREE, parent, 'Clockwork lion'), body = addGroup(THREE, object, 'Lion body'), own = shapesOf(THREE, kit), b = own(body);
  // The barrel of the body, open at the front where the chest is.
  b.ball(GOLD, 0, 1.05, -.45, .52, .52, .8); b.box(GOLD, 0, 1.45, .28, .86, .22, .6); b.box(GOLD, 0, .65, .28, .86, .22, .6); for (const s of [-1, 1]) b.box(GOLD, s * .42, 1.05, .28, .14, .66, .6); b.box(0x6a2a3a, 0, 1.05, .02, .72, .6, .06);
  for (const [x, y] of [[-.5, 1.05], [.5, 1.05]]) b.pipe(DARK_GOLD, x, y, -.55, .2, .2, .08, 12).rotation.z = Math.PI / 2;
  const key = addGroup(THREE, body, 'Winding key', 0, 1.65, -.6), ky = own(key); ky.pipe(0x8a8a94, 0, .1, 0, .04, .04, .22, 6); for (const s of [-1, 1]) ky.ball(0x8a8a94, s * .13, .25, 0, .12, .1, .03);
  const legs = [[-.34, .32], [.34, .32], [-.34, -.85], [.34, -.85]].map(([x, z]) => { const leg = addGroup(THREE, object, 'Lion leg', x, .78, z), l = own(leg); l.pipe(GOLD, 0, -.3, 0, .16, .12, .6, 8); l.ball(DARK_GOLD, 0, -.64, .07, .17, .13, .22); return leg; });
  const head = addGroup(THREE, body, 'Lion head', 0, 1.9, .5), h = own(head);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; h.ball(i % 2 ? MANE : DARK_GOLD, Math.sin(a) * .42, Math.cos(a) * .42, -.04, .2, .2, .15); }
  h.ball(GOLD, 0, 0, .08, .38, .36, .3); h.ball(0xf4d890, 0, -.12, .34, .2, .14, .14); h.ball(INK, 0, -.05, .48, .07, .05, .04); for (const s of [-1, 1]) { h.ball(0xffffff, s * .13, .1, .33, .08); h.ball(INK, s * .13, .1, .4, .042); h.ball(MANE, s * .27, .34, .1, .1, .11, .06); }
  const tail = addGroup(THREE, body, 'Lion tail', 0, 1.15, -1.2), t = own(tail); t.pipe(GOLD, 0, .22, -.2, .06, .08, .65, 7).rotation.x = -.75; t.ball(MANE, 0, .5, -.45, .15, .2, .15);
  // Two little doors, and the lilies behind them.
  const doors = [-1, 1].map(s => { const door = addGroup(THREE, body, 'Chest door', s * .36, 1.05, .6), d = own(door); d.box(DARK_GOLD, -s * .18, 0, 0, .36, .66, .06); d.ball(GOLD, -s * .28, 0, .05, .05); return { door, s }; });
  const lilies = [[-.18, -.08, -.5], [.18, -.05, .5], [0, .12, 0], [-.1, -.2, -.2], [.12, -.22, .25]].map(([x, y, lean]) => {
    const lily = addGroup(THREE, object, 'Lily', x, 1.05 + y, .35), l = own(lily); l.pipe(0x4a9a3a, 0, .12, 0, .022, .025, .3, 5);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; l.ball(0xffffff, Math.sin(a) * .09, .3, Math.cos(a) * .09, .05, .1, .05).rotation.set(Math.cos(a) * .7, 0, -Math.sin(a) * .7); }
    l.ball(0xffd23a, 0, .33, 0, .045);
    return { lily, x, y, lean };
  });
  const react = createReaction(() => sound('roar'));
  const hit = createHitBox(THREE, object, { radius: 1.3, y: 1.3, name: 'Clockwork lion hit area' });
  let time = 0;
  const lion = {
    id: 'lion', object, hit, onTap: react.onTap, step: 0, walking: 0, open: 1,
    update(dt) {
      const k = react.step(dt); time += dt;
      legs.forEach((leg, i) => { leg.rotation.x = .38 * lion.walking * Math.sin(lion.step * 4.5 + (i === 0 || i === 3 ? 0 : Math.PI)); });
      body.position.y = .04 * lion.walking * Math.abs(Math.sin(lion.step * 4.5));
      key.rotation.y = lion.step * 1.2 % TAU;
      head.rotation.set(.22 * k * Math.sin(k * 9) + .03 * Math.sin(time * 1.4), .18 * Math.sin(time * .8) * (1 - k), 0);
      tail.rotation.y = .3 * Math.sin(time * 2) + .3 * k * Math.sin(time * 5);
      for (const { door, s } of doors) door.rotation.y = s * 2.1 * lion.open;
      const bloom = Math.max(0, Math.min(1, (lion.open - .35) / .65));
      for (const { lily, x, y, lean } of lilies) { lily.visible = bloom > .02; lily.scale.setScalar(.001 + .999 * bloom); lily.position.set(x * (1 + .7 * bloom), 1.05 + y, .35 + .45 * bloom); lily.rotation.set(.5 * bloom, 0, -lean * bloom + .05 * Math.sin(time * 2 + x * 9)); }
    },
    reset() { react.reset(); time = 0; lion.step = lion.walking = 0; lion.open = 1; lion.update(0); },
  };
  lion.update(0);
  return lion;
}
