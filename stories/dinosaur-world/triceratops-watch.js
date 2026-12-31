import {createFilm, between} from '../../core/story-watch.js';

// Facts: https://www.nhm.ac.uk/discover/dino-directory/triceratops.html
// Habitat: https://naturalhistory.si.edu/education/teaching-resources/paleontology/make-dinosaur-ecosystem-mural/plants
// The moving animal is a reconstruction; individual colours and social behaviour are unknown.
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function createTriceratopsFilm({start,animal,ground}){
  const shots=[
    {at:0,look:[0,1.8,0],angle:0.85,distance:9,height:3},
    {at:10,look:[0,2.1,1.5],angle:0.55,distance:6,height:1.6},
    {at:20,look:[0,1.7,0],angle:1.05,distance:9,height:2.5},
    {at:30,look:[0,1.7,0.7],angle:1.15,distance:8.5,height:2.4},
    {at:40,look:[0,1.5,2.4],angle:0.55,distance:7,height:2},
    {at:50,look:[0,1.7,0.5],angle:-0.85,distance:9,height:3},
    {at:60,look:[0,2,1.6],angle:-0.55,distance:6.5,height:1.8},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start,
    act(t){
      // Move forward over dry ground, stop by vegetation, then browse and rest.
      const travel=1.4*smooth((t-20)/10),walk=between(t,20,31,2);
      animal.object.position.set(0,ground(0,travel),travel);
      animal.setBehavior({walk,eat:between(t,32,43,2),drink:0,rest:between(t,53,62,2),
        social:0,weather:0,stride:travel*4.6,look:1});
    }
  });
}
