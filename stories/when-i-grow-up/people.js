import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { carryPose, createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Everybody in "When I Grow Up": the ten workers, the two visiting children and the
// townsfolk. One builder (Universal Humanoid), so every scene moves people the same way;
// a look gives the body, clothes, a `dress` hook for uniform and tools, and the
// reactions its taps cycle through. All original designs, uniforms without real badges.
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave, cheer (both arms up), clap, salute, sit, slide (down a pole),
//   hose (aiming a hose, leaning back), carry (something in both arms),
//   lean (bending down to somebody small), listen (a stethoscope held out in the left hand),
//   whistle (right hand at the mouth), stop (both arms straight out to the sides),
//   raise (both hands high in front, to hold something up),
//   reach (the right hand holds a tool out to something: `person.aim` gives the angles)
export const POSES = Object.freeze(['walk', 'wave', 'cheer', 'clap', 'salute', 'sit', 'slide', 'hose', 'carry', 'lean', 'listen', 'whistle', 'stop', 'reach', 'raise']);
const REACTION = 2.4, SPEED = 2.4;

/**
 * Lets bystanders join in with a story action without two moves adding up: whoever was
 * just tapped finishes that first. `update(dt)` once a frame; `soften()` after the scene has
 * set their cheer, wave and clap: it holds them back (never raises them) while they are busy.
 */
export function createJoinIn(people) {
  const poses = ['cheer', 'wave', 'clap'], state = new Map(people.map(one => [one, { free: 1, shown: { cheer: 0, wave: 0, clap: 0 } }]));
  let most = 0; // how far a pose may move this frame
  return {
    update(dt) { most = 2.3 * dt; for (const [one, s] of state) s.free = Math.max(0, Math.min(1, s.free + (one.busy ? -2.5 : 1.5) * dt)); },
    soften() { for (const [one, { free, shown }] of state) for (const pose of poses) { const wanted = one.travel[pose] * free, target = one.busy ? Math.min(wanted, shown[pose]) : wanted; shown[pose] = one.travel[pose] = shown[pose] + Math.max(-most, Math.min(most, target - shown[pose])); } },
    /** Everybody back to their own spot, nothing held back. */
    rest() { for (const [one, { shown }] of state) { resetTravel(one.travel); for (const pose of poses) shown[pose] = 0; } },
    reset() { for (const s of state.values()) { s.free = 1; for (const pose of poses) s.shown[pose] = 0; } },
  };
}

export function createPerson(THREE, parent, kit, look, { id = look.id, x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { height } = look, k = height / 1.82;
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { height, preset: look.preset ?? 'normal', headSize: look.headSize ?? 1.15 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: 1.15, ...look.face },
    skin: { color: look.skin }, hair: look.hair, clothing: look.clothing,
  });
  const object = addGroup(THREE, parent, look.name, x, 0, z, yaw);
  const body = addGroup(THREE, object, `${look.name} body`);
  body.add(rig.root);
  const joint = name => rig.joints.get(name);
  const gear = look.dress?.({ THREE, kit, joint, k, head: k * (look.headSize ?? 1.15) }) ?? {};
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: x * 1.7 + z });
  const travel = createTravel({ x, z, yaw }, POSES);
  const mover = createTravelMover(object, { x, z, yaw }), walk = createWalkCycle({ rate: look.child ? 8.5 : 7 });
  const hit = createHitBox(THREE, object, { radius: height * .36, y: height * .55, name: `${id} hit area` });

  const reactions = look.reactions ?? ['wave', 'cheer'];
  const wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of POSES) wanted[name] = 0; } });
  let time = x + z, swing = 0, expression = 'smile';

  const person = {
    id, name: look.name, object, body, rig, joint, hit, travel, gear, height,
    /** The `reach` pose: right shoulder x and z, elbow x, wrist x. */
    aim: [-1, 0, -.5, 0],
    get busy() { return tap.active || POSES.some(name => shown[name] > .03); },
    set expression(value) { expression = value; },
    /** How strongly a pose shows now, from the scene or a reaction. */
    pose: name => Math.max(travel[name], shown[name]),
    onTap() { const v = tap.trigger(); sound(look.sounds?.[v] ?? (v ? 'cheer' : 'hello')); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; swing += step * 6;
      tap.update(step);
      // A second tap mid-reaction blends over instead of jumping.
      for (const name of POSES) shown[name] += Math.max(-SPEED * step, Math.min(SPEED * step, wanted[name] - shown[name]));
      const p = person.pose, busyArms = Math.min(1, p('wave') + p('cheer') + p('clap') + p('salute') + p('slide') + p('hose') + p('carry') + p('listen') + p('whistle') + p('stop') + p('reach') + p('raise'));
      rig.reset();
      mover.update(travel);
      const still = 1 - Math.min(1, travel.walk + travel.slide);
      body.position.y = walkPose(turn, walk.update(step, travel.walk), travel.walk, { hip: .55, knee: .6, armFree: 1 - busyArms })
        + .012 * Math.sin(time * 2.1) * still + (look.child ? .1 * p('cheer') * Math.sin(swing) ** 2 : 0);
      turn('chest', .025 * Math.sin(time * 2.1));
      turn('head', .03 * Math.sin(time * 1.3), .14 * Math.sin(time * .7) * still * (1 - p('hose')));
      turn('leftShoulder', 0, 0, .06); turn('rightShoulder', 0, 0, -.06);
      wavePose(turn, p('wave'), swing, { side: 'left' });
      const cheer = p('cheer'), clap = p('clap'), salute = p('salute'), sit = p('sit'), slide = p('slide'), hose = p('hose');
      for (const [side, s] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.5 * cheer, 0, s * (.35 + .12 * Math.sin(swing)) * cheer);
        turn(`${side}Elbow`, -.3 * cheer);
        turn(`${side}Shoulder`, -1.05 * clap, 0, -s * (.12 + .14 * Math.sin(swing * 1.2)) * clap);
        turn(`${side}Elbow`, -.85 * clap);
        turn(`${side}Hip`, -1.45 * sit); turn(`${side}Knee`, 1.45 * sit);
        turn(`${side}Shoulder`, -.75 * sit * (1 - busyArms)); turn(`${side}Elbow`, -.5 * sit * (1 - busyArms));
        turn(`${side}Shoulder`, (s > 0 ? -2.3 : -1.7) * slide, 0, -s * .28 * slide);
        turn(`${side}Elbow`, -.7 * slide);
        turn(`${side}Hip`, -.65 * slide); turn(`${side}Knee`, 1.05 * slide);
      }
      turn('rightShoulder', -1.5 * salute, 0, -.75 * salute); turn('rightElbow', -2 * salute);
      // The hose: right hand at the hip, left hand forward under the nozzle, weight back.
      turn('rightShoulder', -.75 * hose, 0, .1 * hose); turn('rightElbow', -.75 * hose);
      turn('leftShoulder', -1.15 * hose, 0, -.35 * hose); turn('leftElbow', -.35 * hose);
      turn('chest', -.08 * hose);
      turn('leftHip', -.28 * hose); turn('leftKnee', .3 * hose); turn('rightHip', .16 * hose);
      carryPose(turn, p('carry'), { shoulder: -.8, elbow: -1.2, spread: .1 });
      carryPose(turn, p('raise'), { shoulder: -2.15, elbow: -.35, spread: .12 });
      const lean = p('lean'), listen = p('listen');
      turn('spine', .22 * lean + .05 * listen); turn('chest', .3 * lean + .08 * listen); turn('head', -.18 * lean + .06 * listen, 0, .14 * listen);
      turn('leftShoulder', -1.35 * listen, 0, -.08 * listen); turn('leftElbow', -.2 * listen);
      turn('rightShoulder', -.35 * listen, 0, -.1 * listen); turn('rightElbow', -1.5 * listen);
      const whistle = p('whistle'), stop = p('stop');
      turn('rightShoulder', -1.05 * whistle, 0, .35 * whistle); turn('rightElbow', -2.05 * whistle);
      for (const [side, s] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, 0, 0, s * 1.4 * stop); turn(`${side}Wrist`, -.7 * stop); }
      const reach = p('reach'), [shoulderX, shoulderZ, elbowX, wristX] = person.aim;
      turn('rightShoulder', shoulderX * reach, 0, shoulderZ * reach); turn('rightElbow', elbowX * reach); turn('rightWrist', wristX * reach);
      face.update(step, { expression: cheer > .5 && look.child ? 'surprised' : expression, closed: false, talking: false });
      gear.update?.(step, person);
    },
    reset() {
      tap.reset(); resetTravel(travel); mover.reset(); walk.reset(); face.reset();
      for (const name of POSES) shown[name] = 0;
      time = x + z; swing = 0; expression = 'smile'; object.position.y = 0; object.visible = true;
      gear.reset?.();
      person.update(0);
    },
  };
  person.update(0);
  return person;
}
