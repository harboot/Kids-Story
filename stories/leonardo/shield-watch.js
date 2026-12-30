import { createFilm, timeMap } from '../../core/story-watch.js';

export const SHIELD_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,.8],[20,2.4],[25,3.8],[30,5.6],[40,6],[42,6.4],[45,8.4],[50,9.2],[60,11.4],[70,14]];
const storyTime = timeMap(pace);
export const SHIELD_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createShieldFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.4,3.4,-6], angle: 0.15, distance: 7.6, height: 0.2 },
    { at: 10, look: [1.4,1.5,-0.6], angle: -0.3, distance: 4.4, height: 1.2 },
    { at: 20, look: [-3,1.6,-2.4], angle: 0.3, distance: 6, height: 1.4 },
    { at: 30, look: [1.5,1.5,-0.7], angle: -0.25, distance: 4, height: 0.7 },
    { at: 40, look: [-1.2,1.8,-0.8], angle: 0.05, distance: 6, height: 1.1 },
    { at: 50, look: [-0.4,1.5,-0.3], angle: 0.15, distance: 5.6, height: 1.2 },
    { at: 60, look: [0,1.4,0], angle: 0.1, distance: 4.8, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SHIELD_TIME(cue))); } });
}
