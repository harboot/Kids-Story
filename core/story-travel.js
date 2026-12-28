// Story travel for characters (THREE-free): a scene moves a figure away from its own
// spot during an opening or a story tap (walking a path, carrying, waving), then hands
// it back. Before this module every character (pigs, Wolfie, Pinocchio, Geppetto, Bruno,
// Wick) copied the same code; new characters use these helpers.
//
// The contract a scene sees on a character is `travel`:
//   { weight, x, z, yaw, ...channels }
//   weight   0 = the figure stands on its own spot (its idle and tap reactions as usual),
//            1 = it stands at travel.x/z facing travel.yaw (the scene sets these each frame)
//   channels story poses blended 0..1 by the scene (walk, carry, wave, …)
// The Little Mermaid's swimmers keep their own `{ weight, swim, position, yaw }` contract.
//
// In a character (rig from core/humanoid, `turn` from createRigRotator):
//   const travel = createTravel({ x, z, yaw }, ['walk', 'carry', 'wave']);
//   const mover = createTravelMover(root, { x, z, yaw }), walk = createWalkCycle();
//   update(dt) { … idle and reactions …
//     const tw = mover.update(travel);
//     character.root.position.y += walkPose(turn, walk.update(dt, travel.walk * tw), travel.walk * tw, { armFree: 1 - travel.carry });
//     carryPose(turn, travel.carry); wavePose(turn, travel.wave, clock);
//   }
//   reset() { resetTravel(travel); mover.reset(); walk.reset(); }

/** The travel object a character exposes: weight 0 at its home spot, and its pose channels at 0. */
export function createTravel({ x = 0, z = 0, yaw = 0 } = {}, channels = []) {
  const travel = { weight: 0, x, z, yaw };
  for (const name of channels) travel[name] = 0;
  return travel;
}

/** Puts the figure back on its own spot: weight and every pose channel to 0 (x, z and yaw stay). */
export function resetTravel(travel) {
  for (const key of Object.keys(travel)) if (!['x', 'z', 'yaw', 'y'].includes(key)) travel[key] = 0;
  return travel;
}

const shortAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Moves `root` between its home spot and the travel spot by `travel.weight` (the yaw the
 * short way round). It touches the root only while travelling and on the frame it comes
 * back, so a scene that places the figure itself (weight 0) is never overridden.
 * `update(travel)` returns the weight. `setHome` moves the home spot.
 */
export function createTravelMover(root, home = { x: root.position.x, z: root.position.z, yaw: root.rotation.y }) {
  let spot = { ...home }, travelled = false;
  const place = (x, z, yaw) => { root.position.x = x; root.position.z = z; root.rotation.y = yaw; };
  return {
    get travelling() { return travelled; },
    get home() { return spot; },
    setHome(next) { spot = { ...spot, ...next }; },
    update(travel) {
      const tw = Math.max(0, Math.min(1, travel.weight || 0));
      if (tw > 0 || travelled) {
        place(spot.x + (travel.x - spot.x) * tw, spot.z + (travel.z - spot.z) * tw, spot.yaw + shortAngle(travel.yaw - spot.yaw) * tw);
        travelled = tw > 0;
      }
      return tw;
    },
    reset() { if (travelled) place(spot.x, spot.z, spot.yaw); travelled = false; },
  };
}

/**
 * The phase of a walk: advances by `rate × dt` (radians a second) only while the figure
 * walks, so legs never jump (AGENTS.md: phase clocks, never sin(time × speed)).
 * `update(dt, amount)` returns the phase.
 */
export function createWalkCycle({ rate = 6.5 } = {}) {
  let phase = 0;
  return {
    get phase() { return phase; },
    update(dt, amount = 1, extraRate = 0) { if (amount > .001 && Number.isFinite(dt) && dt > 0) phase += dt * (rate + extraRate); return phase; },
    reset() { phase = 0; },
  };
}

/**
 * A calm walk added on top of the current pose: hips and knees swing, arms swing
 * opposite (scaled by `armFree`, 0 when the hands are busy). Returns the body bob to add
 * to the figure's height. `calm` scales everything (for example a scene's calm factor).
 */
export function walkPose(turn, phase, amount, { hip = .4, knee = .35, arm = .3, bob = .025, armFree = 1, calm = 1 } = {}) {
  if (!(amount > .001)) return 0;
  const swing = Math.sin(phase) * amount * calm, arms = arm * swing * armFree;
  turn('leftHip', -hip * swing); turn('rightHip', hip * swing);
  turn('leftKnee', knee * Math.max(0, swing)); turn('rightKnee', knee * Math.max(0, -swing));
  turn('leftShoulder', arms); turn('rightShoulder', -arms);
  return Math.abs(Math.sin(phase)) * bob * amount * calm;
}

/** Both hands out in front, holding something (a book, a pie, a coat). */
export function carryPose(turn, amount, { shoulder = -1, elbow = -.9, spread = .15 } = {}) {
  if (!(amount > .001)) return;
  for (const [side, sign] of [['left', 1], ['right', -1]]) {
    turn(`${side}Shoulder`, shoulder * amount, 0, -sign * spread * amount);
    turn(`${side}Elbow`, elbow * amount);
  }
}

/**
 * One arm raised (the right one, unless the figure is left-handed or holds something there),
 * the hand waving from a phase clock (`phase`, radians; advance it by
 * speed × dt). Blend `amount` in and out over at least .7 s: the shoulder swings far.
 */
export function wavePose(turn, amount, phase, { side = 'right', shoulder = -2.3, spread = .4, elbow = -.6, swing = .3 } = {}) {
  if (!(amount > .001)) return;
  const sign = side === 'left' ? 1 : -1;
  turn(`${side}Shoulder`, shoulder * amount, 0, sign * spread * amount);
  turn(`${side}Elbow`, elbow * amount - Math.sin(phase) * swing * amount);
}
