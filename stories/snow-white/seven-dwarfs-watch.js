import { between, createFilm } from '../../core/story-watch.js';
import { smooth } from '../../core/story-timeline.js';

export const MINE_FILM = { valley:0, pick:10, hammer:20, sort:30, cart:40, signal:50, home:60, end:70 };

export function createSevenDwarfsFilm({ dwarfs, cast, ores, bench, pose, sound, reset }) {
  const F = MINE_FILM;
  const shots = [
    { at:F.valley, look:[-.45,1.12,-1.6], angle:.06, distance:9.6, height:4.3 },
    { at:F.pick, look:[-2.24,.83,-1.04], angle:.67, distance:3.25, height:1.12 },
    { at:F.hammer, look:[2.13,.79,-.57], angle:-.68, distance:3.86, height:1.85 },
    { at:F.sort, look:[1.04,.83,1.64], angle:.05, distance:4.1, height:1.55 },
    { at:F.cart, look:[-4.86,.62,.16], angle:-.91, distance:5.55, height:1.86 },
    { at:F.signal, look:[-2.9,.87,1.15], angle:.13, distance:3.51, height:1.02 },
    { at:F.home, look:[-.54,.91,1.36], angle:-.1, distance:8, height:3.65 },
  ];
  return createFilm({ duration:F.end, shots, drift:.19, captionTimes:shots.map(s=>s.at),
    start:reset, reset,
    act(t, passed) {
      const step = (a,b) => smooth((t-a)/(b-a));
      pose.cart = step(41,48);
      dwarfs.forEach((d,i)=>{
        const h = cast[i], signal = i===6;
        const work = between(t,.45+i*.29,signal?48:52+i*.43,1.5);
        const turn = step(53+i*.45,56+i*.45);
        const walk = signal ? between(t,61,68,1.4) : 0;
        const depart = signal ? step(61,68) : 0;
        Object.assign(d.travel, {
          weight:1, x:h.x+.58*depart, z:h.z+3.2*depart, walk,
          yaw:h.yaw*(1-turn)+.18*depart,
          work:signal ? .36*work+between(t,50,56,1.3) : work*(.84+.16*Math.sin(t*1.35+i)),
          wave:.8*between(t,signal?55:58+i*.52,signal?60:66+i*.33,1.25),
        });
      });
      // The low point of each tool swing follows the dwarf's own phase.
      for (const [i,from,to] of [[0,10,20],[2,20,30]]) {
        const period = 2*Math.PI/4.5;
        for (let hit=(1.5*Math.PI-i*.8)/4.5; hit<to; hit+=period)
          if (hit>=from && passed(hit)) sound('mine-tink');
      }
      if (passed(6)) ores[0].onTap();
      if (passed(25)) ores[2].onTap();
      if (passed(31)||passed(35)||passed(38)) bench.onTap();
      if (passed(41.4)) sound('cart');
      if (passed(51)||passed(60.5)) sound('miner-call');
    },
  });
}
