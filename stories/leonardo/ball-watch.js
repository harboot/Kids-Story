import { createFilm, timeMap } from '../../core/story-watch.js';

export const BALL_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.4],[20,3],[30,4.6],[40,7.4],[50,9.8],[60,10.5],[70,13.8]];
const storyTime = timeMap(pace);
export const BALL_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBallFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,8,-12], angle: 0.12, distance: 17, height: -2.5 },
    { at: 10, look: [-1.8,2,-5], angle: 0.35, distance: 8, height: 0.9 },
    { at: 20, look: [0,5,-8.4], angle: 0.05, distance: 13, height: -1.8 },
    { at: 30, look: [0,5,-8.4], angle: 0.05, distance: 13, height: -1.8 },
    { at: 40, look: [0,10,-10], angle: -0.2, distance: 16, height: -5 },
    { at: 50, look: [0,10.5,-13], angle: -0.05, distance: 15, height: -4 },
    { at: 60, look: [0,1.4,0], angle: 0.1, distance: 5, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BALL_TIME(cue))); } });
}
