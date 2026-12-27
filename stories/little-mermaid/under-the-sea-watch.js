// The film of scene 1 (core/story-watch.js): the Little Mermaid comes down into her sea,
// greets us, swims with the clownfish, visits the crab and the octopus, and her two
// sisters come to play. Still cameras; no hurry.
import { smooth } from '../../core/story-timeline.js';
import { between, createFilm, glide } from '../../core/story-watch.js';
import { MERMAIDS } from './mermaids.js';

/** When each part starts (seconds). */
export const UNDER_THE_SEA_FILM = Object.freeze({ deep: 0, hello: 11, fish: 20, crab: 33, octopus: 45, sisters: 58, end: 75 });
const F = UNDER_THE_SEA_FILM;

export function createUnderTheSeaFilm({ hero, sisters, scene, creature, sound }) {
  const travel = hero.travel;
  const HOME = [MERMAIDS[0].x, MERMAIDS[0].y, MERMAIDS[0].z];
  const TOP = [1.4, 5.2, -1], BY_CRAB = [-1.7, 1.55, 1.35], BY_OCTOPUS = [1.35, 1.7, 1.8];
  const clownfish = () => scene.getObjectByName('clown fish');
  const fishAt = hero.travel.position.clone();
  const tap = (id, hit) => creature(id)?.onTap(hit ?? {});

  const shots = [
    { at: F.deep, look: [.3, 2.7, 0], angle: 0, distance: 8.4, height: 2.2, push: .1 },
    { at: F.hello, look: [HOME[0], 2.6, HOME[2]], angle: .2, distance: 3.2, height: .35, push: .08 },
    { at: F.fish, look: [0, 1.9, 1], angle: 0, distance: 8.6, height: 2.2, push: .05 },
    { at: F.crab, look: [-2.3, 1.2, 1.9], angle: -.35, distance: 4.8, height: 1.5, push: .1 },
    { at: F.octopus, look: [2, 1.5, 2.6], angle: 1.75, distance: 5, height: 1.3, push: .08 },
    { at: F.sisters, look: [0, 2.3, -.2], angle: 0, distance: 6.6, height: 1.3, push: .14 },
  ];

  function act(t, passed) {
    travel.weight = 1;
    travel.greet = travel.nod = travel.tilt = travel.lean = 0;
    for (const sister of sisters) sister.travel.weight = sister.travel.swim = sister.travel.greet = 0;
    if (t < F.hello) { // down into the deep blue sea
      glide(travel, t, 1, 9.5, TOP, HOME, 0);
      travel.nod = .5 * between(t, 2, 8);
    } else if (t < F.fish) { // "here I am"
      glide(travel, 1, 0, 1, HOME, HOME, 0);
      travel.greet = between(t, F.hello + 1.5, F.hello + 7);
      travel.tilt = .6 * between(t, F.hello + 5.5, F.fish, 1.4);
    } else if (t < F.crab) { // swimming along beside the clownfish
      const u = smooth((t - F.fish) / 4);
      clownfish().getWorldPosition(fishAt);
      const x = fishAt.x * .7, z = fishAt.z * .7;
      travel.position.set(HOME[0] + (x - HOME[0]) * u, HOME[1] + (1.9 - HOME[1]) * u, HOME[2] + (z - HOME[2]) * u);
      travel.yaw = Math.atan2(Math.cos(Math.atan2(x, z)), -Math.sin(Math.atan2(x, z))) * u; // the way the fish go
      travel.swim = .5 * u;
      travel.lean = .5 * u;
    } else if (t < F.octopus) { // a visit to the crab
      glide(travel, t, F.crab, F.crab + 3.5, [-1.2, 2.3, 1.2], BY_CRAB, -1);
      travel.lean = between(t, F.crab + 3, F.octopus, 1.4);
      travel.nod = .6 * between(t, F.crab + 3, F.octopus, 1.4);
      travel.greet = between(t, F.crab + 6.5, F.octopus - .5);
    } else if (t < F.sisters) { // and to the octopus
      glide(travel, t, F.octopus, F.octopus + 3.5, [.3, 2.2, 1], BY_OCTOPUS, .65);
      travel.nod = .3 * between(t, F.octopus + 3, F.sisters, 1.4);
      travel.greet = between(t, F.octopus + 4.5, F.octopus + 9.5);
      travel.tilt = .6 * between(t, F.octopus + 8, F.sisters, 1.4);
    } else { // her big sisters swim in to play
      glide(travel, t, F.sisters, F.sisters + 3, [.6, 2.3, 1.4], HOME, 0);
      travel.greet = between(t, F.sisters + 3, F.sisters + 9);
      sisters.forEach((sister, i) => {
        const look = MERMAIDS[i + 1], side = i ? 1 : -1, from = [look.x + side * 3.2, look.y + .8, look.z - 1.2];
        sister.travel.weight = 1;
        glide(sister.travel, t, F.sisters + .4, F.sisters + 6, from, [look.x, look.y, look.z], t < F.sisters + 6 ? -side * 1.2 : look.yaw);
        sister.travel.greet = between(t, F.sisters + 6, F.sisters + 11);
      });
    }
    if (passed(1)) sound('swimOn');
    if (passed(F.fish + 3) || passed(F.fish + 8)) tap('clownfish');
    if (passed(F.crab + 4.5) || passed(F.crab + 8)) tap('crab-1');
    if (passed(F.octopus + 4) || passed(F.octopus + 9)) tap('octopus');
    if (passed(F.sisters + 11.5)) { hero.onTap(); for (const sister of sisters) sister.onTap(); }
  }

  return createFilm({ duration: F.end, shots, captionTimes: [0, F.fish], act });
}
