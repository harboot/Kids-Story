import { createFilm } from '../../core/story-watch.js';

export const SWIM_FILM = Object.freeze({ bank: 0, march: 8, plop: 16.5, wait: 26, call: 34, splash: 41, pass: 48.5, dive: 57, proud: 66, end: 76 });
const F = SWIM_FILM;
export const SWIM_STEPS = Object.freeze({
  // Mother Duck calls with one wing and leads the line; each yellow duckling walks up and hops in.
  beckon: [.9, 3.4], lead: [3.6, 18.2], march: [4.4, 15.6], hops: [17.3, 19.3, 21.3, 23.3],
  // He waddles last, stops to look at a butterfly, hurries after them and sniffs at the water.
  stroll: [6.2, 11.4], wonder: [11.3, 15.6], follow: [19.8, 26.6], sniff: [28.2, 32.6], doubt: [26.6, 40.4],
  call: [34.6, 39.6], ready: [41.2, 42.1], jump: [42.1, 42.88], bob: [42.88, 45.5],
  glide: [47.2, 64.6], dive: [57.9, 61.2], cheer: [66.6, 75], settle: F.end,
});

export function createSwimFilm({ setTime, resetPose, sound, frog }) {
  const S = SWIM_STEPS;
  const shots = [
    { at: F.bank, look: [-.25, .62, 2.35], angle: .12, distance: 4.9, height: 1.42 },
    { at: F.march, look: [.1, .66, 2.5], angle: -.35, distance: 3.5, height: 1.3 },
    { at: F.plop, look: [-5.65, .5, .4], angle: .02, distance: 5, height: 1.62 },
    { at: F.wait, look: [-3, .62, .15], angle: .32, distance: 3.1, height: 1.32 },
    { at: F.call, look: [-4.95, .62, .35], angle: -.02, distance: 6, height: 1.6 },
    { at: F.splash, look: [-4.6, .66, .1], angle: -.06, distance: 4.1, height: 1.6 },
    { at: F.pass, look: [-7, .56, .15], angle: .07, distance: 5, height: 1.5 },
    { at: F.dive, look: [-6.95, .56, 1.3], angle: .2, distance: 4.5, height: 1.55 },
    { at: F.proud, look: [-6.5, .72, 1.3], angle: .2, distance: 4, height: 1.36 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(s => s.at), drift: .17,
    start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(S.beckon[0] + .3)) sound('quack');
      if (passed(S.march[0] + .6)) sound('peeps');
      if (passed(S.wonder[0] + .5)) sound('wonder');
      if (passed(S.wonder[1] + .3)) sound('peep');
      for (const hop of S.hops) {
        if (passed(hop)) sound('peep');
        if (passed(hop + .54)) sound('plop');
      }
      if (passed(S.sniff[1] + .1)) sound('cheep');
      if (passed(S.call[0] + .5)) sound('quack');
      if (passed(S.call[0] + 2.8)) sound('peeps');
      if (passed(S.jump[1] - .08)) { sound('bigSplash'); frog.start(); }
      if (passed(S.bob[1] + .4)) sound('cheep');
      if (passed(S.glide[0] + .6)) sound('glide');
      if (passed(S.dive[0] + .3)) sound('splash');
      if (passed(S.dive[0] + 1.2)) sound('bubbles');
      if (passed(S.dive[1] - .6)) sound('splash');
      if (passed(S.cheer[0])) sound('welcome');
      if (passed(S.cheer[0] + 1.6)) sound('peeps');
    },
  });
}
