import {createFilm, between} from '../../core/story-watch.js';

// Facts: https://www.nhm.ac.uk/discover/dino-directory/spinosaurus.html
// Habitat: https://doi.org/10.3897/zookeys.928.47517
// Exact colours and social behaviour are unknown; aquatic behaviour is debated.
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function createSpinosaurusFilm({start,animal,ground}){
  const shots=[
    {at:0,look:[0,2.8,0],angle:1,distance:14,height:3},
    {at:10,look:[0,2.5,0],angle:1.1,distance:14,height:3},
    {at:20,look:[0,3,0],angle:1,distance:12,height:3},
    {at:30,look:[0,2,-3.5],angle:0.5,distance:9,height:2},
    {at:40,look:[0,2.5,-1],angle:1,distance:14,height:3},
    {at:50,look:[0,2,-3],angle:-0.9,distance:15,height:4},
    {at:60,look:[0,2.5,-2],angle:-0.8,distance:14,height:3},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start,
    act(t){
      const travel=1.2*smooth((t-40)/10),walk=between(t,40,51,2),yaw=Math.PI;
      const x=travel?Math.sin(yaw)*travel:0,z=travel?Math.cos(yaw)*travel:0;
      animal.object.position.set(x,ground(x,z),z);
      animal.setBehavior({walk,eat:between(t,30,39,2),drink:0,rest:between(t,58,68,2),
        social:0,weather:0,stride:travel*2.8,look:1});
    }
  });
}
