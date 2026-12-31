import {createFilm, between} from '../../core/story-watch.js';

// Facts: https://www.nhm.ac.uk/discover/dino-directory/velociraptor.html
// Arm feathers: https://www.amnh.org/explore/news-blogs/velociraptor-feather-evidence
// Colour and social behaviour are reconstructions, not established facts.
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function createVelociraptorFilm({start,animal,ground}){
  const shots=[
    {at:0,look:[0,0.65,0],angle:0.8,distance:4,height:1.3},
    {at:10,look:[0,0.6,0],angle:1.2,distance:3.8,height:1.2},
    {at:20,look:[0,0.6,0.3],angle:0.7,distance:4,height:1.3},
    {at:30,look:[0,0.65,0.5],angle:1,distance:3.4,height:1},
    {at:40,look:[0,0.65,0.6],angle:-0.65,distance:3.6,height:0.9},
    {at:50,look:[0,0.65,0.5],angle:-0.9,distance:4.2,height:1.5},
    {at:60,look:[0,0.7,0.5],angle:0.35,distance:3.8,height:1.1},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start,
    act(t){
      const travel=.7*smooth((t-20)/10),walk=between(t,20,31,2),yaw=.1;
      const x=Math.sin(yaw)*travel,z=Math.cos(yaw)*travel;
      animal.object.position.set(x,ground(x,z),z);
      animal.setBehavior({walk,eat:0,drink:0,rest:between(t,58,68,2),
        display:between(t,32,41,2),tail:0,
        social:0,weather:0,stride:travel*7,look:1});
    }
  });
}
