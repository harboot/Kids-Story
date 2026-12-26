import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, shapesOf } from './props.js';

/**
 * The tall painting on its easel. It faces +z: a soft landscape, and the little kneeling
 * angel Leonardo paints. `painted` 0..1 draws the angel in part by part, `glow` 0..1 makes
 * her shine and lift her wings. A tap makes her shine for a moment.
 */
export function createAngel(THREE, parent, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const object = addGroup(THREE, parent, 'Angel painting', x, 0, z, yaw), own = shapesOf(THREE, kit), o = own(object);
  for (const s of [-1, 1]) o.box(0x8a5a38, s * .82, 1.35, -.14, .1, 2.8, .1).rotation.z = s * .11;
  o.box(0x8a5a38, 0, 1.3, -.7, .1, 2.8, .1).rotation.x = .42; o.box(0x8a5a38, 0, .64, .04, 2, .09, .18);
  const panel = addGroup(THREE, object, 'Painted panel', 0, 1.8, 0), p = own(panel);
  p.box(0xc89a3a, 0, 0, -.04, 1.9, 2.25, .08); p.box(0x9ccce8, 0, .25, .01, 1.7, 1.55, .02); p.box(0x8a9a5a, 0, -.75, .01, 1.7, .5, .02);
  for (const [bx, by, a, b, tint] of [[-.45, -.3, .42, .24, 0x7aa074], [.3, -.34, .55, .3, 0x6a9468], [.6, -.1, .24, .3, 0x8ab0a0]]) p.ball(tint, bx, by, .02, a, b, .01);
  p.box(0xcfe8f4, .1, -.5, .035, .7, .08, .01); for (const bx of [.62, .76]) p.ball(0x3f6a4a, bx, -.22, .035, .06, .3, .01);
  // The angel, part by part: robe, wings, head, curls, halo.
  const angel = addGroup(THREE, panel, 'Little angel', -.28, -.28, .07);
  const piece = name => addGroup(THREE, angel, name), robe = piece('Angel robe'), head = piece('Angel head'), hair = piece('Angel curls'), halo = piece('Angel halo');
  const r = own(robe); r.ball(0x3f6ac4, 0, -.34, 0, .34, .36, .06); r.ball(0x5a8ad8, .1, -.5, .02, .36, .2, .05); r.ball(0xf4d8a0, .06, -.16, .06, .16, .08, .03); r.ball(0xf0c3a0, .22, -.14, .08, .07, .05, .03);
  const h = own(head); h.ball(0xf6cdb0, .02, .18, .05, .19, .21, .08); for (const s of [-1, 1]) h.ball(0x4a3326, .06 + s * .06, .19, .13, .018, .024, .01); h.ball(0xff9a8a, .13, .11, .12, .035, .025, .01); h.ball(0xd8707a, .07, .085, .13, .035, .012, .01);
  const c = own(hair); for (const [cx, cy, s] of [[-.14, .3, .11], [0, .4, .12], [.14, .34, .1], [-.19, .16, .11], [-.2, 0, .1], [.2, .22, .08], [-.12, -.08, .08]]) c.ball(0xf0b84a, cx, cy, .04, s, s, .06);
  const ring = kit.mesh(new THREE.TorusGeometry(.2, .018, 6, 22), new THREE.MeshBasicMaterial({ color: 0xffe07a }), .02, .46, .06, 1, .4, 1, halo); ring.name = 'Halo ring';
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, angel, 'Angel wing', s * .16, -.14, -.01), w = own(wing); for (let i = 0; i < 4; i++) w.ball(i % 2 ? 0xffffff : 0xf4d8d0, s * (.14 + i * .09), .14 + i * .075, 0, .17 - i * .025, .07, .02).rotation.z = s * .7; return { wing, s }; });
  // Light round her when she shines.
  const rays = addGroup(THREE, panel, 'Angel light', -.28, -.2, .05), shine = new THREE.MeshBasicMaterial({ color: 0xfff2b0 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; kit.mesh(new THREE.ConeGeometry(.04, .34, 4), shine, Math.sin(a) * .68, Math.cos(a) * .68, 0, 1, 1, .2, rays).rotation.z = -a; }
  const react = createReaction(() => sound('angel'));
  const hit = createHitBox(THREE, object, { radius: 1.2, y: 1.8, name: 'Angel painting hit area' });
  const parts = [robe, head, hair, ...wings.map(w => w.wing), halo];
  let time = 0;
  const painting = {
    id: 'painting', object, hit, onTap: react.onTap, painted: 1, glow: 0,
    update(dt) {
      time += dt;
      const k = Math.max(painting.glow, react.step(dt));
      parts.forEach((part, i) => part.scale.setScalar(.001 + .999 * Math.max(0, Math.min(1, painting.painted * parts.length - i))));
      for (const { wing, s } of wings) wing.rotation.z = s * .28 * k * Math.sin(time * 6);
      rays.scale.setScalar(.001 + k * (1 + .08 * Math.sin(time * 4))); rays.rotation.z = time * .4;
      angel.position.z = .07 + .06 * k;
    },
    reset() { react.reset(); time = 0; painting.glow = 0; painting.painted = 1; painting.update(0); },
  };
  painting.update(0);
  return painting;
}
