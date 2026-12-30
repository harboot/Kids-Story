import { createFilm, timeMap } from '../../core/story-watch.js';
import { champAt } from './wings-scene.js';

export const WINGS_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.1],[20,2],[30,4.5],[40,6.2],[50,9],[58,10.6],[64,12],[70,13.9]];
const storyTime = timeMap(pace);
export const WINGS_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWingsFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-14.6,1.45,4.6], angle: 1.3, distance: 5, height: .7 },
    { at: 10, look: [-14.2,1.35,4.5], angle: 1.05, distance: 4.6, height: .7 },
    { at: 20, look: [-9.4,1.3,1.7], angle: .55, distance: 5.4, height: .9 },
    ...[30,40,50].map(at => ({ at, look: [0,2,0], angle: 0, distance: 4.1, height: .25 })),
    { at: 60, look: [0,1.6,0], angle: .12, distance: 4.9, height: .8 },
  ];
  const film = createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) {
      const time = storyTime(t), u = Math.max(0, Math.min(1, (time - 5) / 5.6)), at = champAt(u);
      for (const shot of film.shots.slice(3, 6)) {
        shot.look[0] = at.x; shot.look[1] = at.y + 1.6; shot.look[2] = at.z;
        shot.angle = at.yaw - Math.PI / 2 - .7;
      }
      render(time, cue => passed(WINGS_TIME(cue)));
    } });
  return film;
}
