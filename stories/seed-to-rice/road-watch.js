import { createFilm, timeMap } from '../../core/story-watch.js';

export const ROAD_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[3,3],[10,3.6],[20,4.8],[30,6.5],[40,8.3],[50,9.5],[60,11.6],[70,13.8]];
const storyTime = timeMap(pace);
export const ROAD_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRoadFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [.4,1.9,.4], angle: .45, distance: 9.4, height: 2.6 },
    { at: 10, look: [-.2,2.2,0], angle: .15, distance: 7, height: 1.6 },
    { at: 20, look: [-1,2.1,0], angle: -.75, distance: 9, height: 2 },
    { at: 30, look: [-1,2.1,0], angle: -.55, distance: 9, height: 2 },
    { at: 40, look: [0,2.6,-1], angle: .3, distance: 12.6, height: 3.4 },
    { at: 50, look: [-4.6,1.2,0], angle: -.45, distance: 7.4, height: 2.6 },
    { at: 60, look: [0,2.5,0], angle: .1, distance: 5.8, height: 1.5 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(ROAD_TIME(cue))); } });
}
