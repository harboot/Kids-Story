import { createFilm, timeMap } from '../../core/story-watch.js';

export const MASTER_FILM=Object.freeze({end:70});
const pace=[[0,0],[10,1.2],[20,3.35],[25,4.4],[26,4.5],[28,6],[30,7.5],[40,7.8],[50,9],[60,10.8],[70,13]];
const storyTime=timeMap(pace);
export const MASTER_TIME=timeMap(pace.map(([film,story])=>[story,film]));

export function createMasterFilm({resetPose,render}){
  const shots=[
    {at:0,look:[-1,1.5,0],angle:0.2,distance:6,height:2},
    {at:10,look:[-1,1.4,0],angle:-0.2,distance:5.5,height:2},
    {at:20,look:[0.6,1.4,-0.4],angle:0.1,distance:6.3,height:2},
    {at:30,look:[2,1.4,-1],angle:0.05,distance:6.1,height:2},
    {at:40,look:[1.4,1.4,0.3],angle:0.15,distance:6.4,height:2},
    {at:50,look:[-0.3,1.4,0.2],angle:0.2,distance:6,height:2},
    {at:60,look:[-0.5,1.4,0],angle:-0.1,distance:5.8,height:2},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.14,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(MASTER_TIME(cue)));}});
}
