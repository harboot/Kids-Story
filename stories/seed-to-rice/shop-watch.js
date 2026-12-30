import { createFilm, timeMap } from '../../core/story-watch.js';

export const SHOP_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2.5],[20,3.5],[30,5.2],[40,7],[50,8.7],[60,11],[70,13.8]];
const storyTime = timeMap(pace);
export const SHOP_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createShopFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.9,1.5,-2], angle: .2, distance: 5.2, height: 1 },
    { at: 10, look: [-.2,1.3,-3.8], angle: .45, distance: 3.6, height: 1.05 },
    { at: 20, look: [-.15,1.3,-3.75], angle: .75, distance: 3.1, height: 1 },
    { at: 30, look: [-.15,1.3,-3.75], angle: .65, distance: 3.4, height: 1 },
    { at: 40, look: [-.5,1.4,-4.4], angle: 1.15, distance: 3.6, height: 1.25 },
    { at: 50, look: [-.4,1.4,-4.2], angle: .9, distance: 3.8, height: 1.3 },
    { at: 60, look: [1.7,1.25,.4], angle: -.2, distance: 4, height: 1.35 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SHOP_TIME(cue))); } });
}
