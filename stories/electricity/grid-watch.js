import {createFilm,timeMap} from '../../core/story-watch.js';

const pace=[[0,0],[10,1.1],[20,3.2],[30,5],[40,6.5],[50,8],[60,10],[70,13.7]];
const storyTime=timeMap(pace);
export const GRID_TIME=timeMap(pace.map(([film,story])=>[story,film]));
export function createGridFilm({resetPose,render}){
  const shots=[
    {at:0,look:[-10,1.8,6],angle:0.6,distance:11,height:7.2},
    {at:10,look:[-10,2.7,0],angle:0,distance:8.5,height:6.4},
    {at:20,look:[-7,4.9,-7.5],angle:0,distance:9.5,height:6.7},
    {at:30,look:[4.5,4.9,-7.5],angle:0,distance:9.5,height:6.7},
    {at:40,look:[10,2.8,-0.5],angle:0,distance:8.5,height:6.4},
    {at:50,look:[8,2.6,8],angle:0,distance:8.5,height:6.4},
    {at:60,look:[0,1.8,9],angle:0,distance:8.5,height:6},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(GRID_TIME(cue)));}});
}
