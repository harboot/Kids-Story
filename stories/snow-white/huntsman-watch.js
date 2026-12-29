import { createFilm, between } from '../../core/story-watch.js';
import { smooth } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';

export const FOREST_FILM = { order:0, trail:10, fear:20, pity:30, guide:40, thanks:50, escape:60, end:70 };
const lead = createPathMover([[-1.7,0,-6.4],[-1.2,0,-3.4],[-1.3,0,-.65]]);
const follow = createPathMover([[-.35,0,-7.6],[.14,0,-4],[.12,0,-.25]]);
const escape = createPathMover([[.12,0,-.25],[.67,0,.7],[1.25,0,1.6],[1.8,0,6]]);

export function createHuntsmanFilm({ hero, guide, bird, rabbit, sound, reset }) {
  const F = FOREST_FILM;
  const shots = [
    { at:F.order, look:[-.9,1,-5.4], angle:.2, distance:5.8, height:1.45 },
    { at:F.trail, look:[-.6,1,-1.75], angle:-.25, distance:5.8, height:1.15 },
    { at:F.fear, look:[-.48,1.3,-.34], angle:-.45, distance:3.9, height:.72 },
    { at:F.pity, look:[-.77,1.35,-.52], angle:.41, distance:3.6, height:.62 },
    { at:F.guide, look:[-.5,1,-.3], angle:.09, distance:4.7, height:1.15 },
    { at:F.thanks, look:[-.24,1.12,.02], angle:-.24, distance:4.75, height:.85 },
    { at:F.escape, look:[1.15,1,3.4], angle:.16, distance:6.4, height:1.85 },
  ];
  return createFilm({ duration:F.end, shots, drift:.22, captionTimes:shots.map(s=>s.at),
    start:reset, reset,
    act(t, passed) {
      const step = (a,b) => smooth((t-a)/(b-a));
      const pose = (a,b) => between(t,a,b,1.35);
      const a = lead.progress(.55*step(1,8)+.45*step(10,16));
      const b = follow.progress(.51*step(1.6,9)+.49*step(10.6,18));
      const p = escape.progress(step(57,68));
      const turn = step(17,20);
      Object.assign(guide.travel, {
        weight:1, x:a.position[0], z:a.position[2],
        yaw:a.yaw*(1-turn)+1.14*turn-.48*pose(40,48)-.65*step(56,63),
        walk:pose(1,8)+pose(10,16), bow:pose(21,25)+pose(30,35)+pose(52,56),
        guide:.5*pose(8,11)+.38*pose(35,39)+pose(40,45)+pose(46,50)+.78*pose(58,65),
      });
      const [x,,z] = t<57 ? b.position : p.position;
      const face = step(18,21), leave = step(55,58);
      Object.assign(hero.travel, {
        weight:1, x,z, yaw:b.yaw*(1-face)-1.12*(face-leave)+p.yaw*leave,
        walk:pose(1.6,9)+pose(10.6,18)+between(t,57,68,.85),
        fear:.5*pose(6,15)+pose(18,35), bow:pose(23,28)+pose(50,54),
        relief:pose(35,43)+pose(48,59), wave:pose(53,57),
      });
      if (passed(8.6)||passed(36)||passed(41)) sound('guide');
      if (passed(51)) sound('relief');
      if (passed(13)) bird.onTap();
      if (passed(59)) rabbit.onTap();
    },
  });
}
