import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, shapesOf } from './props.js';

/**
 * The portrait on its easel, our own simple picture of a lady with folded hands before
 * hills and a river. It faces +z. `painted` 0..1 paints her in part by part and `smile`
 * 0..1 widens her smile; a tap makes it widen for a moment.
 */
export function createPortrait(THREE, parent, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const object = addGroup(THREE, parent, 'Portrait', x, 0, z, yaw), own = shapesOf(THREE, kit), o = own(object);
  for (const s of [-1, 1]) o.box(0x8a5a38, s * .75, 1.35, -.14, .1, 2.8, .1).rotation.z = s * .11;
  o.box(0x8a5a38, 0, 1.3, -.7, .1, 2.8, .1).rotation.x = .42; o.box(0x8a5a38, 0, .64, .04, 1.8, .09, .18);
  const panel = addGroup(THREE, object, 'Portrait panel', 0, 1.82, 0), p = own(panel);
  p.box(0xc89a3a, 0, 0, -.04, 1.75, 2.25, .08); p.box(0xbcd4c8, 0, .25, .01, 1.55, 1.55, .02); p.box(0x8a9a6a, 0, -.75, .01, 1.55, .5, .02);
  for (const [bx, by, a, b, tint] of [[-.45, -.15, .35, .26, 0x7a9a84], [.42, -.05, .34, .3, 0x6a8a90]]) p.ball(tint, bx, by, .02, a, b, .01); p.box(0xd8ecf4, .45, -.42, .035, .55, .07, .01);
  const part = name => addGroup(THREE, panel, name), dress = part('Painted dress'), face = part('Painted face'), hair = part('Painted hair');
  const d = own(dress); d.ball(0x34493c, 0, -.66, .05, .62, .42, .04); d.ball(0x3f5a4a, 0, -.42, .07, .34, .3, .04); for (const s of [-1, 1]) d.ball(0x8a6a3a, s * .1, -.82, .1, .14, .08, .03);
  const f = own(face); f.ball(0xf4c8a8, 0, .02, .1, .06, .12, .03); f.ball(0xf4c8a8, 0, .32, .09, .31, .36, .04); for (const s of [-1, 1]) { f.ball(0x5a3a26, s * .11, .38, .14, .035, .028, .01); f.ball(0xf0a898, s * .18, .23, .125, .06, .04, .008); } f.ball(0xe8b494, 0, .29, .14, .03, .07, .01);
  const h = own(hair); for (const s of [-1, 1]) { h.ball(0x5a3420, s * .3, .28, .08, .13, .42, .04); h.ball(0x5a3420, s * .34, -.04, .1, .11, .17, .03); } h.ball(0x5a3420, 0, .66, .1, .3, .11, .04);
  // The smile: a middle and two corners that lift.
  const mouth = addGroup(THREE, panel, 'Painted smile', 0, .14, .15); own(mouth).ball(0xc8606a, 0, 0, 0, .075, .022, .008);
  const corners = [-1, 1].map(s => { const corner = addGroup(THREE, mouth, 'Smile corner', s * .07, 0, 0); own(corner).ball(0xc8606a, s * .035, 0, 0, .05, .017, .008); return { corner, s }; });
  const react = createReaction(() => sound('magic'));
  const hit = createHitBox(THREE, object, { radius: 1.1, y: 1.8, name: 'Portrait hit area' });
  const parts = [dress, hair, face, mouth];
  const portrait = {
    id: 'painting', object, hit, onTap: react.onTap, painted: 1, smile: 0,
    update(dt) {
      const k = Math.max(portrait.smile, react.step(dt));
      parts.forEach((one, i) => { const made = Math.max(0, Math.min(1, portrait.painted * parts.length - i)); one.visible = made > .01; if (one !== mouth) one.scale.set(1, .001 + .999 * made, 1); });
      mouth.scale.set(1 + .7 * k, 1 + .3 * k, 1);
      for (const { corner, s } of corners) { corner.rotation.z = s * (.2 + .55 * k); corner.position.y = .008 + .03 * k; }
    },
    reset() { react.reset(); portrait.smile = 0; portrait.painted = 1; portrait.update(0); },
  };
  portrait.update(0);
  return portrait;
}
