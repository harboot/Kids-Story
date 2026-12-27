import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { TAU, lambert, shapesOf } from './props.js';

// The people of the story (Universal Humanoids, original designs; no likeness of any
// painting). Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave (right arm), cheer (both arms up), point (right arm up at the sky),
//   glide (both arms out like wings), draw (a book in the left hand, the right one writes),
//   gaze (head tipped back), sit, nod, paint (the right arm dabs with a brush),
//   startle (a jump back with both hands up)
// Leonardo was left-handed: for him (`lefty`) wave, point, draw and paint use the other hand.
export const POSES = Object.freeze(['walk', 'wave', 'cheer', 'point', 'glide', 'draw', 'gaze', 'sit', 'nod', 'paint', 'startle']);
export const PEOPLE = Object.freeze({
  leonardo: Object.freeze({ name: 'Leonardo', height: 1.72, headSize: 1.45, skin: '#f0c3a0', hair: '#a8622c', style: 'long', eye: '#4a7a5a', top: '#c8563c', bottom: '#3f6a78', shoes: '#5a3a26', cap: 0x2f7a5a, satchel: true, lefty: true, reactions: Object.freeze(['wave', 'cheer']) }),
  painter: Object.freeze({ name: 'Leonardo', height: 2.12, headSize: 1.32, skin: '#f0c3a0', hair: '#a8622c', style: 'long', eye: '#4a7a5a', top: '#c8563c', bottom: '#3f6a78', shoes: '#5a3a26', cap: 0x2f7a5a, satchel: true, gait: Object.freeze({ rate: 8 }), lefty: true, reactions: Object.freeze(['wave', 'cheer']) }),
  piero: Object.freeze({ name: 'Father Piero', height: 2.3, headSize: 1.14, skin: '#e2ad86', hair: '#3a2418', style: 'short', eye: '#4a3326', top: '#3a3a6a', bottom: '#2a2a34', shoes: '#3a2a20', hat: 0x9a2f36, gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['wave', 'nod']) }),
  apprentice: Object.freeze({ name: 'Leonardo', height: 2.26, headSize: 1.26, skin: '#f0c3a0', hair: '#a8622c', style: 'long', eye: '#4a7a5a', top: '#c8563c', bottom: '#3f6a78', shoes: '#5a3a26', cap: 0x2f7a5a, satchel: true, gait: Object.freeze({ rate: 8 }), lefty: true, reactions: Object.freeze(['wave', 'cheer']) }),
  verrocchio: Object.freeze({ name: 'Master Verrocchio', height: 2.3, headSize: 1.14, skin: '#e2ad86', hair: '#2a1f22', style: 'short', eye: '#4a3326', top: '#8a5a34', bottom: '#3a3a44', shoes: '#3a2a20', hat: 0x9a2f36, gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['wave', 'nod']) }),
  lorenzo: Object.freeze({ name: 'Lorenzo', height: 1.8, headSize: 1.4, skin: '#d8a078', hair: '#2a1f22', style: 'short', eye: '#4a3326', top: '#3f6a9a', bottom: '#5a4636', shoes: '#4a2e22', gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['wave', 'cheer']) }),
  marco: Object.freeze({ name: 'Marco', height: 2.2, headSize: 1.18, skin: '#d8a078', hair: '#4a2e22', style: 'short', eye: '#4a3326', top: '#d8a040', bottom: '#6a4a3a', shoes: '#3a2a20', cap: 0xb8452e, gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['wave', 'cheer']) }),
  nina: Object.freeze({ name: 'Nina', height: 1.6, headSize: 1.45, skin: '#f0c3a0', hair: '#2a1f22', style: 'long', eye: '#4a3326', top: '#7a5aa8', bottom: '#c8563c', shoes: '#5a3a26', gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['cheer', 'wave']) }),
  maestro: Object.freeze({ name: 'Leonardo', height: 2.34, headSize: 1.2, skin: '#f0c3a0', hair: '#9a6434', style: 'long', eye: '#4a7a5a', top: '#8a3f7a', bottom: '#4a4a6a', shoes: '#4a2e22', cap: 0xb8455a, satchel: true, beard: true, gait: Object.freeze({ rate: 8 }), lefty: true, reactions: Object.freeze(['wave', 'nod']) }),
  paolo: Object.freeze({ name: 'Paolo', height: 1.5, headSize: 1.48, skin: '#d8a078', hair: '#4a2e22', style: 'short', eye: '#4a3326', top: '#3f8a6a', bottom: '#5a4636', shoes: '#4a2e22', gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['wave', 'cheer']) }),
  matteo: Object.freeze({ name: 'Matteo', height: 1.7, headSize: 1.42, skin: '#e2ad86', hair: '#4a2e22', style: 'short', eye: '#4a3326', top: '#f0ece0', bottom: '#e4ded0', shoes: '#3a2a20', robe: true, gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['cheer', 'wave']) }),
  prior: Object.freeze({ name: 'Father Prior', height: 2.3, headSize: 1.16, skin: '#f0c3a0', hair: '#c8c4bc', style: 'short', eye: '#4a3326', top: '#f0ece0', bottom: '#2a2a34', shoes: '#2a1f22', robe: true, gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['nod', 'wave']) }),
  lisa: Object.freeze({ name: 'Lisa', height: 2.1, headSize: 1.22, skin: '#f4c8a8', hair: '#5a3420', style: 'long', eye: '#5a3a26', top: '#3f5a4a', bottom: '#34493c', shoes: '#3a2a20', skirt: true, veil: true, reactions: Object.freeze(['nod', 'wave']) }),
  musician: Object.freeze({ name: 'Lute player', height: 2.15, headSize: 1.2, skin: '#d8a078', hair: '#2a1f22', style: 'short', eye: '#4a3326', top: '#3f6a9a', bottom: '#5a4636', shoes: '#4a2e22', cap: 0xd8a040, gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['nod', 'wave']) }),
  jester: Object.freeze({ name: 'Jester', height: 1.9, headSize: 1.34, skin: '#f0c3a0', hair: '#a8622c', style: 'short', eye: '#4a3326', top: '#d8443a', bottom: '#3f8a4a', shoes: '#c89a2a', jester: true, gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['cheer', 'wave']) }),
  elder: Object.freeze({ name: 'Leonardo', height: 2.3, headSize: 1.2, skin: '#eec0a0', hair: '#f0eee6', style: 'long', eye: '#4a7a5a', top: '#5a3f6a', bottom: '#4a3a5a', shoes: '#3a2a20', cap: 0x2a2430, beard: true, gait: Object.freeze({ rate: 8 }), lefty: true, reactions: Object.freeze(['wave', 'nod']) }),
  king: Object.freeze({ name: 'King Francis', height: 2.4, headSize: 1.14, skin: '#f0c3a0', hair: '#3a2418', style: 'short', eye: '#4a3326', top: '#2f5ab0', bottom: '#c8a040', shoes: '#8a2a30', beard: true, crown: true, gait: Object.freeze({ rate: 8 }), reactions: Object.freeze(['nod', 'wave']) }),
  antonio: Object.freeze({ name: 'Grandfather Antonio', height: 2.05, headSize: 1.18, skin: '#e2ad86', hair: '#e4e0d8', style: 'short', eye: '#4a3326', top: '#7a5a8a', bottom: '#4a4a5a', shoes: '#3a2a20', beard: true, hat: 0x6a3d5a, reactions: Object.freeze(['wave', 'nod']) }),
  francesco: Object.freeze({ name: 'Uncle Francesco', height: 2.15, headSize: 1.16, skin: '#d8a078', hair: '#4a2a1c', style: 'short', eye: '#4a3326', top: '#5a8a3c', bottom: '#8a5a3a', shoes: '#4a2e22', hat: 0xd8b060, reactions: Object.freeze(['wave', 'point']) }),
});
const REACTION = 2.4, SPEED = 2.3;

/** Clothes of a Tuscan village long ago: a tunic with a belt, a collar and a cap or a hat. */
function dress(THREE, { mesh, round }, rig, look, k, h) {
  const joint = name => rig.joints.get(name), hips = joint('hips'), chest = joint('chest'), head = joint('head');
  const cloth = lambert(THREE, new THREE.Color(look.top), { side: THREE.DoubleSide }), leather = lambert(THREE, 0x6a3d22), cream = lambert(THREE, 0xfff0d4), gold = lambert(THREE, 0xf0c860);
  const long = look.beard || look.robe ? .62 : .28;
  mesh(new THREE.CylinderGeometry(.18 * k, .28 * k, long * k, 14, 1, true), cloth, 0, (.06 - long / 2) * k, 0, 1, 1, .8, hips);
  mesh(new THREE.CylinderGeometry(.19 * k, .195 * k, .07 * k, 14), leather, 0, .08 * k, 0, 1, 1, .76, hips);
  mesh(round, gold, 0, .08 * k, .15 * k, .035 * k, .035 * k, .015, hips);
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; mesh(round, cream, Math.sin(a) * .11 * k, .225 * k, Math.cos(a) * .09 * k, .045 * k, .025 * k, .04 * k, chest); }
  if (look.cap) { // a round cap with a little feather
    mesh(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2), lambert(THREE, look.cap), 0, .18 * h, -.012 * h, .14 * h, .09 * h, .13 * h, head);
    mesh(new THREE.CylinderGeometry(1, 1, .022 * h, 16), leather, 0, .181 * h, -.012 * h, .143 * h, 1, .133 * h, head);
    mesh(round, gold, .12 * h, .25 * h, -.02 * h, .018 * h, .07 * h, .032 * h, head).rotation.z = -.5;
  }
  if (look.hat) { // a brimmed hat
    mesh(new THREE.CylinderGeometry(.21 * h, .22 * h, .025 * h, 16), lambert(THREE, look.hat), 0, .2 * h, -.012 * h, 1, 1, 1, head);
    mesh(new THREE.CylinderGeometry(.1 * h, .13 * h, .1 * h, 14), lambert(THREE, look.hat), 0, .25 * h, -.012 * h, 1, 1, 1, head);
  }
  if (look.veil) { // a thin dark veil over the top of her hair
    mesh(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2.4), lambert(THREE, 0x2a2a30), 0, .04 * h, -.02 * h, .19 * h, .19 * h, .18 * h, head);
  }
  if (look.jester) { // a two-horned hat with little bells
    for (const [s, tint] of [[-1, 0xd8443a], [1, 0x3f8a4a]]) { mesh(new THREE.ConeGeometry(.085 * h, .3 * h, 10), lambert(THREE, tint), s * .12 * h, .27 * h, -.01 * h, 1, 1, 1, head).rotation.z = -s * .75; mesh(round, gold, s * .24 * h, .37 * h, -.01 * h, .035 * h, .035 * h, .035 * h, head); }
  }
  if (look.crown) { // a small golden crown and a red cloak
    const metal = lambert(THREE, 0xf0c040);
    mesh(new THREE.CylinderGeometry(.13 * h, .125 * h, .07 * h, 14, 1, true), lambert(THREE, 0xf0c040, { side: THREE.DoubleSide }), 0, .23 * h, -.012 * h, 1, 1, 1, head);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(new THREE.ConeGeometry(.03 * h, .08 * h, 6), metal, Math.sin(a) * .125 * h, .3 * h, -.012 * h + Math.cos(a) * .125 * h, 1, 1, 1, head); }
    mesh(new THREE.BoxGeometry(.42 * k, .85 * k, .04 * k), lambert(THREE, 0xb8303a), 0, -.2 * k, -.17 * k, 1, 1, 1, chest);
  }
  if (look.satchel) { // a bag for his little book, on a strap
    mesh(round, leather, -.2 * k, -.02 * k, 0, .08 * k, .1 * k, .11 * k, hips);
    mesh(new THREE.TorusGeometry(.2 * k, .014 * k, 5, 20), leather, 0, -.03 * k, 0, 1, 1.25, .8, chest).rotation.set(0, 0, -.65);
  }
}

/**
 * A brush (or quill) held in his left hand, pointing on from the forearm. The scene sets
 * `visible` and the size; `tip` is where the paint is.
 */
export function createBrush(THREE, kit, person, { tip = 0xd8452e, wood = 0xb98250, name = 'Paint brush' } = {}) {
  const brush = addGroup(THREE, person.joint('leftWrist'), name), own = shapesOf(THREE, kit)(brush);
  own.pipe(wood, 0, -.2, .03, .022, .022, .44, 6); own.ball(tip, 0, -BRUSH_REACH, .03, .045, .08, .045);
  brush.visible = false;
  return brush;
}
export const BRUSH_REACH = .44;

export function createPerson(THREE, parent, kit, id, { x = 0, z = 0, yaw = 0, sound = () => {}, cue = 'hello', look = PEOPLE[id] } = {}) {
  if (!look) throw new TypeError(`Unknown person in Leonardo da Vinci: ${id}`);
  const k = look.height / 1.82, h = k * look.headSize;
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { height: look.height, preset: look.skirt ? 'female' : 'normal', headSize: look.headSize },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: look.headSize > 1.3 ? 1.3 : 1.1, eyeColor: look.eye, ...(look.beard ? { facialHair: 'beard', facialHairColor: look.hair } : {}) },
    skin: { color: look.skin }, hair: { style: look.style, color: look.hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: look.top }, bottom: { style: 'trousers', color: look.bottom }, footwear: { style: look.barefoot ? 'barefoot' : 'shoes', color: look.shoes } },
  });
  const name = look.name ?? id, object = addGroup(THREE, parent, name, x, 0, z, yaw), body = addGroup(THREE, object, `${name} body`);
  body.add(rig.root); dress(THREE, kit, rig, look, k, h);
  const joint = name => rig.joints.get(name), turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: x + z });
  const travel = createTravel({ x, z, yaw }, POSES), mover = createTravelMover(object, { x, z, yaw }), walk = createWalkCycle({ rate: look.gait?.rate ?? 11 });
  const hit = createHitBox(THREE, object, { radius: look.height * .4, y: look.height * .55, name: `${name} hit area` });
  const wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: look.reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === look.reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of POSES) wanted[name] = 0; } });
  let time = 0, swing = 0;
  const main = look.lefty ? 'left' : 'right', other = look.lefty ? 'right' : 'left', m = look.lefty ? -1 : 1; // m mirrors turns and rolls
  const person = {
    id, object, hit, travel, joint,
    /** True for somebody sitting down. */
    seated: false,
    get busy() { return tap.active; },
    onTap() { sound(tap.trigger() ? 'cheer' : cue); },
    update(dt) {
      time += dt; swing += dt * 6; tap.update(dt);
      for (const name of POSES) shown[name] += Math.max(-SPEED * dt, Math.min(SPEED * dt, wanted[name] - shown[name])); // a second tap blends over
      const p = name => Math.max(travel[name], shown[name]), cheer = p('cheer'), still = 1 - Math.min(1, travel.walk);
      const sit = Math.max(p('sit'), person.seated ? 1 : 0), point = p('point'), glide = p('glide'), draw = p('draw'), nod = p('nod');
      const paint = p('paint'), startle = p('startle');
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, walk.update(dt, travel.walk), travel.walk, { hip: .65, knee: .8, armFree: 1 - Math.min(1, cheer + glide + draw) }) + .012 * Math.sin(time * 2.1) * still + .1 * cheer * Math.sin(swing) ** 2 - .42 * k * sit + .28 * k * startle * startle;
      turn('chest', .025 * Math.sin(time * 2.1)); turn('head', .03 * Math.sin(time * 1.3), .14 * Math.sin(time * .7) * still);
      turn('leftShoulder', 0, 0, .07); turn('rightShoulder', 0, 0, -.07);
      wavePose(turn, p('wave') * (1 - cheer), swing, { side: main }); // not both at once: the arm would whip round
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.5 * cheer, 0, sign * (.42 + .12 * Math.sin(swing)) * cheer); turn(`${side}Elbow`, -.3 * cheer);
        turn(`${side}Shoulder`, 0, 0, sign * (1.35 + .22 * Math.sin(swing * .7)) * glide);
        turn(`${side}Hip`, -1.45 * sit); turn(`${side}Knee`, 1.5 * sit);
      }
      turn(`${main}Shoulder`, -2.2 * point, 0, -.15 * point * m); turn(`${main}Elbow`, -.1 * point);
      turn(`${other}Shoulder`, -.75 * draw, -.25 * draw * m); turn(`${other}Elbow`, -1.1 * draw);
      turn(`${main}Shoulder`, -.7 * draw, (.3 * draw + .08 * draw * Math.sin(swing * 1.6)) * m); turn(`${main}Elbow`, -1.15 * draw - .12 * draw * Math.sin(swing * 1.9));
      turn('head', -.4 * p('gaze') + .25 * draw + .24 * nod * Math.sin(swing * 1.1)); turn('chest', -.06 * p('gaze'));
      turn(`${main}Shoulder`, -1.35 * paint - .12 * paint * Math.sin(swing * 1.3), .18 * paint * Math.sin(swing * .9) * m); turn(`${main}Elbow`, -.45 * paint - .18 * paint * Math.sin(swing * 1.6));
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -1.1 * startle, 0, sign * .75 * startle); turn(`${side}Elbow`, -1.2 * startle); }
      turn('spine', -.2 * startle); turn('head', -.15 * startle);
      face.update(dt, { expression: 'smile', closed: false, talking: false });
    },
    reset() { tap.reset(); resetTravel(travel); mover.reset(); walk.reset(); face.reset(); for (const name of POSES) shown[name] = 0; time = 1; swing = 0; person.update(0); },
  };
  person.update(0);
  return person;
}
