import { createFilm, timeMap } from '../../core/story-watch.js';

export const BATTLE_FILM=Object.freeze({end:70});
const pace=[[0,0],[10,1.5],[13,2.4],[15,3.05],[20,4.15],[30,5.65],[35,7.5],[40,8.35],[44,9.6],[50,9.85],[60,11.55],[70,14]];
const storyTime=timeMap(pace);
export const BATTLE_TIME=timeMap(pace.map(([film,story])=>[story,film]));

export function createBattleFilm({resetPose,render}){
  const shots=[
    {at:0,look:[1,1.6,-0.2],angle:-0.12,distance:9,height:2},
    {at:10,look:[1.5,1.5,-0.2],angle:-0.1,distance:9,height:2},
    {at:20,look:[3,1.7,-1],angle:0.05,distance:8.5,height:2},
    {at:30,look:[1.5,1.8,-0.5],angle:0.08,distance:10,height:2.5},
    {at:40,look:[-1.3,1.8,0.4],angle:0.2,distance:9.5,height:2.2},
    {at:50,look:[0,2,-1],angle:0.15,distance:11,height:2.8},
    {at:60,look:[-2,2,-2],angle:0.1,distance:11,height:2.6},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.14,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(BATTLE_TIME(cue)));}});
}
