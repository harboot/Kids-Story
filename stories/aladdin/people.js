import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { carryPose, createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Everybody in "Aladdin and the Magic Lamp": Aladdin, his mother and the people of the city.
// One builder (Universal Humanoid); the looks are in cast.js.
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave, cheer (both arms up), clap, sit (on a stool), carry (a load in
//   both arms), nod, palm (the right hand held out in front), toss (both arms swing up
//   overhead), swirl (the right arm high, drawing circles), juggle (the hands take turns in
//   front of him), strum (the lute in both arms), lookUp, call (both hands at the mouth, to shout or
//   to gasp), spell (both arms out in front, the fingers waving), point (the right arm straight
//   ahead), laugh (hands on the belly, head back),
//   rub (the right hand holds a thing in front, the left hand polishes it), sleep (the head
//   sinks and the eyes close), sneak (bent forward on tiptoe, both hands up like paws), paint
//   (the right hand dabs in front of him, the left hand holds the palette)
// A look with `idle: 'strum'` always holds that pose and plays louder on a tap.
export const POSES = Object.freeze(['walk', 'wave', 'cheer', 'clap', 'sit', 'carry', 'nod', 'palm', 'toss', 'swirl', 'juggle', 'strum', 'lookUp', 'call', 'spell', 'point', 'laugh', 'rub', 'sleep', 'sneak', 'paint']);
const ARMS = ['wave', 'cheer', 'clap', 'carry', 'palm', 'toss', 'swirl', 'juggle', 'strum', 'call', 'spell', 'point', 'laugh', 'rub', 'sneak', 'paint'];
const REACTION = 2.4, SPEED = 2.4;

export function createPerson(THREE, parent, kit, look, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { id, height } = look, k = height / 1.82, headSize = look.headSize ?? 1.15;
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { height, preset: look.preset ?? 'normal', headSize, armThickness: look.armThickness ?? 1 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: 1.15, ...look.face },
    skin: { color: look.skin }, hair: look.hair, clothing: look.clothing,
  });
  const object = addGroup(THREE, parent, look.name, x, 0, z, yaw), body = addGroup(THREE, object, `${look.name} body`);
  body.add(rig.root);
  const joint = name => rig.joints.get(name);
  const gear = look.dress?.({ THREE, kit, joint, k, head: k * headSize }) ?? {};
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: x * 1.7 + z });
  const travel = createTravel({ x, z, yaw }, POSES);
  const mover = createTravelMover(object, { x, z, yaw }), walk = createWalkCycle({ rate: look.young ? 10.5 : 7.5 });
  const hit = createHitBox(THREE, object, { radius: height * .36, y: height * .55, name: `${id} hit area` });

  const reactions = look.reactions ?? ['wave', 'cheer'];
  const wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of POSES) wanted[name] = 0; } });
  let time = x + z, swing = 0;

  const person = {
    id, name: look.name, object, body, rig, joint, hit, travel, gear, height,
    get busy() { return tap.active || POSES.some(name => shown[name] > .03); },
    /** How strongly a pose shows now, from the scene or a reaction. */
    pose: name => Math.max(travel[name], shown[name]),
    onTap() { const v = tap.trigger(); sound(look.sounds?.[v] ?? (v ? 'cheer' : 'hello')); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; swing += step * 6;
      tap.update(step);
      // A second tap mid-reaction blends over instead of jumping.
      for (const name of POSES) shown[name] += Math.max(-SPEED * step, Math.min(SPEED * step, wanted[name] - shown[name]));
      const held = look.idle ? 1 : 0;
      const p = person.pose, busyArms = Math.min(1, held + ARMS.reduce((sum, name) => sum + p(name), 0)), still = 1 - Math.min(1, travel.walk);
      const cheer = p('cheer'), clap = p('clap'), sit = p('sit'), palm = p('palm'), nod = p('nod'), toss = p('toss'), swirl = p('swirl'), juggle = p('juggle'), strum = p('strum'), call = p('call'), spell = p('spell'), point = p('point'), laugh = p('laugh'), rub = p('rub');
      rig.reset();
      mover.update(travel);
      body.position.y = walkPose(turn, walk.update(step, travel.walk), travel.walk, { hip: .55, knee: .6, armFree: 1 - busyArms })
        + .012 * Math.sin(time * 2.1) * still + (look.young ? .1 * cheer * Math.sin(swing) ** 2 : 0);
      turn('chest', .025 * Math.sin(time * 2.1));
      turn('head', .03 * Math.sin(time * 1.3) + .16 * nod * Math.sin(swing), .14 * Math.sin(time * .7) * still * (1 - juggle));
      turn('leftShoulder', 0, 0, .07); turn('rightShoulder', 0, 0, -.07);
      wavePose(turn, p('wave'), swing, { side: 'left' });
      for (const [side, s] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.5 * cheer, 0, s * (.42 + .12 * Math.sin(swing)) * cheer); turn(`${side}Elbow`, -.3 * cheer);
        turn(`${side}Shoulder`, -1.05 * clap, 0, -s * (.12 + .14 * Math.sin(swing * 1.2)) * clap); turn(`${side}Elbow`, -.85 * clap);
        turn(`${side}Hip`, -1.45 * sit, 0, s * .16 * sit); turn(`${side}Knee`, 1.45 * sit);
        turn(`${side}Shoulder`, -.4 * sit * (1 - busyArms)); turn(`${side}Elbow`, -.7 * sit * (1 - busyArms));
        turn(`${side}Shoulder`, -2.75 * toss, 0, s * .3 * toss); turn(`${side}Elbow`, -.15 * toss);
        turn(`${side}Shoulder`, (-.55 + .14 * s * Math.sin(swing)) * juggle, 0, s * .06 * juggle); turn(`${side}Elbow`, (-1.15 + .22 * s * Math.sin(swing)) * juggle);
        turn(`${side}Shoulder`, -1.12 * call, 0, -s * .1 * call); turn(`${side}Elbow`, -1.95 * call);
        turn(`${side}Shoulder`, (-1.7 + .14 * Math.sin(swing + s)) * spell, 0, s * (.2 + .12 * Math.cos(swing)) * spell); turn(`${side}Elbow`, -.25 * spell);
        turn(`${side}Shoulder`, -.5 * laugh, 0, -s * .12 * laugh); turn(`${side}Elbow`, -1.35 * laugh);
      }
      turn('rightShoulder', -1.5 * point, 0, .06 * point);
      turn('chest', -.12 * laugh + .05 * laugh * Math.sin(swing * 1.5)); turn('head', (-.2 + .07 * Math.sin(swing * 1.5)) * laugh);
      turn('rightShoulder', -.62 * rub, 0, .16 * rub); turn('rightElbow', -1.15 * rub); turn('leftShoulder', (-.72 + .09 * Math.sin(swing * 1.6)) * rub, 0, -.3 * rub); turn('leftElbow', (-1.25 + .16 * Math.sin(swing * 1.6)) * rub); turn('head', .24 * rub);
      carryPose(turn, p('carry'), { shoulder: -.62, elbow: -1.05, spread: .06 });
      turn('rightShoulder', -.85 * palm, 0, .1 * palm); turn('rightElbow', -.95 * palm); turn('head', .14 * palm);
      turn('rightShoulder', (-2.7 + .16 * Math.sin(swing)) * swirl, 0, (-.2 + .16 * Math.cos(swing)) * swirl); turn('rightElbow', -.2 * swirl); turn('leftShoulder', 0, 0, .5 * swirl);
      turn('head', -.42 * p('lookUp'));
      const sleep = p('sleep'), sneak = p('sneak'); turn('head', (.3 + .06 * Math.sin(time * 1.6)) * sleep, 0, .16 * sleep); turn('chest', (.06 + .04 * Math.sin(time * 1.6)) * sleep + .22 * sneak); turn('head', -.16 * sneak);
      for (const [side, s] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, (-.95 + .1 * s * Math.sin(swing)) * sneak, 0, s * .12 * sneak); turn(`${side}Elbow`, -1.35 * sneak); }
      const paint = p('paint'), dab = Math.sin(swing * .9), side = Math.sin(swing * .37);
      turn('rightShoulder', (-1.2 + .2 * dab) * paint, 0, (.05 + .22 * side) * paint); turn('rightElbow', (-.5 - .15 * dab) * paint); turn('leftShoulder', -.5 * paint, 0, .12 * paint); turn('leftElbow', -1.15 * paint); turn('head', .06 * dab * paint, 0, .07 * side * paint);
      if (held) { // the lute lies in his arms: one hand on the neck, the other plays
        turn('leftShoulder', -.75, 0, .42); turn('leftElbow', -1.25 + .1 * Math.sin(time * 1.4));
        turn('rightShoulder', -.42 , 0, -.3); turn('rightElbow', -1.35 + (.08 * Math.sin(time * 5) + .2 * strum * Math.sin(swing)), .45);
        turn('spine', .05, 0, .05 * Math.sin(time * 1.4) + .09 * strum * Math.sin(swing * .5));
      }
      face.update(step, { expression: 'smile', closed: false, talking: false });
      gear.update?.(step, person);
    },
    reset() {
      tap.reset(); resetTravel(travel); mover.reset(); walk.reset(); face.reset();
      for (const name of POSES) shown[name] = 0;
      time = x + z; swing = 0; object.visible = true;
      gear.reset?.();
      person.update(0);
    },
  };
  person.update(0);
  return person;
}
