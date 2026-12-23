import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createReaction } from './props.js';

/** A hen and her chicks strolling round (x, z), pecking now and then. Tap: they flutter and hop. */
export function createHens(THREE, scene, kit, { x, z, sound = () => {} }) {
  const { mesh, round, box, matte } = kit, object = addGroup(THREE, scene, 'Hens', x, 0, z), beak = matte(0xffa83a), red = matte(0xe83a3a), dark = matte(0x22222a);
  const birds = [[0xc8743a, 1.7], [0xffe27a, .8], [0xffe27a, .76], [0xffd45a, .84], [0xf4c890, .78]].map(([tint, size], i) => {
    const bird = addGroup(THREE, object, 'Hen'), body = addGroup(THREE, bird, 'Hen body', 0, .34, 0), coat = matte(tint); bird.scale.setScalar(size);
    mesh(round, coat, 0, 0, 0, .19, .18, .25, body);
    if (!i) { for (const [a, tone] of [[-.4, 0x6a3a2a], [0, 0x3a5a4a], [.4, 0x6a3a2a]]) mesh(round, matte(tone), a * .16, .16, -.25, .035, .17, .07, body).rotation.x = -.5; mesh(round, matte(0xe8a05a), 0, -.02, .12, .14, .13, .15, body); }
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, body, 'Hen wing', s * .17, .06, 0); mesh(round, matte(i ? tint : 0xa85a2c), s * .02, -.06, -.03, .04, .11, .16, wing); return { wing, s }; });
    const head = addGroup(THREE, body, 'Hen head', 0, .12, .16);
    mesh(round, coat, 0, .12, .04, i ? .13 : .1, i ? .13 : .16, i ? .13 : .1, head); mesh(new THREE.ConeGeometry(.035, .1, 6).rotateX(Math.PI / 2), beak, 0, .15, .18, 1, 1, 1, head);
    if (!i) { mesh(round, red, 0, .29, .04, .025, .055, .075, head); mesh(round, red, 0, .07, .14, .025, .045, .02, head); }
    for (const s of [-1, 1]) mesh(round, dark, s * (i ? .09 : .075), .18, .1, .018, .022, .015, head);
    const legs = [-1, 1].map(s => { const leg = addGroup(THREE, bird, 'Hen leg', s * .08, .2, 0); mesh(box, beak, 0, -.09, 0, .025, .18, .025, leg); mesh(box, beak, 0, -.185, .03, .09, .02, .12, leg); return { leg, s }; });
    return { bird, body, head, wings, legs, i };
  });
  const tap = createReaction(() => sound('cluck'));
  let time = 0, flap = 0, step = 0;
  const flock = {
    id: 'hens', object, hit: createHitBox(THREE, object, { radius: 1.4, y: .5, name: 'Hens hit area' }), onTap: tap.onTap,
    update(dt) {
      time += dt; flap += dt * 6; step += dt * 5; const k = tap.step(dt);
      for (const { bird, body, head, wings, legs, i } of birds) { // the chicks follow her round, a little behind
        const a = time * .24 - (i ? .55 + i * .34 : 0), r = i ? 1 + .18 * Math.sin(i * 2.4) : 1.05, peck = smooth(Math.sin(time * .8 + i * 1.7) * 3 - 1.7) * (1 - k);
        bird.position.set(Math.sin(a) * r, (.16 + .05 * i) * k * Math.sin(flap + i * .8) ** 2, Math.cos(a) * r * .85); bird.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a) * .85);
        body.rotation.x = .4 * peck; head.rotation.x = peck * (.8 + .2 * Math.sin(flap)); head.position.z = .16 + .02 * Math.sin(step + i);
        for (const { wing, s } of wings) wing.rotation.z = s * k * (.6 + .5 * Math.sin(flap + i));
        for (const { leg, s } of legs) leg.rotation.x = s * .35 * Math.sin(step + i);
      }
    },
    reset() { tap.reset(); time = flap = step = 0; flock.update(0); },
  };
  flock.reset();
  return flock;
}
