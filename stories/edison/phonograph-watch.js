import { createFilm, timeMap } from '../../core/story-watch.js';

export const PHONOGRAPH_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.5],[20,2.2],[30,3.8],[40,5.8],[50,7.4],[60,9.1],[70,12.7]];
const storyTime = timeMap(pace);
export const PHONOGRAPH_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createPhonographFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-.5,1.4,.3], angle: -.1, distance: 5.2, height: 1 },
    { at: 10, look: [-.6,1.4,.3], angle: -.2, distance: 4.3, height: .9 },
    { at: 20, look: [-.6,1.4,.3], angle: -.2, distance: 3.9, height: .9 },
    { at: 30, look: [-.3,1.35,.4], angle: -.05, distance: 3.8, height: .9 },
    { at: 40, look: [.1,1.7,.5], angle: .14, distance: 4.4, height: .8 },
    { at: 50, look: [1.3,1,1.4], angle: .2, distance: 4.4, height: 1.3 },
    { at: 60, look: [-.3,1.4,.4], angle: -.04, distance: 5.8, height: 1.3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(PHONOGRAPH_TIME(cue))); } });
}
