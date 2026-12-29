import { createFilm, timeMap } from '../../core/story-watch.js';

export const MISSING_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.8],[20,3.5],[30,5],[40,6.5],[50,9.3],[60,13.8]];
const storyTime = timeMap(pace);
export const MISSING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMissingFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-3.5,1.1,-1.5], angle: 0.5, distance: 3.6, height: 1.7 },
    { at: 10, look: [-3.3,1.2,-1.4], angle: 0.3, distance: 3.4, height: 1.1 },
    { at: 20, look: [-2.95,1.55,-0.9], angle: 0.15, distance: 3.5, height: 0.8 },
    { at: 30, look: [-3.1,1.4,-0.7], angle: 0.1, distance: 3.5, height: 0.9 },
    { at: 40, look: [-1,1.3,-0.4], angle: 0.25, distance: 4, height: 0.8 },
    { at: 50, look: [-0.8,0.75,-1.2], angle: 0.15, distance: 3.8, height: 0.7 },
    { at: 60, look: [0,1.5,0.4], angle: 0.05, distance: 4, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) {
      if (t < 60) render(storyTime(t), cue => passed(MISSING_TIME(cue)), 'opening');
      else render((t - 60) * 5.6 / 10, cue => passed(60 + cue * 10 / 5.6), 'beard');
    } });
}
