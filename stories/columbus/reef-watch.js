import { createFilm, timeMap } from '../../core/story-watch.js';

export const REEF_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,3.6],[25,4],[30,5.6],[40,7.4],[50,8.6],[60,11.4],[70,13.8]];
const storyTime = timeMap(pace);
export const REEF_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createReefFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-3,3,-14], angle: 0.2, distance: 13, height: 2.4 },
    { at: 10, look: [-4,2.4,-18], angle: -0.2, distance: 12, height: 1.6 },
    { at: 20, look: [-1.4,1.4,-1.6], angle: 0.4, distance: 5.8, height: 2.9 },
    { at: 30, look: [-1.4,1.4,-1.6], angle: 0.4, distance: 5.8, height: 2.9 },
    { at: 40, look: [0,1.5,0], angle: 0.15, distance: 5, height: 2.2 },
    { at: 50, look: [3,1,-9], angle: -0.35, distance: 10, height: 4 },
    { at: 60, look: [-0.4,1.4,0], angle: 0.1, distance: 5.6, height: 1.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(REEF_TIME(cue))); } });
}
