import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { LOOKS } from './cast.js';
import { TAU, approach } from './props.js';

// Everybody in "Cinderella": one builder (Universal Humanoid); the looks are in cast.js.
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave (left hand), sweep (both hands on the broom), kneel (on both knees), offer (the
//   left hand held out low), reach (the left hand held up), curtsy, hips (left hand on the hip),
//   point (left arm out), fan (the right hand fans her face), laugh, clap, gasp (hand to the
//   cheek), waltz (the broom as a partner; without a broom, both arms
//   open for a dance), gaze (looking up), plead (left hand on the heart),
//   wag (a raised left finger, the head shaking no), show (the right hand holds something up),
//   droop (head down, sad), hop (little jumps), ride (astride a horse), trumpet (right hand),
//   cast (the right hand swings a wand; about .3 holds it ready), bow (from the waist),
//   hug (both hands hold something close to the heart),
//   lead (a man's hold in a waltz: his partner has `waltz` and stands HOLD metres in front),
//   cheer (both arms up), carry (both hands in front, holding), scrub (on all fours, together with
//   kneel), lean (bent forward, looking closely), nod, talk, joy, sad, cross, wow (the face only)
// `look` (-1..1) turns the head to her right or her left; it is set through `travel` alone.
export const POSES = Object.freeze(['walk', 'wave', 'sweep', 'kneel', 'offer', 'reach', 'curtsy', 'hips', 'point', 'fan', 'laugh', 'clap', 'gasp', 'waltz', 'gaze', 'plead', 'wag', 'show', 'droop', 'hop', 'ride', 'trumpet', 'cast', 'bow', 'lead', 'hug', 'cheer', 'carry', 'scrub', 'lean', 'nod', 'talk', 'joy', 'sad', 'cross', 'wow']);
/** Distance between two people who dance together. */
export const HOLD = .9;
const LEFT = ['wave', 'sweep', 'offer', 'reach', 'hips', 'point', 'clap', 'gasp', 'waltz', 'curtsy', 'plead', 'wag', 'ride', 'lead', 'hug', 'cheer', 'carry', 'scrub'], REACTION = 2.4, SPEED = 2.4;
/** The angles of `lead`: left shoulder x, y, z and elbow (to her hand), then the right arm (to her waist). */
const LEAD = [-.3, .2, .76, -1.3, -1, 0, .34, -.1];
const SHIN = .388, FOOT = .1;

export function createPerson(THREE, parent, kit, who, { x = 0, z = 0, yaw = 0, sound = () => {}, broom: sweeps = true } = {}) {
  const look = LOOKS[who];
  if (!look) throw new TypeError(`Unknown person in Cinderella: ${who}`);
  const { height } = look, k = height / 1.82, headSize = look.headSize ?? 1.18;
  const rig = createHumanoidCharacter({
    version: 1, id: who,
    body: { height, preset: look.preset ?? 'female', headSize },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: 1.2, ...look.face },
    skin: { color: look.skin }, hair: look.hair, clothing: look.clothing,
  });
  const object = addGroup(THREE, parent, look.name, x, 0, z, yaw), body = addGroup(THREE, object, `${look.name} body`);
  body.add(rig.root);
  const joint = name => rig.joints.get(name), gear = look.dress({ THREE, kit, joint, k, head: k * headSize });
  const broom = look.broom && sweeps ? createBroom(THREE, kit, object, k) : null;
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: x * 1.7 + z });
  const travel = createTravel({ x, z, yaw }, [...POSES, 'look']), mover = createTravelMover(object, { x, z, yaw }), gait = createWalkCycle({ rate: 7.4 });
  const stepping = TAU / (.78 * height * (look.dress && who !== 'prince' ? .8 : 1)), was = new THREE.Vector3(NaN, 0, 0);
  const hit = createHitBox(THREE, object, { radius: height * .34, y: height * .55, name: `${look.name} hit area` });
  const wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted }, { reactions } = look;
  const tap = createTapReaction({ duration: REACTION, variations: reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of POSES) wanted[name] = 0; } });
  let time = x + z, swing = 0, extra = 0, sway = 0, glance = 0;

  const person = {
    /** True while her hands are free: the broom is put away (change it only at a dark cut). */
    broomAway: false,
    id: who, name: look.name, object, body, rig, joint, hit, travel, gear, broom, height,
    /** What the face shows when no pose asks for something else. */
    expression: look.expression ?? 'smile',
    get busy() { return tap.active || POSES.some(name => shown[name] > .03); },
    /** The phase of sweeping, fanning and waving (6 radians a second). */
    get swing() { return swing; },
    onTap() { const v = tap.trigger(); sound(look.sounds[v]); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; swing += step * 6;
      tap.update(step);
      for (const name of POSES) shown[name] = approach(shown[name], wanted[name], SPEED * step);
      const p = name => Math.max(travel[name], shown[name]);
      const { sin, cos, min, max } = Math, left = min(1, LEFT.reduce((sum, name) => sum + p(name), 0)), still = 1 - min(1, travel.walk);
      const cheer = p('cheer'), carry = p('carry'), scrub = p('scrub'), lean = p('lean'), nod = p('nod'), joy = p('joy'), held = broom && !person.broomAway;
      const sweep = p('sweep'), kneel = p('kneel'), offer = p('offer'), reach = p('reach'), curtsy = p('curtsy'), point = p('point'), fan = p('fan'), laugh = p('laugh'), clap = p('clap'), gasp = p('gasp'), waltz = p('waltz'), gaze = p('gaze'), hips = p('hips');
      const plead = p('plead'), wag = p('wag'), show = p('show'), droop = p('droop'), hop = p('hop'), ride = p('ride'), trumpet = p('trumpet'), cast = p('cast'), bow = p('bow'), lead = p('lead'), hug = p('hug'), rein = ride * (1 - min(1, p('wave')));
      const stroke = sin(swing * .55), free = 1 - (held ? 1 : max(cheer, carry, scrub, fan, clap, show, ride, trumpet, waltz, bow, lead, hug, min(1, cast * 3)));
      rig.reset(); mover.update(travel);
      // The steps keep pace with the ground, so no foot slides; loose cloth swings after them.
      const moved = step > 0 ? Math.hypot(object.position.x - was.x, object.position.z - was.z) / step : 0; was.copy(object.position);
      const pace = travel.walk > .05 && moved > .05 && moved < 6 ? min(11, max(4, moved * stepping)) - 7.4 : 0; extra += (pace - extra) * min(1, step * 5);
      sway += (travel.walk - sway) * min(1, step * 3); glance += (travel.look - glance) * min(1, step * 5);
      // On her knees the shins fold back under the skirt; a curtsy bends them a little.
      const bend = 1.5 * kneel + .55 * curtsy, thigh = -.3 * curtsy;
      const drop = (SHIN * (1 - cos(bend + thigh)) + FOOT * kneel + .389 * (1 - cos(thigh))) * k;
      body.position.y = walkPose(turn, gait.update(step, travel.walk, extra), travel.walk, { hip: .42, knee: .4, armFree: 0 }) + .01 * sin(time * 2.1) * still - drop + .05 * waltz * sin(swing * .5) ** 2 + .13 * hop * sin(swing) ** 2;
      for (const side of ['left', 'right']) { turn(`${side}Hip`, thigh); turn(`${side}Knee`, bend); turn(`${side}Ankle`, .5 * kneel); turn(`${side}Hip`, -1.25 * ride, 0, (side === 'left' ? 1 : -1) * .42 * ride); turn(`${side}Knee`, 1.2 * ride); }
      const gaitSwing = .28 * sin(gait.phase) * travel.walk;
      turn('leftShoulder', gaitSwing * (1 - left), 0, .1); turn('rightShoulder', -gaitSwing * free, 0, -.1);
      turn('chest', .02 * sin(time * 2.1) + .1 * sweep + .12 * offer * kneel + .12 * curtsy - .1 * laugh + .62 * bow, .22 * sweep * stroke, .05 * laugh * sin(swing));
      turn('hips', .85 * scrub); for (const side of ['left', 'right']) turn(`${side}Hip`, -.5 * scrub);
      turn('spine', .2 * lean + .35 * scrub, 0, .012 * still * sin(time * .7)); turn('chest', .26 * lean + .2 * scrub - .08 * cheer + .03 * travel.walk, .2 * glance + .05 * travel.walk * sin(gait.phase));
      turn('head', .12 * lean - .8 * scrub + .15 * nod * sin(swing * 1.1) - .14 * cheer, .62 * glance);
      turn('head', .03 * sin(time * 1.3) + .16 * sweep + .2 * offer + .16 * curtsy - .2 * laugh - .34 * gaze - .12 * reach + .42 * droop, .12 * sin(time * .7) * still * (1 - sweep) * (1 - offer) * (1 - wag) * (1 - trumpet) + .34 * wag * sin(swing * .9), .06 * sin(time * .9) + .12 * gasp);
      wavePose(turn, p('wave'), swing, { side: 'left' });
      turn('leftShoulder', -.75 * offer - 2.1 * reach - 1.4 * point - 1.05 * clap, 0, .04 * offer + .1 * reach + .3 * point - .2 * clap);
      turn('leftElbow', -.35 * offer - .25 * reach - .12 * point - .85 * clap);
      turn('leftShoulder', .25 * hips - .85 * gasp, 0, .62 * hips - .1 * gasp); turn('leftElbow', -1.35 * hips - 2 * gasp, 0, -.9 * hips);
      turn('leftShoulder', -.1 * curtsy, 0, .45 * curtsy); turn('leftElbow', -.35 * curtsy);
      turn('leftShoulder', -0.2 * plead, -0.6 * plead, -0.15 * plead); turn('leftElbow', -1.8 * plead);
      turn('leftShoulder', -1.1 * wag, 0.2 * wag, 0 * wag); turn('leftElbow', -1.8 * wag + .22 * wag * sin(swing * 1.2));
      turn('leftShoulder', -0.35 * rein, 0 * rein, -0.45 * rein); turn('leftElbow', -1 * rein);
      turn('leftShoulder', -2.45 * cheer, 0, (.3 + .14 * sin(swing * 1.4)) * cheer); turn('leftElbow', -.3 * cheer);
      const rub = .3 * sin(swing * .75); turn('leftShoulder', (-1.35 + rub) * scrub - .8 * carry, .1 * scrub, -.36 * scrub - .12 * carry); turn('leftElbow', (-.12 - .5 * rub) * scrub - .95 * carry);
      if (held) { // the right hand never lets go of the broom
        turn('rightShoulder', -.5 - .45 * waltz, .2 * sweep + .4 * waltz, -.12 + .42 * sweep + .27 * waltz); turn('rightElbow', -1.05 - .35 * sweep + .25 * waltz);
        turn('leftShoulder', -.8 * (sweep + waltz), -.2 * sweep, -.45 * sweep - .6 * waltz); turn('leftElbow', -.2 * (sweep + waltz));
      } else {
        turn('rightShoulder', -.75 * fan - 1.05 * clap, 0, .05 * fan + .2 * clap); turn('rightElbow', -1.75 * fan + .16 * fan * sin(swing * 1.3) - .85 * clap);
        turn('rightShoulder', -0.65 * show, -0.2 * show, 0 * show); turn('rightElbow', -1.8 * show);
        turn('rightShoulder', -1.3 * trumpet, .2 * trumpet, .44 * trumpet); turn('rightElbow', -1.2 * trumpet);
        turn('rightShoulder', (-1.75 + .16 * cos(swing * .8)) * cast, 0, (.1 + .26 * sin(swing * .8)) * cast); turn('rightElbow', -.3 * min(1, cast * 3));
        turn('rightShoulder', -1.05 * waltz, 0, -.42 * waltz); turn('rightElbow', -.4 * waltz); turn('leftShoulder', -1.15 * waltz, 0, -.14 * waltz); turn('leftElbow', -.35 * waltz);
        turn('rightShoulder', -.5 * bow, 0, .35 * bow); turn('rightElbow', -1.5 * bow);
        turn('leftShoulder', LEAD[0] * lead, LEAD[1] * lead, LEAD[2] * lead); turn('leftElbow', LEAD[3] * lead); turn('rightShoulder', LEAD[4] * lead, LEAD[5] * lead, LEAD[6] * lead); turn('rightElbow', LEAD[7] * lead);
        turn('rightShoulder', -2.45 * cheer + (-1.35 + rub) * scrub - .8 * carry, -.1 * scrub, -(.3 + .14 * sin(swing * 1.4)) * cheer + .36 * scrub + .12 * carry); turn('rightElbow', -.3 * cheer - (.12 + .5 * rub) * scrub - .95 * carry);
        for (const [side, s] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, .1 * hug, -.9 * s * hug, .66 * s * hug); turn(`${side}Elbow`, -1.8 * hug); }
        const beat = .12 * clap * sin(swing * 1.2); turn('leftShoulder', 0, 0, -beat); turn('rightShoulder', 0, 0, beat);
      }
      gear.skirt?.scale.set(1 + .18 * kneel + .14 * curtsy + .3 * waltz, max(.35, 1 - drop / gear.length) * (1 - .6 * ride), 1 + .22 * kneel + .14 * curtsy + .3 * waltz);
      if (gear.skirt) { gear.skirt.rotation.x = -.6 * scrub + .05 * sway + .008 * sin(time * 1.1); gear.skirt.rotation.z = .035 * sway * sin(gait.phase) + .05 * waltz * sin(swing * .5); }
      const mood = p('cross') > .5 ? 'angry' : max(droop, p('sad')) > .4 ? 'sad' : max(gasp, gaze, p('wow')) > .5 ? 'surprised' : max(joy, laugh, offer, waltz, plead, hop, cheer, p('wave'), curtsy) > .5 ? 'smile' : person.expression;
      face.update(step, { expression: mood, talking: max(wag, plead, point, laugh, p('talk')) > .6, lookYaw: glance });
      gear.update?.(time, max(waltz, laugh, hop), swing, trumpet);
      if (broom) broom.object.visible = held;
      if (held) broom.follow(joint('rightWrist'), sweep, stroke, waltz);
    },
    reset() {
      tap.reset(); resetTravel(travel); mover.reset(); gait.reset(); face.reset();
      for (const name of POSES) shown[name] = 0;
      time = x + z; swing = extra = sway = glance = 0; was.x = NaN; person.broomAway = false; person.expression = look.expression ?? 'smile';
      person.update(0);
    },
  };
  person.update(0);
  return person;
}

/**
 * Her broom. It always passes through her right hand; its foot stands beside her, sweeps to
 * and fro in front of her, or floats when it is her partner in a waltz.
 */
export function createBroom(THREE, kit, object, k) {
  const { mesh, matte } = kit, broom = addGroup(THREE, object, 'Broom'), straw = matte(0xe0b45c), dark = matte(0xb8863c);
  mesh(new THREE.CylinderGeometry(.022, .026, 1.62, 7), matte(0x9a6638), 0, 1.13, 0, 1, 1, 1, broom);
  mesh(new THREE.CylinderGeometry(.06, .17, .42, 10), straw, 0, .23, 0, 1, 1, .7, broom);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; mesh(new THREE.ConeGeometry(.045, .2, 4), i % 2 ? dark : straw, .14 * Math.sin(a), .09, .1 * Math.cos(a), 1, 1, 1, broom).rotation.x = Math.PI; }
  for (const y of [.36, .42]) mesh(new THREE.CylinderGeometry(.075, .085, .03, 10), matte(0xc4502e), 0, y, 0, 1, 1, .75, broom);
  broom.scale.setScalar(k);
  const hand = new THREE.Vector3(), foot = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3();
  return {
    object: broom,
    follow(wrist, sweep, stroke, waltz) {
      object.updateWorldMatrix(true, false); wrist.updateWorldMatrix(true, false);
      object.worldToLocal(wrist.localToWorld(hand.set(0, -.08 * k, .02 * k)));
      foot.set(hand.x - .03 * k, .01, hand.z + .05 * k);
      foot.lerp(way.set((.05 + .34 * stroke) * k, .01, .78 * k), sweep);
      foot.y += .16 * k * waltz;
      broom.position.copy(foot);
      broom.quaternion.setFromUnitVectors(up, way.copy(hand).sub(foot).normalize());
    },
  };
}
