import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { TAU, lambert } from './props.js';

// The people of the harbour (Universal Humanoids, original designs; no likeness of any
// painting). Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave (right arm), cheer (both arms up), lift (both hands hold something up high),
//   throw (the right arm flings crumbs), weave (both hands at work in front),
//   swim (leaning forward, arms stroking, legs kicking), shake (shaking off the water),
//   carry (a load in both hands), hammer (the right arm knocks), haul (pulling a rope), sit,
//   no (shaking the head), nod, bow, blow (a trumpet held to the mouth)
export const POSES = Object.freeze(['walk', 'wave', 'cheer', 'lift', 'throw', 'weave', 'swim', 'shake', 'carry', 'hammer', 'haul', 'sit', 'no', 'nod', 'bow', 'blow', 'hug']);
export const PEOPLE = Object.freeze({
  christopher: Object.freeze({ name: 'Christopher', height: 1.72, headSize: 1.45, skin: '#f0c3a0', hair: '#b4582a', style: 'short', eye: '#3f7fb8', top: '#2f8f8a', bottom: '#8a4a32', shoes: '#5a3a26', reactions: Object.freeze(['wave', 'cheer']) }),
  columbus: Object.freeze({ name: 'Christopher', height: 2.2, headSize: 1.3, skin: '#eebd98', hair: '#b4582a', style: 'short', eye: '#3f7fb8', top: '#2f8f8a', bottom: '#8a4a32', shoes: '#eebd98', barefoot: true, reactions: Object.freeze(['wave', 'cheer']) }),
  mapman: Object.freeze({ name: 'Christopher', height: 2.2, headSize: 1.3, skin: '#eebd98', hair: '#b4582a', style: 'short', eye: '#3f7fb8', top: '#2f5a9a', bottom: '#8a3a32', shoes: '#4a2e22', reactions: Object.freeze(['wave', 'cheer']) }),
  king: Object.freeze({ name: 'King Ferdinand', height: 2.15, headSize: 1.2, skin: '#e2ad86', hair: '#3a2418', style: 'short', eye: '#4a3326', top: '#a8303a', bottom: '#4a2a5a', shoes: '#3a2a20', crown: true, reactions: Object.freeze(['nod', 'wave']) }),
  queen: Object.freeze({ name: 'Queen Isabella', height: 2.05, headSize: 1.2, skin: '#f0c3a0', hair: '#a86a3a', style: 'bun', eye: '#3f7fb8', top: '#2f4a9a', bottom: '#24386e', shoes: '#4a2e22', skirt: true, crown: true, reactions: Object.freeze(['nod', 'wave']) }),
  fisher: Object.freeze({ name: 'Fisherman', height: 1.95, headSize: 1.15, skin: '#c98a62', hair: '#2a1f22', style: 'short', eye: '#4a3326', top: '#d8703a', bottom: '#3f5a78', shoes: '#4a2e22', beard: true, reactions: Object.freeze(['wave', 'cheer']) }),
  rodrigo: Object.freeze({ name: 'Rodrigo', height: 1.95, headSize: 1.18, skin: '#d8a078', hair: '#2a1f22', style: 'short', eye: '#4a3326', top: '#e8a030', bottom: '#3f4a5a', shoes: '#4a2e22', reactions: Object.freeze(['wave', 'cheer']) }),
  taino: Object.freeze({ name: 'Taino child', height: 1.72, headSize: 1.45, skin: '#b8764c', hair: '#1c1416', style: 'short', eye: '#3a261c', top: '#b8764c', bottom: '#b8764c', shoes: '#b8764c', barefoot: true, island: true, reactions: Object.freeze(['wave', 'cheer']) }),
  cacique: Object.freeze({ name: 'Guacanagari', height: 2.2, headSize: 1.22, skin: '#b0704a', hair: '#1c1416', style: 'short', eye: '#3a261c', top: '#b0704a', bottom: '#b0704a', shoes: '#b0704a', barefoot: true, island: true, chief: true, reactions: Object.freeze(['wave', 'nod']) }),
  today: Object.freeze({ name: 'Child of today', height: 1.72, headSize: 1.45, skin: '#b8764c', hair: '#1c1416', style: 'short', eye: '#3a261c', top: '#ffc23a', bottom: '#2f6ac4', shoes: '#b8764c', barefoot: true, modern: true, reactions: Object.freeze(['wave', 'cheer']) }),
  domenico: Object.freeze({ name: 'Domenico', height: 2.05, headSize: 1.15, skin: '#e2ad86', hair: '#6a3a22', style: 'short', eye: '#4a3326', top: '#8c5a3c', bottom: '#4a4a5a', shoes: '#3a2a20', beard: true, reactions: Object.freeze(['wave', 'lift']) }),
  susanna: Object.freeze({ name: 'Susanna', height: 1.9, headSize: 1.18, skin: '#efc09c', hair: '#5a2e1c', style: 'bun', eye: '#4a3326', top: '#b8485a', bottom: '#7a3346', shoes: '#4a2e22', skirt: 0xb8485a, reactions: Object.freeze(['wave', 'cheer']) }),
});
const REACTION = 2.4, SPEED = 2.3;
const TOWNS = ['#f0c3a0', '#e2ad86', '#c98a62', '#eebd98'], HAIRS = ['#2a1f22', '#5a2e1c', '#b4582a', '#8a6a3a', '#9a9490'];
/** A townsperson's look: `man`, `woman` or `child`, in the colour `tint`. */
export function townLook(kind, n, tint, extra = {}) {
  const child = kind === 'child', woman = kind === 'woman';
  return Object.freeze({ height: child ? 1.5 : woman ? 1.86 : 1.98, headSize: child ? 1.45 : 1.16, skin: TOWNS[n % 4], hair: HAIRS[n % 5], style: woman ? 'bun' : 'short', eye: '#4a3326',
    top: tint, gait: Object.freeze({ rate: child ? 9 : 7, hip: .5, knee: .6 }), bottom: ['#5a4636', '#3f4a5a', '#6a3a46'][n % 3], shoes: '#4a2e22', ...(woman ? { skirt: true } : {}), ...(child ? { bare: true } : {}), ...(n % 3 === 0 && kind === 'man' ? { beard: true } : {}),
    reactions: Object.freeze(n % 2 ? ['cheer', 'wave'] : ['wave', 'cheer']), ...extra });
}

/** Clothes of Genoa long ago: a tunic with a belt, and a cap, an apron or a kerchief. */
function dress(THREE, { mesh, round }, rig, id, look, k, h) {
  const joint = name => rig.joints.get(name), hips = joint('hips'), chest = joint('chest'), head = joint('head');
  const cloth = lambert(THREE, new THREE.Color(look.top), { side: THREE.DoubleSide }), leather = lambert(THREE, 0x6a3d22), cream = lambert(THREE, 0xfff0d4), gold = lambert(THREE, 0xf0c860), red = lambert(THREE, 0xd8452e);
  if (look.modern) { // clothes of today: a shirt and trousers, and a coloured headband
    if (look.band !== false) mesh(new THREE.CylinderGeometry(1, 1, .03 * h, 16, 1, true), lambert(THREE, 0xd8452e, { side: THREE.DoubleSide }), 0, .19 * h, -.012 * h, .136 * h, 1, .127 * h, head);
    if (look.skirt) mesh(new THREE.CylinderGeometry(.18 * k, .36 * k, .62 * k, 14, 1, true), cloth, 0, -.25 * k, 0, 1, 1, .8, hips);
    return;
  }
  if (look.island) { // a woven cotton wrap, a shell necklace and a band with a feather
    const long = look.skirt ? .6 : .34, cotton = lambert(THREE, look.wrap ?? 0xf4ead2, { side: THREE.DoubleSide });
    mesh(new THREE.CylinderGeometry(.18 * k, (look.skirt ? .3 : .24) * k, long * k, 14, 1, true), cotton, 0, (.08 - long / 2) * k, 0, 1, 1, .8, hips);
    mesh(new THREE.CylinderGeometry(.187 * k, .19 * k, .06 * k, 14), red, 0, .08 * k, 0, 1, 1, .77, hips);
    if (look.skirt) mesh(new THREE.CylinderGeometry(.165 * k, .185 * k, .2 * k, 14, 1, true), cotton, 0, .1 * k, 0, 1, 1, .8, chest);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .27; mesh(round, cream, Math.sin(a) * .13 * k, (.2 - .06 * Math.cos(a)) * k, Math.cos(a) * .12 * k, .028 * k, .034 * k, .02 * k, chest); }
    mesh(new THREE.CylinderGeometry(1, 1, .03 * h, 16, 1, true), lambert(THREE, 0xd8452e, { side: THREE.DoubleSide }), 0, .19 * h, -.012 * h, .136 * h, 1, .127 * h, head);
    mesh(round, look.skirt ? gold : lambert(THREE, 0x2f9a6a), .11 * h, .26 * h, -.03 * h, .018 * h, .075 * h, .03 * h, head).rotation.z = -.45;
    if (look.chief) { // the leader: a disc of gold, a short mantle and more feathers
      mesh(round, gold, 0, .12 * k, .17 * k, .065 * k, .065 * k, .016, chest);
      mesh(new THREE.CylinderGeometry(.19 * k, .34 * k, .62 * k, 14, 1, true, Math.PI / 2, Math.PI), lambert(THREE, 0xd8452e, { side: THREE.DoubleSide }), 0, -.1 * k, -.03 * k, 1, 1, .7, chest);
      for (const [x, tint] of [[-.11, 0xffd23a], [-.04, 0x3fc4e8], [.04, 0xd8452e]]) mesh(round, lambert(THREE, tint), x * h, .3 * h, -.05 * h, .02 * h, .085 * h, .03 * h, head).rotation.z = -x * 2;
    }
    return;
  }
  const long = look.skirt ? .72 : .26;
  mesh(new THREE.CylinderGeometry(.18 * k, (look.skirt ? .36 : .27) * k, long * k, 14, 1, true), cloth, 0, (.06 - long / 2) * k, 0, 1, 1, .8, hips);
  mesh(new THREE.CylinderGeometry(.19 * k, .195 * k, .07 * k, 14), leather, 0, .08 * k, 0, 1, 1, .76, hips);
  mesh(round, gold, 0, .08 * k, .15 * k, .035 * k, .035 * k, .015, hips);
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; mesh(round, cream, Math.sin(a) * .11 * k, .225 * k, Math.cos(a) * .09 * k, .045 * k, .025 * k, .04 * k, chest); }
  if (look.robe) { // a friar's hood
    mesh(new THREE.TorusGeometry(.12 * k, .045 * k, 6, 14), cloth, 0, .24 * k, -.02 * k, 1, 1, 1, chest).rotation.x = Math.PI / 2;
  } else if (look.crown) { // a golden crown with red stones, and a mantle
    mesh(new THREE.CylinderGeometry(.11 * h, .12 * h, .06 * h, 14, 1, true), lambert(THREE, 0xf0c860, { side: THREE.DoubleSide }), 0, .245 * h, -.01 * h, 1, 1, 1, head);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.sin(a) * .11 * h, z = Math.cos(a) * .11 * h - .01 * h; mesh(round, gold, x, .29 * h, z, .022 * h, .034 * h, .022 * h, head); mesh(round, red, x, .247 * h, z + .006, .016 * h, .016 * h, .016 * h, head); }
    mesh(new THREE.CylinderGeometry(.19 * k, .4 * k, .95 * k, 14, 1, true, Math.PI / 2, Math.PI), lambert(THREE, 0xc8a040, { side: THREE.DoubleSide }), 0, -.3 * k, -.03 * k, 1, 1, .7, chest);
  } else if (id === 'mapman') { // a soft velvet cap and a dark sash
    mesh(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2), red, 0, .18 * h, -.012 * h, .14 * h, .085 * h, .13 * h, head);
    mesh(new THREE.CylinderGeometry(1, 1, .022 * h, 16), gold, 0, .181 * h, -.012 * h, .142 * h, 1, .132 * h, head);
    mesh(new THREE.CylinderGeometry(.196 * k, .2 * k, .05 * k, 14), red, 0, .1 * k, 0, 1, 1, .77, hips);
  } else if (id === 'columbus') { // still in his sailing shirt, with a sash
    mesh(new THREE.CylinderGeometry(.196 * k, .2 * k, .05 * k, 14), red, 0, .1 * k, 0, 1, 1, .77, hips);
    mesh(round, red, .17 * k, -.02 * k, .06 * k, .04 * k, .13 * k, .03 * k, hips);
  } else if (id === 'christopher') { // a red sailor's cap with a feather, and a satchel
    mesh(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2), red, 0, .18 * h, -.012 * h, .137 * h, .09 * h, .127 * h, head);
    mesh(new THREE.CylinderGeometry(1, 1, .022 * h, 16), leather, 0, .181 * h, -.012 * h, .14 * h, 1, .13 * h, head);
    mesh(round, cream, .12 * h, .25 * h, -.02 * h, .018 * h, .07 * h, .032 * h, head).rotation.z = -.5;
    mesh(round, leather, -.2 * k, -.02 * k, 0, .07 * k, .09 * k, .1 * k, hips);
  } else if (look.skirt) { // an apron and a kerchief
    mesh(new THREE.BoxGeometry(1, 1, 1), cream, 0, -.24 * k, .245 * k, .24 * k, .46 * k, .012, hips);
    mesh(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2), cream, 0, .17 * h, -.025 * h, .138 * h, .085 * h, .13 * h, head);
  } else if (!look.bare) mesh(new THREE.CylinderGeometry(.1 * h, .14 * h, .07 * h, 14), leather, 0, .215 * h, -.01 * h, 1, 1, 1, head); // a felt hat
}

export function createPerson(THREE, parent, kit, id, { x = 0, z = 0, yaw = 0, sound = () => {}, cue = 'hello', look = PEOPLE[id] } = {}) {
  if (!look) throw new TypeError(`Unknown person of the harbour: ${id}`);
  const k = look.height / 1.82, h = k * look.headSize;
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { height: look.height, preset: look.skirt ? 'female' : 'normal', headSize: look.headSize },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: look.headSize > 1.3 ? 1.3 : 1.1, eyeColor: look.eye, ...(look.beard ? { facialHair: 'beard', facialHairColor: look.hair } : {}) },
    skin: { color: look.skin }, hair: { style: look.style, color: look.hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: look.top }, bottom: { style: 'trousers', color: look.bottom }, footwear: { style: look.barefoot ? 'barefoot' : 'shoes', color: look.shoes } },
  });
  const name = look.name ?? id, object = addGroup(THREE, parent, name, x, 0, z, yaw), body = addGroup(THREE, object, `${name} body`);
  body.add(rig.root); dress(THREE, kit, rig, id, look, k, h);
  const joint = name => rig.joints.get(name), turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: x + z });
  const travel = createTravel({ x, z, yaw }, POSES), mover = createTravelMover(object, { x, z, yaw }), walk = createWalkCycle({ rate: look.gait?.rate ?? 11 });
  const hit = createHitBox(THREE, object, { radius: look.height * .4, y: look.height * .55, name: `${name} hit area` });
  const wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: look.reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === look.reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of POSES) wanted[name] = 0; } });
  let time = 0, swing = 0;
  const person = {
    id, object, hit, travel, joint,
    /** A standing habit, such as weaving, blended under whatever else they do. */
    habit: null,
    /** The face: 'smile', or 'sad' in a sad scene. */
    mood: 'smile',
    /** True for somebody sitting down. */
    seated: false,
    get busy() { return tap.active; },
    onTap() { sound(tap.trigger() ? 'cheer' : cue); },
    update(dt) {
      time += dt; swing += dt * 6; tap.update(dt);
      for (const name of POSES) shown[name] += Math.max(-SPEED * dt, Math.min(SPEED * dt, wanted[name] - shown[name])); // a second tap blends over
      const p = name => Math.max(travel[name], shown[name]), cheer = p('cheer'), lift = p('lift'), fling = p('throw'), still = 1 - Math.min(1, travel.walk);
      // A habit (weaving, hammering, …) rests while they wave or cheer.
      const calm = 1 - Math.min(1, cheer + p('wave') + lift), work = name => Math.max(p(name), person.habit === name ? calm : 0);
      const weave = work('weave'), carry = work('carry'), hammer = work('hammer'), haul = work('haul'), sit = Math.max(p('sit'), person.seated ? 1 : 0);
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, walk.update(dt, travel.walk), travel.walk, { hip: look.gait?.hip ?? .65, knee: look.gait?.knee ?? .8, armFree: 1 - Math.min(1, cheer + lift) }) + .012 * Math.sin(time * 2.1) * still + .1 * cheer * Math.sin(swing) ** 2;
      turn('chest', .025 * Math.sin(time * 2.1)); turn('head', .03 * Math.sin(time * 1.3) - .2 * lift, .14 * Math.sin(time * .7) * still);
      turn('leftShoulder', 0, 0, .07); turn('rightShoulder', 0, 0, -.07);
      wavePose(turn, p('wave'), swing, { side: 'right' });
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.5 * cheer, 0, sign * (.42 + .12 * Math.sin(swing)) * cheer); turn(`${side}Elbow`, -.3 * cheer);
        turn(`${side}Shoulder`, -1.9 * lift, 0, -sign * .12 * lift); turn(`${side}Elbow`, -.55 * lift);
        turn(`${side}Shoulder`, -.75 * weave + .16 * weave * sign * Math.sin(swing * .8)); turn(`${side}Elbow`, -.8 * weave);
      }
      turn('rightShoulder', -1.6 * fling - .5 * fling * Math.sin(swing)); turn('rightElbow', -.4 * fling);
      const swim = p('swim'), shake = p('shake');
      turn('spine', .25 * swim); turn('head', -.55 * swim, .5 * shake * Math.sin(swing * 2.4)); turn('chest', 0, .3 * shake * Math.sin(swing * 2.4));
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        const stroke = Math.sin(swing * .7 + (sign > 0 ? 0 : Math.PI));
        turn(`${side}Shoulder`, swim * (-2 + .5 * stroke), 0, sign * swim * (.35 + .2 * stroke) + sign * .7 * shake); turn(`${side}Elbow`, -.35 * swim * (1 - stroke) - .5 * shake);
        turn(`${side}Hip`, .35 * swim * stroke); turn(`${side}Knee`, .25 * swim * (1 + stroke));
      }
      for (const side of ['left', 'right']) {
        turn(`${side}Shoulder`, -1 * carry - 1.2 * haul + .35 * haul * Math.sin(swing * .6)); turn(`${side}Elbow`, -.9 * carry - .7 * haul - .4 * haul * Math.sin(swing * .6));
        turn(`${side}Hip`, -1.45 * sit); turn(`${side}Knee`, 1.5 * sit);
      }
      turn('spine', haul * (-.14 - .12 * Math.sin(swing * .6)));
      const blow = work('blow'), bow = p('bow'), shakeNo = p('no'), nod = p('nod');
      for (const side of ['left', 'right']) { turn(`${side}Shoulder`, -1.35 * blow); turn(`${side}Elbow`, -1.5 * blow); }
      const hug = p('hug');
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -1.15 * hug, 0, -sign * .28 * hug); turn(`${side}Elbow`, -.85 * hug); }
      turn('spine', .55 * bow); turn('chest', .2 * bow); turn('head', .2 * bow + .24 * nod * Math.sin(swing * 1.1) - .1 * blow, .42 * shakeNo * Math.sin(swing * 1.1));
      turn('rightShoulder', hammer * (-1.05 - .5 * Math.sin(swing * 1.2))); turn('rightElbow', -.7 * hammer);
      body.position.y -= .42 * k * sit;
      face.update(dt, { expression: person.mood, closed: false, talking: false });
    },
    reset() { tap.reset(); resetTravel(travel); mover.reset(); walk.reset(); face.reset(); for (const name of POSES) shown[name] = 0; time = 1; swing = 0; person.update(0); },
  };
  person.update(0);
  return person;
}
