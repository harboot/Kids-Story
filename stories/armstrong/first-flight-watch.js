import { createFilm, timeMap } from '../../core/story-watch.js';
import { flightAt } from './flight.js';

export const FIRST_FLIGHT_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.8],[20,3.8],[30,5.8],[40,7.8],[50,9.7],[54,12.3],[60,13.2],[70,13.9]];
const storyTime = timeMap(pace);
export const FIRST_FLIGHT_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFirstFlightFilm({ resetPose, render }) {
  const shots = [
    ...[0,10,20,30,40].map(at => ({ at, look: [0,2,0], angle: 0, distance: 5.7, height: .25 })),
    { at: 50, look: [-1.8,1.5,-8.5], angle: .25, distance: 6.6, height: 1.9 },
    { at: 60, look: [0,1.3,0], angle: .12, distance: 4.9, height: 1 },
  ];
  const film = createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) {
      const time = storyTime(t), u = Math.max(0, Math.min(1, (time - .2) / (9.6 - .2))), at = flightAt(u);
      for (const shot of film.shots.slice(0, 5)) {
        shot.look[0] = at.x + Math.sin(at.yaw) * -.8; shot.look[1] = at.y + 2; shot.look[2] = at.z + Math.cos(at.yaw) * -.8;
        shot.angle = at.yaw - Math.PI / 2 - .7;
      }
      render(time, cue => passed(FIRST_FLIGHT_TIME(cue)));
    } });
  return film;
}
