import { createFilm, timeMap } from '../../core/story-watch.js';

export const MEMORIES_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,0.6],[20,3.15],[21,3.95],[30,5.5],[40,7.9],[50,9.2],[60,10.4],[70,13.6]];
const storyTime = timeMap(pace);
export const MEMORIES_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMemoriesFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [1,1.2,0], angle: 0.06, distance: 5.2, height: 1.2 },
    { at: 10, look: [1,1.2,0], angle: 0.06, distance: 5.2, height: 1.2 },
    { at: 20, look: [0,1,0.4], angle: 0.16, distance: 4.6, height: 1.6 },
    { at: 30, look: [0,4.6,0], angle: 0.1, distance: 9, height: -1 },
    { at: 40, look: [0,4.6,0], angle: 0.1, distance: 9, height: -1 },
    { at: 50, look: [1.4,4.6,-0.2], angle: -0.1, distance: 9, height: -1 },
    { at: 60, look: [0.7,1.8,-1], angle: 0.02, distance: 6.6, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MEMORIES_TIME(cue))); } });
}
