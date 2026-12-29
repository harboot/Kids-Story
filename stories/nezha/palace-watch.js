import { createFilm, timeMap } from '../../core/story-watch.js';

export const PALACE_FILM=Object.freeze({end:70});
const pace=[[0,0],[10,1.5],[20,3.6],[30,5.15],[40,7.3],[50,9.35],[60,11.15],[70,13.8]];
const storyTime=timeMap(pace);
export const PALACE_TIME=timeMap(pace.map(([film,story])=>[story,film]));

export function createPalaceFilm({resetPose,render}){
  const shots=[
    {at:0,look:[-4.8,11,7],angle:0.55,distance:6.3,height:2.2},
    {at:10,look:[-4.6,7,5.5],angle:0.65,distance:6.2,height:1.4},
    {at:20,look:[-1,2.2,1],angle:0.3,distance:6.8,height:2},
    {at:30,look:[0,3.5,-10],angle:0.1,distance:19,height:2},
    {at:40,look:[0.2,2.5,-7],angle:0.16,distance:14,height:2},
    {at:50,look:[1.7,1.9,-1.6],angle:0.2,distance:8,height:2},
    {at:60,look:[1,1.45,-0.2],angle:0.05,distance:6,height:1.7},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.14,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(PALACE_TIME(cue)));}});
}
