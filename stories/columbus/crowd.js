import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { turnToward } from '../../core/story-timeline.js';
import { createPerson } from './people.js';
import { TAU, shapesOf } from './props.js';

// The busy townspeople of a place. Each entry: { id, look, at: [x, z], yaw } standing at work,
// or { id, look, path: [[x, z], …], speed } walking round it; `habit` (a pose of people.js),
// `seated`, `holds` (what they carry) as wished. A tap: they stop, turn to us and greet.
const LOADS = {
  sack(own) { own.ball(0xd8c096, 0, 0, 0, .3, .26, .24); own.ball(0xb89a6a, 0, .28, 0, .08, .08, .08); },
  crate(own) { own.box(0xb98250, 0, 0, 0, .56, .36, .4); own.box(0x7a4e30, 0, .02, 0, .58, .06, .42); },
  basket(own) { own.pipe(0xc08a4c, 0, 0, 0, .3, .22, .24, 10); for (const [x, tint] of [[-.12, 0xd8452e], [.1, 0xffd23a], [0, 0x76b94c]]) own.ball(tint, x, .14, x * .4, .11); },
  fish(own) { own.pipe(0xc08a4c, 0, 0, 0, .32, .24, .22, 10); for (const x of [-.13, .02, .16]) own.ball(0x8ab8d8, x, .14, 0, .07, .07, .24); },
  scrolls(own) { for (const [x, y] of [[-.1, 0], [.1, .02], [0, .15]]) { const roll = own.pipe(0xf6e2b4, x, y, 0, .08, .08, .66, 8); roll.rotation.z = Math.PI / 2; roll.rotation.y = x * 2; } },
  trumpet(own) { own.pipe(0xf0c860, 0, .58, .3, .05, .05, 1.1, 8).rotation.x = Math.PI / 2; own.pipe(0xf0c860, 0, .58, .92, .17, .05, .2, 10).rotation.x = Math.PI / 2; own.box(0xa8303a, 0, .36, .55, .03, .36, .42); },
  spear(own) { own.pipe(0x7a4e30, -.36, .2, -.05, .035, .035, 2.2, 6); own.cone(0xc8ccd8, -.36, 1.42, -.05, .09, .28, 6); },
  bread(own) { for (const x of [-.14, .1]) own.ball(0xe0a860, x, 0, 0, .11, .12, .3); },
};

export function createCrowd(THREE, scene, kit, people, { sound = () => {} } = {}) {
  const group = addGroup(THREE, scene, 'Townspeople');
  const members = people.map(entry => {
    const path = entry.path && createPathMover(entry.path.map(([x, z]) => [x, 0, z]), { closed: true });
    const [x, z] = entry.at ?? entry.path[0], yaw = entry.yaw ?? path?.at(0).yaw ?? 0;
    const person = createPerson(THREE, group, kit, entry.id, { x, z, yaw, sound, look: entry.look });
    person.habit = entry.habit ?? null; person.seated = Boolean(entry.seated);
    if (entry.holds) {
      const load = addGroup(THREE, person.object.children[0], `${entry.id} load`, 0, entry.look.height * .53, .42);
      LOADS[entry.holds](shapesOf(THREE, kit)(load));
    }
    if (entry.seated) shapesOf(THREE, kit)(person.object).box(0x9a6238, 0, .25, -.14, .6, .5, .5);
    let along = 0, going = 1, facing = yaw, time = 0;
    return {
      person,
      update(dt) {
        if (path) { // eases to a stop for a greeting, and on again
          time += dt; going = Math.max(0, Math.min(1, going + (person.busy ? -1.6 : .8) * dt));
          along += (entry.speed ?? .9) * going * dt;
          const way = path.at(along);
          facing = turnToward(facing, going > .5 ? way.yaw : Math.atan2(-way.position[0], -way.position[2]), dt);
          Object.assign(person.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: facing, walk: going, carry: entry.holds ? 1 : 0 });
        } else if (entry.holds && !['trumpet', 'spear'].includes(entry.holds)) person.travel.carry = 1;
        if (entry.waving) person.travel.wave += ((person.busy ? 0 : 1) - person.travel.wave) * Math.min(1, dt * 3); // waving goodbye
        person.update(dt);
      },
      reset() { along = 0; going = 1; facing = yaw; time = 0; person.reset(); this.update(0); },
    };
  });
  // `far` (a passer-by at the edge): the face is merged too, so that it no longer blinks.
  members.forEach(({ person }, i) => mergeColoredParts(THREE, person.object, { faces: Boolean(people[i].far) }));
  for (const member of members) member.update(0);
  return {
    targets: members.map(member => member.person),
    update(dt) { for (const member of members) member.update(dt); },
    reset() { for (const member of members) member.reset(); },
  };
}

/** How high the camera must stay over the townspeople: their spots and the whole of their walks. */
export function crowdGround(people) {
  const spots = people.flatMap(entry => {
    if (!entry.path) return [entry.at];
    const path = createPathMover(entry.path.map(([x, z]) => [x, 0, z]), { closed: true });
    return Array.from({ length: Math.ceil(path.length / .5) }, (_, i) => { const [x, , z] = path.at(i * .5).position; return [x, z]; });
  });
  return (x, z) => (spots.some(([px, pz]) => Math.hypot(x - px, z - pz) < .8) ? 2.1 : 0);
}
export const circle = (x, z, r, turn = 0) => Array.from({ length: 8 }, (_, i) => [x + r * Math.sin(i / 8 * TAU + turn), z + r * Math.cos(i / 8 * TAU + turn)]);
