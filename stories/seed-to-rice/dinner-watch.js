import { createFilm, timeMap } from '../../core/story-watch.js';

export const DINNER_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2],[20,3.9],[30,5.3],[40,6.2],[42,8.2],[50,9],[60,10.5],[70,13.8]];
const storyTime = timeMap(pace);
export const DINNER_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createDinnerFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,4.4,-3], angle: -.35, distance: 12.5, height: -.6 },
    { at: 10, look: [0,1.9,-2], angle: -.2, distance: 8, height: 1 },
    { at: 20, look: [.6,1.2,-1.6], angle: .3, distance: 5.4, height: 1.6 },
    { at: 30, look: [.6,1.2,-1.6], angle: .2, distance: 5.4, height: 1.6 },
    { at: 40, look: [0,1.1,-2.1], angle: .5, distance: 4.6, height: 1.9 },
    { at: 50, look: [.4,1.2,-2], angle: -.3, distance: 5.4, height: 1.7 },
    { at: 60, look: [0,1.7,-.4], angle: .08, distance: 5.8, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(DINNER_TIME(cue))); } });
}
