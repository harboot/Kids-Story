import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';

/**
 * The hungry bird of scene 5: a round robin, big but more curious than frightening. It stands
 * with its feet at the origin, facing +z. `wings` 0 folded .. 1 spread and beating, `lean`
 * 0..1 bends it forward to look closely, `look` turns its head, `tilt` cocks it, `shake` 0..1
 * shakes the water off, `open` opens its beak.
 */
export const BIRD = Object.freeze({ lean: .36, beak: Object.freeze([0, 2.6, 2.05]) });
/** Where the tip of its beak is when it stands at [x, y, z] and leans over completely. */
export const beakAt = ([x, y, z]) => { const [, up, out] = BIRD.beak, c = Math.cos(BIRD.lean), s = Math.sin(BIRD.lean); return [x, y + up * c - out * s, z + up * s + out * c]; };

export function createBird(THREE, parent, kit) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, parent, 'Hungry bird'), body = addGroup(THREE, object, 'Bird body');
  const back = matte(0x6a7fa8), deep = matte(0x4c5f88), breast = matte(0xff8a4c), cream = matte(0xfff0dc), yellow = matte(0xffc02e), leg = matte(0xd8883a);
  mesh(round, back, 0, 1.55, -.12, 1.12, 1.12, 1.28, body); mesh(round, breast, 0, 1.52, .3, .98, .98, 1, body); mesh(round, cream, 0, .98, .2, .84, .56, .86, body);
  const tail = addGroup(THREE, body, 'Bird tail', 0, 1.45, -1.2); for (const s of [-1, 0, 1]) mesh(round, s ? deep : back, s * .22, .1, -.72, .24, .08, .9, tail).rotation.y = -s * .2; tail.rotation.x = .28;
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.07, .08, .75, 6), leg, s * .42, .36, .1, 1, 1, 1, object); for (const a of [-.5, 0, .5]) mesh(round, leg, s * .42 + Math.sin(a) * .22, .05, .1 + Math.cos(a) * .24, .07, .05, .24, object).rotation.y = a; }
  const head = addGroup(THREE, body, 'Bird head', 0, 2.62, .5), top = addGroup(THREE, head, 'Bird beak top', 0, -.02, .72), low = addGroup(THREE, head, 'Bird beak low', 0, -.1, .7);
  mesh(round, back, 0, .06, -.06, .86, .82, .82, head); mesh(round, breast, 0, -.14, .18, .74, .62, .68, head);
  const beak = new THREE.ConeGeometry(.24, .84, 7).rotateX(Math.PI / 2).translate(0, 0, .4); mesh(beak, yellow, 0, 0, 0, 1, .62, 1, top); mesh(beak, matte(0xf0a020), 0, 0, 0, .8, .4, .84, low);
  for (const [x, tilt] of [[-.12, .3], [0, 0], [.12, -.3]]) mesh(round, deep, x, .92, -.1, .06, .28, .08, head).rotation.z = tilt;
  const eyes = addGroup(THREE, head, 'Bird eyes', 0, .2, 0);
  for (const s of [-1, 1]) { mesh(round, matte(0xffffff), s * .42, 0, .58, .23, .27, .15, eyes); mesh(round, matte(0x241c28), s * .39, -.02, .69, .14, .18, .08, eyes); mesh(round, matte(0xffffff), s * .34, .06, .76, .045, .055, .03, eyes); mesh(round, matte(0xffa8a0), s * .56, -.36, .5, .13, .08, .1, head); }
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, body, 'Bird wing', s * .92, 1.95, -.05);
    mesh(round, back, s * .75, 0, 0, .95, .13, .62, wing); mesh(round, deep, s * 1.4, -.02, -.12, .95, .09, .46, wing); for (let i = 0; i < 4; i++) mesh(round, deep, s * (.7 + i * .42), -.03, -.42 + i * .04, .26, .06, .56, wing).rotation.y = s * i * .16;
    return { wing, s };
  });
  const hit = createHitBox(THREE, object, { y: 1.9, radius: 2.1, name: 'Bird hit area' });
  let time = 0;
  const bird = {
    object, hit, head, wings: 0, lean: 0, look: 0, tilt: 0, shake: 0, open: 0,
    update(dt) {
      time += dt; const spread = smooth(bird.wings), wag = bird.shake * Math.sin(time * 15);
      body.rotation.set(BIRD.lean * smooth(bird.lean), .1 * wag, .16 * wag); body.position.y = .02 * Math.sin(time * 1.6) * (1 - spread);
      head.rotation.set(-.24 * smooth(bird.lean) + .05 * Math.sin(time * 1.1), bird.look + .14 * wag, bird.tilt + .06 * Math.sin(time * .8)); tail.rotation.x = .28 + .06 * Math.sin(time * 1.3) - .3 * spread;
      top.rotation.x = -.2 * bird.open; low.rotation.x = .35 * bird.open; eyes.scale.y = 1 - .9 * smooth(1 - Math.abs((time % 3.9) - 3.6) / .12);
      // Folded wings lie along its back; spread ones beat.
      for (const { wing, s } of wings) { wing.rotation.order = 'YXZ'; wing.rotation.set(0, s * 1.3 * (1 - spread), s * (-.42 * (1 - spread) + .66 * spread * Math.sin(time * 9) + .25 * bird.shake * (.5 + .5 * Math.sin(time * 13)))); }
    },
    reset() { time = 0; Object.assign(bird, { wings: 0, lean: 0, look: 0, tilt: 0, shake: 0, open: 0 }); bird.update(0); },
  };
  bird.reset();
  return bird;
}
