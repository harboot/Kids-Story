import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { turnToward } from '../../core/story-timeline.js';
import { createPerson } from './people.js';
import { TAU, shapesOf } from './props.js';

// The busy people of a place. Each entry: { id, look, at: [x, z], yaw } standing at work,
// or { id, look, path: [[x, z], …], speed } walking round it; `habit` (weave, carry or hammer),
// `does` (any other pose of people.js, held all the time), `seated`, `holds` (what they carry) as wished. A tap: they stop, turn to us and greet.
const LOADS = {
  crate(own) { own.box(0xb98250, 0, 0, 0, .56, .36, .4); own.box(0x7a4e30, 0, .02, 0, .58, .06, .42); },
  basket(own) { own.pipe(0xc08a4c, 0, 0, 0, .3, .22, .24, 10); for (const [x, tint] of [[-.12, 0xd8452e], [.1, 0xffd23a], [0, 0x76b94c]]) own.ball(tint, x, .14, x * .4, .11); },
  tray(own) { own.box(0x8a5a38, 0, 0, 0, .66, .05, .4); for (const x of [-.2, 0, .2]) { own.pipe(0xffe06a, x, .14, 0, .07, .055, .2, 8); own.ball(0xffffff, x, .25, 0, .06, .03, .06); } },
  cocoa(own) { own.box(0x8a5a38, 0, 0, 0, .66, .05, .4); for (const [x, tint] of [[-.2, 0xd8452e], [0, 0xffd23a], [.2, 0x3f9ad8]]) { own.pipe(tint, x, .1, 0, .075, .065, .15, 10); own.pipe(0x6a4028, x, .17, 0, .06, .06, .02, 10); } },
  paper(own) { for (const s of [-1, 1]) own.box(0xf4efe2, s * .17, .12, 0, .34, .46, .02).rotation.y = -s * .25; own.box(0x4a4a52, -.17, .26, .06, .24, .05, .01).rotation.y = .25; },
  loaves(own) { own.box(0xc08a4c, 0, 0, 0, .7, .08, .44); for (let i = 0; i < 4; i++) own.ball(0xe0a050, -.24 + i * .16, .1, 0, .08, .08, .2); },
  balloons(own) { for (const [x, y, z, tint] of [[-.3, 1.7, 0, 0xe8503a], [.05, 2, -.1, 0xffd23a], [.36, 1.72, .05, 0x3f9ad8]]) { own.ball(tint, x, y, z, .26, .31, .26); own.pipe(0xf4efe2, x / 2, (y - .3) / 2, z / 2, .01, .01, y - .25, 4).rotation.z = -Math.atan2(x, y); } },
};

export function createCrowd(THREE, scene, kit, people, { sound = () => {} } = {}) {
  const group = addGroup(THREE, scene, 'Visitors');
  const members = people.map(entry => {
    const path = entry.path && createPathMover(entry.path.map(([x, z]) => [x, 0, z]), { closed: true });
    const [x, z] = entry.at ?? entry.path[0], yaw = entry.yaw ?? path?.at(0).yaw ?? 0;
    const person = createPerson(THREE, group, kit, entry.id, { x, z, yaw, sound, look: entry.look });
    person.habit = entry.habit ?? null; person.seated = Boolean(entry.seated);
    if (entry.holds) {
      const load = addGroup(THREE, person.object.children[0], `${entry.id} load`, 0, entry.look.height * .53, .42);
      LOADS[entry.holds](shapesOf(THREE, kit)(load));
    }
    if (entry.seated) shapesOf(THREE, kit)(person.object).box(0xe0b860, 0, .25, -.14, .6, .5, .5);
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
        } else if (entry.holds) person.travel.carry = 1;
        if (entry.does) person.travel[entry.does] += ((person.busy ? 0 : 1) - person.travel[entry.does]) * Math.min(1, dt * 3); // rests while they greet
        person.update(dt);
      },
      reset() { along = 0; going = 1; facing = yaw; time = 0; person.reset(); this.update(0); },
    };
  });
  for (const { person } of members) mergeColoredParts(THREE, person.object);
  for (const member of members) member.update(0);
  return {
    targets: members.map(member => member.person),
    update(dt) { for (const member of members) member.update(dt); },
    reset() { for (const member of members) member.reset(); },
  };
}

/** How high the camera must stay over the visitors: their spots and the whole of their walks. */
export function crowdGround(people) {
  const spots = people.flatMap(entry => {
    if (!entry.path) return [entry.at];
    const path = createPathMover(entry.path.map(([x, z]) => [x, 0, z]), { closed: true });
    return Array.from({ length: Math.ceil(path.length / .5) }, (_, i) => { const [x, , z] = path.at(i * .5).position; return [x, z]; });
  });
  return (x, z) => (spots.some(([px, pz]) => Math.hypot(x - px, z - pz) < .8) ? 2.1 : 0);
}
export const circle = (x, z, r, turn = 0) => Array.from({ length: 8 }, (_, i) => [x + r * Math.sin(i / 8 * TAU + turn), z + r * Math.cos(i / 8 * TAU + turn)]);
