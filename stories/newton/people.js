import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { approach, lambert } from './props.js';

// The people of the story (Universal Humanoid): young Isaac, his mother Hannah, sitting by
// the cradle, and a neighbour who helps. Original designs in the plain clothes of the 1640s.
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, carry (both hands hold something in front), lean (bend toward the cradle),
//   reach (the left hand held out to the cradle), heart (left hand on the heart),
//   wave (left hand), clap, think (right hand on the chin), point (right arm out), cheer (arms up),
//   sit (on a seat about .45 high), read (both hands hold a book, head bent over it), gaze (head tipped back)
export const POSES = Object.freeze(['walk', 'carry', 'lean', 'reach', 'heart', 'wave', 'clap', 'think', 'point', 'cheer', 'sit', 'read', 'gaze']);
const REACTION = 2.4, SPEED = 2.4;
const clothes = (top, bottom) => ({ top: { style: 'long_sleeve_shirt', color: top }, bottom: { style: 'trousers', color: bottom }, footwear: { style: 'shoes', color: '#5a3a28' } });

export const LOOKS = Object.freeze({
  farmer: { name: 'Farmer', height: 2.1, man: true, skin: '#e8b08c', hair: '#6a4a30', eyes: '#4a3a2a', dress: 0x5f7046, hem: 0x46402e, apron: null, shawl: null, hat: 0x6b4a2e, reactions: ['wave', 'clap'] },
  goody: { name: 'Village woman', height: 2, skin: '#f0bc9c', hair: '#b08050', eyes: '#3a5a4a', dress: 0x6a4a7a, hem: 0x50385e, apron: 0xe8dcc0, shawl: 0xc25648, reactions: ['clap', 'heart'] },
  isaac: { name: 'Isaac', height: 2.05, boy: true, headSize: 1.34, skin: '#f2c3a0', hair: '#8a5a32', hairStyle: 'long', eyes: '#5a4a2a', dress: 0x7a5a3a, hem: 0x4c3a2a, apron: null, shawl: null, reactions: ['wave', 'cheer'] },
  hannah: { name: 'Hannah', height: 2.02, skin: '#f0c4a4', hair: '#6b3f26', eyes: '#4a6a8a', dress: 0x4a6f9a, hem: 0x375476, apron: null, shawl: 0xd9b36a, reactions: ['heart', 'wave'] },
  // Isaac home again from Cambridge, without the gown.
  home: { name: 'Isaac', height: 2.2, boy: true, headSize: 1.24, skin: '#f2c3a0', hair: '#8a5a32', hairStyle: 'long', eyes: '#5a4a2a', dress: 0x4a5a7a, hem: 0x3a3244, reactions: ['wave', 'cheer'] },
  // Isaac at Cambridge, eighteen and taller, in a student's black gown; and a college master.
  student: { name: 'Isaac', height: 2.2, boy: true, gown: 0x34303e, headSize: 1.24, skin: '#f2c3a0', hair: '#8a5a32', hairStyle: 'long', eyes: '#5a4a2a', dress: 0x7a5a3a, hem: 0x4c3a2a, reactions: ['wave', 'cheer'] },
  master: { name: 'Master', height: 2.18, man: true, gown: 0x3a2438, skin: '#eab695', hair: '#b8b0a8', eyes: '#3a4a5a', dress: 0x5a2e2e, hem: 0x2e2a30, hat: 0x26222c, reactions: ['wave', 'clap'] },
  // Isaac grown up, writing his great book, and his friend the astronomer Edmond Halley.
  scholar: { name: 'Isaac', height: 2.28, boy: true, gown: 0x6a2e36, headSize: 1.2, skin: '#eebc9a', hair: '#a89888', hairStyle: 'long', eyes: '#5a4a2a', dress: 0x7a3a3e, hem: 0x2e2a30, reactions: ['wave', 'think'] },
  halley: { name: 'Halley', height: 2.18, man: true, skin: '#f0c0a0', hair: '#5a3a24', hairStyle: 'long', eyes: '#3a5a7a', dress: 0x3a5a8a, hem: 0x2e2a30, hat: 0x2a2430, reactions: ['wave', 'clap'] },
  // Isaac in old age, and William Stukeley, the friend who wrote down the apple story.
  elder: { name: 'Isaac', height: 2.24, boy: true, gown: 0x2e3a5a, headSize: 1.22, skin: '#e8b898', hair: '#e8e4dc', hairStyle: 'long', eyes: '#5a4a2a', dress: 0x3a4a6a, hem: 0x2e2a30, reactions: ['wave', 'cheer'] },
  stukeley: { name: 'William Stukeley', height: 2.16, man: true, skin: '#eab695', hair: '#6a4a30', hairStyle: 'long', eyes: '#3a5a4a', dress: 0x6a5a3a, hem: 0x3a3228, reactions: ['clap', 'wave'] },
  // The people about the college court.
  fellow: { name: 'Student with a friend', height: 2.16, boy: true, gown: 0x2c2a3a, headSize: 1.2, skin: '#e8b08c', hair: '#3a2a1e', eyes: '#3a2a1e', dress: 0x3a5a6a, hem: 0x2a2a30, reactions: ['wave', 'cheer'] },
  chum: { name: 'Student friend', height: 2.08, boy: true, gown: 0x34303e, headSize: 1.22, skin: '#f4c8a8', hair: '#c89048', hairStyle: 'long', eyes: '#3a5a7a', dress: 0x8a4a3a, hem: 0x3a2e2a, reactions: ['clap', 'wave'] },
  reader: { name: 'Student reading', height: 2.1, boy: true, gown: 0x2e2a36, headSize: 1.22, skin: '#c8906c', hair: '#241a16', eyes: '#2a1a10', dress: 0x5a7044, hem: 0x34302a, reactions: ['wave', 'cheer'] },
  gardener: { name: 'Gardener', height: 2.08, man: true, skin: '#d89c74', hair: '#8a8078', eyes: '#4a3a2a', dress: 0x4a7a4a, hem: 0x4a3c2a, hat: 0xc8a060, reactions: ['wave', 'clap'] },
  cook: { name: 'College cook', height: 2, skin: '#f0bc9c', hair: '#8a4a2a', eyes: '#3a5a4a', dress: 0x9a5040, hem: 0x743a30, apron: 0xfaf6ea, shawl: 0x6a7a9a, reactions: ['clap', 'heart'] },
  porter: { name: 'Porter', height: 2.14, man: true, skin: '#eab695', hair: '#4a3020', eyes: '#3a2a1a', dress: 0x7a2e3a, hem: 0x2e2a30, hat: 0x241e22, reactions: ['wave', 'clap'] },
  walkerA: { name: 'Passing master', height: 2.18, man: true, gown: 0x2a3048, skin: '#eab695', hair: '#d8d4cc', eyes: '#3a4a5a', dress: 0x2e3a4a, hem: 0x22262e, hat: 0x1e2028, reactions: ['wave', 'clap'] },
  walkerB: { name: 'Flower seller', height: 2, skin: '#dca078', hair: '#2e1c14', eyes: '#3a2414', dress: 0x3a7a8a, hem: 0x2a5a68, apron: 0xf4ead2, shawl: 0xe0a040, reactions: ['wave', 'heart'] },
  nurse: { name: 'Neighbour', height: 2.04, skin: '#e2ab86', hair: '#3f2a1e', eyes: '#5a3a20', dress: 0x8e5a4a, hem: 0x6e4236, apron: 0xf4ead2, shawl: 0x5f8a62, reactions: ['wave', 'clap'] },
});

export function createPerson(THREE, parent, kit, who, { x = 0, z = 0, yaw = 0, sitting = false, sound = () => {} } = {}) {
  const look = LOOKS[who];
  if (!look) throw new TypeError(`Unknown person in Newton: ${who}`);
  const { height, boy = false, man = false, headSize = 1.18 } = look, k = height / 1.82, s = k * headSize;
  const rig = createHumanoidCharacter({
    version: 1, id: who, body: { height, preset: boy || man ? 'normal' : 'female', headSize },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: 1.2, eyeColor: look.eyes },
    skin: { color: look.skin }, hair: { style: look.hairStyle ?? 'side_parted', color: look.hair }, clothing: clothes(`#${look.dress.toString(16)}`, `#${look.hem.toString(16)}`),
  });
  const object = addGroup(THREE, parent, look.name, x, 0, z, yaw), body = addGroup(THREE, object, `${look.name} body`);
  body.add(rig.root);
  const joint = name => rig.joints.get(name), { mesh, round, matte } = kit, cloth = tint => lambert(THREE, tint, { side: THREE.DoubleSide }), linen = matte(0xfdf6e8);
  const chest = joint('chest');
  if (look.hat) { // a broad felt hat
    const hat = addGroup(THREE, joint('head'), 'Hat', 0, .22 * s, 0);
    mesh(new THREE.CylinderGeometry(.2 * s, .2 * s, .02 * s, 18), matte(look.hat), 0, 0, 0, 1, 1, 1, hat); mesh(new THREE.CylinderGeometry(.09 * s, .125 * s, .11 * s, 14), matte(look.hat), 0, .06 * s, 0, 1, 1, 1, hat);
  }
  if (look.gown) { // a long academic gown hanging from the shoulders, open at the front
    const gown = cloth(look.gown);
    mesh(new THREE.CylinderGeometry(.17 * k, .29 * k, .68 * k, 16, 1, true, .55, Math.PI * 2 - 1.1), gown, 0, -.12 * k, -.01 * k, 1, 1, .8, chest);
    for (const side of ['left', 'right']) mesh(new THREE.CylinderGeometry(.062 * k, .085 * k, .24 * k, 10, 1, true), gown, 0, -.11 * k, 0, 1, 1, 1, joint(`${side}Shoulder`));
  }
  if (boy || man) { // a wide white collar, coat buttons and a leather belt
    for (const side of [-1, 1]) mesh(kit.box, linen, side * .07 * k, .17 * k, .12 * k, .14 * k, .09 * k, .03 * k, chest).rotation.z = side * .35;
    for (let i = 0; i < 4; i++) mesh(round, matte(0xe0b84a), 0, (.07 - i * .08) * k, .14 * k, .018 * k, .018 * k, .012 * k, chest);
    mesh(new THREE.CylinderGeometry(.17 * k, .18 * k, .07 * k, 14), matte(0x4a2e1e), 0, .04 * k, 0, 1, 1, .82, joint('hips'));
  } else {
    // A long skirt at the waist; sitting, it falls over the lap and the knees.
    const skirt = addGroup(THREE, joint('hips'), 'Skirt', 0, .06 * k, 0);
    const cone = (material, top, bottom, length, parentGroup = skirt) => mesh(new THREE.CylinderGeometry(top * k, bottom * k, length * k, 16, 1, true), material, 0, -length * k / 2, 0, 1, 1, .88, parentGroup);
    if (sitting) {
      cone(cloth(look.dress), .175, .3, .2);
      const lap = addGroup(THREE, skirt, 'Lap', 0, -.1 * k, 0); lap.rotation.x = -Math.PI / 2 - .06;
      cone(cloth(look.dress), .27, .23, .45, lap);
      const fall = addGroup(THREE, skirt, 'Skirt fall', 0, -.09 * k, .41 * k); cone(cloth(look.dress), .22, .28, .4, fall); mesh(new THREE.TorusGeometry(.275 * k, .022 * k, 5, 20).rotateX(Math.PI / 2), matte(look.hem), 0, -.39 * k, 0, 1, 1, .88, fall);
    } else {
      cone(cloth(look.dress), .175, .37, .78); mesh(new THREE.TorusGeometry(.368 * k, .024 * k, 5, 22).rotateX(Math.PI / 2), matte(look.hem), 0, -.76 * k, 0, 1, 1, .88, skirt);
      if (look.apron) { const apron = new THREE.CylinderGeometry(.19 * k, .36 * k, .64 * k, 12, 1, true, -.7, 1.4); mesh(apron, cloth(look.apron), 0, -.33 * k, 0, 1.04, 1, .92, skirt); }
    }
    // A white linen cap and collar, and a shawl round the shoulders.
    const cap = addGroup(THREE, joint('head'), 'Cap', 0, .1 * s, 0);
    mesh(round, linen, 0, .06 * s, -.035 * s, .135 * s, .11 * s, .13 * s, cap); mesh(new THREE.TorusGeometry(.12 * s, .016 * s, 6, 20, Math.PI * 1.3).rotateZ(-.47), linen, 0, .005 * s, .055 * s, 1, 1, 1, cap);
    const shawl = matte(look.shawl);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(round, shawl, Math.sin(a) * .16 * k, (.17 - .02 * Math.cos(a)) * k, Math.cos(a) * .115 * k, .065 * k, .045 * k, .056 * k, chest); }
    mesh(round, linen, 0, .2 * k, .085 * k, .085 * k, .03 * k, .055 * k, chest);
  }
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: x * 1.7 + z });
  const travel = createTravel({ x, z, yaw }, POSES), mover = createTravelMover(object, { x, z, yaw }), gait = createWalkCycle({ rate: 7 });
  const hit = createHitBox(THREE, object, { radius: height * .32, y: height * (sitting ? .45 : .55), name: `${look.name} hit area` });
  const wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: look.reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === look.reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of POSES) wanted[name] = 0; } });
  let time = x + z, swing = 0;

  const person = {
    id: who, name: look.name, object, body, rig, joint, hit, travel, height,
    get busy() { return tap.active || POSES.some(name => shown[name] > .03); },
    onTap() { tap.trigger(); sound('hello'); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; swing += step * 6;
      tap.update(step);
      for (const name of POSES) shown[name] = approach(shown[name], wanted[name], SPEED * step);
      const p = name => Math.max(travel[name], shown[name]), { sin, min } = Math;
      const think = p('think'), point = p('point'), cheer = p('cheer');
      const walk = travel.walk, carry = Math.max(p('carry'), p('read')), lean = p('lean'), reach = p('reach'), heart = p('heart'), wave = p('wave'), clap = p('clap'), read = p('read'), sit = sitting ? 1 : p('sit');
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, gait.update(step, walk), walk, { hip: .42, knee: .4, armFree: 0 }) + .008 * sin(time * 2.1) - .389 * k * sit;
      for (const side of ['left', 'right']) { turn(`${side}Hip`, -1.45 * sit); turn(`${side}Knee`, 1.45 * sit); }
      const free = 1 - min(1, carry + clap + cheer);
      turn('leftShoulder', .25 * sin(gait.phase) * walk * free, 0, .1); turn('rightShoulder', -.25 * sin(gait.phase) * walk * free, 0, -.1);
      turn('chest', .02 * sin(time * 2.1) + .3 * lean); turn('head', .03 * sin(time * 1.3) + .2 * lean + .14 * sit, .08 * sin(time * .7), .05 * sin(time * .9) + .14 * heart);
      // Seated, her hands rest on her lap until a pose moves them.
      const rest = sit * (1 - min(1, reach + heart + wave + clap + think + point + cheer + carry));
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.35 * rest, 0, -.12 * sign * rest); turn(`${side}Elbow`, -.95 * rest);
        turn(`${side}Shoulder`, -.45 * carry - 1.05 * clap, -.32 * sign * carry, .2 * sign * clap - .08 * sign * carry); turn(`${side}Elbow`, -1.3 * carry - .85 * clap);
      }
      turn('head', .34 * read - .42 * p('gaze')); turn('chest', .08 * read - .06 * p('gaze'));
      wavePose(turn, wave, swing, { side: 'left' });
      turn('rightShoulder', -.55 * think - 1.35 * point, -.25 * think, .12 * think - .25 * point); turn('rightElbow', -2.15 * think - .1 * point); turn('head', .12 * think, 0, -.16 * think);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.3 * cheer, 0, sign * (2.3 + .2 * sin(swing * 1.2)) * cheer); turn(`${side}Elbow`, -.35 * cheer); }
      turn('leftShoulder', -.95 * reach, 0, .1 * reach); turn('leftElbow', -.4 * reach);
      turn('leftShoulder', -.2 * heart, -.6 * heart, -.15 * heart); turn('leftElbow', -1.8 * heart);
      const beat = .12 * clap * sin(swing * 1.2); turn('leftShoulder', 0, 0, -beat); turn('rightShoulder', 0, 0, beat);
      face.update(step, { expression: 'smile', talking: false });
    },
    reset() {
      tap.reset(); resetTravel(travel); mover.reset(); gait.reset(); face.reset();
      for (const name of POSES) shown[name] = wanted[name] = 0;
      time = x + z; swing = 0;
      person.update(0);
    },
  };
  person.update(0);
  return person;
}
