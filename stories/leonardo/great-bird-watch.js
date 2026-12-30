import { createFilm, timeMap } from '../../core/story-watch.js';

export const GREAT_BIRD_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.4],[14,3.6],[20,4.2],[23,5],[26,7.6],[30,7.7],[33,9.2],[40,10],[50,11.4],[60,12.2],[70,13.8]];
const storyTime = timeMap(pace);
export const GREAT_BIRD_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createGreatBirdFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,0,-30], angle: 0.1, distance: 34, height: 9 },
    { at: 10, look: [2,1.4,-1.4], angle: -0.35, distance: 5.6, height: 0.9 },
    { at: 20, look: [2.6,2,-2], angle: -0.2, distance: 5.8, height: 0.6 },
    { at: 30, look: [0,4,-5], angle: 0.1, distance: 10, height: -1.4 },
    { at: 40, look: [-1.2,2,-1.6], angle: 0.25, distance: 7, height: 0.8 },
    { at: 50, look: [-1.2,2,-1.6], angle: 0.25, distance: 7, height: 0.8 },
    { at: 60, look: [0,1.6,0], angle: 0.1, distance: 5.4, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(GREAT_BIRD_TIME(cue))); } });
}
