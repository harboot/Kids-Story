import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { TAU, lambert } from './props.js';

// The people of Asgard besides Thor (Universal Humanoids, original designs). For now his
// two children from the old tales, Thrud and Magni, who watch him train and copy him.
// Pose channels through `travel` or a tap reaction: walk, wave, cheer (both arms up, a
// little jump), lift (one fist high, like father with his hammer).
export const FOLK_POSES = Object.freeze(['walk', 'wave', 'cheer', 'lift']);
export const FOLK = Object.freeze({
  thrud: Object.freeze({ name: 'Thrud', height: 1.42, skin: '#f0c4a0', hair: '#d9762e', style: 'long', eye: '#3f8f6a', top: '#b8485a', trim: '#f0c860', bottom: '#8c3446', dress: 0xb8485a, accent: 0xf0c860, reactions: Object.freeze(['cheer', 'lift']) }),
  magni: Object.freeze({ name: 'Magni', height: 1.38, skin: '#eebb94', hair: '#b8481f', style: 'short', eye: '#2f7fb8', top: '#5c8a4a', trim: '#e8d6a0', bottom: '#5a4636', dress: 0x5c8a4a, accent: 0xe8d6a0, reactions: Object.freeze(['lift', 'wave']) }),
});
const REACTION = 2.4, SPEED = 2.3;

export function createFolk(THREE, scene, kit, id, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const look = FOLK[id], { mesh, round, box } = kit;
  if (!look) throw new TypeError(`Unknown person of Asgard: ${id}`);
  const k = look.height / 1.82;
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { height: look.height, headSize: 1.42, handSize: 1.1, footSize: 1.1 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: 1.3, eyeColor: look.eye },
    skin: { color: look.skin }, hair: { style: look.style, color: look.hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: look.top, trimColor: look.trim }, bottom: { style: 'trousers', color: look.bottom }, footwear: { style: 'boots', color: '#6a4428' } },
  });
  const object = addGroup(THREE, scene, look.name, x, 0, z, yaw), body = addGroup(THREE, object, `${look.name} body`);
  body.add(rig.root);
  const joint = name => rig.joints.get(name), turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: x + z });
  const cloth = lambert(THREE, look.dress, { side: THREE.DoubleSide }), accent = lambert(THREE, look.accent), leather = lambert(THREE, 0x6a3d22), fur = lambert(THREE, 0xc8ac84), hair = lambert(THREE, new THREE.Color(look.hair));
  const hips = joint('hips'), chest = joint('chest'), head = joint('head'), girl = id === 'thrud', long = girl ? .5 : .32, sway = [];
  mesh(new THREE.CylinderGeometry(.18 * k, (girl ? .33 : .27) * k, long * k, 14, 1, true), cloth, 0, (.06 - long / 2) * k, 0, 1, 1, .8, hips);
  mesh(new THREE.CylinderGeometry((girl ? .325 : .265) * k, (girl ? .335 : .275) * k, .045 * k, 14), accent, 0, (.07 - long) * k, 0, 1, 1, .8, hips);
  mesh(new THREE.CylinderGeometry(.19 * k, .195 * k, .07 * k, 14), leather, 0, .08 * k, 0, 1, 1, .74, hips);
  mesh(round, accent, 0, .08 * k, .145 * k, .04 * k, .04 * k, .015, hips);
  // A soft fur collar.
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; mesh(round, fur, Math.sin(a) * .13 * k, .215 * k, Math.cos(a) * .1 * k, .055 * k, .04 * k, .05 * k, chest); }
  const h = k * 1.42;
  // A headband, and for Thrud two long plaits with golden ends.
  mesh(new THREE.CylinderGeometry(1, 1, .024 * h, 16), accent, 0, .178 * h, -.003 * h, .134 * h, 1, .121 * h, head);
  if (girl) for (const s of [-1, 1]) {
    const plait = addGroup(THREE, head, 'Plait', s * .125 * h, .06 * h, .02 * h);
    for (let i = 0; i < 5; i++) mesh(round, hair, s * (i % 2 ? .012 : -.004) * h, -i * .05 * h, 0, .034 * h, .036 * h, .034 * h, plait);
    mesh(new THREE.CylinderGeometry(.024 * h, .024 * h, .025 * h, 8), accent, 0, -.245 * h, 0, 1, 1, 1, plait);
    sway.push({ plait, s });
  }
  // Magni carries a little wooden hammer of his own in his belt.
  else { mesh(box, leather, -.2 * k, .02 * k, .03, .03, .2, .03, hips); mesh(box, fur, -.2 * k, .13 * k, .03, .08, .07, .15, hips); }

  const travel = createTravel({ x, z, yaw }, FOLK_POSES), mover = createTravelMover(object, { x, z, yaw }), gait = createWalkCycle({ rate: 8 });
  const wanted = Object.fromEntries(FOLK_POSES.map(name => [name, 0])), shown = { ...wanted }, { reactions } = look;
  const tap = createTapReaction({ duration: REACTION, variations: reactions.length,
    apply(t, v) { for (const name of FOLK_POSES) wanted[name] = name === reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of FOLK_POSES) wanted[name] = 0; } });
  let time = x + z, swing = 0;
  const person = {
    id, name: look.name, object, body, travel, height: look.height,
    hit: createHitBox(THREE, object, { y: look.height * .55, radius: look.height * .4, name: `${look.name} hit area` }),
    get busy() { return tap.active || FOLK_POSES.some(name => shown[name] > .03); },
    onTap() { tap.trigger(); sound(girl ? 'giggle' : 'cheer'); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; swing += step * 6;
      tap.update(step);
      // Both the scene and a tap may want a pose; it always eases, so they never add up.
      for (const name of FOLK_POSES) { const goal = Math.max(wanted[name], travel[name]); shown[name] = step ? shown[name] + Math.max(-SPEED * step, Math.min(SPEED * step, goal - shown[name])) : shown[name]; }
      const { walk, wave, cheer, lift } = shown, arms = Math.min(1, wave + cheer + lift);
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, gait.update(step, walk), walk, { armFree: 1 - arms }) + .16 * cheer * Math.sin(swing) ** 2 + .008 * Math.sin(time * 2.2);
      turn('chest', .02 * Math.sin(time * 2.2) - .06 * lift);
      turn('head', -.12 * lift + .03 * Math.sin(time * 1.2), .14 * Math.sin(time * .6 + x) * (1 - arms));
      turn('leftShoulder', -2.4 * cheer * (1 - wave), 0, .08 + .3 * cheer); turn('rightShoulder', -2.4 * Math.max(cheer, lift), 0, -.08 - .3 * cheer);
      turn('leftElbow', -.12 - .3 * cheer); turn('rightElbow', -.12 - .3 * cheer - .1 * lift);
      wavePose(turn, wave * (1 - cheer), swing, { side: 'left' });
      for (const { plait, s } of sway) { plait.rotation.x = -.12 + .05 * Math.sin(time * 1.6 + s) - .12 * cheer * Math.sin(swing); plait.rotation.z = s * (.12 + .12 * cheer); }
      face.update(step, { expression: cheer > .5 || lift > .5 ? 'surprised' : 'smile' });
    },
    reset() {
      tap.reset(); resetTravel(travel); mover.reset(); gait.reset(); face.reset();
      for (const name of FOLK_POSES) shown[name] = 0;
      time = x + z; swing = 0; person.update(0);
    },
  };
  person.update(0);
  return person;
}
