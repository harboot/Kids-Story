import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { TAU } from './props.js';

// Kirana and the people she meets (Universal Humanoids, original designs).
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave (right arm), cheer (both arms up), lift (both hands hold something up high),
//   weave (both hands at work in front), giggle (a hand before the mouth), brush (the right hand scrubs the teeth), point (the right arm)
export const POSES = Object.freeze(['walk', 'wave', 'cheer', 'lift', 'weave', 'giggle', 'brush', 'point']);
const KIRANA = Object.freeze({ name: 'Kirana', height: 1.7, headSize: 1.5, skin: '#d9a074', hair: '#33201c', style: 'short', eye: 0x5a3420, top: '#ffd45a', bottom: '#ffd45a', shoes: '#f2705a', dress: 'pyjamas', bunches: true, reactions: Object.freeze(['wave', 'cheer']) });
export const PEOPLE = Object.freeze({
  kirana: KIRANA,
  // Kirana by day, from scene 4 on: a cream shirt under a blue pinafore dress.
  'kirana-day': Object.freeze({ ...KIRANA, top: '#fff2d8', bottom: '#4a9fd0', shoes: '#f2705a', dress: 'pinafore', trousers: 'shorts' }),
  baker: Object.freeze({ name: 'Baker', height: 1.84, headSize: 1.32, skin: '#e0ac80', hair: '#8a6248', style: 'short', eye: 0x4a3626, top: '#f2f6f8', bottom: '#6a7a9c', shoes: '#6a4632', dress: 'apron', reactions: Object.freeze(['cheer', 'wave']) }),
});
const REACTION = 2.4, SPEED = 2.3;

/** Big shiny eyes in place of the plain ones, and rosy cheeks. Returns the two eyes. */
function brightFace(THREE, { mesh, round, matte }, head, s, tint) {
  const face = addGroup(THREE, head, 'Bright face'), ball = new THREE.SphereGeometry(1, 14, 10); face.scale.setScalar(s);
  for (const part of head.children) if (part.isMesh && ['eye', 'iris', 'cream'].includes(part.name)) part.visible = false;
  const eyes = [-1, 1].map(side => {
    const eye = addGroup(THREE, face, 'Bright eye', side * .051, .112, .1, side * .3), put = (material, x, y, z, a, b, c) => mesh(ball, material, x, y, z, a, b, c, eye);
    put(matte(0xfffdf8), 0, 0, 0, .028, .03, .012); put(matte(tint), -side * .002, -.001, .006, .021, .025, .011); put(matte(0x1a1214), -side * .002, 0, .012, .0135, .0175, .0085); put(new THREE.MeshBasicMaterial({ color: 0xffffff }), .005, .009, .02, .006, .007, .003);
    for (const n of [0, 1]) put(matte(0x33201c), side * (.024 + n * .006), .02 + n * .008, .002, .008, .0035, .004); // lashes
    return eye;
  });
  for (const side of [-1, 1]) mesh(round, matte(0xee8a76), side * .082, .067, .077, .019, .012, .008, face).rotation.y = side * .75;
  return eyes;
}

/** Kirana's fringe and two bunches with red bows; returns the bunches, which swing. */
function bunches(THREE, { mesh, round, matte }, head, s, color) {
  const hair = matte(color), bow = matte(0xf2705a);
  for (const [x, y, z, a, tilt] of [[-.075, .222, .092, .045, .5], [-.025, .235, .108, .045, .2], [.03, .235, .107, .045, -.25], [.078, .222, .09, .042, -.55], [0, .28, .02, .06, 0]]) mesh(round, hair, x * s, y * s, z * s, a * s, .026 * s, .035 * s, head).rotation.z = tilt;
  return [-1, 1].map(side => {
    const bunch = addGroup(THREE, head, 'Hair bunch', side * .135 * s, .19 * s, -.035 * s), put = (material, x, y, z, a, b, c) => mesh(round, material, x * s, y * s, z * s, a * s, b * s, c * s, bunch);
    put(hair, side * .055, -.03, 0, .05, .055, .045); put(hair, side * .078, -.095, 0, .042, .06, .038); put(hair, side * .08, -.155, 0, .024, .04, .022);
    put(bow, side * .014, .004, .012, .018, .018, .018); for (const up of [-1, 1]) put(bow, side * .016, up * .034, .016, .014, .03, .012);
    return { bunch, side };
  });
}

/** Yellow pyjamas with a white collar, big buttons, a wide hem and a star on the pocket. */
function pyjamas(THREE, { mesh, round, box, matte }, joint, look, k) {
  const chest = joint('chest'), hips = joint('hips'), own = new THREE.MeshLambertMaterial({ color: look.top, side: THREE.DoubleSide }), cream = matte(0xfff6e4), red = matte(0xf2705a);
  const tube = (top, bottom, height) => new THREE.CylinderGeometry(top * k, bottom * k, height * k, 16, 1, true);
  mesh(tube(.182, .235, .22), own, 0, .01 * k, 0, 1, 1, .8, hips); mesh(tube(.236, .238, .025), new THREE.MeshLambertMaterial({ color: 0xf2705a, side: THREE.DoubleSide }), 0, -.09 * k, 0, 1, 1, .8, hips);
  for (const s of [-1, 1]) mesh(box, cream, s * .055 * k, .205 * k, .1 * k, .09 * k, .035 * k, .05 * k, chest).rotation.set(.4, 0, s * -.5);
  for (let i = 0; i < 3; i++) mesh(round, red, 0, (-.08 + i * .09) * k, .15 * k, .018 * k, .018 * k, .012 * k, chest);
  mesh(box, cream, .085 * k, .06 * k, .13 * k, .075 * k, .075 * k, .02 * k, chest); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(round, red, (.085 + .018 * Math.sin(a)) * k, (.062 + .018 * Math.cos(a)) * k, .143 * k, .011 * k, .011 * k, .006 * k, chest); }
}

/** A pinafore dress with a bib, shoulder straps and a daisy on the pocket. */
function pinafore(THREE, { mesh, round, box, matte }, joint, look, k) {
  const chest = joint('chest'), hips = joint('hips'), own = matte(look.bottom), skirt = new THREE.MeshLambertMaterial({ color: look.bottom, side: THREE.DoubleSide }), hem = new THREE.MeshLambertMaterial({ color: 0xffd24a, side: THREE.DoubleSide }), white = matte(0xffffff);
  const tube = (top, bottom, height) => new THREE.CylinderGeometry(top * k, bottom * k, height * k, 18, 1, true);
  mesh(tube(.17, .3, .32), skirt, 0, -.05 * k, 0, 1, 1, .84, hips); mesh(tube(.3, .308, .035), hem, 0, -.215 * k, 0, 1, 1, .84, hips);
  mesh(box, own, 0, .04 * k, .125 * k, .2 * k, .2 * k, .05 * k, chest); for (const s of [-1, 1]) { mesh(box, own, s * .085 * k, .17 * k, .1 * k, .04 * k, .16 * k, .05 * k, chest).rotation.x = -.35; mesh(round, matte(0xffd24a), s * .075 * k, .115 * k, .155 * k, .017 * k, .017 * k, .01 * k, chest); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, white, .028 * Math.sin(a) * k, (.03 + .028 * Math.cos(a)) * k, .154 * k, .017 * k, .017 * k, .008 * k, chest); } mesh(round, matte(0xffb43a), 0, .03 * k, .16 * k, .015 * k, .015 * k, .01 * k, chest);
}

/** The baker's white apron and red scarf, his puffy hat and his moustache. */
function apron(THREE, { mesh, round, box, matte }, joint, look, k, s) {
  const chest = joint('chest'), hips = joint('hips'), head = joint('head'), white = matte(0xffffff), cream = matte(0xfff2d8), red = matte(0xf2705a), grey = matte(look.hair);
  mesh(new THREE.CylinderGeometry(.18 * k, .235 * k, .42 * k, 14, 1, true, -1.25, 2.5), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), 0, -.09 * k, .012 * k, 1, 1, .85, hips);
  mesh(box, white, 0, .03 * k, .125 * k, .22 * k, .24 * k, .05 * k, chest); mesh(box, cream, 0, -.02 * k, .155 * k, .12 * k, .08 * k, .015 * k, chest);
  for (const side of [-1, 1]) { mesh(round, red, side * .035 * k, .2 * k, .12 * k, .05 * k, .028 * k, .03 * k, chest).rotation.z = side * .4; mesh(round, grey, side * .028 * s, .062 * s, .118 * s, .034 * s, .014 * s, .014 * s, head).rotation.z = side * -.35; }
  mesh(new THREE.CylinderGeometry(.108 * s, .1 * s, .07 * s, 16), white, 0, .27 * s, -.005 * s, 1, 1, 1, head); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, white, .062 * Math.sin(a) * s, .325 * s, (.062 * Math.cos(a) - .005) * s, .065 * s, .05 * s, .065 * s, head); } mesh(round, white, 0, .345 * s, 0, .08 * s, .05 * s, .08 * s, head);
}
const DRESSES = Object.freeze({ pyjamas, pinafore, apron });

export function createPerson(THREE, parent, kit, id, { x = 0, z = 0, yaw = 0, sound = () => {}, cue = 'hello', look = PEOPLE[id] } = {}) {
  if (!look) throw new TypeError(`Unknown person: ${id}`);
  const k = look.height / 1.82, s = k * look.headSize, name = look.name ?? id;
  const rig = createHumanoidCharacter({
    version: 1, id, body: { height: look.height, preset: 'normal', headSize: look.headSize },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', noseSize: .8, eyeSize: 1.15 },
    skin: { color: look.skin }, hair: { style: look.style, color: look.hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: look.top }, bottom: { style: look.trousers ?? 'trousers', color: look.bottom }, footwear: { style: 'shoes', color: look.shoes } },
  });
  const object = addGroup(THREE, parent, name, x, 0, z, yaw), body = addGroup(THREE, object, `${name} body`), joint = part => rig.joints.get(part);
  body.add(rig.root); DRESSES[look.dress](THREE, kit, joint, look, k, s);
  const eyes = brightFace(THREE, kit, joint('head'), s, look.eye), hair = look.bunches ? bunches(THREE, kit, joint('head'), s, look.hair) : [];
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 1 }), travel = createTravel({ x, z, yaw }, POSES), mover = createTravelMover(object, { x, z, yaw }), walk = createWalkCycle({ rate: 10 });
  const hit = createHitBox(THREE, object, { radius: look.height * .4, y: look.height * .55, name: `${name} hit area` });
  const wanted = Object.fromEntries(POSES.map(pose => [pose, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: look.reactions.length,
    apply(t, v) { for (const pose of POSES) wanted[pose] = pose === look.reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const pose of POSES) wanted[pose] = 0; } });
  let time = 0, swing = 0;
  const person = {
    id, object, hit, travel, joint,
    /** The face: an expression of core/humanoid. */
    mood: 'smile',
    get busy() { return tap.active; },
    onTap() { sound(tap.trigger() ? 'cheer' : cue); },
    update(dt) {
      time += dt; swing += dt * 6; tap.update(dt);
      for (const pose of POSES) shown[pose] += Math.max(-SPEED * dt, Math.min(SPEED * dt, wanted[pose] - shown[pose])); // a second tap blends over
      const p = pose => Math.max(travel[pose], shown[pose]), cheer = p('cheer'), lift = p('lift'), weave = p('weave'), giggle = p('giggle') * (1 - Math.max(cheer, p('wave'))), point = p('point'), brush = p('brush') * (1 - Math.max(cheer, p('wave'))), still = 1 - Math.min(1, travel.walk);
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, walk.update(dt, travel.walk), travel.walk, { hip: .6, knee: .66, armFree: 1 - Math.min(1, cheer + lift + giggle + brush) }) + .012 * Math.sin(time * 2.1) * still + .1 * cheer * Math.sin(swing) ** 2;
      turn('chest', .025 * Math.sin(time * 2.1) + .05 * giggle * Math.sin(swing * 1.5)); turn('head', .03 * Math.sin(time * 1.3) - .2 * lift + .14 * weave + .1 * giggle, .14 * Math.sin(time * .7) * still * (1 - weave), .1 * giggle);
      turn('leftShoulder', 0, 0, .07); turn('rightShoulder', 0, 0, -.07);
      wavePose(turn, p('wave'), swing, { side: 'right' });
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.5 * cheer, 0, sign * (.42 + .12 * Math.sin(swing)) * cheer); turn(`${side}Elbow`, -.3 * cheer);
        turn(`${side}Shoulder`, -1.9 * lift, 0, -sign * .12 * lift); turn(`${side}Elbow`, -.55 * lift);
        turn(`${side}Shoulder`, -.75 * weave + .16 * weave * sign * Math.sin(swing * .8)); turn(`${side}Elbow`, -.6 * weave);
      }
      turn('rightShoulder', -1.05 * giggle - 1.75 * point, .3 * giggle, .1 * giggle); turn('rightElbow', -1.75 * giggle);
      turn('rightShoulder', -1.05 * brush + .08 * brush * Math.cos(swing * 1.5), .3 * brush, .02 * brush); turn('rightElbow', -1.6 * brush + .12 * brush * Math.sin(swing * 1.5));
      for (const { bunch, side } of hair) bunch.rotation.set(.12 * travel.walk * Math.sin(swing * 1.4), 0, side * (.08 + .05 * Math.sin(time * 1.8 + side) + .22 * cheer * Math.sin(swing) ** 2));
      face.update(dt, { expression: person.mood, closed: false, talking: false });
      const u = time % 3.9, blink = u < .18 ? Math.sin(u / .18 * Math.PI) : 0; for (const eye of eyes) eye.scale.y = 1 - .92 * blink;
    },
    reset() { tap.reset(); resetTravel(travel); mover.reset(); walk.reset(); face.reset(); for (const pose of POSES) shown[pose] = 0; time = 1; swing = 0; person.mood = 'smile'; person.update(0); },
  };
  person.update(0);
  return person;
}
