import { between, createFilm } from '../../core/story-watch.js';
import { smooth } from '../../core/story-timeline.js';

export const GARDEN_FILM = { castle:0, path:10, blue:20, gold:30, cream:40, brown:50, dance:60, end:70 };

export function createRoyalGardenFilm({ hero, birds, rabbits, sound, reset }) {
  const F = GARDEN_FILM;
  const shots = [
    { at:F.castle, look:[0,10,-32], angle:.06, distance:39, height:3, drift:.12, push:.06 },
    { at:F.path, look:[0,1,-1.8], angle:.28, distance:6, height:1.55 },
    { at:F.blue, look:[-.85,1,.2], angle:-.18, distance:4.9, height:1 },
    { at:F.gold, look:[1,1,-1], angle:.81, distance:5.6, height:1.25 },
    { at:F.cream, look:[1,.85,.6], angle:-.26, distance:4.9, height:1.4 },
    { at:F.brown, look:[1.45,.85,-.15], angle:.52, distance:5.3, height:1.65 },
    { at:F.dance, look:[.4,.92,.25], angle:.26, distance:6.9, height:3.4 },
  ];
  return createFilm({ duration:F.end, shots, drift:.22, captionTimes:shots.map(s=>s.at),
    start:reset, reset,
    onShot(shot) {
      for (const rabbit of rabbits) rabbit.object.visible = shot.at !== F.gold;
    },
    act(t, passed) {
      const pose = (a,b) => between(t,a,b,1.25);
      Object.assign(hero.travel, {
        weight:1, x:0, z:-3.8*(1-smooth((t-10)/7)), walk:pose(10,17),
        yaw:-1.14*between(t,17,30.7,2)+1.68*between(t,29,40,2.4)
          +.98*pose(39,50)+1.38*pose(49,60),
        wave:pose(20,24)+pose(31,35)+pose(40,44)+pose(54,58)+pose(66,70),
        bow:pose(25,29)+pose(36,39)+pose(45,49)+pose(50,54),
        dance:pose(60,66),
      });
      if (passed(20.8)) sound('hello');
      for (const [actor,cues] of [
        [birds[0],[22,26,61,67]], [birds[1],[31,35,38,64]],
        [rabbits[0],[42,46,55,62,66]], [rabbits[1],[51,54,57,63,67]],
      ]) if (cues.some(passed)) actor.onTap();
    },
  });
}
