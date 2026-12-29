import { createFilm, timeMap } from '../../core/story-watch.js';

export const CHILD_FILM=Object.freeze({end:70});
const pace=[[0,0],[15,1.25],[17,3.1],[20,3.38],[30,5.7],[40,6.15],[50,8.9],[60,10.4],[70,12.4]];
const storyTime=timeMap(pace);
export const CHILD_TIME=timeMap(pace.map(([film,story])=>[story,film]));

export function createChildFilm({resetPose,render}){
  const shots=[
    {at:0,look:[0,1.25,0],angle:0.12,distance:5.2,height:1.7},
    {at:10,look:[0,1.25,0],angle:-0.18,distance:5.3,height:1.8},
    {at:20,look:[-1,1,0.2],angle:0.15,distance:5.3,height:1.8},
    {at:30,look:[-1.3,1,0.2],angle:-0.12,distance:4.7,height:1.8},
    {at:40,look:[-1.2,1,0.2],angle:0.15,distance:5,height:1.8},
    {at:50,look:[-1.1,1.1,0.2],angle:-0.1,distance:5,height:1.7},
    {at:60,look:[-1.1,1.1,0.2],angle:0.2,distance:5.6,height:1.8},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.14,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(CHILD_TIME(cue)));}});
}
