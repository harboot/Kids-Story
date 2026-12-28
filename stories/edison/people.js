import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { approach, lambert } from './props.js';

// The Edison family (Universal Humanoid, original designs; no likeness of any photograph), in
// the clothes of an Ohio town in the 1850s.
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction: walk, wave,
// clap, sit (on a seat or a nest about .4 high), gaze (head tipped back), heart (left hand on
// the heart), cheer (arms up), lean (bend forward), think (right hand on the chin), point,
// book (both hands hold something in front), mix (both hands busy over a table).
export const POSES = Object.freeze(['walk', 'wave', 'clap', 'sit', 'gaze', 'heart', 'cheer', 'lean', 'think', 'point', 'book', 'mix']);
const REACTION = 2.4, SPEED = 2.4;
const css = color => `#${color.toString(16).padStart(6, '0')}`;

export const LOOKS = Object.freeze({
  al: { name: 'Al', kind: 'boy', height: 1.66, headSize: 1.5, skin: '#f4c8a6', hair: '#a8682e', hairStyle: 'side_parted', eyes: '#4a7aa0', top: 0xf4ead4, bottom: 0x4a6a8a, socks: 0x4a6a8a, braces: 0xb8483a, tie: 0xb8483a, reactions: ['wave', 'cheer', 'think'] },
  father: { name: 'Father', kind: 'man', height: 2.3, headSize: 1.18, skin: '#eab695', hair: '#5a4a3e', hairStyle: 'side_parted', eyes: '#3a5a6a', beard: '#6a5a4e', top: 0x4a5a3a, bottom: 0x3a3430, vest: 0xb8803a, tie: 0x6a2e2a, hat: 0x6a4a34, reactions: ['wave', 'think'] },
  // Scene 2, about 1857: Al is ten.
  student: { name: 'Al', kind: 'boy', height: 1.84, headSize: 1.4, skin: '#f4c8a6', hair: '#a8682e', hairStyle: 'side_parted', eyes: '#4a7aa0', top: 0xf4ead4, bottom: 0x5a5a6a, socks: 0x5a5a6a, braces: 0x3f6a9a, tie: 0x3f6a9a, reactions: ['wave', 'cheer', 'think'] },
  // Scene 3, about 1860: Al sells on the train, and two of the passengers.
  newsboy: { name: 'Al', kind: 'boy', height: 1.98, headSize: 1.32, skin: '#f4c8a6', hair: '#a8682e', hairStyle: 'side_parted', eyes: '#4a7aa0', top: 0xf4ead4, bottom: 0x6a4a34, socks: 0x6a4a34, braces: 0x4a2e1e, tie: 0xc2463a, cap: 0x4a5a78, reactions: ['wave', 'cheer', 'think'] },
  gentleman: { name: 'Gentleman', kind: 'man', height: 2.24, headSize: 1.18, skin: '#c98e66', hair: '#241814', hairStyle: 'short', eyes: '#3a2418', beard: '#3a2a22', top: 0x3a4a78, bottom: 0x2e3450, vest: 0xc89a4a, tie: 0x8a3a34, hat: 0x2e2a2c, reactions: ['wave', 'think'] },
  lady: { name: 'Lady', kind: 'woman', height: 2.06, headSize: 1.18, skin: '#f0c0a0', hair: '#8a4a2a', hairStyle: 'bun', eyes: '#4a7a5a', top: 0x3f7a6a, bottom: 0x2e5a4e, hat: 0xf0dca8, tie: 0xb84a6a, reactions: ['wave', 'heart', 'clap'] },
  // Scene 4, August 1862, Mount Clemens: Al is fifteen; the station master and his little boy.
  rescuer: { name: 'Al', kind: 'boy', height: 2.08, headSize: 1.26, skin: '#f4c8a6', hair: '#a8682e', hairStyle: 'side_parted', eyes: '#4a7aa0', top: 0xf4ead4, bottom: 0x3f4a68, socks: 0x3f4a68, braces: 0x8a4a2e, tie: 0x3f7a6a, cap: 0x7a5a3a, reactions: ['wave', 'cheer', 'think'] },
  stationmaster: { name: 'Station master', kind: 'man', height: 2.3, headSize: 1.18, skin: '#eab695', hair: '#8a4f2a', hairStyle: 'short', eyes: '#3a5a6a', beard: '#8a5a32', top: 0x2f3a5a, bottom: 0x2a3048, vest: 0x9a3a34, tie: 0x1e2434, cap: 0x2f4a7a, reactions: ['wave', 'clap', 'think'] },
  jimmie: { name: 'Jimmie', kind: 'boy', height: 1.42, headSize: 1.55, skin: '#f6ccac', hair: '#e0b060', hairStyle: 'short', eyes: '#4a80b0', top: 0xe8b04a, bottom: 0xc8483a, socks: 0xc8483a, braces: 0x3f6a9a, tie: 0x3f6a9a, reactions: ['wave', 'cheer'] },
  // Scene 5, about 1876, Menlo Park: Thomas grown up, two of his team, his wife Mary and their children.
  inventor: { name: 'Thomas', kind: 'worker', height: 2.34, headSize: 1.2, skin: '#f0c2a0', hair: '#5a3a26', hairStyle: 'side_parted', eyes: '#4a7aa0', top: 0xf4f0ea, bottom: 0x3a3440, vest: 0x4a5a78, tie: 0x2a2a30, reactions: ['wave', 'think', 'cheer'] },
  batchelor: { name: 'Charles Batchelor', kind: 'worker', height: 2.3, headSize: 1.18, skin: '#e8b494', hair: '#241814', hairStyle: 'short', eyes: '#3a2418', beard: '#2e1e18', top: 0xd8e0e8, bottom: 0x4a4440, vest: 0x7a5a3a, tie: 0x8a3a34, reactions: ['wave', 'clap'] },
  kruesi: { name: 'John Kruesi', kind: 'worker', height: 2.22, headSize: 1.2, skin: '#eab695', hair: '#8a5a32', hairStyle: 'short', eyes: '#3a5a6a', mustache: '#8a5a32', top: 0x8ab0c8, bottom: 0x3a4458, vest: 0x5a4a3e, apron: 0x6a5a4a, tie: 0xe0b04a, cap: 0x5a4a3e, reactions: ['wave', 'think'] },
  mary: { name: 'Mary', kind: 'woman', height: 2.08, headSize: 1.18, skin: '#f4caa8', hair: '#c88a44', hairStyle: 'bun', eyes: '#3f7fa0', top: 0xb8485a, bottom: 0x8a3448, reactions: ['wave', 'heart', 'clap'] },
  dot: { name: 'Dot', kind: 'woman', height: 1.46, headSize: 1.55, skin: '#f6ccac', hair: '#a8682e', hairStyle: 'ponytail', eyes: '#4a80b0', top: 0xf0c050, bottom: 0xc89030, reactions: ['wave', 'cheer', 'clap'] },
  paperboy: { name: 'Paper boy', kind: 'boy', height: 1.62, headSize: 1.5, skin: '#c98e66', hair: '#241814', hairStyle: 'short', eyes: '#3a2418', top: 0xe8e0cc, bottom: 0x5a5a4a, socks: 0x5a5a4a, braces: 0x3a6a5a, tie: 0x3a6a5a, cap: 0x8a3a34, reactions: ['wave', 'cheer'] },
  fred: { name: 'Fred Ott', kind: 'worker', height: 2.28, headSize: 1.24, skin: '#f0c2a0', hair: '#3a2418', hairStyle: 'short', eyes: '#3a2418', mustache: '#3a2418', top: 0xf0e6d0, bottom: 0x6a5a48, vest: 0x8a6a3a, tie: 0x8a3a34, reactions: ['wave', 'clap'] },
  dancer: { name: 'Dancer', kind: 'woman', height: 1.96, headSize: 1.2, skin: '#e8b494', hair: '#241814', hairStyle: 'bun', eyes: '#3a2418', top: 0xe8b04a, bottom: 0xc8483a, tie: 0x3f7a6a, reactions: ['wave', 'cheer', 'clap'] },
  elder: { name: 'Thomas', kind: 'man', height: 2.24, headSize: 1.22, skin: '#f0c2a0', hair: '#f4f0ea', hairStyle: 'side_parted', eyes: '#4a7aa0', top: 0x3a3c4a, bottom: 0x30323e, vest: 0x5a5c6a, tie: 0x2a2a30, reactions: ['wave', 'think', 'cheer'] },
  jehl: { name: 'Francis Jehl', kind: 'man', height: 2.14, headSize: 1.2, skin: '#eab695', hair: '#c8c4bc', hairStyle: 'short', eyes: '#3a5a6a', mustache: '#c8c4bc', top: 0x5a4a3e, bottom: 0x3a3430, vest: 0x8a6a3a, tie: 0x8a3a34, reactions: ['wave', 'clap'] },
  ford: { name: 'Henry Ford', kind: 'man', height: 2.3, headSize: 1.16, skin: '#f0c0a0', hair: '#a8a49c', hairStyle: 'side_parted', eyes: '#3a5a6a', top: 0x2f3a5a, bottom: 0x2a3048, vest: 0x6a7088, tie: 0x3a6a5a, reactions: ['wave', 'clap', 'think'] },
  mother: { name: 'Mother', kind: 'woman', height: 2.08, headSize: 1.18, skin: '#f2c4a4', hair: '#4e3222', hairStyle: 'bun', eyes: '#4a6a5a', top: 0x7a5a9a, bottom: 0x5a3e78, reactions: ['heart', 'clap', 'wave'] },
});

export function createPerson(THREE, parent, kit, who, { x = 0, z = 0, yaw = 0, sitting = false, sound = () => {} } = {}) {
  const look = LOOKS[who];
  if (!look) throw new TypeError(`Unknown person in Thomas Edison: ${who}`);
  const { kind, height, headSize } = look, k = height / 1.82, s = k * headSize, male = kind !== 'woman', whiskers = look.beard ? 'beard' : look.mustache ? 'mustache' : null;
  const rig = createHumanoidCharacter({
    version: 1, id: who, body: { height, preset: male ? 'normal' : 'female', headSize },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: 1.2, eyeColor: look.eyes, ...(whiskers ? { facialHair: whiskers, facialHairColor: look.beard ?? look.mustache } : {}) },
    skin: { color: look.skin }, hair: { style: look.hairStyle, color: look.hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: css(look.top) }, bottom: { style: 'trousers', color: css(look.socks ?? look.bottom) }, footwear: { style: kind === 'boy' ? 'boots' : 'shoes', color: '#3a2820' } },
  });
  const object = addGroup(THREE, parent, look.name, x, 0, z, yaw), body = addGroup(THREE, object, `${look.name} body`);
  body.add(rig.root);
  const joint = name => rig.joints.get(name), { mesh, round, matte } = kit, cloth = tint => lambert(THREE, tint, { side: THREE.DoubleSide }), linen = matte(0xfdf6e8);
  const chest = joint('chest'), hips = joint('hips');
  const tube = (tint, top, bottom, length, y, group) => mesh(new THREE.CylinderGeometry(top * k, bottom * k, length * k, 16, 1, true), cloth(tint), 0, y * k, 0, 1, 1, .88, group);
  if (male) for (const side of [-1, 1]) { mesh(kit.box, linen, side * .055 * k, .185 * k, .115 * k, .1 * k, .06 * k, .03 * k, chest).rotation.z = side * .35; mesh(round, matte(look.tie), side * .045 * k, .15 * k, .14 * k, .046 * k, .032 * k, .018 * k, chest).rotation.z = side * .25; }
  if (kind === 'boy') { // braces, and short breeches
    for (const side of [-1, 1]) { mesh(kit.box, matte(look.braces), side * .078 * k, .02 * k, .132 * k, .028 * k, .3 * k, .014 * k, chest); mesh(round, matte(0xe0b84a), side * .078 * k, -.11 * k, .142 * k, .016 * k, .016 * k, .01 * k, chest); }
    tube(look.bottom, .17, .178, .14, .02, hips);
  } else if (kind === 'man') { // a long open coat over a waistcoat
    tube(look.vest, .163, .172, .34, -.02, chest);
    mesh(new THREE.CylinderGeometry(.176 * k, .25 * k, .62 * k, 16, 1, true, .5, Math.PI * 2 - 1), cloth(look.top), 0, -.14 * k, -.005 * k, 1, 1, .86, chest);
    for (let i = 0; i < 4; i++) mesh(round, matte(0xe0b84a), 0, (.07 - i * .07) * k, .148 * k, .014 * k, .014 * k, .01 * k, chest);
  } else if (kind === 'worker') { // a waistcoat over rolled sleeves, and an apron for the machinist
    tube(look.vest, .163, .176, .34, -.02, chest);
    if (look.apron) mesh(new THREE.CylinderGeometry(.19 * k, .215 * k, .52 * k, 12, 1, true, -.85, 1.7), cloth(look.apron), 0, -.16 * k, .012 * k, 1, 1, .92, hips);
  } else { // a long dress with a white apron and collar
    const skirt = addGroup(THREE, hips, 'Skirt', 0, .06 * k, 0);
    if (sitting) { // seated, the skirt falls over the lap and the knees
      tube(look.top, .175, .3, .2, -.1, skirt);
      const lap = addGroup(THREE, skirt, 'Lap', 0, -.1 * k, 0); lap.rotation.x = -Math.PI / 2 - .06; tube(look.top, .27, .23, .45, -.225, lap);
      const fall = addGroup(THREE, skirt, 'Skirt fall', 0, -.09 * k, .41 * k); tube(look.top, .22, .28, .4, -.2, fall);
      mesh(new THREE.TorusGeometry(.275 * k, .022 * k, 5, 20).rotateX(Math.PI / 2), matte(look.bottom), 0, -.4 * k, 0, 1, 1, .88, fall);
      const apron = addGroup(THREE, skirt, 'Apron', 0, -.1 * k, 0); apron.rotation.x = -Math.PI / 2 - .06; mesh(new THREE.CylinderGeometry(.282 * k, .242 * k, .4 * k, 12, 1, true, -.7 + Math.PI, 1.4), cloth(0xfdf6e8), 0, -.2 * k, 0, 1, 1, .9, apron);
    } else {
      tube(look.top, .175, .37, .78, -.39, skirt); mesh(new THREE.TorusGeometry(.37 * k, .024 * k, 5, 22).rotateX(Math.PI / 2), matte(look.bottom), 0, -.78 * k, 0, 1, 1, .88, skirt);
      mesh(new THREE.CylinderGeometry(.21 * k, .345 * k, .62 * k, 12, 1, true, -.7, 1.4), cloth(0xfdf6e8), 0, -.34 * k, .012 * k, 1, 1, .9, skirt);
    }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(round, linen, Math.sin(a) * .085 * k, .195 * k, Math.cos(a) * .08 * k, .032 * k, .024 * k, .03 * k, chest); }
    mesh(round, matte(0xe0b84a), 0, .16 * k, .13 * k, .026 * k, .03 * k, .016 * k, chest);
  }
  if (look.hat) { // a felt hat with a band
    const hat = addGroup(THREE, joint('head'), 'Hat', 0, .22 * s, -.01 * s); mesh(new THREE.CylinderGeometry(.215 * s, .215 * s, .02 * s, 18), matte(look.hat), 0, 0, 0, 1, 1, 1, hat); mesh(new THREE.CylinderGeometry(.105 * s, .13 * s, .11 * s, 14), matte(look.hat), 0, .06 * s, 0, 1, 1, 1, hat); mesh(new THREE.CylinderGeometry(.128 * s, .134 * s, .03 * s, 14), matte(look.tie), 0, .025 * s, 0, 1, 1, 1, hat);
  }
  if (look.cap) { // a soft cap with a peak
    const cap = addGroup(THREE, joint('head'), 'Cap', 0, .19 * s, -.015 * s); mesh(round, matte(look.cap), 0, .03 * s, 0, .148 * s, .075 * s, .15 * s, cap); mesh(new THREE.CylinderGeometry(.13 * s, .135 * s, .035 * s, 14), matte(look.cap), 0, 0, 0, 1, 1, 1, cap); mesh(round, matte(look.tie), 0, 0, .14 * s, .1 * s, .012 * s, .075 * s, cap);
  }
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: x * 1.7 + z });
  const travel = createTravel({ x, z, yaw }, [...POSES]), mover = createTravelMover(object, { x, z, yaw }), gait = createWalkCycle({ rate: 7 });
  const hit = createHitBox(THREE, object, { radius: height * .32, y: height * .5, name: `${look.name} hit area` });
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
      const walk = travel.walk, lean = p('lean'), heart = p('heart'), wave = p('wave'), clap = p('clap'), cheer = p('cheer'), think = p('think'), point = p('point'), sit = sitting ? 1 : p('sit'), book = p('book'), mix = p('mix');
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, gait.update(step, walk), walk, { hip: .42, knee: .4, armFree: 0 }) + .008 * sin(time * 2.1) - .389 * k * sit;
      for (const side of ['left', 'right']) { turn(`${side}Hip`, -1.45 * sit); turn(`${side}Knee`, 1.45 * sit); }
      const free = 1 - min(1, clap + cheer + book + mix);
      turn('leftShoulder', .25 * sin(gait.phase) * walk * free, 0, .1); turn('rightShoulder', -.25 * sin(gait.phase) * walk * free, 0, -.1);
      turn('chest', .02 * sin(time * 2.1) + .3 * lean); turn('head', .03 * sin(time * 1.3) + .2 * lean + .1 * sit, .08 * sin(time * .7), .05 * sin(time * .9) + .14 * heart);
      // Seated, the hands rest on the knees until a pose moves them.
      const rest = sit * (1 - min(1, heart + wave + clap + think + point + cheer + book + mix));
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.35 * rest, 0, -.05 * sign * rest); turn(`${side}Elbow`, -.95 * rest);
        turn(`${side}Shoulder`, -1.05 * clap, 0, .2 * sign * clap); turn(`${side}Elbow`, -.85 * clap);
        turn(`${side}Shoulder`, -.3 * cheer, 0, sign * (2.3 + .2 * sin(swing * 1.2)) * cheer); turn(`${side}Elbow`, -.35 * cheer);
      }
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.45 * book, -.32 * sign * book, -.08 * sign * book); turn(`${side}Elbow`, -1.3 * book);
        turn(`${side}Shoulder`, (-.75 + .12 * sin(swing * .7 + sign)) * mix, -.28 * sign * mix); turn(`${side}Elbow`, (-.8 + .2 * sin(swing * .9 + sign * 2)) * mix);
      }
      turn('head', .2 * book + .2 * mix);
      turn('head', -.42 * p('gaze')); turn('chest', -.06 * p('gaze'));
      wavePose(turn, wave, swing, { side: 'left' });
      turn('rightShoulder', -.55 * think - 1.35 * point, -.25 * think, .12 * think - .25 * point); turn('rightElbow', -2.15 * think - .1 * point); turn('head', .12 * think, 0, -.16 * think);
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
