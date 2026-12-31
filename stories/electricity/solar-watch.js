import {createFilm,timeMap} from '../../core/story-watch.js';

const pace=[[0,0],[10,1.5],[20,2.7],[30,4.2],[40,4.6],[50,5],[60,7],[70,13.2]];
const storyTime=timeMap(pace);
export const SOLAR_TIME=timeMap(pace.map(([film,story])=>[story,film]));
export function createSolarFilm({resetPose,render}){
  const shots=[
    {at:0,look:[-7,11,2],angle:1.65,distance:18,height:-5},
    {at:10,look:[0,2.15,-1],angle:.55,distance:13,height:5.3},
    {at:20,look:[0,2.0,-.8],angle:-.35,distance:8.6,height:4.7},
    {at:30,look:[0,2.0,-.8],angle:-.35,distance:8.6,height:4.7},
    {at:40,look:[3.15,1.5,-.5],angle:-.38,distance:9.4,height:4.2},
    {at:50,look:[1,1.3,2.1],angle:-.70,distance:9.5,height:3.4},
    {at:60,look:[.35,1.5,.35],angle:-.73,distance:12.2,height:4.8},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(SOLAR_TIME(cue)));}});
}
