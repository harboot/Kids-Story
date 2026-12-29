import { createFilm, timeMap } from '../../core/story-watch.js';

export const BIRTH_FILM=Object.freeze({end:70});
const pace=[[0,0],[10,2],[20,3.35],[30,4.4],[40,6.75],[50,7.9],[60,9.3],[70,12]];
const storyTime=timeMap(pace);
export const BIRTH_TIME=timeMap(pace.map(([film,story])=>[story,film]));

export function createBirthFilm({resetPose,render}){
  const shots=[
    {at:0,look:[0,1.5,0],angle:0.22,distance:6,height:2.2},
    {at:10,look:[0,1.4,0],angle:0.12,distance:4.8,height:1.9},
    {at:20,look:[0,1.3,0],angle:-0.14,distance:4.7,height:1.8},
    {at:30,look:[0,1.3,0],angle:0.12,distance:4.4,height:1.8},
    {at:40,look:[0,1.4,0],angle:-0.1,distance:4.5,height:1.8},
    {at:50,look:[0,1.5,0],angle:0.16,distance:6,height:2},
    {at:60,look:[0,1.45,0],angle:-0.1,distance:6.1,height:2},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.14,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(BIRTH_TIME(cue)));}});
}
