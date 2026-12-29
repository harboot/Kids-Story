import { createFilm, timeMap } from '../../core/story-watch.js';

export const LOTUS_FILM=Object.freeze({end:70});
const pace=[[0,0],[10,0.5],[20,2.8],[30,4.6],[40,6.4],[50,7.85],[60,10.7],[70,14]];
const storyTime=timeMap(pace);
export const LOTUS_TIME=timeMap(pace.map(([film,story])=>[story,film]));

export function createLotusFilm({resetPose,render}){
  const shots=[
    {at:0,look:[0,2,-2.5],angle:-0.3,distance:13,height:4},
    {at:10,look:[-1.7,1.7,0.3],angle:-0.08,distance:9,height:2},
    {at:20,look:[0,2.1,0],angle:0.1,distance:9,height:2.5},
    {at:30,look:[0,2.1,0],angle:-0.1,distance:8,height:2},
    {at:40,look:[0,2.5,0],angle:0.03,distance:7.5,height:1.3},
    {at:50,look:[0.4,3,-0.6],angle:0.1,distance:12.6,height:2},
    {at:60,look:[-0.4,3.1,-0.6],angle:-0.1,distance:13.2,height:2.1},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.14,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(LOTUS_TIME(cue)));}});
}
