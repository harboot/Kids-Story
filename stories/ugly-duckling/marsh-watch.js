import { createFilm } from '../../core/story-watch.js';

export const MARSH_FILM = Object.freeze({ gap: 0, run: 8, marsh: 16.5, wild: 25, hope: 33.5, fly: 42, log: 51, dusk: 59.5, night: 68, end: 78 });
const F = MARSH_FILM;
export const MARSH_STEPS = Object.freeze({
  duck: [1.2, 2.9], run: [.6, 16.8], puff: [17, 19.6], frog: 20.4, hello: [20.6, 24],
  swim: [24, 37], glance: [35.6, 41.6], hope: [33.9, 41.6], takeoff: [42.8, 49], watch: [42.8, 50.6],
  hop: [52.4, 53.2], sad: [54.2, 65], dusk: [50, 76], sunset: [62.4, 77.4], shiver: [69.4, 70.6], settle: F.end,
});

export function createMarshFilm({ layout, resetPose, setTime, sound, frog, reeds }) {
  const S = MARSH_STEPS;
  const [x, , z] = layout.seat;
  const shots = [
    { at: F.gap, look: [-6.15, .6, 3.8], angle: 1.95, distance: 4, height: 1.45 },
    { at: F.run, look: [-1.1, .7, 1.05], angle: .82, distance: 4.9, height: 1.42 },
    { at: F.marsh, look: [1.5, .6, -.7], angle: -.34, distance: 4.3, height: 1.6 },
    { at: F.wild, look: [3.1, .62, -3.1], angle: .2, distance: 5.6, height: 1.62, push: .1, drift: .09 },
    { at: F.hope, look: [.85, .73, -1.2], angle: .65, distance: 4.8, height: 1.52 },
    { at: F.fly, look: [-3.53, 1.95, -2.48], angle: .06, distance: 7.6, height: 1.72, push: .085, drift: .13 },
    { at: F.log, look: [x - .22, .84, z + .14], angle: -.84, distance: 3.5, height: 1.4 },
    { at: F.dusk, look: [x - .3, 1.15, z - .2], angle: 1.2, distance: 3.6, height: 1.2 },
    { at: F.night, look: [x + .05, 1.12, z - .02], angle: -1.24, distance: 3, height: .86, push: .1 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(s => s.at), drift: .15, start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(S.duck[0])) sound('sad');
      if (passed(3.4) || passed(11.4)) sound('rustle');
      if (passed(10.6)) reeds();
      if (passed(S.puff[0] + .4)) sound('cheep');
      if (passed(S.frog)) { frog(); sound('croak'); }
      if (passed(S.hello[0] + 1.6)) sound('cheep');
      if (passed(S.swim[0] + 1.6) || passed(S.glance[0] + .4)) sound('quack');
      if (passed(S.hope[0] + .6) || passed(38.6)) sound('cheep');
      if (passed(S.takeoff[0] + .2)) sound('flutter');
      if (passed(S.sad[0])) sound('sad');
      if (passed(S.sunset[0] + .5)) sound('longing');
      if (passed(F.night + .8)) sound('wonder');
    },
  });
}
