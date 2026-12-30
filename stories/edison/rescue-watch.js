import { createFilm, timeMap } from '../../core/story-watch.js';

export const RESCUE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.2],[20,2.4],[22,4],[22.6,4.5],[24.5,6.1],[25.3,6.8],[30,7.3],[40,8.3],[50,9.8],[60,11],[70,12.9]];
const storyTime = timeMap(pace);
export const RESCUE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRescueFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-.6,1.4,0], angle: .1, distance: 8, height: 2 },
    { at: 10, look: [-2.6,1.3,-.4], angle: -.3, distance: 7.2, height: 2 },
    { at: 20, look: [0,1.2,-.2], angle: .05, distance: 5.4, height: 2 },
    { at: 30, look: [.5,1.1,1.6], angle: .2, distance: 5, height: 1.8 },
    { at: 40, look: [2.2,1.3,1.4], angle: .1, distance: 6, height: 1.7 },
    { at: 50, look: [2.6,1.3,1.5], angle: -.15, distance: 4.9, height: 1.5 },
    { at: 60, look: [2.6,1.3,1.5], angle: .1, distance: 5.1, height: 1.5 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(RESCUE_TIME(cue))); } });
}
