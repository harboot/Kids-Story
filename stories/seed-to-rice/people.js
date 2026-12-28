import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { carryPose, createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Everybody in "From Seed to Rice": Pak Tani, Shania and the people they meet.
// One builder (Universal Humanoid); the looks are in cast.js.
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave, cheer (both arms up), clap, sit, carry (a tray in both arms), nod,
//   scoop (bending down, the right hand in a sack), palm (the right hand held out in front),
//   pouch (the right hand at the pouch on the belt), brim (both hands at the hat),
//   straps (both hands on the straps of a backpack), plant (bent low, the right hand at the water),
//   reap (added to plant: the right arm sweeps across with the sickle)
// A look with `idle: 'straps'` holds that pose now and then while its arms are free, rocking a little.
export const POSES = Object.freeze(['walk', 'wave', 'cheer', 'clap', 'sit', 'carry', 'nod', 'scoop', 'palm', 'pouch', 'brim', 'straps', 'plant', 'reap']);
const REACTION = 2.4, SPEED = 2.4;
const ARMS = ['wave', 'cheer', 'clap', 'carry', 'scoop', 'palm', 'pouch', 'brim', 'straps', 'plant', 'reap'];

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
  const mover = createTravelMover(object, { x, z, yaw }), walk = createWalkCycle({ rate: look.child ? 9.5 : 7.5 });
  const hit = createHitBox(THREE, object, { radius: height * .36, y: height * .55, name: `${id} hit area` });

  const reactions = look.reactions ?? ['wave', 'cheer'];
  const wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of POSES) wanted[name] = 0; } });
  let time = x + z, swing = 0, resting = 0;

  const person = {
    id, name: look.name, object, body, rig, joint, hit, travel, gear, height,
    get busy() { return tap.active || POSES.some(name => name !== look.idle && shown[name] > .03); },
    /** How strongly a pose shows now, from the scene or a reaction. */
    pose: name => Math.max(travel[name], shown[name]),
    onTap() { const v = tap.trigger(); sound(look.sounds?.[v] ?? (v ? 'cheer' : 'hello')); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; swing += step * 6;
      tap.update(step);
      // A second tap mid-reaction blends over instead of jumping.
      for (const name of POSES) shown[name] += Math.max(-SPEED * step, Math.min(SPEED * step, wanted[name] - shown[name]));
      if (look.idle) {
        const free = POSES.every(name => travel[name] < .02 && wanted[name] === 0), want = free ? hold((time - x - z) % 9, [.6, 6.4], .8) : 0;
        resting += Math.max(-SPEED * step, Math.min(1.4 * step, want - resting)); shown[look.idle] = Math.max(shown[look.idle], resting);
      }
      const p = person.pose, busyArms = Math.min(1, ARMS.reduce((sum, name) => sum + p(name), 0)), still = 1 - Math.min(1, travel.walk);
      const cheer = p('cheer'), clap = p('clap'), sit = p('sit'), scoop = p('scoop'), palm = p('palm'), pouch = p('pouch'), brim = p('brim'), nod = p('nod');
      rig.reset();
      mover.update(travel);
      body.position.y = walkPose(turn, walk.update(step, travel.walk), travel.walk, { hip: .55, knee: .6, armFree: 1 - busyArms })
        + .012 * Math.sin(time * 2.1) * still + (look.child ? .1 * cheer * Math.sin(swing) ** 2 : 0);
      turn('chest', .025 * Math.sin(time * 2.1));
      turn('head', .03 * Math.sin(time * 1.3) + .16 * nod * Math.sin(swing), .14 * Math.sin(time * .7) * still * (1 - scoop));
      turn('leftShoulder', 0, 0, .07); turn('rightShoulder', 0, 0, -.07);
      wavePose(turn, p('wave'), swing, { side: 'left' });
      for (const [side, s] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.5 * cheer, 0, s * (.42 + .12 * Math.sin(swing)) * cheer); turn(`${side}Elbow`, -.3 * cheer);
        turn(`${side}Shoulder`, -1.05 * clap, 0, -s * (.12 + .14 * Math.sin(swing * 1.2)) * clap); turn(`${side}Elbow`, -.85 * clap);
        turn(`${side}Hip`, -1.45 * sit); turn(`${side}Knee`, 1.45 * sit);
        turn(`${side}Shoulder`, -.75 * sit * (1 - busyArms)); turn(`${side}Elbow`, -.5 * sit * (1 - busyArms));
        turn(`${side}Shoulder`, -2.05 * brim, 0, s * .5 * brim); turn(`${side}Elbow`, -1.15 * brim);
      }
      carryPose(turn, p('carry'), { shoulder: -.62, elbow: -1.05, spread: .06 });
      turn('spine', .34 * scoop); turn('chest', .34 * scoop); turn('head', .12 * scoop + .14 * palm);
      turn('rightShoulder', -1.02 * scoop, 0, .08 * scoop); turn('rightElbow', -.12 * scoop);
      turn('rightShoulder', -.85 * palm, 0, .1 * palm); turn('rightElbow', -.95 * palm);
      turn('rightShoulder', 0, 0, .12 * pouch); turn('rightElbow', -.75 * pouch, 0, .2 * pouch);
      const plant = p('plant');
      if (plant > .001) {
        body.position.y -= .24 * plant * k; turn('spine', .56 * plant); turn('chest', .46 * plant); turn('head', -.3 * plant);
        turn('rightShoulder', -.95 * plant, 0, .1 * plant); turn('rightElbow', -.1 * plant); turn('leftShoulder', -.75 * plant); turn('leftElbow', -1.3 * plant);
        for (const side of ['left', 'right']) { turn(`${side}Hip`, -.5 * plant); turn(`${side}Knee`, .9 * plant); }
      }
      const reap = p('reap'); turn('rightShoulder', -.35 * reap, 0, .55 * reap); turn('chest', 0, .3 * reap);
      const straps = p('straps');
      if (straps > .001) {
        for (const [side, s] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, 0, -s * .5 * straps, s * .33 * straps); turn(`${side}Elbow`, -2.2 * straps); }
        turn('spine', 0, 0, .05 * straps * Math.sin(time * 1.7)); turn('head', 0, 0, .07 * straps * Math.sin(time * 1.7 + .8));
      }
      face.update(step, { expression: cheer > .5 && look.child ? 'surprised' : 'smile', closed: false, talking: false });
      gear.update?.(step, person);
    },
    reset() {
      tap.reset(); resetTravel(travel); mover.reset(); walk.reset(); face.reset();
      for (const name of POSES) shown[name] = 0;
      time = x + z; swing = resting = 0; object.visible = true;
      gear.reset?.();
      person.update(0);
    },
  };
  person.update(0);
  return person;
}
