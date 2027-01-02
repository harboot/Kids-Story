import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { LOOKS } from './looks.js';

// Everybody in "Beauty and the Beast": one builder (Universal Humanoid); looks.js dresses them and
// royal.js makes the Beast. A scene sets the pose channels (0..1) through `travel`; a tap plays one
// of the look's `reactions`.
//   shut (eyes closed), walk, wave (right hand), read (the book in both hands), bow (a small nod forward), bend (a deep
//   bow, right hand on the heart), curtsy, talk, cheer (both arms up), carry (both hands in front),
//   point (right arm out), clap, hug (both arms round someone), plead (left hand on the heart), gasp
//   (hand to the cheek), droop (head down, arms limp), lean (looking closely), kneel, reach (right
//   hand up), offer (left hand held out), show (left hand holds something up), nod, hop, gaze (up),
//   lead and follow (the two holds of a waltz, HOLD apart), weak (bent, a hand on the chest), and the
//   faces joy, sad, cross, wow. `look` (-1..1) turns the head to the left (+x) or the right.
export const POSES = Object.freeze(['walk', 'shut', 'wave', 'read', 'bow', 'bend', 'curtsy', 'talk', 'cheer', 'carry', 'point', 'clap', 'hug', 'plead', 'gasp', 'droop', 'lean', 'kneel', 'reach', 'offer', 'show', 'nod', 'hop', 'gaze', 'lead', 'follow', 'weak', 'joy', 'sad', 'cross', 'wow']);
/** How far apart two people stand who dance together. */
export const HOLD = 1.18;
const TAU = Math.PI * 2, REACTION = 2.4, SPEED = 2.4, SHIN = .388, FOOT = .1;
const LEFT = ['read', 'curtsy', 'cheer', 'carry', 'clap', 'hug', 'plead', 'gasp', 'offer', 'show', 'lead', 'follow'];
const RIGHT = ['read', 'wave', 'bend', 'curtsy', 'cheer', 'carry', 'point', 'clap', 'hug', 'reach', 'lead', 'follow', 'weak'];
const rosy = color => '#' + [[1, 7], [3, -3], [5, -4]].map(([at, add]) => Math.max(0, Math.min(255, parseInt(color.slice(at, at + 2), 16) + add)).toString(16).padStart(2, '0')).join('');
const approach = (from, to, step) => (Math.abs(to - from) <= step ? to : from + Math.sign(to - from) * step);

export function createVillagePerson(THREE, scene, kit, id, home, { sound = () => {}, costume = 'village', carryBook = true, spec = LOOKS[id], rigHooks } = {}) {
  const { height } = spec, k = height / 1.82, headSize = 1.2, object = addGroup(THREE, scene, spec.name, home.x, 0, home.z, home.yaw ?? 0);
  const rig = createHumanoidCharacter({ version: 1, id, body: { height, preset: spec.preset, headSize, handPose: 'relaxed', ...spec.body },
    skin: { color: spec.skin, highlight: spec.highlight ?? rosy(spec.skin), ...(spec.shade && { shadow: spec.shade }) }, // nose and lips stay close to the skin: a clean face
    face: { preset: spec.face, expression: 'smile', eyeSize: spec.eyes ?? 1.12, eyeColor: spec.eyeColor ?? '#594537', noseShape: spec.nose ?? 'button', facialHair: spec.beard ?? 'none', facialHairColor: spec.hairColor },
    hair: { style: spec.hair, color: spec.hairColor }, clothing: { top: { style: 'long_sleeve_shirt', color: spec.coats?.[costume] ?? spec.coat }, bottom: { style: 'trousers', color: spec.trousers }, footwear: { style: spec.lady ? 'shoes' : 'boots', color: spec.shoes ?? '#684b3c' } } }, { hooks: rigHooks });
  object.add(rig.root);
  const joint = name => rig.joints.get(name), gear = spec.dress?.({ THREE, kit, joint, k, head: k * headSize }, costume) ?? {};
  const book = id === 'belle' && carryBook ? createBook(THREE, kit, object, k) : null;
  const hit = createHitBox(THREE, object, { radius: id === 'belle' ? .79 : .64, y: height * .52 });
  const travel = createTravel(home, [...POSES, 'look']), mover = createTravelMover(object, home), gait = createWalkCycle(), turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: height + home.x });
  rig.root.traverse(node => { if (node.name === 'NPC animated mouth corner') node.userData.animated = true; }); // it comes and goes with the smile: never merge it
  const wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted }, reactions = spec.reactions ?? ['wave'], stepping = TAU / (.8 * height), was = new THREE.Vector3(NaN, 0, 0);
  const tap = createTapReaction({ duration: REACTION, variations: reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === reactions[v] ? hold(t * REACTION, [.05, 1.65], .7) : 0; }, rest() { for (const name of POSES) wanted[name] = 0; } });
  let time = height, phase = 0, extra = 0, sway = 0, glance = 0, reading = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0, { sin, cos, min, max } = Math;
    time += step; phase += step * 6; tap.update(step);
    for (const name of POSES) shown[name] = approach(shown[name], wanted[name], SPEED * step);
    const w = mover.update(travel), P = {}; for (const name of POSES) P[name] = max(travel[name] * w, shown[name]);
    const walk = P.walk, still = 1 - min(1, walk), busy = names => min(1, names.reduce((sum, name) => sum + P[name], 0)), left = busy(LEFT), right = busy(RIGHT);
    rig.reset();
    // The steps keep pace with the ground, so that no foot slides; loose cloth swings after them.
    const moved = step > 0 ? Math.hypot(object.position.x - was.x, object.position.z - was.z) / step : 0; was.copy(object.position);
    const pace = walk > .05 && moved > .05 && moved < 6 ? min(11, max(3.6, moved * stepping)) - 6.5 : 0; extra += (pace - extra) * min(1, step * 5); sway += (walk - sway) * min(1, step * 3); glance += (travel.look * w - glance) * min(1, step * 5);
    const bend = 1.5 * P.kneel + .55 * P.curtsy, thigh = -.3 * P.curtsy, drop = (SHIN * (1 - cos(bend + thigh)) + FOOT * P.kneel + .389 * (1 - cos(thigh))) * k;
    const dance = max(P.lead, P.follow);
    object.position.y = walkPose(turn, gait.update(step, walk, extra), walk, { hip: .42, knee: .42, armFree: 0 }) + .008 * sin(time * 2.1) * still - drop + .13 * P.hop * sin(phase) ** 2 + .03 * dance * sin(phase * .5) ** 2;
    const swing = .3 * sin(gait.phase) * walk, breath = sin(time * 2.1);
    for (const side of ['left', 'right']) { turn(`${side}Hip`, thigh); turn(`${side}Knee`, bend + .06 * P.weak); turn(`${side}Ankle`, .5 * P.kneel); }
    turn('leftShoulder', swing * (1 - left) + .03 * sin(time * .9) * still, 0, .07); turn('rightShoulder', -swing * (1 - right) - .03 * sin(time * .8) * still, 0, -.07);
    turn('leftElbow', -.14 * (1 - left) - .12 * walk * (1 - left)); turn('rightElbow', -.14 * (1 - right) - .12 * walk * (1 - right));
    turn('spine', .05 * walk + .2 * P.lean + .12 * P.droop + .2 * P.weak + .25 * P.bend, 0, .014 * still * sin(time * .7));
    turn('chest', .018 * breath + .1 * P.bow + .28 * P.bend + .12 * P.curtsy + .26 * P.lean + .05 * P.read - .1 * P.cheer + .15 * P.droop + .22 * P.weak, .2 * glance + .05 * walk * sin(gait.phase), 0);
    turn('head', .03 * sin(time * 1.3) + .14 * P.bow + .2 * P.bend + .16 * P.curtsy + .14 * P.lean + .24 * P.read - .14 * P.cheer + .42 * P.droop + .26 * P.weak - .36 * P.gaze - .12 * P.reach + .15 * P.nod * sin(phase * 1.1) + .035 * P.talk * sin(phase * 1.4),
      .1 * sin(time * .7) * still * (1 - P.read) * (1 - min(1, Math.abs(glance) * 2)) + .62 * glance, .045 * sin(time * .9) + .12 * P.gasp + .05 * P.talk * sin(phase * .6));
    // Left arm, then right arm.
    turn('leftShoulder', -.34 * P.read, -.34 * P.read, -.1 * P.read); turn('leftElbow', -1.5 * P.read);
    turn('rightShoulder', -.34 * P.read, .34 * P.read, .1 * P.read); turn('rightElbow', -1.5 * P.read);
    turn('leftShoulder', -.26 * P.talk * (1 - left), 0, .1 * P.talk * (1 - left)); turn('leftElbow', (-.75 - .16 * sin(phase * .8)) * P.talk * (1 - left));
    wavePose(turn, P.wave, phase * .8, { side: 'right', shoulder: -2.05, spread: .42, elbow: -.5 });
    turn('rightShoulder', -.5 * P.bend, 0, .35 * P.bend); turn('rightElbow', -1.5 * P.bend);
    for (const [side, s] of [['left', 1], ['right', -1]]) {
      const beat = .12 * P.clap * sin(phase * 1.2);
      turn(`${side}Shoulder`, -.1 * P.curtsy - 2.4 * P.cheer - .72 * P.carry - 1.05 * P.clap - 1.18 * P.hug, -.34 * s * P.hug - .2 * s * P.carry, s * (.45 * P.curtsy + (.32 + .12 * sin(phase * 1.2)) * P.cheer - .2 * P.clap - beat - .1 * P.hug));
      turn(`${side}Elbow`, -.35 * P.curtsy - .3 * P.cheer - 1.05 * P.carry - .85 * P.clap - .55 * P.hug);
    }
    turn('rightShoulder', -1.42 * P.point - 2.1 * P.reach, 0, -.28 * P.point - .1 * P.reach); turn('rightElbow', -.12 * P.point - .25 * P.reach);
    turn('leftShoulder', -.2 * P.plead - .85 * P.gasp - .8 * P.offer - 1.1 * P.show, -.6 * P.plead, -.15 * P.plead - .1 * P.gasp + .06 * P.offer + .14 * P.show); turn('leftElbow', -1.8 * P.plead - 2 * P.gasp - .45 * P.offer - .9 * P.show);
    turn('rightShoulder', -.25 * P.weak, .6 * P.weak, .15 * P.weak); turn('rightElbow', -1.7 * P.weak);
    // A waltz: his left hand holds her right hand out at the side; his right is on her back, her left on his shoulder.
    turn('leftShoulder', -.95 * P.lead - 1.3 * P.follow, 0, .62 * P.lead + .1 * P.follow); turn('leftElbow', -.55 * P.lead - .35 * P.follow);
    turn('rightShoulder', -.95 * P.lead - 1.25 * P.follow, 0, .12 * P.lead - .62 * P.follow); turn('rightElbow', -.5 * P.lead - .3 * P.follow);
    if (gear.skirt) { gear.skirt.scale.set(1 + .18 * P.kneel + .14 * P.curtsy + .12 * dance, max(.35, 1 - drop / gear.length), 1 + .22 * P.kneel + .14 * P.curtsy + .12 * dance); gear.skirt.rotation.x = .05 * sway + .008 * sin(time * 1.1) - .3 * P.bend; gear.skirt.rotation.z = .04 * sway * sin(gait.phase) + .05 * dance * sin(phase * .5); }
    gear.update?.(time, sway, max(P.hop, P.cheer, dance * .7), gait.phase, P);
    reading = approach(reading, P.read, .95 * step); book?.follow(rig, smooth(reading), reading);
    const mood = P.cross > .5 ? 'angry' : max(P.sad, P.droop, P.weak) > .4 ? 'sad' : max(P.gasp, P.wow) > .5 ? 'surprised' : spec.mood && max(P.joy, P.wave, P.cheer, P.hug, dance) < .5 ? spec.mood : 'smile';
    face.update(step, { expression: mood, closed: P.shut > .5, talking: P.talk > .45, lookYaw: glance, lookPitch: P.read > .5 ? -.8 : 0 });
  }
  const person = { id, object, rig, joint, hit, travel, book: book?.object ?? null, gear, costume, height, headScale: k * headSize,
    /** The phase of waving and talking (6 radians a second). */
    get phase() { return phase; },
    get busy() { return tap.active || POSES.some(name => shown[name] > .03); },
    onTap() { const v = tap.trigger(); sound(spec.sounds?.[v] ?? (id === 'belle' ? 'hello' : 'greet')); },
    update,
    reset() { tap.reset(); resetTravel(travel); mover.reset(); gait.reset(); rig.reset(); face.reset(); for (const name of POSES) shown[name] = 0; time = height; phase = extra = sway = glance = reading = 0; was.x = NaN; update(0); } };
  return person;
}

/**
 * Belle's book. Closed it hangs at her side in a strap; while she reads (`read` 0..1) it comes up
 * between her two hands, opens, and lies tilted toward her eyes. It is never out of sight.
 */
function createBook(THREE, kit, object, k) {
  const { mesh, box, matte } = kit, leather = matte(0x8a3f52), gold = matte(0xd9ad5c), paper = matte(0xfaf0dc), ink = matte(0xa89880);
  const book = addGroup(THREE, object, 'Belle’s book'), half = (name, side) => {
    const cover = addGroup(THREE, book, name), x = side * .1;
    mesh(box, leather, x, 0, 0, .2, .018, .27, cover); mesh(box, paper, x * .96, .02, 0, .184, .026, .25, cover);
    for (let i = 0; i < 5; i++) mesh(box, ink, x * .96, .034, -.085 + i * .042, .13 - .03 * (i % 2), .002, .009, cover);
    mesh(box, gold, x, -.0105, 0, .12, .004, .17, cover); mesh(box, leather, x, -.013, 0, .09, .004, .14, cover);
    return cover;
  };
  const back = half('Book back', -1), front = half('Book front hinge', 1); book.scale.setScalar(k * 1.12);
  const from = new THREE.Vector3(), to = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), rest = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0))), open = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.62, 0, 0));
  const local = (rig, name, out, x, y, z) => { const node = rig.joints.get(name); return object.worldToLocal(node.localToWorld(out.set(x * k, y * k, z * k))); };
  return { object: book,
    follow(rig, read, turned) {
      object.updateWorldMatrix(true, true);
      local(rig, 'hips', from, .235, -.08, -.03); local(rig, 'leftWrist', a, 0, -.06, .03); local(rig, 'rightWrist', b, 0, -.06, .03); to.addVectors(a, b).multiplyScalar(.5); to.y += .045 * k; to.z += .02 * k;
      book.position.lerpVectors(from, to, read); book.position.z += .16 * k * Math.sin(Math.PI * read); book.quaternion.slerpQuaternions(rest, open, read);
      const shut = 1 - Math.max(0, Math.min(1, (turned - .12) / .88)); front.rotation.z = .2 + (Math.PI - .2) * shut; front.position.y = .072 * shut; back.rotation.z = -.2 * (1 - shut);
    } };
}
