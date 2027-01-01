import { createFilm } from '../../core/story-watch.js';

export const YARD_FILM = Object.freeze({ gate: 0, greet: 8, trip: 16, laugh: 24, giggle: 33, pond: 41, alone: 49, comfort: 58, love: 67, end: 76 });
const F = YARD_FILM;
export const YARD_STEPS = Object.freeze({
  parade: [.6, 22.6], crow: [8.8, 10.8], greet: [9, 15.6], stumble: [18.3, 19.1],
  laugh: [24.5, 32.2], puff: [26.2, 31.2], giggle: [33.5, 36.6], leave: [36.2, 44.6], play: [43.6, 48.8],
  alone: [33.4, 61], feet: [50.4, 54.2], sink: [54.4, 60.6], back: [52.6, 61.4], shelter: [61.4, 75.4], lookUp: [63.4, 75.4], settle: F.end,
});

export function createYardFilm({ layout, resetPose, setTime, sound }) {
  const S = YARD_STEPS;
  const [x, , z] = layout.grey;
  const shots = [
    { at: F.gate, look: [-5.9, .68, 4.4], angle: .6, distance: 4.6, height: 1.42 },
    { at: F.greet, look: [-2.75, .84, -.1], angle: .6, distance: 5.2, height: 1.66 },
    { at: F.trip, look: [-1.85, .62, 2.1], angle: .5, distance: 3.9, height: 1.34 },
    { at: F.laugh, look: [-2.6, .84, -.1], angle: 1.05, distance: 5, height: 1.4 },
    { at: F.giggle, look: [1, .62, .95], angle: .05, distance: 4.5, height: 1.5 },
    { at: F.pond, look: [3.9, .6, -1.4], angle: -.12, distance: 4.9, height: 1.56 },
    { at: F.alone, look: [x, .68, z], angle: .36, distance: 2.9, height: 1.25 },
    { at: F.comfort, look: [x - .7, .76, z + .3], angle: .42, distance: 3.9, height: 1.36 },
    { at: F.love, look: [x - .72, .82, z + .36], angle: .2, distance: 3.5, height: 1.24 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(s => s.at), drift: .17, start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(S.parade[0] + .6)) sound('quack');
      if (passed(S.parade[0] + 3.2)) sound('peeps');
      if (passed(S.crow[0])) sound('crow');
      if (passed(13.2)) sound('gobble');
      if (passed(S.stumble[0] + .2)) sound('stumble');
      if (passed(S.stumble[1] + .8)) sound('cheep');
      if (passed(S.laugh[0] + .35) || passed(29.4)) sound('laugh');
      if (passed(S.puff[0] + .4)) sound('gobble');
      if (passed(S.giggle[0] + .4)) sound('giggle');
      if (passed(S.leave[1] - 2.2) || passed(S.play[0] + 1.6)) sound('splash');
      if (passed(S.play[0] + .8)) sound('peeps');
      if (passed(S.feet[0] + .6)) sound('sad');
      if (passed(S.shelter[0] + .5)) sound('comfort');
      if (passed(S.lookUp[0] + 5)) sound('cheep');
    },
  });
}
