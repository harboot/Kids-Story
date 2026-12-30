import { createFilm, timeMap } from '../../core/story-watch.js';
import { rocketAt } from './rocket-scene.js';

export const ROCKET_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.8],[20,2.8],[30,4.3],[40,6.2],[50,8.6],[58,11.5],[64,12.5],[70,13.85]];
const storyTime = timeMap(pace);
export const ROCKET_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRocketFilm({ resetPose, render }) {
  const shots = [
    ...[0,10,20,30,40,50].map(at => ({ at, look: [0,2,0], angle: 0, distance: 5.8, height: -.3 })),
    { at: 60, look: [0,1.6,-1], angle: .12, distance: 5.6, height: 1 },
  ];
  const film = createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) {
      const time = storyTime(t), at = rocketAt(time);
      for (const shot of film.shots.slice(0, 6)) {
        shot.look[0] = at.x; shot.look[1] = at.y + 1.2; shot.look[2] = at.z;
        shot.angle = at.yaw - Math.PI / 2 - .55;
      }
      render(time, cue => passed(ROCKET_TIME(cue)));
    } });
  return film;
}
