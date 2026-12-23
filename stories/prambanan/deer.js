import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// A Javan deer of the palace garden, facing +z. The neck bends down from the shoulders
// (`reach` 0..1.6: about .6 to a hand, 1.6 to a low pile of leaves) and the head stays level.
export function createDeer(THREE, scene, kit, { id, name, x, z, yaw, antlers = false, sound }) {
  const root = addGroup(THREE, scene, name, x, 0, z, yaw);
  const { mesh, matte, round, facet, box } = kit;
  const coat = matte(antlers ? 0x9a6a45 : 0xb07d52), belly = matte(0xe0c49c), dark = matte(0x3b2a26);
  const horn = matte(0xcdb48a), hoof = matte(0x4c3830), spot = matte(0xf0dcb8);
  const body = addGroup(THREE, root, 'Deer body');
  mesh(round, coat, 0, .8, 0, .22, .25, .47, body);
  mesh(round, coat, 0, .85, .3, .19, .25, .22, body);
  mesh(round, coat, 0, .84, -.3, .2, .24, .2, body);
  mesh(round, belly, 0, .68, 0, .17, .16, .36, body);
  mesh(facet, belly, 0, .9, -.5, .06, .12, .05, body);
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1;
    mesh(round, spot, side * .19, .88 + .05 * (i % 3), -.3 + .06 * i, .025, .028, .03, body);
  }
  const leg = new THREE.CylinderGeometry(.055, .035, .64, 6);
  for (const lx of [-.12, .12]) for (const lz of [-.3, .3]) {
    mesh(leg, coat, lx, .37, lz, 1, 1, 1, body);
    mesh(box, hoof, lx, .035, lz + .01, .075, .07, .1, body);
  }
  const neck = addGroup(THREE, body, 'Deer neck', 0, .95, .4);
  const column = mesh(new THREE.CylinderGeometry(.075, .125, .54, 7), coat, 0, .21, .09, 1, 1, 1, neck);
  column.rotation.x = .4;
  const head = addGroup(THREE, neck, 'Deer head', 0, .47, .2);
  mesh(round, coat, 0, 0, .02, .1, .11, .15, head);
  mesh(round, belly, 0, -.035, .17, .06, .058, .1, head);
  mesh(round, dark, 0, -.01, .265, .032, .026, .022, head);
  const ears = [-1, 1].map(side => {
    mesh(round, dark, side * .083, .03, .08, .021, .027, .024, head);
    const ear = addGroup(THREE, head, 'Deer ear', side * .08, .08, -.03);
    mesh(round, coat, side * .08, .04, 0, .1, .05, .03, ear);
    mesh(round, belly, side * .085, .04, .018, .065, .03, .018, ear);
    return ear;
  });
  if (antlers) for (const side of [-1, 1]) {
    for (const [ax, ay, az, length, lean, tip] of [[.09, .25, -.05, .34, -.4, -.15], [.18, .5, -.08, .26, -.15, 0], [.1, .3, .04, .18, -.2, .8]]) {
      mesh(new THREE.CylinderGeometry(.012, .022, length, 5), horn, side * ax, ay, az, 1, 1, 1, head).rotation.set(tip, 0, side * lean);
    }
  }
  let time = 0, reaction = 0;
  const tap = createTapReaction({ duration: 2.2, apply(t) { reaction = pulse(t) ** 2; }, rest() { reaction = 0; } });
  return {
    id, object: root, head, hit: createHitBox(THREE, root, { y: .95, radius: .7 }),
    onTap() { tap.trigger(); sound('deer'); },
    reset() { time = 0; tap.reset(); },
    pose(dt, { reach = 0, nibble = 0 } = {}) {
      time += dt;
      tap.update(dt);
      // On a tap the deer lifts its head, flicks its ears and gives a little spring.
      const low = reach * (1 - reaction);
      neck.rotation.x = low + .03 * Math.sin(time * 1.3);
      head.rotation.x = -.75 * low + .09 * nibble * (1 - reaction) * Math.sin(time * 7) - .12 * reaction;
      ears.forEach((ear, i) => { ear.rotation.z = (i ? 1 : -1) * (.12 * Math.sin(time * 1.7 + i) + .35 * reaction * Math.sin(time * 8)); });
      body.position.y = .16 * reaction;
      body.rotation.x = -.1 * reaction;
    },
  };
}
