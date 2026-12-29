import { createFilm, timeMap } from '../../core/story-watch.js';

export const WRATH_FILM=Object.freeze({end:70});
const pace=[[0,0],[10,1.2],[20,3.2],[30,4.85],[40,7.2],[50,9.55],[60,11.9],[70,14]];
const storyTime=timeMap(pace);
export const WRATH_TIME=timeMap(pace.map(([film,story])=>[story,film]));

export function createWrathFilm({resetPose,render}){
  const shots=[
    {at:0,look:[-3,1.7,-4],angle:0.22,distance:13,height:4},
    {at:10,look:[-3,2,-5],angle:0.16,distance:12,height:3},
    {at:20,look:[0,5,-6],angle:0.04,distance:14,height:0.8},
    {at:30,look:[-2.6,3.9,-5],angle:0.16,distance:14,height:1},
    {at:40,look:[0,3,-2],angle:0.1,distance:10,height:1.4},
    {at:50,look:[0,2.9,-1.2],angle:0.1,distance:9.5,height:1.2},
    {at:60,look:[0.7,4.7,-4],angle:-0.02,distance:13,height:0.8},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.14,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(WRATH_TIME(cue)));}});
}
