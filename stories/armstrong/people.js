import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { TAU, lambert } from './props.js';

// The people round Neil (Universal Humanoids, original designs; no likeness of a photograph).
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave (right arm), cheer (both arms up), lift (both hands hold something up high),
//   weave (both hands at work in front), carry (a load in both hands), hammer (the right arm
//   knocks), sit, no (shaking the head), nod, hug, shake (trembling all over),
//   fly (both arms spread like wings), cover (both hands before the eyes), point (the right arm), ride (pedalling a bicycle)
export const POSES = Object.freeze(['walk', 'wave', 'cheer', 'lift', 'weave', 'carry', 'hammer', 'sit', 'no', 'nod', 'hug', 'shake', 'fly', 'cover', 'point', 'ride']);
export const PEOPLE = Object.freeze({
  neil: Object.freeze({ name: 'Neil', height: 1.72, headSize: 1.45, skin: '#f6cfae', hair: '#e2b45c', style: 'side_parted', eye: '#3f86c8', top: '#d8452e', bottom: '#4a6a8e', shoes: '#6a4428', dress: 'neil', gait: Object.freeze({ rate: 10, hip: .6, knee: .66 }), reactions: Object.freeze(['wave', 'cheer']) }),
  maker: Object.freeze({ name: 'Neil', height: 1.8, headSize: 1.4, skin: '#f6cfae', hair: '#dcae58', style: 'side_parted', eye: '#3f86c8', top: '#7ab4e0', bottom: '#7ab4e0', shoes: '#c8452e', dress: 'pyjamas', gait: Object.freeze({ rate: 10, hip: .6, knee: .66 }), reactions: Object.freeze(['wave', 'cheer']) }),
  student: Object.freeze({ name: 'Neil', height: 1.94, headSize: 1.27, skin: '#f6cfae', hair: '#cfa04e', style: 'side_parted', eye: '#3f86c8', top: '#fff4dc', bottom: '#46618a', shoes: '#6a4428', dress: 'student', vest: 0xd8452e, gait: Object.freeze({ rate: 10, hip: .6, knee: .66 }), reactions: Object.freeze(['wave', 'cheer']) }),
  tester: Object.freeze({ name: 'Neil', height: 2.06, headSize: 1.22, skin: '#f6cfae', hair: '#c89a48', style: 'side_parted', eye: '#3f86c8', top: '#d8dee8', bottom: '#c8d0dc', shoes: '#3a4048', dress: 'pressure', gait: Object.freeze({ rate: 9, hip: .55, knee: .62 }), reactions: Object.freeze(['wave', 'cheer']) }),
  astronaut: Object.freeze({ name: 'Neil', height: 2.06, headSize: 1.22, skin: '#f6cfae', hair: '#c89a48', style: 'side_parted', eye: '#3f86c8', top: '#eef2f8', bottom: '#dde4ee', shoes: '#8a96a2', dress: 'pressure', reactions: Object.freeze(['wave', 'cheer']) }),
  flyer68: Object.freeze({ name: 'Neil', height: 2.06, headSize: 1.22, skin: '#f6cfae', hair: '#c89a48', style: 'side_parted', eye: '#3f86c8', top: '#e8842e', bottom: '#d87828', shoes: '#3a2a20', dress: 'pressure', helmet: true, gait: Object.freeze({ rate: 9, hip: .55, knee: .62 }), reactions: Object.freeze(['wave', 'cheer']) }),
  dad: Object.freeze({ name: 'Dad', height: 2.05, headSize: 1.16, skin: '#efc09c', hair: '#8a5a30', style: 'short', eye: '#4a6a8a', top: '#fff4dc', bottom: '#5a4a3e', shoes: '#4a2e22', dress: 'suit', vest: 0x5f7a5a, reactions: Object.freeze(['cover', 'wave']) }),
  pilot: Object.freeze({ name: 'Pilot', height: 2.02, headSize: 1.16, skin: '#e2ad86', hair: '#3a2418', style: 'short', eye: '#4a3326', top: '#8a5a34', bottom: '#c8b080', shoes: '#4a2e22', dress: 'pilot', reactions: Object.freeze(['wave', 'cheer']) }),
});
const REACTION = 2.4, SPEED = 2.3;
const SKINS = ['#f0c3a0', '#8a5a3c', '#e2ad86', '#c98a62', '#eebd98'], HAIRS = ['#2a1f22', '#5a2e1c', '#c89a4a', '#8a4a2a', '#9a9490'];
/** A visitor of the 1930s: `man`, `woman` or `child`, in the colour `tint`. */
export function townLook(kind, n, tint, extra = {}) {
  const child = kind === 'child', woman = kind === 'woman';
  return Object.freeze({ height: child ? 1.5 : woman ? 1.86 : 1.98, headSize: child ? 1.45 : 1.16, skin: SKINS[n % 5], hair: HAIRS[(n * 2) % 5], style: woman ? 'bun' : 'short', eye: '#4a3326',
    top: tint, gait: Object.freeze({ rate: child ? 9 : 7, hip: .5, knee: .6 }), bottom: ['#5a4a3e', '#3f4a5a', '#7a6a4e'][n % 3], shoes: '#4a2e22', dress: child ? 'child' : woman ? 'woman' : 'man', ...(woman ? { skirt: true } : {}),
    reactions: Object.freeze(n % 2 ? ['cheer', 'wave'] : ['wave', 'cheer']), ...extra });
}

/** Clothes of the 1930s: braces and a flat cap, a waistcoat and tie, a flying jacket, a summer dress and hat. */
function dress(THREE, { mesh, round }, rig, look, k, h) {
  const joint = name => rig.joints.get(name), hips = joint('hips'), chest = joint('chest'), head = joint('head'), tint = (color, extra) => lambert(THREE, color, extra), double = { side: THREE.DoubleSide };
  const tube = (top, bottom, height, n = 14, open = true) => new THREE.CylinderGeometry(top, bottom, height, n, 1, open), dome = () => new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2);
  const cream = tint(0xfff4dc), leather = tint(0x5a3a26), box = new THREE.BoxGeometry(1, 1, 1), own = new THREE.Color(look.top);
  const collar = material => { for (const s of [-1, 1]) mesh(box, material, s * .055 * k, .205 * k, .1 * k, .09 * k, .035 * k, .05 * k, chest).rotation.set(.4, 0, s * -.5); };
  const cap = (material, peak = material) => { mesh(dome(), material, 0, .175 * h, -.012 * h, .142 * h, .075 * h, .138 * h, head); mesh(round, peak, 0, .185 * h, .115 * h, .1 * h, .014 * h, .06 * h, head); mesh(round, material, 0, .25 * h, -.012 * h, .016 * h, .01 * h, .016 * h, head); };
  if (look.skirt) { // a summer dress with a belt and a straw hat with a ribbon
    mesh(tube(.17 * k, .34 * k, .7 * k), tint(own, double), 0, -.27 * k, 0, 1, 1, .8, hips); mesh(tube(.187 * k, .19 * k, .05 * k), cream, 0, .08 * k, 0, 1, 1, .77, hips); collar(cream);
    if (look.bare) return; // at home
    mesh(tube(.215 * h, .225 * h, .012 * h, 18, false), tint(0xf0d48a), 0, .175 * h, -.012 * h, 1, 1, 1, head); mesh(dome(), tint(0xf0d48a), 0, .175 * h, -.012 * h, .137 * h, .095 * h, .133 * h, head); mesh(tube(.139 * h, .141 * h, .028 * h, 16), tint(own, double), 0, .193 * h, -.012 * h, 1, 1, .97, head);
    return;
  }
  if (look.dress === 'pyjamas') { // light blue with white edges, a pocket and big buttons
    mesh(tube(.182 * k, .21 * k, .2 * k), tint(own, double), 0, .02 * k, 0, 1, 1, .8, hips); mesh(tube(.211 * k, .213 * k, .025 * k), cream, 0, -.07 * k, 0, 1, 1, .8, hips); collar(cream);
    for (let i = 0; i < 3; i++) mesh(round, tint(0xffd23a), 0, (-.08 + i * .09) * k, .15 * k, .018 * k, .018 * k, .012 * k, chest); mesh(box, cream, .085 * k, .07 * k, .13 * k, .07 * k, .07 * k, .02 * k, chest);
    return;
  }
  mesh(tube(.187 * k, .19 * k, .05 * k), leather, 0, .06 * k, 0, 1, 1, .77, hips); mesh(round, tint(0xf0c860), 0, .06 * k, .147 * k, .032 * k, .028 * k, .014 * k, hips);
  if (look.dress === 'pilot') { // a leather jacket with a wool collar, a white scarf, cap and goggles
    mesh(tube(.185 * k, .2 * k, .16 * k), tint(look.top, double), 0, .06 * k, 0, 1, 1, .8, hips); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; mesh(round, tint(0xf0e0bc), Math.sin(a) * .11 * k, .215 * k, Math.cos(a) * .09 * k, .05 * k, .04 * k, .045 * k, chest); }
    mesh(box, cream, .04 * k, .08 * k, .135 * k, .06 * k, .2 * k, .02 * k, chest).rotation.z = .1; mesh(dome(), leather, 0, .13 * h, -.014 * h, .142 * h, .135 * h, .138 * h, head); for (const s of [-1, 1]) { mesh(round, leather, s * .135 * h, .1 * h, -.01 * h, .03 * h, .06 * h, .05 * h, head); mesh(round, tint(0xf0c860), s * .05 * h, .21 * h, .1 * h, .042 * h, .034 * h, .03 * h, head); mesh(round, tint(0xbfe8ff), s * .05 * h, .212 * h, .115 * h, .032 * h, .025 * h, .026 * h, head); }
    return;
  }
  if (look.dress === 'pressure') { // a silver flying suit with a ring at the neck, hoses and boots
    mesh(tube(.188 * k, .2 * k, .18 * k), tint(look.top, double), 0, .06 * k, 0, 1, 1, .8, hips); mesh(tube(.19 * k, .192 * k, .035 * k), tint(0x3a4048, double), 0, .05 * k, 0, 1, 1, .8, hips);
    mesh(tube(.115 * k, .125 * k, .06 * k, 18), tint(0x8a96a2, double), 0, .225 * k, 0, 1, 1, .9, chest); mesh(tube(.127 * k, .128 * k, .016 * k, 18), tint(0xf0a030, double), 0, .2 * k, 0, 1, 1, .9, chest);
    mesh(box, tint(0x5a6470), .055 * k, .085 * k, .14 * k, .08 * k, .07 * k, .03 * k, chest); mesh(round, tint(0xd8452e), .03 * k, .095 * k, .158 * k, .012 * k, .012 * k, .008 * k, chest); mesh(round, tint(0x5fd06a), .075 * k, .095 * k, .158 * k, .012 * k, .012 * k, .008 * k, chest);
    for (let i = 0; i < 6; i++) mesh(round, tint(0x4a78b8), -(.02 + i * .022) * k, (.04 - i * .012) * k, .14 * k, .022 * k, .022 * k, .022 * k, chest); // the breathing hose
    if (look.helmet) { mesh(dome(), tint(0xf4f6fa), 0, .14 * h, -.03 * h, .16 * h, .14 * h, .155 * h, head); mesh(round, tint(0xd8a030), 0, .215 * h, .08 * h, .1 * h, .03 * h, .05 * h, head); for (const s of [-1, 1]) mesh(round, tint(0xf4f6fa), s * .15 * h, .07 * h, -.02 * h, .035 * h, .08 * h, .065 * h, head); }
    return;
  }
  if (look.dress === 'crew') { // overalls with pockets and a hard hat
    mesh(tube(.184 * k, .2 * k, .16 * k), tint(look.top, double), 0, .05 * k, 0, 1, 1, .8, hips); mesh(tube(.188 * k, .19 * k, .03 * k), leather, 0, .05 * k, 0, 1, 1, .8, hips); collar(cream); for (const s of [-1, 1]) mesh(box, leather, s * .07 * k, .07 * k, .135 * k, .07 * k, .06 * k, .02 * k, chest);
    mesh(dome(), tint(look.hat ?? 0xffc42e), 0, .16 * h, -.012 * h, .148 * h, .11 * h, .146 * h, head); mesh(tube(.17 * h, .17 * h, .014 * h, 18, false), tint(look.hat ?? 0xffc42e), 0, .165 * h, -.012 * h, 1, 1, 1, head);
    return;
  }
  if (look.dress === 'student') { // a red knitted slipover with a yellow edge over a white shirt
    mesh(tube(.18 * k, .194 * k, .16 * k), tint(look.vest, double), 0, .1 * k, 0, 1, 1, .8, hips); mesh(tube(.172 * k, .18 * k, .22 * k), tint(look.vest, double), 0, .05 * k, 0, 1, 1, .82, chest); mesh(tube(.195 * k, .196 * k, .025 * k), tint(0xffd23a, double), 0, .03 * k, 0, 1, 1, .8, hips); collar(cream);
    return;
  }
  if (look.vest) { // Dad in his Sunday waistcoat, tie and brown hat
    mesh(tube(.178 * k, .192 * k, .2 * k), tint(look.vest, double), 0, .1 * k, 0, 1, 1, .8, hips); mesh(tube(.17 * k, .178 * k, .2 * k), tint(look.vest, double), 0, .06 * k, 0, 1, 1, .82, chest); collar(cream);
    mesh(box, tint(0xc8452e), 0, .11 * k, .145 * k, .045 * k, .2 * k, .02 * k, chest); mesh(round, tint(0xc8452e), 0, .205 * k, .13 * k, .032 * k, .026 * k, .022 * k, chest); for (let i = 0; i < 3; i++) mesh(round, cream, .055 * k, (.02 + i * .06) * k, .147 * k, .012 * k, .012 * k, .01 * k, chest);
    mesh(tube(.2 * h, .21 * h, .014 * h, 18, false), tint(0x7a5638), 0, .18 * h, -.012 * h, 1, 1, 1, head); mesh(tube(.105 * h, .135 * h, .1 * h, 16, false), tint(0x7a5638), 0, .23 * h, -.012 * h, 1, 1, 1, head); mesh(tube(.136 * h, .138 * h, .026 * h, 16), tint(0x3a2a20, double), 0, .2 * h, -.012 * h, 1, 1, 1, head);
    return;
  }
  collar(cream); const braces = tint(look.dress === 'neil' ? 0x2f5a9a : 0x5a4030); for (const s of [-1, 1]) mesh(box, braces, s * .08 * k, .05 * k, .118 * k, .035 * k, .32 * k, .05 * k, chest).rotation.x = -.06; // braces
  if (look.dress === 'neil') { cap(tint(0x4a78b8), tint(0x2f5a9a)); for (const s of [-1, 1]) mesh(round, tint(0xffd23a), s * .08 * k, -.06 * k, .152 * k, .02 * k, .02 * k, .012 * k, chest); } else if (look.dress === 'man') cap(tint(0x8a7a62));
}

export function createPerson(THREE, parent, kit, id, { x = 0, z = 0, yaw = 0, sound = () => {}, cue = 'hello', look = PEOPLE[id] } = {}) {
  if (!look) throw new TypeError(`Unknown person: ${id}`);
  const k = look.height / 1.82, h = k * look.headSize;
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { height: look.height, preset: look.skirt ? 'female' : 'normal', headSize: look.headSize },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: look.headSize > 1.3 ? 1.3 : 1.1, eyeColor: look.eye,  },
    skin: { color: look.skin }, hair: { style: look.style, color: look.hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: look.top }, bottom: { style: 'trousers', color: look.bottom }, footwear: { style: 'shoes', color: look.shoes } },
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
  const person = {
    id, object, hit, travel, joint,
    /** A standing habit, such as weaving, blended under whatever else they do. */
    habit: null,
    /** The face: an expression of core/humanoid. */
    mood: 'smile',
    /** Leaning into a turn while flying, in radians. */
    bank: 0,
    /** True for somebody sitting down. */
    seated: false,
    get busy() { return tap.active; },
    onTap() { sound(tap.trigger() ? 'cheer' : cue); },
    update(dt) {
      time += dt; swing += dt * 6; tap.update(dt);
      for (const name of POSES) shown[name] += Math.max(-SPEED * dt, Math.min(SPEED * dt, wanted[name] - shown[name])); // a second tap blends over
      const p = name => Math.max(travel[name], shown[name]), cheer = p('cheer'), lift = p('lift'), still = 1 - Math.min(1, travel.walk);
      // A habit (weaving, hammering, …) rests while they wave or cheer.
      const calm = 1 - Math.min(1, cheer + p('wave') + lift), work = name => Math.max(p(name), person.habit === name ? calm : 0);
      const weave = work('weave'), carry = work('carry'), hammer = work('hammer'), sit = Math.max(p('sit'), person.seated ? 1 : 0);
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, walk.update(dt, travel.walk), travel.walk, { hip: look.gait?.hip ?? .65, knee: look.gait?.knee ?? .8, armFree: 1 - Math.min(1, cheer + lift + p('fly') + p('cover')) }) + .012 * Math.sin(time * 2.1) * still + .1 * cheer * Math.sin(swing) ** 2;
      turn('chest', .025 * Math.sin(time * 2.1)); turn('head', .03 * Math.sin(time * 1.3) - .2 * lift, .14 * Math.sin(time * .7) * still);
      turn('leftShoulder', 0, 0, .07); turn('rightShoulder', 0, 0, -.07);
      wavePose(turn, p('wave'), swing, { side: 'right' });
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.5 * cheer, 0, sign * (.42 + .12 * Math.sin(swing)) * cheer); turn(`${side}Elbow`, -.3 * cheer);
        turn(`${side}Shoulder`, -1.9 * lift, 0, -sign * .12 * lift); turn(`${side}Elbow`, -.55 * lift);
        turn(`${side}Shoulder`, -.75 * weave + .16 * weave * sign * Math.sin(swing * .8)); turn(`${side}Elbow`, -.8 * weave);
      }
      const shake = p('shake'), fly = p('fly'), cover = p('cover'), point = p('point'), ride = p('ride'), shakeNo = p('no'), nod = p('nod'), hug = p('hug');
      turn('chest', 0, .07 * shake * Math.sin(swing * 2.6)); turn('chest', .16 * ride); turn('head', .24 * nod * Math.sin(swing * 1.1) + .12 * cover, .42 * shakeNo * Math.sin(swing * 1.1));
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -carry, 0, 0); turn(`${side}Elbow`, -.9 * carry);
        turn(`${side}Hip`, -1.45 * sit); turn(`${side}Knee`, 1.5 * sit + .16 * shake * (1 + Math.sin(swing * 2.6 + sign)));
        turn(`${side}Shoulder`, -1.15 * hug, 0, -sign * .28 * hug); turn(`${side}Elbow`, -.85 * hug);
        turn(`${side}Hip`, (-.95 + .34 * sign * Math.sin(swing)) * ride, 0, sign * .08 * ride); turn(`${side}Knee`, (1.15 + .34 * sign * Math.cos(swing)) * ride); turn(`${side}Shoulder`, -.95 * ride); turn(`${side}Elbow`, -.3 * ride);
        turn(`${side}Shoulder`, 0, 0, sign * 1.42 * fly);
        turn(`${side}Shoulder`, -1.4 * cover, -sign * .2 * cover, -sign * .71 * cover); turn(`${side}Elbow`, -1.8 * cover);
      }
      turn('rightShoulder', hammer * (-1.05 - .5 * Math.sin(swing * 1.2)) - 1.75 * point); turn('rightElbow', -.7 * hammer);
      body.position.y -= .42 * k * sit; body.rotation.z = person.bank * fly;
      face.update(dt, { expression: person.mood, closed: false, talking: false });
    },
    reset() { tap.reset(); resetTravel(travel); mover.reset(); walk.reset(); face.reset(); for (const name of POSES) shown[name] = 0; time = 1; swing = 0; person.bank = 0; person.update(0); },
  };
  person.update(0);
  return person;
}
