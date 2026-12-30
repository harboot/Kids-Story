import { createFilm, timeMap } from '../../core/story-watch.js';

export const UNFAIR_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1],[20,2],[30,4],[36,7.6],[40,8],[50,9.4],[60,11],[70,13.8]];
const storyTime = timeMap(pace);
export const UNFAIR_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createUnfairFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [3,3,-18], angle: -0.2, distance: 14, height: 2.6 },
    { at: 10, look: [3,3,-18], angle: -0.2, distance: 14, height: 2.6 },
    { at: 20, look: [0.6,1.2,-3.4], angle: 0.4, distance: 6, height: 2.6 },
    { at: 30, look: [0.6,1.2,-3.4], angle: 0.4, distance: 6, height: 2.6 },
    { at: 40, look: [-0.5,1.4,-0.2], angle: -0.3, distance: 5.4, height: 2.2 },
    { at: 50, look: [-0.6,1.4,-0.2], angle: 0.3, distance: 4.6, height: 1.6 },
    { at: 60, look: [-0.3,1.3,0], angle: 0.1, distance: 5.6, height: 2.2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(UNFAIR_TIME(cue))); } });
}
