import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Everybody tall in "Snow White": one acting engine over the Universal Humanoid. Who they are
// (size, hair, clothes) is a `look` in characters.js, queen.js, huntsman.js, prince.js, …
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave (the right hand, or the left one of a look with `holds`), bow, curtsy (a gown),
//   nod, shake (the head says no), talk, joy, sad, wow, cross (the face), point (the left arm
//   out), offer (the right hand held out), reach (the right hand up, for a bird), carry (both
//   hands in front), clap, kneel, cheer, heart (the right hand on the heart), hips (fists on the
//   hips), lean (looking closely), gaze (looking up), think (a hand at the chin), cast (the right
//   hand works magic), dance, fear, relief, sweep, rest, receive, taste, sleep (lying on her back:
//   the scene lays `object` down with rotation.z = PI / 2; the body turns its face up by itself)
// `look` (-1..1) turns the head to their right or left; only through `travel`.
export const POSES = Object.freeze(['walk', 'wave', 'bow', 'curtsy', 'nod', 'shake', 'talk', 'joy', 'sad', 'wow', 'cross', 'point', 'offer', 'reach', 'carry', 'clap', 'kneel', 'cheer', 'heart', 'hips', 'lean', 'gaze', 'think', 'cast', 'dance', 'fear', 'relief', 'sweep', 'rest', 'receive', 'taste', 'sleep']);
const RIGHT = ['wave', 'offer', 'reach', 'carry', 'clap', 'cheer', 'heart', 'hips', 'think', 'cast', 'dance', 'sweep', 'receive', 'taste', 'sleep', 'curtsy'];
const LEFT = ['point', 'carry', 'clap', 'cheer', 'hips', 'dance', 'fear', 'rest', 'sleep', 'curtsy'];
const TAU = Math.PI * 2, REACTION = 2.4, SPEED = 2.4, SHIN = .388, FOOT = .1;
const toward = (from, to, step) => from + Math.max(-step, Math.min(step, to - from));

/** `look.channels` adds channels of its own (a salute, watering), which its `pose` acts. */
export function createFigure(THREE, parent, kit, look, { x = 0, z = 0, yaw = 0, sound = () => {}, ...options } = {}) {
  const { height, headSize = 1.2, holds = false } = look, k = height / 1.82, legs = look.body?.legLength ?? 1, names = [...POSES, ...(look.channels ?? [])];
  const rig = createHumanoidCharacter({ version: 1, id: look.id, body: { height, headSize, preset: look.preset ?? 'female', ...look.body },
    skin: { color: look.skin }, face: { preset: 'round', expression: 'smile', eyeSize: 1.15, ...look.face }, hair: look.hair, clothing: look.clothing });
  const object = addGroup(THREE, parent, look.name, x, 0, z, yaw), body = addGroup(THREE, object, `${look.name} body`);
  body.add(rig.root);
  const joint = name => rig.joints.get(name), gear = look.dress({ THREE, kit, joint, rig, k, head: k * headSize, options }) ?? {};
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 1 + x * 1.7 + z });
  const travel = createTravel({ x, z, yaw }, [...names, 'look']), mover = createTravelMover(object, { x, z, yaw }), gait = createWalkCycle({ rate: 7 });
  const stepping = TAU / (.78 * height * legs * (gear.skirt ? .84 : 1)), was = new THREE.Vector3(NaN, 0, 0);
  const hit = createHitBox(THREE, object, { radius: height * .36, y: height * .53, name: `${look.name} hit area` });
  const wanted = Object.fromEntries(names.map(name => [name, 0])), shown = { ...wanted }, reactions = look.reactions ?? [['wave', 'hello']];
  const tap = createTapReaction({ duration: REACTION, variations: reactions.length,
    apply(t, v) { for (const name of names) wanted[name] = reactions[v][0].split(' ').includes(name) ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of names) wanted[name] = 0; } });
  const begin = look.phase ?? 0;
  let time = begin, swing = 0, extra = 0, sway = 0, glance = 0;

  const figure = {
    id: look.id, name: look.name, object, body, rig, joint, hit, travel, gear, height, rightHand: rig.sockets.get('rightHand'), leftHand: rig.sockets.get('leftHand'),
    /** What the face shows when no pose asks for something else. */
    expression: look.expression ?? 'smile',
    get busy() { return tap.active; },
    /** The phase of waving, clapping and dancing (5.2 radians a second). */
    get swing() { return swing; },
    onTap() { sound(reactions[tap.trigger()][1]); },
    update(dt) {
      const step = dt > 0 ? dt : 0, { sin, cos, min, max, PI } = Math;
      time += step; swing += step * 5.2; tap.update(step);
      for (const name of names) shown[name] = toward(shown[name], wanted[name], SPEED * step);
      const weight = mover.update(travel), awake = 1 - min(1, travel.sleep * weight), p = name => min(1, max((travel[name] ?? 0) * weight, shown[name] * awake));
      const P = Object.fromEntries(names.map(name => [name, p(name)]));
      const { bow, curtsy, nod, shake, point, offer, reach, carry, clap, kneel, cheer, heart, hips, lean, gaze, think, cast, fear, relief, sweep, rest, receive, taste, sleep } = P;
      const wave = P.wave * (1 - max(receive, taste, sleep)), dance = P.dance * (1 - sleep), walk = P.walk;
      const free = { right: holds ? 0 : 1 - min(1, RIGHT.reduce((sum, name) => sum + P[name], 0)), left: 1 - min(1, LEFT.reduce((sum, name) => sum + P[name], holds ? P.wave : 0)) };
      rig.reset(); object.position.y = 0;
      // The steps keep pace with the ground, so no foot slides; loose cloth swings after them.
      const moved = step > 0 ? Math.hypot(object.position.x - was.x, object.position.z - was.z) / step : 0; was.copy(object.position);
      const pace = walk > .05 && moved > .05 && moved < 6 ? min(11, max(3.6, moved * stepping)) - 7 : 0; extra += (pace - extra) * min(1, step * 5);
      sway = sway + (walk - sway) * min(1, step * 3); glance += (travel.look * weight - glance) * min(1, step * 5);
      const still = (1 - walk) * awake, beat = sin(swing * .8) * dance, breath = sin(time * 1.9);
      const bend = 1.5 * kneel + .5 * curtsy, thigh = -.28 * curtsy, drop = (SHIN * (1 - cos(bend + thigh)) + FOOT * kneel + .389 * (1 - cos(thigh))) * k * legs;
      const lie = smooth(sleep);
      body.rotation.y = PI / 2 * lie; // on her back, once the scene lays her down
      body.position.set(-(look.lie ?? 0) * lie, walkPose(turn, gait.update(step, walk, extra), walk, { hip: .42, knee: .42, armFree: 0 }) + .008 * breath * still - drop + .045 * Math.abs(beat), 0);
      for (const side of ['left', 'right']) { turn(`${side}Hip`, thigh); turn(`${side}Knee`, bend); turn(`${side}Ankle`, .5 * kneel); }
      turn('leftHip', -.17 * beat); turn('rightHip', .17 * beat);
      const arm = .28 * sin(gait.phase) * walk;
      turn('leftShoulder', arm * free.left, 0, .09 * free.left); turn('rightShoulder', -arm * free.right, 0, -.09 * free.right);
      turn('leftElbow', -.14 * free.left); turn('rightElbow', -.14 * free.right);
      turn('spine', .2 * lean + .3 * bow, 0, .012 * still * sin(time * .7));
      turn('chest', .016 * breath * (1 - .4 * sleep) + .26 * lean + .28 * bow + .1 * curtsy + .1 * fear - .07 * cheer + .03 * walk, .18 * glance + .05 * walk * sin(gait.phase), .08 * beat);
      turn('head', .03 * sin(time * 1.3) * awake + .12 * bow + .18 * curtsy + .13 * nod * sin(swing * 1.1) + .12 * lean - .32 * gaze - .1 * cheer + .1 * fear - .08 * relief + .2 * rest + .15 * sweep + .14 * taste + .05 * sleep + .1 * offer - .1 * reach + .1 * P.sad,
        .6 * glance + .1 * sin(time * .7) * still * (1 - min(1, shake + taste + receive)) + .3 * shake * sin(swing * .9), .05 * sin(time * .9) * still + .08 * think - .05 * sleep);
      wavePose(turn, wave, swing, { side: holds ? 'left' : 'right' });
      // Arms: gestures.
      turn('leftShoulder', -1.35 * point, 0, .32 * point); turn('leftElbow', -.12 * point);
      turn('rightShoulder', -.85 * offer - 1.25 * reach, 0, -.08 * offer - .12 * reach); turn('rightElbow', -.4 * offer - .75 * reach);
      turn('rightShoulder', -.2 * heart, .6 * heart, .15 * heart); turn('rightElbow', -1.8 * heart);
      turn('rightShoulder', -.75 * think, .25 * think, .1 * think); turn('rightElbow', -1.95 * think);
      turn('rightShoulder', (-1.5 + .14 * cos(swing * .8)) * cast, 0, (.05 + .24 * sin(swing * .8)) * cast); turn('rightElbow', -.35 * cast);
      for (const [side, s] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.8 * carry - 1.05 * clap + .25 * hips - .1 * curtsy, 0, s * (-.12 * carry - (.2 + .12 * sin(swing * 1.3)) * clap + .62 * hips + .46 * curtsy));
        turn(`${side}Elbow`, -.95 * carry - .85 * clap - 1.35 * hips - .35 * curtsy, 0, -s * .9 * hips);
        turn(`${side}Shoulder`, -2.4 * cheer, 0, s * (.3 + .14 * sin(swing * 1.4)) * cheer); turn(`${side}Elbow`, -.3 * cheer);
      }
      turn('rightShoulder', -.65 * sweep, 0, -.13 * sweep + .27 * sweep * sin(time * 4)); turn('rightElbow', -.75 * sweep);
      turn('leftShoulder', -.35 * rest); turn('leftElbow', -.8 * rest);
      turn('leftShoulder', -.65 * fear, 0, .12 * fear); turn('leftElbow', -1.05 * fear);
      // The hand takes the apple and lifts it to the lips.
      turn('rightShoulder', -.93 * receive - 1.02 * taste, .54 * taste, -.19 * receive + .15 * taste); turn('rightElbow', -.72 * receive - 1.98 * taste);
      for (const [side, s] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.2 * sleep, -.5 * s * sleep, .2 * s * sleep); turn(`${side}Elbow`, -1.25 * sleep); } // hands folded
      const swingArm = dance * (1 - wave);
      turn('leftShoulder', -.42 * dance, 0, .43 * dance); turn('rightShoulder', -.42 * swingArm, 0, -.43 * swingArm); turn('leftElbow', -.45 * dance); turn('rightElbow', -.45 * swingArm);
      look.pose?.(turn, P, { time, swing, phase: gait.phase, walk, options });
      if (gear.skirt) {
        const wide = 1 + .18 * kneel + .14 * curtsy + .1 * dance;
        gear.skirt.scale.set(wide * (1 - .1 * lie), max(.35, 1 - drop / gear.length), wide * (1 - .62 * lie));
        gear.skirt.rotation.x = .05 * sway + .008 * sin(time * 1.1) * awake; gear.skirt.rotation.z = (.03 * sway * sin(gait.phase) + .055 * beat) * awake;
      }
      const mood = P.cross > .4 ? 'angry' : max(fear, P.sad) > .2 ? 'sad' : max(gaze, P.wow) > .5 ? 'surprised' : max(P.joy, wave, curtsy, offer, cheer, clap, dance, relief, heart) > .4 ? 'smile' : figure.expression;
      face.update(step, { expression: mood, closed: rest > .65 || sleep > .56, talking: P.talk > .6, lookYaw: glance });
      gear.update?.({ time, step, swing, walk: sway, phase: gait.phase, lively: max(dance, cheer, cast), sleep: lie, P });
    },
    reset() {
      tap.reset(); resetTravel(travel); mover.reset(); gait.reset(); rig.reset(); face.reset();
      for (const name of names) shown[name] = 0;
      time = begin; swing = extra = sway = glance = 0; was.x = NaN; object.position.y = 0; object.rotation.z = 0; figure.expression = look.expression ?? 'smile';
      figure.update(0);
    },
  };
  figure.update(0);
  return figure;
}
