import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The prince's horse (scenes 3, 4, 8, 9 and 10): white with brown patches, a dark mane,
// a red saddle cloth. Faces +z. `saddle` is where a rider sits (put the rider's root
// in it). `pose(dt, { walk, graze })` moves the legs from a phase clock, lowers the
// head to graze, and blends the tap reaction (a head toss and a tail swish) on top.
export const SADDLE_HEIGHT = 1.42;

export function createHorse(THREE, scene, kit, x, z, yaw, sound, { name = 'Prince’s horse' } = {}) {
  const { mesh, matte, round, box } = kit;
  const coat = matte(0xf1ece2), patch = matte(0x8a5a3a), dark = matte(0x3a2a24), hoof = matte(0x4a3a30);
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const body = addGroup(THREE, object, 'Horse body', 0, 1.15, 0);
  const tube = (material, top, bottom, length, px, py, pz, parent) =>
    mesh(new THREE.CylinderGeometry(top, bottom, length, 8), material, px, py, pz, 1, 1, 1, parent);
  // A barrel with a deeper chest and round haunches, so the legs grow out of the body.
  mesh(round, coat, 0, 0, 0, .35, .37, .76, body);
  mesh(round, coat, 0, -.01, .42, .31, .36, .38, body);
  mesh(round, coat, 0, .02, -.45, .34, .37, .38, body);
  // Brown patches lie flat on the coat (a cap of the same curve, a hair above it).
  const spot = (size, radii, centre, direction) => {
    const cap = new THREE.SphereGeometry(1.025, 12, 4, 0, Math.PI * 2, 0, size);
    cap.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...direction).normalize()));
    mesh(cap, patch, ...centre, ...radii, body);
  };
  spot(.62, [.34, .37, .38], [0, .02, -.45], [1, .1, -.35]);
  spot(.5, [.31, .36, .38], [0, -.01, .42], [-1, -.15, .25]);
  // Saddle cloth and saddle.
  // The red cloth lies over the back and hangs down both flanks with a thin gold hem;
  // the leather saddle has a low front (pommel) and back (cantle) and stirrups.
  const cloth = matte(0xa8423a), gold = matte(0xd6aa55), leather = matte(0x6a4430);
  mesh(box, cloth, 0, .36, -.02, .4, .04, .56, body);
  for (const side of [-1, 1]) {
    mesh(box, cloth, side * .29, .25, -.02, .04, .22, .5, body).rotation.z = side * .45;
    mesh(box, gold, side * .34, .15, -.02, .03, .03, .52, body).rotation.z = side * .45;
    mesh(box, leather, side * .355, -.02, .02, .02, .34, .03, body);
    mesh(box, matte(0x8a8a90), side * .355, -.2, .02, .07, .03, .08, body);
  }
  mesh(round, leather, 0, .39, -.04, .19, .05, .26, body);
  mesh(round, leather, 0, .42, .18, .06, .06, .045, body);
  mesh(round, leather, 0, .42, -.27, .13, .055, .05, body);
  const saddle = addGroup(THREE, body, 'Saddle', 0, SADDLE_HEIGHT - 1.15, -.02);
  const neck = addGroup(THREE, body, 'Horse neck', 0, .12, .6);
  tube(coat, .11, .2, .7, 0, .26, .04, neck);
  mesh(round, coat, 0, .6, .06, .115, .12, .13, neck);
  neck.rotation.x = .5;
  // The mane: overlapping locks down the back of the neck.
  for (let i = 0; i < 7; i++) mesh(round, dark, 0, .03 + i * .1, -.14 + i * .012, .045, .085, .07, neck);
  const head = addGroup(THREE, neck, 'Horse head', 0, .62, .08);
  mesh(round, coat, 0, .01, .05, .13, .14, .17, head);
  tube(coat, .075, .11, .3, 0, -.035, .23, head).rotation.x = Math.PI / 2 + .2;
  mesh(round, patch, 0, -.068, .38, .085, .08, .08, head);
  mesh(round, dark, 0, .13, .06, .04, .05, .09, head);
  for (const side of [-1, 1]) {
    mesh(round, dark, side * .115, .045, .12, .026, .034, .03, head);
    mesh(round, dark, side * .05, -.052, .445, .018, .022, .014, head);
    mesh(new THREE.ConeGeometry(.045, .14, 6), coat, side * .07, .17, -.01, 1, 1, 1, head).rotation.z = -side * .2;
  }
  head.rotation.x = .05;
  // A noseband round the muzzle, and the reins lying along the sides of the neck.
  mesh(new THREE.TorusGeometry(.096, .014, 5, 14), leather, 0, -.048, .28, 1, 1, 1, head).rotation.x = .2;
  for (const side of [-1, 1]) {
    const rein = new THREE.CatmullRomCurve3([[side * .095, .56, .36], [side * .15, .42, .2], [side * .2, .1, .1]].map(v => new THREE.Vector3(...v)));
    mesh(new THREE.TubeGeometry(rein, 12, .009, 4), leather, 0, 0, 0, 1, 1, 1, neck);
  }
  const tail = addGroup(THREE, body, 'Horse tail', 0, .15, -.76);
  tube(dark, .045, .095, .36, 0, -.16, -.05, tail);
  mesh(new THREE.ConeGeometry(.095, .34, 8), dark, 0, -.5, -.07, 1, 1, 1, tail).rotation.x = Math.PI;
  tail.rotation.x = .35;
  const legs = [[-.2, .48], [.2, .48], [-.2, -.5], [.2, -.5]].map(([lx, lz]) => {
    const leg = addGroup(THREE, object, 'Horse leg', lx, .98, lz);
    mesh(round, coat, 0, -.02, 0, .12, .24, .15, leg);
    tube(coat, .095, .058, .42, 0, -.29, 0, leg);
    const shin = addGroup(THREE, leg, 'Horse shin', 0, -.5, 0);
    mesh(round, coat, 0, 0, 0, .063, .07, .066, shin);
    tube(coat, .054, .046, .38, 0, -.2, 0, shin);
    mesh(round, coat, 0, -.38, .005, .056, .05, .062, shin);
    tube(hoof, .06, .082, .1, 0, -.43, .012, shin);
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
