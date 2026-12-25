import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { turnToward } from '../../core/story-timeline.js';
import { createPerson } from './people.js';

// The people about the college court: two friends talking, a reader, the gardener, the cook,
// the porter at the gate and two who stroll up and down. Tap anyone for a greeting.
export const CROWD = Object.freeze({
  still: Object.freeze([
    Object.freeze({ who: 'fellow', x: -6, z: -6.4, yaw: 1.9, channel: 'point' }), Object.freeze({ who: 'chum', x: -4.6, z: -6.8, yaw: -1.2, channel: 'think' }),
    Object.freeze({ who: 'reader', x: 6.2, z: -5.6, yaw: -.5, channel: 'read' }), Object.freeze({ who: 'gardener', x: -6.4, z: 3.8, yaw: 2.3, channel: 'carry' }),
    Object.freeze({ who: 'cook', x: -5.1, z: -1, yaw: 1.2, channel: 'clap' }), Object.freeze({ who: 'porter', x: 3, z: -13.6, yaw: -.25, channel: 'wave' }),
  ]),
  // Each stroller walks to and fro between z0 and z1 on the path at x.
  walking: Object.freeze([Object.freeze({ who: 'walkerA', x: -11.5, z0: -11, z1: 4, pace: .16 }), Object.freeze({ who: 'walkerB', x: 11.8, z0: -12, z1: 3, pace: .13 })]),
});
export const crowdGround = (x, z) => (CROWD.still.some(one => Math.hypot(x - one.x, z - one.z) < .8) ? 2.6 : 0);

export function createCrowd(THREE, scene, kit, { sound = () => {} } = {}) {
  const make = (who, x, z, yaw) => { const stand = addGroup(THREE, scene, `${who} spot`); return createPerson(THREE, stand, kit, who, { x, z, yaw, sound }); };
  const still = CROWD.still.map(one => ({ ...one, person: make(one.who, one.x, one.z, one.yaw) }));
  const walking = CROWD.walking.map(one => ({ ...one, person: make(one.who, one.x, one.z0, 0), yaw: 0 }));
  const people = [...still, ...walking].map(one => one.person);
  for (const person of people) mergeColoredParts(THREE, person.object); // fewer draw calls on phones
  let time = 0;
  function pose(dt) {
    for (const [i, one] of still.entries()) {
      // Each now and then does their own thing; the reader never looks up.
      const on = one.channel === 'read' || one.channel === 'carry' ? 1 : Math.max(0, Math.min(1, 3 * Math.sin(time * .5 + i * 2) - 1.4));
      Object.assign(one.person.travel, { weight: 1, x: one.x, z: one.z, yaw: one.yaw, [one.channel]: on });
    }
    for (const [i, one] of walking.entries()) {
      const a = time * one.pace + i * 2, mid = (one.z0 + one.z1) / 2, half = (one.z1 - one.z0) / 2, going = Math.cos(a);
      one.yaw = turnToward(one.yaw, going >= 0 ? 0 : Math.PI, dt, 2.5);
      Object.assign(one.person.travel, { weight: 1, x: one.x, z: mid + half * Math.sin(a), yaw: one.yaw, walk: Math.min(1, Math.abs(going) * 3) });
    }
  }
  pose(0);
  return {
    people,
    update(dt) { time += dt; pose(dt); for (const person of people) person.update(dt); },
    reset() { time = 0; for (const person of people) person.reset(); for (const one of walking) one.yaw = 0; pose(0); for (const person of people) person.update(0); },
  };
}
