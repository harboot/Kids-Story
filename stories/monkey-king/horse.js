import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// Tang Sanzang's white horse (scenes 7 and 8 of "The Monkey King"): snow white with a
// silver-grey mane, a red saddle cloth with a gold hem, gold bridle and tassels. Faces +z.
// `saddle` is where a rider sits (put the rider's root in it; see seatRider).
// `pose(dt, { walk, graze })` moves the legs from a phase clock and lowers the head to
// graze; the tap reaction (a head toss and a tail swish) blends on top.
export const SADDLE_HEIGHT = 1.42;

export function createWhiteHorse(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {}, name = 'White horse' } = {}) {
  const { mesh, matte, round, box, facet } = kit;
  const coat = matte(0xf6f3ee), shade = matte(0xe2ddd6), mane = matte(0xb9bfc8), hoof = matte(0x6a6a70);
  const red = matte(0xb8322c), gold = matte(0xe0b041);
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const body = addGroup(THREE, object, 'Horse body', 0, 1.15, 0);
  mesh(round, coat, 0, 0, 0, .36, .38, .78, body);
  mesh(round, shade, 0, -.12, 0, .3, .26, .6, body);
  // The saddle cloth hangs down both flanks with a gold hem and a tassel.
  mesh(box, red, 0, .36, -.02, .42, .04, .58, body);
  for (const side of [-1, 1]) {
    mesh(box, red, side * .3, .24, -.02, .04, .26, .52, body).rotation.z = side * .45;
    mesh(box, gold, side * .36, .12, -.02, .03, .04, .54, body).rotation.z = side * .45;
    mesh(round, gold, side * .4, .02, .22, .04, .07, .04, body);
    mesh(box, matte(0x8a8a90), side * .3, -.16, .02, .08, .03, .06, body);
  }
  mesh(round, gold, 0, .42, -.02, .2, .06, .26, body);
  mesh(round, red, 0, .48, .2, .1, .08, .06, body);
  mesh(round, red, 0, .49, -.25, .16, .09, .06, body);
  const saddle = addGroup(THREE, body, 'Saddle', 0, SADDLE_HEIGHT - 1.15, -.02);
  const neck = addGroup(THREE, body, 'Horse neck', 0, .12, .6);
  mesh(round, coat, 0, .25, .08, .17, .38, .2, neck);
  neck.rotation.x = .5;
  for (let i = 0; i < 6; i++) mesh(facet, mane, 0, .06 + i * .1, -.08, .055, .09, .08, neck);
  const head = addGroup(THREE, neck, 'Horse head', 0, .58, .1);
  mesh(round, coat, 0, 0, .1, .14, .16, .28, head);
  mesh(round, shade, 0, -.06, .33, .1, .09, .09, head);
  for (const side of [-1, 1]) {
    mesh(round, matte(0x2a2a30), side * .12, .05, .14, .03, .035, .03, head);
    mesh(new THREE.ConeGeometry(.04, .13, 4), coat, side * .07, .18, -.02, 1, 1, 1, head);
  }
  mesh(facet, mane, 0, .16, .08, .06, .06, .1, head);
  head.rotation.x = .05;
  // A gold bridle with a red tassel, and reins back along the neck.
  mesh(new THREE.TorusGeometry(.13, .018, 4, 10), gold, 0, -.02, .25, 1, .85, 1, head).rotation.x = Math.PI / 2 - .2;
  mesh(round, red, 0, -.16, .2, .05, .07, .05, head);
  for (const side of [-1, 1]) {
    mesh(box, gold, side * .12, .02, .12, .015, .015, .32, head);
    mesh(box, gold, side * .1, .3, -.12, .015, .6, .015, neck).rotation.x = -.6;
  }
  const tail = addGroup(THREE, body, 'Horse tail', 0, .15, -.74);
  mesh(round, mane, 0, -.32, -.06, .08, .38, .09, tail);
  tail.rotation.x = .35;
  const legs = [[-.2, .48], [.2, .48], [-.2, -.5], [.2, -.5]].map(([lx, lz]) => {
    const leg = addGroup(THREE, object, 'Horse leg', lx, .98, lz);
    mesh(box, coat, 0, -.25, 0, .13, .5, .15, leg);
    const shin = addGroup(THREE, leg, 'Horse shin', 0, -.5, 0);
    mesh(box, coat, 0, -.2, 0, .1, .4, .11, shin);
    mesh(box, hoof, 0, -.44, .01, .13, .09, .15, shin);
    return { leg, shin };
  });
  let phase = 0, swish = 0, toss = 0;
  const tap = createTapReaction({ duration: 2.3, apply(t) { toss = pulse(t) ** 2; }, rest() { toss = 0; } });
  const horse = {
    id: 'white-horse', object, saddle, body,
    hit: createHitBox(THREE, object, { y: 1.1, radius: .9, name: 'Horse hit area' }),
    get busy() { return tap.active; },
    onTap() { tap.trigger(); sound('neigh'); },
    reset() { phase = 0; swish = 0; tap.reset(); horse.pose(0); },
    pose(dt, { walk = 0, graze = 0 } = {}) {
      const step = dt > 0 ? dt : 0;
      phase += step * 6.2 * (walk > .01 ? 1 : 0);
      swish += step * 1.6;
      tap.update(step);
      legs.forEach(({ leg, shin }, i) => {
        const s = Math.sin(phase + (i === 0 || i === 3 ? 0 : Math.PI));
        leg.rotation.x = .38 * walk * s;
        shin.rotation.x = .45 * walk * Math.max(0, -s) + .5 * toss * (i < 2 ? Math.max(0, Math.sin(swish * 4)) : 0);
      });
      body.position.y = 1.15 + .03 * walk * Math.abs(Math.sin(phase));
      neck.rotation.x = .5 + .7 * graze - .4 * toss;
      head.rotation.x = .05 - .2 * toss + .3 * graze;
      head.rotation.y = .25 * toss * Math.sin(swish * 3);
      tail.rotation.x = .35 + .25 * toss;
      tail.rotation.y = .25 * Math.sin(swish) + .5 * toss * Math.sin(swish * 4);
    },
  };
  horse.pose(0);
  return horse;
}

/** Seats a hero (characters.js) in the saddle: its hips on the saddle, facing forward, in the ride pose. */
export function seatRider(THREE, horse, hero) {
  hero.object.updateWorldMatrix(true, true);
  const hips = hero.rig.joints.get('hips').getWorldPosition(new THREE.Vector3()).y - hero.object.getWorldPosition(new THREE.Vector3()).y;
  horse.saddle.add(hero.object);
  hero.object.position.set(0, .06 - hips, -.05);
  hero.object.rotation.set(0, 0, 0);
  hero.mover.setHome({ x: 0, z: -.05, yaw: 0 });
  hero.travel.ride = 1;
  return hero;
}
