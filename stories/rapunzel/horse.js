import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The prince's horse (scenes 3, 4, 8, 9 and 10): white with brown patches, a dark mane,
// a red saddle cloth. Faces +z. `saddle` is where a rider sits (put the rider's root
// in it). `pose(dt, { walk, graze })` moves the legs from a phase clock, lowers the
// head to graze, and blends the tap reaction (a head toss and a tail swish) on top.
export const SADDLE_HEIGHT = 1.42;

export function createHorse(THREE, scene, kit, x, z, yaw, sound, { name = 'Prince’s horse' } = {}) {
  const { mesh, matte, round, box, facet } = kit;
  const coat = matte(0xf1ece2), patch = matte(0x8a5a3a), dark = matte(0x3a2a24), hoof = matte(0x4a3a30);
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const body = addGroup(THREE, object, 'Horse body', 0, 1.15, 0);
  mesh(round, coat, 0, 0, 0, .36, .38, .78, body);
  mesh(round, patch, .2, .08, -.25, .2, .22, .3, body);
  mesh(round, patch, -.22, -.05, .2, .17, .18, .22, body);
  // Saddle cloth and saddle.
  // The red cloth lies over the back and hangs down both flanks with a thin gold hem;
  // the leather saddle has a raised front (pommel) and back (cantle) and stirrups.
  const cloth = matte(0xa8423a), gold = matte(0xd6aa55), leather = matte(0x6a4430);
  mesh(box, cloth, 0, .36, -.02, .4, .04, .56, body);
  for (const side of [-1, 1]) {
    mesh(box, cloth, side * .29, .25, -.02, .04, .22, .5, body).rotation.z = side * .45;
    mesh(box, gold, side * .34, .15, -.02, .03, .03, .52, body).rotation.z = side * .45;
    mesh(box, leather, side * .3, .02, .02, .02, .34, .03, body);
    mesh(box, matte(0x8a8a90), side * .3, -.16, .02, .08, .03, .06, body);
  }
  mesh(round, leather, 0, .4, -.02, .2, .06, .26, body);
  mesh(round, leather, 0, .46, .2, .1, .08, .06, body);
  mesh(round, leather, 0, .47, -.25, .16, .09, .06, body);
  const saddle = addGroup(THREE, body, 'Saddle', 0, SADDLE_HEIGHT - 1.15, -.02);
  const neck = addGroup(THREE, body, 'Horse neck', 0, .12, .6);
  mesh(round, coat, 0, .25, .08, .17, .38, .2, neck);
  neck.rotation.x = .5;
  for (let i = 0; i < 5; i++) mesh(facet, dark, 0, .1 + i * .11, -.08, .05, .09, .08, neck);
  const head = addGroup(THREE, neck, 'Horse head', 0, .58, .1);
  mesh(round, coat, 0, 0, .1, .14, .16, .28, head);
  mesh(round, patch, 0, -.04, .32, .11, .1, .1, head);
  for (const side of [-1, 1]) {
    mesh(round, dark, side * .12, .05, .14, .03, .035, .03, head);
    mesh(new THREE.ConeGeometry(.04, .13, 4), coat, side * .07, .18, -.02, 1, 1, 1, head);
  }
  head.rotation.x = .05;
  // Bridle round the nose, and the reins running back from it along the neck.
  mesh(new THREE.TorusGeometry(.13, .018, 4, 10), leather, 0, -.02, .25, 1, .85, 1, head).rotation.x = Math.PI / 2 - .2;
  for (const side of [-1, 1]) {
    mesh(box, leather, side * .12, .02, .12, .015, .015, .32, head);
    mesh(box, leather, side * .1, .3, -.12, .015, .6, .015, neck).rotation.x = -.6;
  }
  const tail = addGroup(THREE, body, 'Horse tail', 0, .15, -.74);
  mesh(round, dark, 0, -.32, -.06, .07, .36, .08, tail);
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
  return {
    id: 'horse', object, saddle, body,
    hit: createHitBox(THREE, object, { y: 1.1, radius: .9 }),
    get busy() { return tap.active; },
    onTap() { tap.trigger(); sound('neigh'); },
    reset() { phase = 0; swish = 0; tap.reset(); },
    pose(dt, { walk = 0, graze = 0 } = {}) {
      phase += dt * 6.2 * (walk > .01 ? 1 : 0);
      swish += dt * 1.6;
      tap.update(dt);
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
}

// Where each rider sits (hips on the seat): the prince in front, Rapunzel behind him.
const SEATS = Object.freeze({ prince: [0, .06, .02], rapunzel: [0, .08, -.4] });

/**
 * Puts riders on `horse` and takes them off again. Call it while they stand on the grass
 * (their hips are measured then). Returns place(person, ground, groundYaw, k, horseYaw):
 * k = 0 stands on `ground` facing `groundYaw`, k = 1 sits in the saddle (as its child),
 * and between them the rider swings up or down. Place the horse and update its matrix first.
 */
export function createRiders(THREE, scene, horse, people) {
  scene.updateMatrixWorld(true);
  const seats = new Map(people.map(person => {
    const [x, y, z] = SEATS[person.id];
    const hips = person.rig.joints.get('hips').getWorldPosition(new THREE.Vector3()).y - person.object.position.y;
    return [person, [x, y - hips, z]];
  }));
  const seat = new THREE.Vector3();
  return (person, ground, groundYaw, k, horseYaw) => {
    const { object } = person;
    if (k >= 1) {
      if (object.parent !== horse.saddle) horse.saddle.add(object);
      object.position.set(...seats.get(person));
      object.rotation.set(0, 0, 0);
      return;
    }
    if (object.parent !== scene) scene.add(object);
    if (k <= 0) { object.position.set(ground[0], 0, ground[2]); object.rotation.set(0, groundYaw, 0); return; }
    horse.saddle.localToWorld(seat.set(...seats.get(person)));
    object.position.set(ground[0] + (seat.x - ground[0]) * k, seat.y * k + .35 * Math.sin(Math.PI * k), ground[2] + (seat.z - ground[2]) * k);
    object.rotation.set(0, groundYaw + Math.atan2(Math.sin(horseYaw - groundYaw), Math.cos(horseYaw - groundYaw)) * k, 0);
  };
}
