import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { approach, createReaction, lambert } from './props.js';

/**
 * Dot, a little brown sparrow with a blue ribbon (made up for this story; she is in every
 * scene and flies without any machine). `y` is the height of the ledge she stands on. A
 * scene sets `fly` 0..1 (she flutters over her spot) and `look` 0..1 (head tipped up); a tap
 * makes her flutter and sing.
 */
export function createDot(THREE, scene, kit, { x = 0, y = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Dot', x, y, z, yaw), body = addGroup(THREE, object, 'Sparrow body', 0, .34, 0);
  const brown = lambert(THREE, 0x9a6238), dark = matte(0x5c3820), cream = matte(0xf6e8d2), black = matte(0x241c20), beak = matte(0xe8a83a), blue = matte(0x3f7fc8);
  mesh(round, brown, 0, 0, -.02, .23, .22, .3, body); mesh(round, cream, 0, -.05, .08, .19, .18, .22, body);
  const head = addGroup(THREE, body, 'Sparrow head', 0, .23, .17);
  mesh(round, brown, 0, .02, 0, .18, .17, .18, head); mesh(round, cream, 0, -.05, .06, .15, .1, .13, head); mesh(round, dark, 0, .13, -.02, .12, .07, .14, head);
  mesh(new THREE.ConeGeometry(.055, .15, 6).rotateX(Math.PI / 2), beak, 0, -.01, .23, 1, 1, 1, head);
  for (const s of [-1, 1]) { mesh(round, black, s * .1, .045, .13, .032, .038, .024, head); mesh(round, cream, s * .108, .06, .15, .011, .012, .008, head); }
  mesh(new THREE.TorusGeometry(.15, .035, 6, 16), blue, 0, .13, .12, 1, 1, 1, body).rotation.x = 1; for (const s of [-1, 1]) mesh(round, blue, s * .07, .08, .27, .065, .04, .025, body).rotation.z = s * .5;
  for (const s of [-1, 1]) { // legs with three toes
    mesh(new THREE.CylinderGeometry(.015, .015, .16, 5), beak, s * .08, -.26, .02, 1, 1, 1, body);
    for (const a of [-.5, 0, .5]) mesh(kit.box, beak, s * .08 + .05 * Math.sin(a), -.33, .05 + .04 * Math.cos(a), .016, .016, .1, body).rotation.y = a;
  }
  const tail = addGroup(THREE, body, 'Sparrow tail', 0, .02, -.27); for (const s of [-1, 0, 1]) mesh(kit.box, s ? brown : dark, s * .05, .02, -.14, .07, .025, .3, tail).rotation.y = -s * .2;
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, body, 'Sparrow wing', s * .19, .07, .02);
    mesh(round, brown, s * .15, 0, -.03, .19, .035, .15, wing); mesh(round, dark, s * .27, -.005, -.09, .15, .028, .11, wing); mesh(round, cream, s * .15, .02, -.03, .1, .026, .03, wing);
    return { wing, s };
  });
  const hit = createHitBox(THREE, object, { y: .45, radius: .62, name: 'Dot hit area' }), react = createReaction(() => sound('chirp'));
  let time = 0, beat = 0, fly = 0, look = 0;
  const dot = {
    id: 'dot', object, hit, fly: 0, look: 0, onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, tapped = react.step(step);
      time += step; beat += step * 8;
      fly = approach(fly, Math.max(dot.fly, tapped), 1.4 * step); look = approach(look, dot.look, 2 * step);
      body.position.y = .34 + .32 * fly + .06 * fly * Math.sin(beat); body.rotation.x = -.2 * fly;
      // Folded against the body at rest, beating while she flutters.
      for (const { wing, s } of wings) { wing.rotation.z = s * (-1.2 * (1 - fly) + .62 * fly * Math.sin(beat)); wing.rotation.y = s * .35 * (1 - fly); }
      head.rotation.y = .4 * Math.sin(time * .9) * (1 - look); head.rotation.x = .06 * Math.sin(time * 2.2) - .5 * look;
      tail.rotation.x = .12 * Math.sin(time * 2.6) + .3 * fly;
    },
    reset() { react.reset(); time = beat = fly = look = 0; dot.fly = dot.look = 0; dot.update(0); },
  };
  dot.update(0);
  return dot;
}
