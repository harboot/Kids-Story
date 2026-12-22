import { createTapReaction,pulse } from '../../core/tap-reactions.js';

/**
 * The life of a tappable prop or animal: `pose(time, amount, dt)` runs every frame, and a
 * tap eases `amount` up to 1 and back to 0 over `duration` seconds.
 */
export function lively({id,object,hit,sound,cue,duration=2.4,onStart=()=>{},pose}){
  let time=0,amount=0,target=0;
  const reaction=createTapReaction({duration,apply(t){target=pulse(t)**.7;},rest(){target=0;}});
  return {id,object,hit,onTap(){reaction.trigger();sound(cue);onStart();},update(dt){time+=dt;reaction.update(dt);amount+=(target-amount)*Math.min(1,dt*7);pose(time,amount,dt);},
    reset(){time=amount=target=0;reaction.reset();pose(0,0,0);}};
}
