import {createFilm, between} from '../../core/story-watch.js';

// Facts: https://www.nhm.ac.uk/discover/dino-directory/brachiosaurus.html
// Habitat: https://www.nps.gov/subjects/fossils/the-morrison-formation.htm
// Exact colours and social behaviour are unknown; neck posture remains under study.
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function createBrachiosaurusFilm({start,animal,ground}){
  const shots=[
    {at:0,look:[0,5.5,0],angle:1.05,distance:22,height:5},
    {at:10,look:[0,5,0],angle:1.1,distance:22,height:5},
    {at:20,look:[0,3,0],angle:1.1,distance:18,height:4},
    {at:30,look:[0,9,7],angle:0.75,distance:11,height:3},
    {at:40,look:[0,4,0.5],angle:1,distance:20,height:4},
    {at:50,look:[0,6,0],angle:-0.8,distance:24,height:6},
    {at:60,look:[0,9,6],angle:-0.6,distance:12,height:3},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start,
    act(t){
      const travel=2.5*smooth((t-40)/10),walk=between(t,40,51,2),yaw=.03;
      const x=travel?Math.sin(yaw)*travel:0,z=travel?Math.cos(yaw)*travel:0;
      animal.object.position.set(x,ground(x,z),z);
      animal.setBehavior({walk,eat:between(t,30,39,2),drink:0,rest:between(t,58,68,2),
        social:0,weather:0,stride:travel*1.7,look:1});
    }
  });
}
