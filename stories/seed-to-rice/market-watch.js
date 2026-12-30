import { createFilm, timeMap } from '../../core/story-watch.js';

export const MARKET_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2.3],[11,2.6],[12.1,3.7],[20,4.9],[30,5.8],[40,7.4],[50,8.7],[60,9.8],[70,13.8]];
const storyTime = timeMap(pace);
export const MARKET_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMarketFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [2,4.6,-3], angle: -.3, distance: 13, height: -1.6 },
    { at: 10, look: [2.6,1.8,.3], angle: -.2, distance: 8.4, height: 1.4 },
    { at: 20, look: [.4,1.5,-.6], angle: .4, distance: 5.2, height: 1.4 },
    { at: 30, look: [.1,1.1,-1.4], angle: .85, distance: 3.7, height: 1.4 },
    { at: 40, look: [-.8,1.2,-1.1], angle: .5, distance: 4.2, height: 1.4 },
    { at: 50, look: [-.8,1.2,-1.1], angle: .4, distance: 4.4, height: 1.4 },
    { at: 60, look: [-1.4,1.1,-.6], angle: -.25, distance: 4.6, height: 1.2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MARKET_TIME(cue))); } });
}
