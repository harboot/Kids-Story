import {createFilm,timeMap} from '../../core/story-watch.js';

const pace=[[0,0],[2,.15],[6,3.1],[12,5.5],[20,5.8],[30,6.2],[40,7.4],[50,10.1],[60,12.5],[70,13.6]];
const storyTime=timeMap(pace);
export const CITY_TIME=timeMap(pace.map(([film,story])=>[story,film]));
export function createCityFilm({resetPose,render}){
  const shots=[
    {at:0,look:[0,4.4,-4.0],angle:.08,distance:14.9,height:5.4},
    {at:10,look:[-.2,2.2,.5],angle:.1,distance:9.7,height:3.0},
    {at:20,look:[0,3.4,-2.5],angle:.10,distance:11.8,height:3.9},
    {at:30,look:[0,3.4,-2.5],angle:.10,distance:11.8,height:3.9},
    {at:40,look:[0,2.3,.65],angle:-.10,distance:9.7,height:3.0},
    {at:50,look:[.2,1.45,1.2],angle:-.12,distance:8.0,height:2.45},
    {at:60,look:[0,2.05,-.3],angle:0,distance:11.1,height:2.4},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(CITY_TIME(cue)));}});
}
