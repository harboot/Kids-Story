import { createFilm } from '../../core/story-watch.js';

export const MARSH_FILM = Object.freeze({ gap: 0, run: 10, wild: 20, hope: 30, fly: 40, log: 50, dusk: 60, end: 70 });
const F = MARSH_FILM;
export const MARSH_STEPS = Object.freeze({
  run: [.6, 18.9], swim: [19.8, 34.1], hope: [30.3, 39.1], glance: [33.4, 39],
  takeoff: [40.65, 46.0], watch: [40.7, 50.2], hop: [51.35, 52.18],
  sad: [53, 62.7], sunset: [62.1, 69.8], settle: F.end,
});

export function createMarshFilm({ layout, resetPose, setTime, sound }) {
  const S = MARSH_STEPS;
  const [x,,z] = layout.seat;
  const shots = [
    { at: F.gap, look: [-6.9, .62, 4.16], angle: 1.99, distance: 4.45, height: 1.50 },
    { at: F.run, look: [-2.32, .70, 1.67], angle: 1.05, distance: 4.65, height: 1.46 },
    { at: F.wild, look: [3.27, .62, -3.43], angle: .20, distance: 5.9, height: 1.62, push: .10, drift: .08 },
    { at: F.hope, look: [1.06, .73, -1.29], angle: .65, distance: 4.83, height: 1.52 },
    { at: F.fly, look: [-3.53, 1.95, -2.48], angle: .06, distance: 8.0, height: 1.72, push: .085, drift: .13 },
    { at: F.log, look: [x-.22, .89, z+.14], angle: -.94, distance: 3.75, height: 1.46 },
    { at: F.dusk, look: [x-.07, 1.01, z+.02], angle: -1.19, distance: 3.45, height: 1.35 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(s => s.at), drift: .15, start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(2.2) || passed(12.4)) sound('rustle');
      if (passed(S.swim[0] + 1.1)) sound('quack');
      if (passed(S.hope[0] + .6) || passed(37.1)) sound('cheep');
      if (passed(S.takeoff[0] + .26)) sound('flutter');
      if (passed(S.sad[0])) sound('sad');
      if (passed(S.sunset[0] + .5)) sound('longing');
    },
  });
}
