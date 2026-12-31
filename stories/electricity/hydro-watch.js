import {createFilm,timeMap} from '../../core/story-watch.js';

const pace=[[0,0],[10,1.8],[20,2.3],[30,3.3],[40,4.8],[50,6.7],[60,10],[70,13.6]];
const storyTime=timeMap(pace);
export const HYDRO_TIME=timeMap(pace.map(([film,story])=>[story,film]));
export function createHydroFilm({resetPose,render}){
  const shots=[
    {at:0,look:[-.4,2,-2.8],angle:-.48,distance:17.6,height:9.1},
    {at:10,look:[-1.4,2.2,-2.3],angle:-.48,distance:11.8,height:6.0},
    {at:20,look:[-1.25,1.65,.1],angle:-.85,distance:8.9,height:4.5},
    {at:30,look:[-1.25,1.65,.1],angle:-.85,distance:8.9,height:4.5},
    {at:40,look:[.85,1.8,.7],angle:-.64,distance:10.2,height:4.8},
    {at:50,look:[4,1.8,2.1],angle:-.55,distance:15,height:7.1},
    {at:60,look:[-1.35,1.95,.45],angle:-.58,distance:9.6,height:3.7},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(HYDRO_TIME(cue)));}});
}
