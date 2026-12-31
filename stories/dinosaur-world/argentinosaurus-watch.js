import {createFilm, between} from '../../core/story-watch.js';

// Facts: https://www.nhm.ac.uk/discover/dino-directory/argentinosaurus.html
// Habitat: https://www.sciencedirect.com/science/article/abs/pii/S0031018221003345
// Exact colours and social behaviour are unknown; size is an estimate from incomplete fossils.
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function createArgentinosaurusFilm({start,animal,ground}){
  const shots=[
    {at:0,look:[0,5.8,0],angle:1.05,distance:34,height:7},
    {at:10,look:[0,5.8,0],angle:1.1,distance:36,height:7},
    {at:20,look:[0,3.8,0],angle:1.05,distance:29,height:5},
    {at:30,look:[0,8,10],angle:0.7,distance:18,height:3.5},
    {at:40,look:[0,7,12],angle:0.6,distance:18,height:3.5},
    {at:50,look:[0,6,0.8],angle:-0.9,distance:39,height:8},
    {at:60,look:[0,8,10],angle:-0.65,distance:20,height:4},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start,
    act(t){
      const travel=3*smooth((t-40)/10),walk=between(t,40,51,2),yaw=.03;
      const x=travel?Math.sin(yaw)*travel:0,z=travel?Math.cos(yaw)*travel:0;
      animal.object.position.set(x,ground(x,z),z);
      animal.setBehavior({walk,eat:between(t,30,39,2),drink:0,rest:between(t,58,68,2),
        social:0,weather:0,stride:travel*1.3,look:1});
    }
  });
}
