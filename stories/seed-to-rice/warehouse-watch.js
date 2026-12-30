import { createFilm, timeMap } from '../../core/story-watch.js';

export const WAREHOUSE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.7],[20,3.9],[20.9,4.8],[30,6],[40,7.2],[50,8.5],[60,11.1],[70,13.8]];
const storyTime = timeMap(pace);
export const WAREHOUSE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWarehouseFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.1,1.4,-1.9], angle: .4, distance: 4.5, height: 1.3 },
    { at: 10, look: [-2.1,1.4,-1.9], angle: .35, distance: 4.5, height: 1.3 },
    { at: 20, look: [-2.5,1.5,-2.3], angle: .5, distance: 4, height: 1.1 },
    { at: 30, look: [.4,1.2,-2.3], angle: .3, distance: 4, height: 1.3 },
    { at: 40, look: [2.3,1.1,-1.9], angle: -.2, distance: 5, height: 1.8 },
    { at: 50, look: [2.3,1.1,-1.9], angle: -.15, distance: 5.2, height: 1.8 },
    { at: 60, look: [4,1.2,-2.8], angle: -.45, distance: 6, height: 2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(WAREHOUSE_TIME(cue))); } });
}
