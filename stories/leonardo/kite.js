import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, shapesOf } from './props.js';

/**
 * The kite (a bird of prey with a forked tail) that Leonardo watches. It faces +z. The scene
 * places `object`; `flap` 0..1 beats the wings harder. A tap makes it call and flap.
 */
export function createKiteBird(THREE, parent, kit, { sound = () => {} } = {}) {
  const object = addGroup(THREE, parent, 'Kite bird'), body = addGroup(THREE, object, 'Kite body'), own = shapesOf(THREE, kit), b = own(body);
  const BROWN = 0x8a4a2a, RUST = 0xc0703a, DARK = 0x3a2a24, CREAM = 0xf0dcb8;
  b.ball(BROWN, 0, 0, 0, .24, .2, .55); b.ball(RUST, 0, -.07, .05, .2, .14, .42); b.ball(CREAM, 0, .06, .52, .17, .16, .2);
  b.cone(0xffc23a, 0, .03, .76, .06, .2, 6).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { b.ball(DARK, s * .12, .1, .62, .032); const fork = addGroup(THREE, body, 'Tail fork', s * .1, 0, -.6); own(fork).ball(RUST, 0, 0, -.14, .09, .025, .34); fork.rotation.y = s * .4; }
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, body, 'Kite wing', s * .18, .04, 0), w = own(wing);
    w.ball(BROWN, s * .46, 0, 0, .5, .045, .3); w.ball(RUST, s * .5, -.02, .08, .38, .03, .14);
    const tip = addGroup(THREE, wing, 'Kite wing tip', s * .88, 0, -.02), t = own(tip);
    t.ball(BROWN, s * .28, 0, -.04, .34, .035, .2);
    for (let i = 0; i < 4; i++) t.ball(DARK, s * .58, 0, .1 - i * .09, .16, .02, .035).rotation.y = s * i * .14;
    return { wing, tip, s };
  });
  const react = createReaction(() => sound('kite'));
  const hit = createHitBox(THREE, object, { radius: 1.3, name: 'Kite bird hit area' });
  let phase = 0;
  const kite = {
    id: 'kite', object, hit, onTap: react.onTap, flap: 0,
    update(dt) {
      const k = react.step(dt), beat = Math.max(kite.flap, k);
      phase += dt * (2.2 + 5 * beat);
      body.rotation.z = .9 * k * Math.sin(phase * .4);
      for (const { wing, tip, s } of wings) { const lift = .12 + (.1 + .45 * beat) * Math.sin(phase); wing.rotation.z = s * lift; tip.rotation.z = s * (.08 + (.1 + .3 * beat) * Math.sin(phase - .9)); }
    },
    reset() { react.reset(); phase = 0; kite.flap = 0; kite.update(0); },
  };
  return kite;
}
