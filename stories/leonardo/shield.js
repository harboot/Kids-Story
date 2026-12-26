import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, shapesOf } from './props.js';

/**
 * The round shield on its easel, with the friendly monster Leonardo paints. It faces +z.
 * `wake` 0..1 brings the monster to life: eyes wide, mouth open, wings out and smoke from
 * its nose. `painted` 0..1 draws in the last parts. A tap wakes it for a moment.
 */
export function createShield(THREE, parent, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const object = addGroup(THREE, parent, 'Monster shield', x, 0, z, yaw), own = shapesOf(THREE, kit);
  const easel = own(object);
  for (const s of [-1, 1]) easel.box(0x8a5a38, s * .55, .95, -.12, .09, 2, .09).rotation.z = s * .17;
  easel.box(0x8a5a38, 0, .9, -.55, .09, 1.95, .09).rotation.x = .4; easel.box(0x8a5a38, 0, .62, .02, 1.3, .08, .14);
  const board = addGroup(THREE, object, 'Shield board', 0, 1.45, 0), b = own(board);
  b.pipe(0x8a5a34, 0, 0, 0, .86, .86, .12, 24).rotation.x = Math.PI / 2;
  b.pipe(0xe8c98a, 0, 0, .05, .74, .74, .08, 24).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.ball(0xf0c860, Math.sin(a) * .8, Math.cos(a) * .8, .08, .05); }
  const face = addGroup(THREE, board, 'Monster face', 0, 0, .1), f = own(face), GREEN = 0x4a9a5a, DARK = 0x2a6a44;
  f.ball(GREEN, 0, .06, 0, .42, .38, .14); f.ball(0x8ac86a, 0, -.12, .09, .28, .17, .1);
  for (const s of [-1, 1]) { f.cone(0xf4e4bc, s * .26, .48, .02, .09, .3, 7).rotation.z = -s * .45; f.ball(DARK, s * .09, -.08, .2, .04, .03, .02); }
  for (let i = 0; i < 3; i++) f.cone(DARK, (i - 1) * .13, .46, .04, .07, .16, 5);
  const eyes = [-1, 1].map(s => { const eye = addGroup(THREE, face, 'Monster eye', s * .17, .13, .13), e = own(eye); e.ball(0xffe05a, 0, 0, 0, .12, .12, .07); e.ball(0x2a1f22, 0, 0, .06, .05, .08, .03); e.ball(0xffffff, -.025, .035, .09, .022); return eye; });
  const jaw = addGroup(THREE, face, 'Monster jaw', 0, -.24, .1), j = own(jaw);
  j.ball(0x8a2a3a, 0, -.02, 0, .24, .07, .08); j.ball(GREEN, 0, -.1, -.01, .27, .07, .1); j.ball(0xff6a7a, 0, -.04, .08, .1, .025, .03);
  for (const s of [-1, -.35, .35, 1]) j.cone(0xffffff, s * .17, .03, .07, .035, .09, 5);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, face, 'Monster wing', s * .38, .05, -.02), w = own(wing); w.ball(DARK, s * .17, .05, 0, .2, .13, .03); for (let i = 0; i < 3; i++) w.cone(DARK, s * (.08 + i * .11), -.1, 0, .045, .13, 4).rotation.x = Math.PI; return { wing, s }; });
  const smoke = Array.from({ length: 8 }, (_, i) => { const puff = addGroup(THREE, board, 'Smoke puff'); own(puff).ball(0xe8e4ec, 0, 0, 0, .1); return { puff, i }; });
  const react = createReaction(() => sound('roar'));
  const hit = createHitBox(THREE, object, { radius: 1, y: 1.45, name: 'Monster shield hit area' });
  let time = 0;
  const shield = {
    id: 'shield', object, hit, onTap: react.onTap, wake: 0, painted: 1,
    update(dt) {
      time += dt;
      const k = Math.max(shield.wake, react.step(dt)), shown = .001 + .999 * shield.painted;
      jaw.position.y = -.24 - .12 * k; jaw.scale.set(1, 1 + .5 * k * Math.abs(Math.sin(time * 7)), 1);
      for (const eye of eyes) { eye.scale.setScalar(shown * (1 + .45 * k)); }
      for (const { wing, s } of wings) { wing.scale.setScalar(shown * (1 + .9 * k)); wing.rotation.z = s * .45 * k * Math.sin(time * 9); }
      face.position.z = .1 + .14 * k; face.scale.setScalar(1 + .12 * k);
      board.rotation.z = .05 * k * Math.sin(time * 13);
      for (const { puff, i } of smoke) {
        const p = (time * 1.1 + i / 8) % 1, s = i % 2 ? 1 : -1;
        puff.position.set(s * (.1 + .5 * p), -.08 + .6 * p, .3 + .6 * p); puff.scale.setScalar(.001 + k * (.4 + p) * Math.sin(Math.PI * p));
      }
    },
    reset() { react.reset(); time = 0; shield.wake = 0; shield.painted = 1; shield.update(0); },
  };
  shield.update(0);
  return shield;
}
