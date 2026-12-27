// The film of scene 1 (core/story-watch.js): the Little Mermaid comes down into her sea,
// greets us, plays with the clownfish, visits the crab and the octopus, and her two
// sisters come to play. Still cameras, close enough to see faces on a phone held upright
// (user, 2026-12-28); each visit is a pair side by side, both turned to the camera.
import { between, createFilm, glide } from '../../core/story-watch.js';
import { MERMAIDS } from './mermaids.js';

/** When each part starts (seconds). */
export const UNDER_THE_SEA_FILM = Object.freeze({ deep: 0, hello: 11, fish: 20, crab: 33, octopus: 45, sisters: 58, end: 75 });
const F = UNDER_THE_SEA_FILM;

export function createUnderTheSeaFilm({ hero, sisters, sea, creatures, sound }) {
  const travel = hero.travel;
  const HOME = [MERMAIDS[0].x, MERMAIDS[0].y, MERMAIDS[0].z];
  const find = id => creatures.find(c => c.id === id);
  const crab = find('crab-1'), star = find('starfish-1'), octopus = find('octopus'), clownfish = find('clownfish');
  const others = ['blue-tang', 'yellow-tang', 'pufferfish'].map(find);
  const starHome = star.root.position.clone(), octopusYaw = octopus.root.rotation.y;
  const TOP = [.9, 4.8, 0];
  // Beside each friend, as far to the side as a phone screen shows.
  const crabAt = crab.root.position, octopusAt = octopus.root.position;
  const BY_CRAB = [crabAt.x + 1.15, 1.3, crabAt.z - .1], BY_OCTOPUS = [octopusAt.x - 1.3, 1.6, octopusAt.z];
  const CLOSER = [[-1.15, 1.95, .25], [1.15, 2, .15]]; // her sisters, close beside her

  const shots = [
    { at: F.deep, look: [.2, 2.7, .5], angle: 0, distance: 5.6, height: 1.4, push: .1 },
    { at: F.hello, look: [HOME[0], 2.45, HOME[2]], angle: .15, distance: 3, height: .35, push: .08 },
    { at: F.fish, look: [HOME[0], 2.2, HOME[2]], angle: -.1, distance: 4.4, height: .9, push: .08 },
    { at: F.crab, look: [crabAt.x + .55, 1.1, crabAt.z], angle: .1, distance: 3.6, height: 1, push: .08 },
    { at: F.octopus, look: [octopusAt.x - .5, 1.3, octopusAt.z], angle: -.1, distance: 4.1, height: .9, push: .08 },
    { at: F.sisters, look: [0, 2.15, .3], angle: 0, distance: 4.4, height: .8, push: .06 },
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
    } else if (t < F.crab) { // the clownfish swim round and round her; she turns after them
      glide(travel, 1, 0, 1, HOME, HOME, .55 * Math.sin((t - F.fish) * .7) * between(t, F.fish, F.crab, 2));
      travel.tilt = .7 * Math.sin((t - F.fish) * .9) * between(t, F.fish + 1, F.crab, 1.5);
      travel.greet = between(t, F.fish + 7, F.crab - .5);
    } else if (t < F.octopus) { // a visit to the crab and the starfish
      glide(travel, t, F.crab, F.crab + 3, [BY_CRAB[0] + .7, 2.1, BY_CRAB[2]], BY_CRAB, -.75);
      travel.lean = between(t, F.crab + 2.5, F.octopus, 1.4);
      travel.nod = .6 * between(t, F.crab + 2.5, F.octopus, 1.4);
      travel.greet = between(t, F.crab + 6, F.octopus - .5);
    } else if (t < F.sisters) { // and to the octopus
      glide(travel, t, F.octopus, F.octopus + 3, [BY_OCTOPUS[0] - .7, 2.3, BY_OCTOPUS[2]], BY_OCTOPUS, .8);
      travel.greet = between(t, F.octopus + 3.5, F.octopus + 9);
      travel.tilt = .6 * between(t, F.octopus + 8, F.sisters, 1.4);
    } else { // her big sisters swim in to play
      glide(travel, 1, 0, 1, HOME, HOME, 0);
      travel.greet = between(t, F.sisters + 4, F.sisters + 10);
      sisters.forEach((sister, i) => {
        const look = MERMAIDS[i + 1], side = i ? 1 : -1, to = CLOSER[i];
        sister.travel.weight = 1;
        glide(sister.travel, t, F.sisters + .4, F.sisters + 6, [to[0] + side * 1.6, to[1] + .7, to[2] - .6], to, -side * (1.1 - .75 * between(t, F.sisters + 5, F.end + 9, 1.6))); // turning to us as she arrives
        sister.travel.greet = between(t, F.sisters + 6, F.sisters + 11);
      });
    }
    if (passed(1)) sound('swimOn');
    if (passed(F.fish + 3) || passed(F.fish + 9)) clownfish.onTap();
    if (passed(F.crab + 4) || passed(F.crab + 8)) crab.onTap();
    if (passed(F.crab + 6)) star.onTap();
    if (passed(F.octopus + 4) || passed(F.octopus + 9)) octopus.onTap();
    if (passed(F.sisters + 11.5)) { hero.onTap(); for (const sister of sisters) sister.onTap(); }
  }

  /** Puts the friends where the shot wants them, in the dark of the cut. */
  function onShot(shot, eye) {
    sea.clearView(eye, shot.look);
    clownfish.gather(shot.at === F.fish ? [HOME[0], 1.9, HOME[2]] : null);
    crab.face(shot.at === F.crab ? .45 : null);
    octopus.root.rotation.y = shot.at === F.octopus ? -.5 : octopusYaw;
    star.root.position.copy(starHome);
    if (shot.at === F.crab) star.root.position.set(crabAt.x + .5, starHome.y, crabAt.z + .6);
  }

  return createFilm({ tempo: 1.15, drift: .26, duration: F.end, shots, captionTimes: [F.deep, F.hello, F.fish, F.crab, F.octopus, F.sisters, F.sisters + 10], act, onShot,
    start() { for (const school of others) school.root.visible = false; }, // nothing drifts across a still camera
    reset() {
      for (const school of others) school.root.visible = true;
      sea.clearView();
      clownfish.gather();
      crab.face();
      octopus.root.rotation.y = octopusYaw;
      star.root.position.copy(starHome);
    } });
}
